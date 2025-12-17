---
sidebar_position: 3
---

# VSLAM and Nav2 Integration

## Overview

Visual Simultaneous Localization and Mapping (VSLAM) and Navigation 2 (Nav2) are critical components for autonomous humanoid robot navigation. This document covers the implementation and integration of VSLAM for environment mapping and localization, along with Nav2 for path planning and navigation execution.

## VSLAM Fundamentals

### What is VSLAM?

VSLAM (Visual Simultaneous Localization and Mapping) is a technology that allows robots to:
- Build a map of an unknown environment using visual sensors
- Simultaneously determine their position within that map
- Navigate autonomously based on the created map

### VSLAM Approaches

1. **Feature-based VSLAM**: Extracts and tracks distinctive features in images
2. **Direct VSLAM**: Uses pixel intensities directly without feature extraction
3. **Semi-direct VSLAM**: Combines both approaches for robustness

## Isaac ROS VSLAM Components

### Isaac ROS Visual SLAM (AprilTag)

The Isaac ROS Visual SLAM package provides:
- AprilTag-based pose estimation
- Visual-inertial odometry
- Dense depth estimation
- 3D reconstruction capabilities

#### Installation

```bash
# Install Isaac ROS Visual SLAM packages
sudo apt update
sudo apt install ros-humble-isaac-ros-visual-slam
sudo apt install ros-humble-isaac-ros-apriltag
```

#### Basic Configuration

```yaml
# config/visual_slam.yaml
visual_slam_node:
  ros__parameters:
    # Input topics
    image_topic: "/camera/rgb/image_raw"
    camera_info_topic: "/camera/rgb/camera_info"
    imu_topic: "/imu/data"

    # Output topics
    pose_topic: "/visual_slam/pose"
    map_topic: "/visual_slam/map"

    # Processing parameters
    enable_debug_mode: false
    enable_slam_2d: true
    enable_slam_3d: false
    map_frame: "map"
    odom_frame: "odom"
    base_frame: "base_link"

    # Feature detection
    max_features: 1000
    min_features: 100
    tracking_rate_hz: 30.0
```

#### Launch File Example

```python
# launch/visual_slam.launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory
import os

def generate_launch_description():
    # Arguments
    use_sim_time = LaunchConfiguration('use_sim_time')
    config_file = LaunchConfiguration('config_file')

    # Visual SLAM node
    visual_slam_node = Node(
        package='isaac_ros_visual_slam',
        executable='isaac_ros_visual_slam_node',
        parameters=[
            config_file,
            {'use_sim_time': use_sim_time}
        ],
        remappings=[
            ('/visual_slam/image', '/camera/rgb/image_raw'),
            ('/visual_slam/camera_info', '/camera/rgb/camera_info'),
            ('/visual_slam/imu', '/imu/data')
        ],
        output='screen'
    )

    return LaunchDescription([
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation clock if true'
        ),
        DeclareLaunchArgument(
            'config_file',
            default_value=os.path.join(
                get_package_share_directory('your_package'),
                'config',
                'visual_slam.yaml'
            ),
            description='Path to config file for Visual SLAM'
        ),
        visual_slam_node
    ])
```

## Nav2 (Navigation 2) Framework

### Nav2 Architecture

Nav2 consists of several key components:
- **Navigation Server**: Coordinates navigation tasks
- **Planner Server**: Global path planning
- **Controller Server**: Local path following
- **Recovery Server**: Behavior trees for recovery
- **Lifecycle Manager**: Manages node lifecycle

### Nav2 Configuration

#### Basic Nav2 Configuration File

