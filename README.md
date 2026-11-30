# ReductStore

Record data on each robot, keep it locally while offline, and replicate it to a ReductStore you operate centrally.

## What it does

- Runs **ReductStore Pro** on the robot with a local time-series bucket.
- Records from ROS, MQTT, HTTP endpoints, shell commands, and host metrics with **ReductBridge**.
- Replicates new records to another ReductStore. Replication is append-only and resumes after disconnects.
- Enforces a configurable quota. FIFO drops the oldest records when full, keeping disk use bounded without stopping recording.

## Get started

1. Install the capability on a device in the Transitive portal. It starts ReductStore automatically.
2. Open the device capability page. ReductBridge is enabled automatically when Transitive has sourced a supported ROS environment. Its default ROS configuration records `/rosout`.
3. For MQTT, HTTP, shell, or host-metric input, enable ReductBridge and select the input type. Edit `config.toml` to add the topics, endpoints, or commands to record, then select **Apply & restart**.
4. Inspect the device's local data at `http://<robot-host>:<HTTP port>` with the **API token** shown in that device's ReductStore settings.

## Replicate and view data

> [!IMPORTANT]
> **Deploy ReductStore on a central server before configuring replication.** Run it on premises or in your cloud account. This capability runs ReductStore only on the robot. See [reduct.store](https://www.reduct.store/) for deployment options.

> [!WARNING]
> **The API token shown in the capability page authenticates only to ReductStore on that robot.** It cannot authenticate to the central ReductStore.

Create an API token on the central ReductStore, then add a replication task in the device page:

| Field         | Value                                            |
| ------------- | ------------------------------------------------ |
| Name          | A unique task name                               |
| Source bucket | `robot-data`                                     |
| Dest bucket   | A bucket on the central ReductStore              |
| Dest host     | The central ReductStore URL                      |
| Dest token    | The API token created on the central ReductStore |

Select **Apply & restart**, then use the central ReductStore web console or its HTTP API to inspect the destination bucket.

## Configure

The device page configures the data path, HTTP port, local API token, bucket quota, ReductBridge input and TOML, and replication targets and filters.

ReductBridge reads `ROS_DISTRO` and `ROS_VERSION` from the ROS environment sourced by Transitive's launcher. It selects the ROS 1 binary for ROS 1 and the matching ROS 2 binary for Humble, Jazzy, or Lyrical. The ROS version is not a capability setting. Change the ROS release in the device's Transitive configuration when an override is needed.

## Requirements

- A valid Transitive billing token. The platform issues it automatically for paid subscriptions.
- Linux x64 or arm64 with glibc 2.39+ (Ubuntu 24.04+). ROS 2 Lyrical is currently available on x64.

Binaries download during installation. Pinned versions: ReductStore Pro `v1.21.5-0`, ReductBridge `v0.5.7`.

## Query

Use the [ReductStore HTTP API and SDKs](https://www.reduct.store/docs/getting-started) from Python, JavaScript, Go, Rust, or C++ with the destination endpoint and API token. ReductStore Pro includes [ReductSelect](https://www.reduct.store/docs/extensions/official/select-ext) for SQL over stored CSV, JSON, Parquet, and Protobuf records.

## Uninstall

Stopping or uninstalling the capability stops both processes. The default data directory is inside the capability state directory. It survives restarts but is deleted on uninstall. Set the data path to external storage or replicate data before uninstalling.
