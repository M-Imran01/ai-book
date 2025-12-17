---
sidebar_position: 3
---

# Sensor Modeling and Calibration

## Overview

Accurate sensor modeling is crucial for creating realistic simulations that can effectively train and test AI algorithms. This document covers the modeling and calibration of various sensors commonly used in humanoid robotics, including cameras, IMUs, lidars, and force/torque sensors.

## Types of Sensors in Humanoid Robots

### Vision Sensors
- RGB cameras for perception
- Depth cameras for 3D reconstruction
- Stereo cameras for depth estimation
- Fish-eye cameras for wide-angle views

### Inertial Sensors
- IMU (Inertial Measurement Unit) for orientation
- Accelerometers for linear acceleration
- Gyroscopes for angular velocity
- Magnetometers for heading

### Range Sensors
- 2D/3D lidar for environment mapping
- Ultrasonic sensors for proximity detection
- Infrared sensors for short-range detection

### Force/Torque Sensors
- Joint torque sensors for control
- Force sensors in feet/hands for contact detection
- Tactile sensors for object manipulation

## Gazebo Sensor Implementation

### Camera Sensor

Here's an example of a camera sensor in SDF format:

```xml
<sensor name="camera" type="camera">
  <always_on>true</always_on>
  <update_rate>30</update_rate>
  <camera name="head">
    <horizontal_fov>1.047</horizontal_fov> <!-- 60 degrees -->
    <image>
      <width>640</width>
      <height>480</height>
      <format>R8G8B8</format>
    </image>
    <clip>
      <near>0.1</near>
      <far>10.0</far>
    </clip>
  </camera>
  <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
    <frame_name>camera_frame</frame_name>
    <min_depth>0.1</min_depth>
    <max_depth>10.0</max_depth>
  </plugin>
</sensor>
```

### IMU Sensor

IMU sensor configuration example:

```xml
<sensor name="imu_sensor" type="imu">
  <always_on>true</always_on>
  <update_rate>100</update_rate>
  <imu>
    <angular_velocity>
      <x>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.0017</stddev> <!-- ~0.1 deg/s -->
        </noise>
      </x>
      <y>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.0017</stddev>
        </noise>
      </y>
      <z>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>0.0017</stddev>
        </noise>
      </z>
    </angular_velocity>
    <linear_acceleration>
      <x>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>1.7e-2</stddev>
        </noise>
      </x>
      <y>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>1.7e-2</stddev>
        </noise>
      </y>
      <z>
        <noise type="gaussian">
          <mean>0.0</mean>
          <stddev>1.7e-2</stddev>
        </noise>
      </z>
    </linear_acceleration>
  </imu>
  <plugin name="imu_plugin" filename="libgazebo_ros_imu.so">
    <topic_name>imu/data</topic_name>
    <body_name>imu_link</body_name>
    <update_rate>100</update_rate>
    <gaussian_noise>0.0017</gaussian_noise>
  </plugin>
</sensor>
```

### Lidar Sensor

2D lidar configuration example:

```xml
<sensor name="laser_scan" type="ray">
  <always_on>true</always_on>
  <update_rate>10</update_rate>
  <ray>
    <scan>
      <horizontal>
        <samples>360</samples>
        <resolution>1</resolution>
        <min_angle>-3.14159</min_angle> <!-- -π -->
        <max_angle>3.14159</max_angle>   <!-- π -->
      </horizontal>
    </scan>
    <range>
      <min>0.1</min>
      <max>10.0</max>
      <resolution>0.01</resolution>
    </range>
  </ray>
  <plugin name="laser_scan" filename="libgazebo_ros_ray_sensor.so">
    <ros>
      <namespace>/laser</namespace>
      <remapping>~/out:=scan</remapping>
    </ros>
    <output_type>sensor_msgs/LaserScan</output_type>
  </plugin>
</sensor>
```

## Adding Sensors to URDF

Sensors can be added to URDF using Gazebo-specific tags:

