const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const bridge = require("../robot/lib/bridge");
const { defaults } = require("../robot/lib/config");

test("selects native executables from the sourced ROS environment", () => {
  assert.equal(
    bridge.binaryName({ preset: "ros" }, { ROS_DISTRO: "lyrical" }),
    "reduct-bridge-ros2-lyrical",
  );
  assert.equal(
    bridge.binaryName({ preset: "ros" }, { ROS_DISTRO: "humble" }),
    "reduct-bridge-ros2-humble",
  );
  assert.equal(
    bridge.binaryName({ preset: "ros" }, { ROS_DISTRO: "noetic" }),
    "reduct-bridge-ros1",
  );
  assert.equal(bridge.binaryName({ preset: "mqtt" }), "reduct-bridge-iot");
});

test("explicit ROS distro selection overrides the sourced environment", () => {
  assert.equal(
    bridge.binaryName(
      { preset: "ros", rosDistro: "jazzy" },
      { ROS_DISTRO: "humble", ROS_VERSION: "2" },
    ),
    "reduct-bridge-ros2-jazzy",
  );
  const env = bridge.buildEnvironment(
    { preset: "ros", rosDistro: "noetic", env: [] },
    {},
  );
  assert.equal(env.ROS_DISTRO, "noetic");
  assert.equal(env.ROS_VERSION, "1");
});

test("buildEnvironment preserves sourced ROS settings for ROS processes", () => {
  const ros = bridge.buildEnvironment(
    {
      preset: "ros",
      env: [{ key: "ROS_DOMAIN_ID", value: "5" }],
    },
    { ROS_DISTRO: "lyrical", ROS_VERSION: "2" },
  );
  assert.equal(ros.ROS_DOMAIN_ID, "5");
  assert.equal(ros.RUST_LOG, "info");

  const verbose = bridge.buildEnvironment(
    {
      preset: "ros",
      env: [{ key: "RUST_LOG", value: "debug" }],
    },
    { ROS_DISTRO: "lyrical", ROS_VERSION: "2" },
  );
  assert.equal(verbose.RUST_LOG, "debug");
  assert.equal(ros.HOME, "/tmp");
  assert.equal(ros.FASTDDS_BUILTIN_TRANSPORTS, "UDPv4");

  const iot = bridge.buildEnvironment({ preset: "mqtt", env: [] });
  assert.equal(iot.ROS_DOMAIN_ID, undefined);
  assert.equal(iot.HOME, undefined);
  assert.equal(iot.FASTDDS_BUILTIN_TRANSPORTS, undefined);
});

test("writeToml writes managed bridge configuration verbatim", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tr-bridge-toml-"));
  const file = path.join(dir, "bridge.toml");
  const toml = '[remotes.reduct.local]\nurl = "http://127.0.0.1:8383"\n';
  bridge.writeToml({ toml }, file);
  assert.equal(fs.readFileSync(file, "utf8"), toml);
});

test("writeToml stores managed bridge configuration privately", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tr-bridge-toml-"));
  const file = path.join(dir, "bridge.toml");

  bridge.writeToml({ toml: 'token_api = "secret"\n' }, file);

  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
});

test("renders the MQTT preset with the current local store settings", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tr-bridge-preset-"));
  const file = path.join(dir, "bridge.toml");
  bridge.writeToml({ preset: "mqtt", toml: "" }, file, {
    httpPort: 9000,
    apiToken: "token",
    bucket: { name: "telemetry" },
  });
  const toml = fs.readFileSync(file, "utf8");
  assert.match(toml, /url = "http:\/\/127.0.0.1:9000"/);
  assert.match(toml, /token_api = "token"/);
  assert.match(toml, /\[inputs.mqtt.main\]/);
});

test("renders the ROS preset for the sourced Lyrical distribution", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tr-bridge-preset-"));
  const file = path.join(dir, "bridge.toml");
  bridge.writeToml(
    { preset: "ros", toml: "" },
    file,
    { httpPort: 8383, apiToken: "token", bucket: { name: "robot-data" } },
    { ROS_DISTRO: "lyrical", ROS_VERSION: "2" },
  );
  assert.match(fs.readFileSync(file, "utf8"), /\/opt\/ros\/lyrical/);
});

test("disabled bridges remain stopped", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tr-bridge-disabled-"));
  const config = {
    ...defaults().bridge,
    enabled: false,
  };

  const processOptions = { runtimeDir: dir };
  assert.deepEqual(await bridge.start(config, processOptions), {
    enabled: false,
    running: false,
  });
  assert.equal((await bridge.status(config, processOptions)).running, false);
});

test("starts, reports, and stops a detached native bridge process", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tr-bridge-"));
  const config = {
    ...defaults().bridge,
    enabled: true,
    preset: "mqtt",
  };
  const processOptions = {
    runtimeDir: dir,
    executable: process.execPath,
    args: ["-e", "setInterval(() => {}, 1000)"],
    verifyMs: 50,
  };

  await bridge.start(config, processOptions);
  assert.equal((await bridge.status(config, processOptions)).running, true);
  await bridge.stop(config, processOptions);
  assert.equal((await bridge.status(config, processOptions)).running, false);
});

test("start rejects when ReductBridge exits during startup", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tr-bridge-error-"));
  const config = {
    ...defaults().bridge,
    enabled: true,
    preset: "mqtt",
  };
  const processOptions = {
    runtimeDir: dir,
    executable: process.execPath,
    args: ["-e", "console.error('bridge failure')"],
    verifyMs: 150,
  };

  await assert.rejects(
    bridge.start(config, processOptions),
    /ReductBridge exited on startup[\s\S]*bridge failure/,
  );
});
