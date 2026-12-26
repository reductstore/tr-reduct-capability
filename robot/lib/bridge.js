const fs = require("node:fs");
const path = require("node:path");
const {
  BRIDGE_TOML_PATH,
  RUNTIME_DIR,
  detectedRosDistro,
  rosVariantFor,
} = require("./config");
const nativeProcess = require("./process");
const { renderPreset } = require("./presets");

const BRIDGE_BINARIES = {
  "ros2-jazzy": "reduct-bridge-ros2-jazzy",
  "ros2-humble": "reduct-bridge-ros2-humble",
  "ros2-lyrical": "reduct-bridge-ros2-lyrical",
  ros1: "reduct-bridge-ros1",
  iot: "reduct-bridge-iot",
};

function variantFor(bridge, env = process.env) {
  if (bridge.preset !== "ros") return "iot";
  const variant = rosVariantFor(bridge, env);
  if (variant) return variant;
  throw new Error(
    `Unsupported ROS distribution: ${bridge.rosDistro || env.ROS_DISTRO || "not detected"}`,
  );
}

function binaryName(bridge, env = process.env) {
  const binary = BRIDGE_BINARIES[variantFor(bridge, env)];
  if (!binary) throw new Error("Unsupported ReductBridge variant");
  return binary;
}

function executable(bridge, options = {}) {
  return (
    options.executable ||
    path.join(
      __dirname,
      "..",
      "bin",
      binaryName(bridge, options.env || process.env),
    )
  );
}

function runtimeDir(options = {}) {
  return options.runtimeDir || RUNTIME_DIR;
}

function tomlPath(options = {}) {
  return options.tomlPath || BRIDGE_TOML_PATH;
}

function writeToml(
  bridge,
  filePath = BRIDGE_TOML_PATH,
  store,
  env = process.env,
) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const toml = bridge.toml?.trim()
    ? bridge.toml
    : renderPreset(bridge.preset, store, variantFor(bridge, env));
  fs.writeFileSync(filePath, toml, { encoding: "utf8", mode: 0o600 });
  fs.chmodSync(filePath, 0o600);
  return filePath;
}

function buildEnvironment(bridge, env = process.env) {
  const runtimeEnv = {};
  const variant = variantFor(bridge, env);
  if (variant === "ros1" || variant.startsWith("ros2-")) {
    runtimeEnv.HOME = "/tmp";
  }
  if (variant.startsWith("ros2-")) {
    runtimeEnv.FASTDDS_BUILTIN_TRANSPORTS = "UDPv4";
  }
  const override = String(bridge.rosDistro || "auto").toLowerCase();
  if (override !== "auto") {
    runtimeEnv.ROS_DISTRO = override;
    runtimeEnv.ROS_VERSION = variant === "ros1" ? "1" : "2";
  }
  const hasLogOverride = (bridge.env || []).some(
    (variable) => variable?.key === "RUST_LOG",
  );
  if (!hasLogOverride) runtimeEnv.RUST_LOG = "info";
  for (const variable of bridge.env || []) {
    if (variable?.key) runtimeEnv[variable.key] = variable.value ?? "";
  }
  return runtimeEnv;
}

function assertExecutable(file) {
  try {
    fs.accessSync(file, fs.constants.X_OK);
  } catch {
    throw new Error(
      `ReductBridge binary is unavailable at ${file}. Reinstall the capability.`,
    );
  }
}

async function status(bridge, options = {}) {
  const state = nativeProcess.status(runtimeDir(options), "reduct-bridge");
  return {
    enabled: !!bridge.enabled,
    detectedDistro: detectedRosDistro(options.env || process.env),
    ...state,
  };
}
async function stop(bridge, options) {
  return nativeProcess.stop(runtimeDir(options), "reduct-bridge", options);
}

async function start(bridge, options = {}) {
  await stop(bridge, options);
  if (!bridge.enabled) return { enabled: false, running: false };
  const environment = options.env || process.env;
  const filePath = writeToml(
    bridge,
    tomlPath(options),
    options.store,
    environment,
  );
  const command = executable(bridge, { ...options, env: environment });
  assertExecutable(command);
  const result = await nativeProcess.start(
    runtimeDir(options),
    "reduct-bridge",
    command,
    options.args || [filePath],
    { ...process.env, ...buildEnvironment(bridge, environment) },
  );
  const verifyMs = options.verifyMs ?? 1000;
  if (verifyMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, verifyMs));
    const state = nativeProcess.status(runtimeDir(options), "reduct-bridge");
    if (!state.running) {
      throw new Error(
        `ReductBridge exited on startup: ${state.error || "no output"}`,
      );
    }
  }
  return result;
}

module.exports = {
  BRIDGE_BINARIES,
  binaryName,
  buildEnvironment,
  writeToml,
  status,
  stop,
  start,
};