```yaml
# config/nav2_params.yaml
amcl:
  ros__parameters:
    use_sim_time: True
    alpha1: 0.2
    alpha2: 0.2
    alpha3: 0.2
    alpha4: 0.2
    alpha5: 0.2
    base_frame_id: "base_footprint"
    beam_skip_distance: 0.5
    beam_skip_error_threshold: 0.9
    beam_skip_threshold: 0.3
    do_beamskip: false
    global_frame_id: "map"
    lambda_short: 0.1
    laser_likelihood_max_dist: 2.0
    laser_max_range: 100.0
    laser_min_range: -1.0
    laser_model_type: "likelihood_field"
    max_beams: 60
    max_particles: 2000
    min_particles: 500
    odom_frame_id: "odom"
    pf_err: 0.05
    pf_z: 0.99
    recovery_alpha_fast: 0.0
    recovery_alpha_slow: 0.0
    resample_interval: 1
    robot_model_type: "nav2_amcl::DifferentialMotionModel"
    save_pose_rate: 0.5
    sigma_hit: 0.2
    tf_broadcast: true
    transform_tolerance: 1.0
    update_min_a: 0.2
    update_min_d: 0.25
    z_hit: 0.5
    z_max: 0.05
    z_rand: 0.5
    z_short: 0.05

amcl_map_client:
  ros__parameters:
    use_sim_time: True

amcl_rclcpp_node:
  ros__parameters:
    use_sim_time: True

bt_navigator:
  ros__parameters:
    use_sim_time: True
    global_frame: map
    robot_base_frame: base_link
    odom_topic: /odom
    bt_loop_duration: 10
    default_server_timeout: 20
    enable_groot_monitoring: True
    groot_zmq_publisher_port: 1666
    groot_zmq_server_port: 1667
    default_nav_through_poses_bt_xml: "nav2_bt_navigator/nav_through_poses_w_replanning_and_recovery.xml"
    default_nav_to_pose_bt_xml: "nav2_bt_navigator/nav_to_pose_w_replanning_and_recovery.xml"
    plugin_lib_names:
    - nav2_compute_path_to_pose_action_bt_node
    - nav2_compute_path_through_poses_action_bt_node
    - nav2_smooth_path_action_bt_node
    - nav2_follow_path_action_bt_node
    - nav2_spin_action_bt_node
    - nav2_wait_action_bt_node
    - nav2_assisted_teleop_action_bt_node
    - nav2_back_up_action_bt_node
    - nav2_drive_on_heading_bt_node
    - nav2_clear_costmap_service_bt_node
    - nav2_is_stuck_condition_bt_node
    - nav2_goal_reached_condition_bt_node
    - nav2_goal_updated_condition_bt_node
    - nav2_globally_consistent_localization_condition_bt_node
    - nav2_is_path_valid_condition_bt_node
    - nav2_initial_pose_received_condition_bt_node
    - nav2_reinitialize_global_localization_service_bt_node
    - nav2_rate_controller_bt_node
    - nav2_distance_controller_bt_node
    - nav2_speed_controller_bt_node
    - nav2_truncate_path_action_bt_node
    - nav2_truncate_path_local_action_bt_node
    - nav2_goal_updater_node_bt_node
    - nav2_recovery_node_bt_node
    - nav2_pipeline_sequence_bt_node
    - nav2_round_robin_node_bt_node
    - nav2_transform_available_condition_bt_node
    - nav2_time_expired_condition_bt_node
    - nav2_path_expiring_timer_condition
    - nav2_distance_traveled_condition_bt_node
    - nav2_single_trigger_bt_node
    - nav2_is_battery_low_condition_bt_node
    - nav2_navigate_through_poses_action_bt_node
    - nav2_navigate_to_pose_action_bt_node
    - nav2_remove_passed_goals_action_bt_node
    - nav2_planner_selector_bt_node
    - nav2_controller_selector_bt_node
    - nav2_goal_checker_selector_bt_node
    - nav2_controller_cancel_bt_node
    - nav2_path_longer_on_approach_bt_node
    - nav2_wait_cancel_bt_node
    - nav2_spin_cancel_bt_node
    - nav2_back_up_cancel_bt_node
    - nav2_assisted_teleop_cancel_bt_node
    - nav2_drive_on_heading_cancel_bt_node

controller_server:
  ros__parameters:
    use_sim_time: True
    controller_frequency: 20.0
    min_x_velocity_threshold: 0.001
    min_y_velocity_threshold: 0.5
    min_theta_velocity_threshold: 0.001
    progress_checker_plugin: "progress_checker"
    goal_checker_plugin: "goal_checker"
    controller_plugins: ["FollowPath"]

    # Progress checker parameters
    progress_checker:
      plugin: "nav2_controller::SimpleProgressChecker"
      required_movement_radius: 0.5
      movement_time_allowance: 10.0

    # Goal checker parameters
    goal_checker:
      plugin: "nav2_controller::SimpleGoalChecker"
      xy_goal_tolerance: 0.25
      yaw_goal_tolerance: 0.25
      stateful: True

    # Controller parameters
    FollowPath:
      plugin: "nav2_rotation_shim_controller::RotationShimController"
      primary_controller: "nav2_regulated_pure_pursuit_controller::RegulatedPurePursuitController"
      rotation_shim:
        plugin: "nav2_controller::SimpleGoalChecker"
        xy_goal_tolerance: 0.15
        yaw_goal_tolerance: 0.15
        stateful: True
      progress_checker:
        plugin: "nav2_controller::SimpleProgressChecker"
        required_movement_radius: 0.5
        movement_time_allowance: 10.0

local_costmap:
  local_costmap:
    ros__parameters:
      update_frequency: 5.0
      publish_frequency: 2.0
      global_frame: odom
      robot_base_frame: base_link
      use_sim_time: True
      rolling_window: true
      width: 3
      height: 3
      resolution: 0.05
      robot_radius: 0.22
      plugins: ["voxel_layer", "inflation_layer"]
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.55
      voxel_layer:
        plugin: "nav2_costmap_2d::VoxelLayer"
        enabled: True
        publish_voxel_map: True
        origin_z: 0.0
        z_resolution: 0.05
        z_voxels: 16
        max_obstacle_height: 2.0
        mark_threshold: 0
        observation_sources: scan
        scan:
          topic: /scan
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"
          raytrace_max_range: 3.0
          raytrace_min_range: 0.0
          obstacle_max_range: 2.5
          obstacle_min_range: 0.0
      static_layer:
        plugin: "nav2_costmap_2d::StaticLayer"
        map_subscribe_transient_local: True
      always_send_full_costmap: True

global_costmap:
  global_costmap:
    ros__parameters:
      update_frequency: 1.0
      publish_frequency: 1.0
      global_frame: map
      robot_base_frame: base_link
      use_sim_time: True
      robot_radius: 0.22
      resolution: 0.05
      track_unknown_space: true
      plugins: ["static_layer", "obstacle_layer", "inflation_layer"]
      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: True
        observation_sources: scan
        scan:
          topic: /scan
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"
          raytrace_max_range: 3.0
          raytrace_min_range: 0.0
          obstacle_max_range: 2.5
          obstacle_min_range: 0.0
      static_layer:
        plugin: "nav2_costmap_2d::StaticLayer"
        map_subscribe_transient_local: True
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.55
      always_send_full_costmap: True

planner_server:
  ros__parameters:
    use_sim_time: True
    planner_plugins: ["GridBased"]
    GridBased:
      plugin: "nav2_navfn_planner::NavfnPlanner"
      tolerance: 0.5
      use_astar: false
      allow_unknown: true

smoother_server:
  ros__parameters:
    use_sim_time: True
    smoother_plugins: ["simple_smoother"]
    simple_smoother:
      plugin: "nav2_smoother::SimpleSmoother"
      tolerance: 0.01
      max_its: 1000
      do_refinement: True

behavior_server:
  ros__parameters:
    costmap_topic: local_costmap/costmap_raw
    footprint_topic: local_costmap/published_footprint
    cycle_frequency: 10.0
    behavior_plugins: ["spin", "backup", "drive_on_heading", "assisted_teleop", "wait"]
    spin:
      plugin: "nav2_behaviors::Spin"
      spin_dist: 1.57
    backup:
      plugin: "nav2_behaviors::BackUp"
      backup_dist: 0.15
      backup_speed: 0.025
    drive_on_heading:
      plugin: "nav2_behaviors::DriveOnHeading"
      drive_on_heading_dist: 0.5
      drive_on_heading_angle_tol: 0.785
    wait:
      plugin: "nav2_behaviors::Wait"
      wait_duration: 1.0

velocity_smoother:
  ros__parameters:
    use_sim_time: True
    smoothing_frequency: 20.0
    scale_velocities: false
    feedback: "OPEN_LOOP"
    velocity_scaling_type: "FOLLOWING"
    max_velocity_scale_to_allowed_vmax: 1.0
    velocity_timeout: 1.0
    max_allowed_vmax_scaling_factor: 1.0
```

