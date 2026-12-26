const quoted = (value) => JSON.stringify(String(value));

const remoteHeader = (store) =>
  `[remotes.reduct.local]
url = ${quoted(`http://127.0.0.1:${store?.httpPort ?? 8383}`)}
token_api = ${quoted(store?.apiToken ?? "transitive-local-token")}
bucket = ${quoted(store?.bucket?.name ?? "robot-data")}
prefix = "bridge/"
`;
const ROS1_DISTROS = new Set(["kinetic", "melodic", "noetic"]);

const ros2Preset = (store, distro) => `${remoteHeader(store)}
[inputs.ros2.ros2_local]
node_name = "reduct_bridge"
queue_size = 128
domain_id = 0
schema_paths = ["/opt/ros/${distro}"]

[[inputs.ros2.ros2_local.topics]]
name = "/rosout"

[pipelines.ingest]
remote = "local"
inputs = ["ros2_local"]
`;

const ros1Preset = (store) => `${remoteHeader(store)}
[inputs.ros.ros_local]
uri = "http://localhost:11311"
node_name = "reduct_bridge"
queue_size = 128

[[inputs.ros.ros_local.topics]]
name = "/rosout"

[pipelines.ingest]
remote = "local"
inputs = ["ros_local"]
`;

const rosPreset = (store, distro) =>
  ROS1_DISTROS.has(distro) ? ros1Preset(store) : ros2Preset(store, distro);

export const ROS_DISTROS = [
  { value: "kinetic", label: "ROS 1 Kinetic" },
  { value: "melodic", label: "ROS 1 Melodic" },
  { value: "noetic", label: "ROS 1 Noetic" },
  { value: "humble", label: "ROS 2 Humble" },
  { value: "jazzy", label: "ROS 2 Jazzy" },
  { value: "lyrical", label: "ROS 2 Lyrical" },
];

export const PRESETS = [
  {
    value: "ros",
    label: "ROS",
    build: rosPreset,
  },
  {
    value: "mqtt",
    label: "MQTT",
    build: (store) => `${remoteHeader(store)}
[inputs.mqtt.main]
broker = "mqtt://localhost:1883"
client_id = "reduct-bridge"
version = "v5"
qos = 1

[[inputs.mqtt.main.topics]]
name = "sensors/+/telemetry"
entry_name = "telemetry"
content_type = "application/json"

[pipelines.ingest]
remote = "local"
inputs = ["main"]
`,
  },
  {
    value: "http",
    label: "HTTP",
    build: (store) => `${remoteHeader(store)}
[inputs.http.metrics_api]
url = "http://localhost:9000/metrics"
repeat_interval = 10
entry_name = "metrics"
content_type = "application/json"

[pipelines.ingest]
remote = "local"
inputs = ["metrics_api"]
`,
  },
  {
    value: "shell",
    label: "Shell",
    build: (store) => `${remoteHeader(store)}
[inputs.shell.uptime]
repeat_interval = 10
command = "uptime"
entry_name = "uptime"
content_type = "text/plain"

[pipelines.ingest]
remote = "local"
inputs = ["uptime"]
`,
  },
];

export const INPUTS = [
  ...ROS_DISTROS.map((distro) => ({
    value: `ros:${distro.value}`,
    label: distro.label,
  })),
  ...PRESETS.filter((preset) => preset.value !== "ros").map((preset) => ({
    value: preset.value,
    label: preset.label,
  })),
];

export const renderPreset = (preset, store, rosDistro) => {
  const found = PRESETS.find((p) => p.value === preset);
  return found ? found.build(store, rosDistro) : "";
};

const stripDynamic = (toml) =>
  (toml || "")
    .replace(/^url = "http:\/\/127\.0\.0\.1:\d+"$/gm, 'url = ""')
    .replace(/^token_api = ".*"$/gm, 'token_api = ""')
    .replace(/^bucket = ".*"$/gm, 'bucket = ""')
    .trim();

export const isPresetToml = (toml, store, rosDistro) => {
  if (!toml?.trim()) return true;
  const stripped = stripDynamic(toml);
  return PRESETS.some(
    (p) => stripDynamic(p.build(store, rosDistro)) === stripped,
  );
};
