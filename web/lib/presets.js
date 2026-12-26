const quoted = (value) => JSON.stringify(String(value));

const remoteHeader = (store) =>
  `[remotes.reduct.local]
url = ${quoted(`http://127.0.0.1:${store?.httpPort ?? 8383}`)}
token_api = ${quoted(store?.apiToken ?? "transitive-local-token")}
bucket = ${quoted(store?.bucket?.name ?? "robot-data")}
prefix = "bridge/"
`;

export const ROS_DISTROS = [
  { value: "auto", label: "ROS (automatic)" },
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
    build: () => "",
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

export const renderPreset = (preset, store) => {
  const found = PRESETS.find((p) => p.value === preset);
  return found ? found.build(store) : "";
};

const stripDynamic = (toml) =>
  (toml || "")
    .replace(/^url = "http:\/\/127\.0\.0\.1:\d+"$/gm, 'url = ""')
    .replace(/^token_api = ".*"$/gm, 'token_api = ""')
    .replace(/^bucket = ".*"$/gm, 'bucket = ""')
    .trim();

export const isPresetToml = (toml, store) => {
  if (!toml?.trim()) return true;
  const stripped = stripDynamic(toml);
  return PRESETS.some((p) => stripDynamic(p.build(store)) === stripped);
};