### Nav2 Launch File

```python
# launch/navigation.launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.conditions import IfCondition
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PythonExpression
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare
import os

def generate_launch_description():
    # Arguments
    use_sim_time = LaunchConfiguration('use_sim_time')
    autostart = LaunchConfiguration('autostart')
    params_file = LaunchConfiguration('params_file')
    use_composition = LaunchConfiguration('use_composition')
    container_name = LaunchConfiguration('container_name')

    # Launch files
    bringup_dir = FindPackageShare('nav2_bringup').find('nav2_bringup')
    launch_dir = os.path.join(bringup_dir, 'launch')

    # Map server
    map_server_params = {
        'use_sim_time': use_sim_time,
        'yaml_filename': os.path.join(bringup_dir, 'maps', 'turtlebot3_world.yaml')
    }

    map_server = Node(
        package='nav2_map_server',
        executable='map_server',
        parameters=[map_server_params],
        condition=IfCondition(PythonExpression(['not ', use_composition]))
    )

    # Lifecycle manager
    lifecycle_manager = Node(
        package='nav2_lifecycle_manager',
        executable='lifecycle_manager',
        name='lifecycle_manager_navigation',
        output='screen',
        parameters=[{'use_sim_time': use_sim_time},
                    {'autostart': autostart},
                    {'node_names': ['map_server',
                                   'planner_server',
                                   'controller_server',
                                   'behavior_server',
                                   'bt_navigator',
                                   'velocity_smoother',
                                   'collision_monitor']}]
    )

    return LaunchDescription([
        # Declare launch arguments
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation (Gazebo) clock if true'),

        DeclareLaunchArgument(
            'autostart',
            default_value='true',
            description='Automatically startup the nav2 nodes'),

        DeclareLaunchArgument(
            'params_file',
            default_value=os.path.join(bringup_dir, 'params', 'nav2_params.yaml'),
            description='Full path to the ROS2 parameters file to use'),

        DeclareLaunchArgument(
            'use_composition',
            default_value='False',
            description='Use composed bringup if True'),

        DeclareLaunchArgument(
            'container_name',
            default_value='nav2_container',
            description='the name of conatiner that nodes will load in if use composition'),

        # Nodes
        map_server,
        lifecycle_manager
    ])
```