```xml
<!-- In your URDF file -->
<link name="camera_link">
  <inertial>
    <mass value="0.1"/>
    <origin xyz="0 0 0"/>
    <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
  </inertial>
</link>

<joint name="camera_joint" type="fixed">
  <parent link="head"/>
  <child link="camera_link"/>
  <origin xyz="0.1 0 0" rpy="0 0 0"/>
</joint>

<!-- Gazebo-specific sensor definition -->
<gazebo reference="camera_link">
  <sensor type="camera" name="camera1">
    <update_rate>30.0</update_rate>
    <camera name="head">
      <horizontal_fov>1.3962634</horizontal_fov>
      <image>
        <width>800</width>
        <height>600</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.02</near>
        <far>300</far>
      </clip>
    </camera>
    <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
      <frame_name>camera_link</frame_name>
    </plugin>
  </sensor>
</gazebo>
```

## Sensor Noise and Calibration

### Adding Noise Models

Realistic sensor noise is crucial for robust algorithm development:

```xml
<!-- Camera with noise -->
<camera>
  <noise>
    <type>gaussian</type>
    <mean>0.0</mean>
    <stddev>0.007</stddev>
  </noise>
</camera>

<!-- Lidar with noise -->
<ray>
  <noise>
    <type>gaussian</type>
    <mean>0.0</mean>
    <stddev>0.01</stddev>
  </noise>
</ray>
```

### Calibration Process

#### Intrinsic Calibration
1. **Camera**: Focal length, principal point, distortion coefficients
2. **Lidar**: Range accuracy, angular resolution, alignment errors

#### Extrinsic Calibration
1. **Position**: 3D location relative to robot coordinate frame
2. **Orientation**: Rotation relative to robot coordinate frame
3. **Timing**: Synchronization between different sensors

## Sensor Fusion in Simulation

### Multi-Sensor Integration

For realistic simulation, sensors should be properly coordinated:

```xml
<!-- Example of sensor mounting on a humanoid head -->
<link name="head">
  <!-- Head link definition -->
</link>

<link name="camera_optical_frame">
  <inertial>
    <mass value="0.001"/>
    <origin xyz="0 0 0"/>
    <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
  </inertial>
</link>

<joint name="camera_optical_joint" type="fixed">
  <parent link="head"/>
  <child link="camera_optical_frame"/>
  <origin xyz="0.1 0 0.05" rpy="0 0 0"/>
</joint>

<!-- IMU in the torso -->
<gazebo reference="torso">
  <sensor type="imu" name="torso_imu">
    <!-- IMU configuration -->
  </sensor>
</gazebo>
```

## ROS 2 Sensor Interfaces

### Standard Messages

Gazebo sensors publish standard ROS 2 messages:
- `sensor_msgs/Image` for camera data
- `sensor_msgs/LaserScan` for lidar data
- `sensor_msgs/Imu` for IMU data
- `sensor_msgs/JointState` for joint positions

### Sensor Configuration

Sensors can be configured via ROS 2 parameters:

```python
# Example Python code to configure sensor parameters
import rclpy
from rclpy.node import Node

class SensorConfigNode(Node):
    def __init__(self):
        super().__init__('sensor_config_node')

        # Declare parameters for sensor configuration
        self.declare_parameter('camera_topic', '/camera/image_raw')
        self.declare_parameter('imu_topic', '/imu/data')
        self.declare_parameter('lidar_topic', '/scan')

        # Get parameters
        self.camera_topic = self.get_parameter('camera_topic').value
        self.imu_topic = self.get_parameter('imu_topic').value
        self.lidar_topic = self.get_parameter('lidar_topic').value
```

## Calibration Tools

### Using ROS 2 Calibration Packages

Several ROS 2 packages assist with sensor calibration:

```bash
# Camera calibration
sudo apt install ros-humble-camera-calibration

# IMU calibration
sudo apt install ros-humble-imu-tools

# Robot calibration
sudo apt install ros-humble-robot-calibration
```

### Calibration Workflow

1. **Collect Data**: Gather sensor data in controlled environments
2. **Estimate Parameters**: Use calibration algorithms to estimate parameters
3. **Validate**: Test calibration with new data
4. **Deploy**: Apply calibration to simulation and real robot

## Best Practices

1. **Realistic Noise**: Include appropriate noise models for robust algorithm development
2. **Sensor Placement**: Position sensors as they would be on the real robot
3. **Update Rates**: Match simulation update rates to real sensor capabilities
4. **Validation**: Compare simulated sensor data to real sensor data when available
5. **Documentation**: Keep detailed records of sensor parameters and calibrations
6. **Modularity**: Design sensor configurations to be easily swapped or updated
7. **Performance**: Balance sensor fidelity with simulation performance requirements