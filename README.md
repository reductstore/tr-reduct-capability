# ReductStore capability

Record ROS and other robot data at the edge, keep it safe during network
outages, and push it to a central ReductStore when connectivity returns.

```mermaid
flowchart LR
  B[ReductBridge<br/>ROS · MQTT · HTTP · shell] --> L[ReductStore Pro<br/>on the robot]
  L -->|pushes new records<br/>after reconnect| C[ReductStore<br/>central server or cloud]
  R[Other robots] -->|push| C
  C --> Q[Web console · API · SDKs<br/>ReductROS · ReductSelect]
```

## What this capability does

The capability installs and manages two processes on every robot:

- **ReductBridge** collects data from ROS 1, ROS 2, MQTT, HTTP endpoints, shell
  commands, and host metrics.
- **ReductStore Pro** stores timestamped records locally in a quota-controlled
  bucket. The local store is the buffer: recording continues when the robot
  loses connectivity, and replication resumes from the local backlog after the
  connection returns.

ReductStore is time-series object storage for multi-model data. A record can be
a ROS message, JSON, CSV, Parquet, image, point cloud, video, log, or another
binary object. The robot store keeps the data until its configured quota is
reached; FIFO quotas remove the oldest records first.

## Important: set up the destination store

> [!IMPORTANT]
> **This capability runs ReductStore Pro on each robot. It does not provide the
> central server for your fleet.** Before configuring replication, deploy a
> ReductStore instance on premises, on a cloud server, or through a ReductStore
> cloud offering. See [reduct.store](https://www.reduct.store/) for deployment
> options.

Replication is a **push** process. Each robot sends new records to the
destination store. The destination does not need to reach into the robots, so
robots can sit behind NAT or a firewall. One central store can receive data
from many robots and provide a fleet-wide history.

For each replication task, configure:

| Field         | Value                                           |
| ------------- | ----------------------------------------------- |
| Name          | A unique task name                              |
| Source bucket | The bucket on the robot, usually `robot-data`   |
| Dest bucket   | A bucket on the central ReductStore             |
| Dest host     | The central ReductStore URL                     |
| Dest token    | An API token created on the central ReductStore |

> [!WARNING]
> **The API token shown in this capability's device page is for the local
> ReductStore on that robot only.** It does not authenticate to the central
> ReductStore. Create the destination token on the central instance.

## Get started

1. Install the capability on a device in the Transitive portal. It starts the
   local ReductStore automatically.
2. Open the capability on the device. If Transitive sourced a supported ROS
   environment, ReductBridge is enabled automatically with a preset that
   records `/rosout`.
3. Use the ReductBridge configuration to select ROS, MQTT, HTTP, or shell input.
   Edit `config.toml` to add topics, endpoints, or commands, then select
   **Apply & restart**.
4. To keep data local only, use the local store directly at
   `http://<robot-host>:<HTTP port>`.
5. To aggregate data, deploy the central ReductStore, create its API token, add
   a replication task, and select **Apply & restart**.
6. Browse the replicated data in the central ReductStore web console or query it
   through the HTTP API and SDKs.

## ReductStore Pro on the robot

The capability downloads the ReductStore Pro binary for each robot during
installation. Pro includes extensions that are useful for recorded ROS data:

- [ReductROS](https://www.reduct.store/docs/extensions/official/ros-ext) decodes
  and transforms ROS 1, ROS 2, and Protobuf data.
- [ReductSelect](https://www.reduct.store/docs/extensions/official/select-ext)
  runs SQL over supported records using Apache DataFusion. Use it to filter,
  select, aggregate, and reshape data without copying the original records.

These extensions can be used against a robot's local store or the central store
when the central deployment also includes ReductStore Pro.

## ROS detection

ReductBridge reads `ROS_DISTRO` and `ROS_VERSION` from the ROS environment
sourced by Transitive's launcher. The ROS version is not a capability setting.
The capability selects the ROS 1 binary or the matching ROS 2 binary for
Humble, Jazzy, or Lyrical. Change the sourced ROS release in the device
configuration if an override is needed.

## Requirements

- A valid Transitive billing token. The platform issues it automatically for
  paid subscriptions.
- Linux x64 or arm64 with glibc 2.39+ (Ubuntu 24.04+). ROS 2 Lyrical is
  currently available on x64.

Binaries download during installation. Pinned versions: ReductStore Pro
`v1.21.5-0`, ReductBridge `v0.5.7`.

## Uninstall

Stopping or uninstalling the capability stops both processes. The default data
directory is inside the capability state directory. It survives restarts but is
deleted on uninstall. Set the data path to external storage or replicate data
before uninstalling.