## VSLAM-Nav2 Integration

### Connecting VSLAM to Nav2

To integrate VSLAM with Nav2, you need to:

1. **Transform VSLAM output to Nav2 coordinate frames**
2. **Provide accurate pose estimates for navigation**
3. **Update costmaps with visual information**

### Example Integration Node

```python
# scripts/vslam_nav2_bridge.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped
from nav_msgs.msg import Odometry
from tf2_ros import TransformBroadcaster
import tf_transformations

class VSLAMNav2Bridge(Node):
    def __init__(self):
        super().__init__('vslam_nav2_bridge')

        # Subscribe to VSLAM pose
        self.vslam_pose_sub = self.create_subscription(
            PoseStamped,
            '/visual_slam/pose',
            self.vslam_pose_callback,
            10
        )

        # Publish to Nav2
        self.odom_pub = self.create_publisher(
            Odometry,
            '/odom',
            10
        )

        # TF broadcaster
        self.tf_broadcaster = TransformBroadcaster(self)

        self.get_logger().info('VSLAM-Nav2 Bridge initialized')

    def vslam_pose_callback(self, msg):
        # Convert VSLAM pose to odometry for Nav2
        odom = Odometry()
        odom.header.stamp = self.get_clock().now().to_msg()
        odom.header.frame_id = 'odom'
        odom.child_frame_id = 'base_link'

        # Position
        odom.pose.pose.position = msg.pose.position
        odom.pose.pose.orientation = msg.pose.orientation

        # For now, set velocity to zero (can be estimated from pose differences)
        odom.twist.twist.linear.x = 0.0
        odom.twist.twist.linear.y = 0.0
        odom.twist.twist.angular.z = 0.0

        # Publish odometry
        self.odom_pub.publish(odom)

        # Broadcast transform
        self.broadcast_transform(msg.pose, 'odom', 'base_link')

    def broadcast_transform(self, pose, parent_frame, child_frame):
        from geometry_msgs.msg import TransformStamped

        t = TransformStamped()
        t.header.stamp = self.get_clock().now().to_msg()
        t.header.frame_id = parent_frame
        t.child_frame_id = child_frame

        t.transform.translation.x = pose.position.x
        t.transform.translation.y = pose.position.y
        t.transform.translation.z = pose.position.z

        t.transform.rotation = pose.orientation

        self.tf_broadcaster.sendTransform(t)

def main(args=None):
    rclpy.init(args=args)
    bridge = VSLAMNav2Bridge()
    rclpy.spin(bridge)
    bridge.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Performance Considerations

### VSLAM Performance

1. **Feature Management**: Balance between tracking accuracy and computational load
2. **Map Optimization**: Regularly optimize the map to maintain performance
3. **Keyframe Selection**: Select keyframes efficiently to reduce processing

### Nav2 Performance

1. **Costmap Resolution**: Balance between accuracy and performance
2. **Planning Frequency**: Adjust planning frequency based on application needs
3. **Recovery Behaviors**: Configure appropriate recovery behaviors

## Troubleshooting

### Common VSLAM Issues
- **Drift**: Accumulated errors over time
- **Feature Scarcity**: Poor performance in textureless environments
- **Dynamic Objects**: Moving objects affecting map quality

### Common Nav2 Issues
- **Localization Failure**: Robot unable to determine position
- **Path Planning Failure**: Unable to find valid path
- **Oscillation**: Robot oscillating around goal

## Best Practices

1. **Calibration**: Ensure cameras and IMUs are properly calibrated
2. **Coordinate Frames**: Maintain consistent coordinate frame conventions
3. **Parameter Tuning**: Fine-tune parameters for specific environments
4. **Monitoring**: Use RViz and tools like Groot for debugging
5. **Testing**: Test in simulation before deployment on real robots
6. **Documentation**: Keep detailed records of parameter configurations