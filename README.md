# ReductStore capability

Record data on a robot with ReductBridge and ReductStore Pro. The robot keeps a
local time-series history, then pushes new records to a ReductStore destination
when one is configured.

## What this capability does

The capability installs and manages two components on each robot:

- **ReductBridge** collects data from ROS 1, ROS 2, MQTT, HTTP, or shell
  commands.
- **ReductStore Pro** stores timestamped records locally in a quota-controlled
  bucket.

The default ROS preset subscribes to `/rosout`. You can select another input and
edit the generated `config.toml` to add ROS topics, endpoints, or commands.

ReductStore is time-series object storage for data of any type and size. A
record can be a ROS message, JSON, CSV, Parquet file, image, point cloud, video,
log, or another binary object.

The local store is the robot's recording buffer. Recording continues while the
destination is unavailable. When connectivity returns, replication pushes the
local backlog and new records to the destination.

## Set up the destination store

> [!IMPORTANT]
> **This capability runs ReductStore Pro on each robot. It does not create the
> destination store for your fleet.** Deploy a separate ReductStore instance
> before configuring replication. It can run on premises, on your cloud server,
> or through a ReductStore cloud offering. See
> [reduct.store](https://www.reduct.store/) for deployment options.

Replication is a push process over HTTP. One destination store can receive data
from many robots and provide a fleet-wide history.

For each replication task, configure:

| Field              | Value                                               |
| ------------------ | --------------------------------------------------- |
| Name               | A unique task name                                  |
| Source bucket      | The robot bucket, usually `robot-data`              |
| Destination bucket | A bucket on the destination ReductStore             |
| Destination host   | The destination ReductStore URL                     |
| Destination token  | An API token created on the destination ReductStore |

The API token shown in this capability's device page authenticates to the
**local ReductStore on that robot**. It does not authenticate to the destination
store. Create the destination token on the destination ReductStore instance.

## Get started

1. Install the capability on a device in the Transitive portal.
2. Open the capability on the device. It starts ReductStore Pro locally. If a
   supported ROS environment is sourced, the detected ROS 1 or ROS 2 distro is
   selected and the bridge starts with the ROS preset.
3. Check the bridge status and the generated `config.toml`. The default ROS
   preset records `/rosout` in the local `robot-data` bucket.
4. Open the local ReductStore web console or API at the configured robot host
   and HTTP port. Use the token shown in the capability device page.
5. For fleet aggregation, deploy the destination ReductStore, create its API
   token, configure replication, and select **Apply & restart**.
6. Browse the aggregated records in the destination ReductStore web console or
   query them through the HTTP API and SDKs.

## ReductStore Pro extensions

The local store includes ReductStore Pro. Its extensions can be used on the
robot's local data and on a destination store that also runs Pro:

- [ReductROS](https://www.reduct.store/docs/extensions/official/ros-ext) decodes
  and transforms ROS 1, ROS 2, and Protobuf records.
- [ReductSelect](https://www.reduct.store/docs/extensions/official/select-ext)
  runs SQL with Apache DataFusion to filter, aggregate, and reshape supported
  records.

## Requirements

- A valid Transitive billing token. The platform issues it automatically for
  paid subscriptions.
- Linux x64 or arm64 with glibc 2.39+ (Ubuntu 24.04+).

## Uninstall

Stopping or uninstalling the capability stops ReductBridge and ReductStore Pro.
The default data directory is inside the capability state directory. It
survives restarts but is deleted on uninstall. Replicate the data or move the
data path to external storage before uninstalling if it must be retained.
