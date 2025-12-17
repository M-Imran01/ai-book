---
sidebar_position: 2
---

# Gazebo Physics Simulation

## Overview

Gazebo is a 3D simulation environment that provides realistic physics simulation, high-quality graphics, and convenient programmatic interfaces. It's widely used in robotics research and development for testing algorithms in a safe and controlled environment.

## Installation and Setup

### Installing Gazebo Garden

For Ubuntu 22.04 with ROS 2 Humble:
```bash
sudo apt update
sudo apt install -y ros-humble-gazebo-ros-pkgs
sudo apt install -y gazebo
```

### Environment Setup

Set up the Gazebo environment:
```bash
# Source ROS 2 environment
source /opt/ros/humble/setup.bash

# Set Gazebo paths
export GAZEBO_MODEL_PATH=$GAZEBO_MODEL_PATH:~/.gazebo/models
export GAZEBO_PLUGIN_PATH=$GAZEBO_PLUGIN_PATH:~/.gazebo/plugins
```

## Gazebo Components

### Worlds
World files define the simulation environment, including:
- Physical properties (gravity, atmosphere)
- Static and dynamic objects
- Light sources
- Models and their initial positions
- Physics engine parameters

### Models
Robot and object models are defined in SDF (Simulation Description Format) or can be imported from URDF.

### Plugins
Gazebo plugins provide functionality to interact with the simulation:
- Sensor plugins: camera, lidar, IMU, etc.
- Controller plugins: joint controllers
- ROS 2 interfaces: bridge between Gazebo and ROS 2

## Basic Physics Configuration

### World File Example

Here's a basic world file with physics configuration:

```xml
<?xml version="1.0" ?>
<sdf version="1.7">
  <world name="default">
    <!-- Physics Engine Configuration -->
    <physics type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
      <real_time_update_rate>1000.0</real_time_update_rate>
      <gravity>0 0 -9.8</gravity>
    </physics>

    <!-- Include a ground plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Include the sun -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Add a simple box -->
    <model name="box">
      <pose>0 0 0.5 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box>
              <size>1 1 1</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>1 1 1</size>
            </box>
          </geometry>
        </visual>
        <inertial>
          <mass>1.0</mass>
          <inertia>
            <ixx>0.166667</ixx>
            <ixy>0</ixy>
            <ixz>0</ixz>
            <iyy>0.166667</iyy>
            <iyz>0</iyz>
            <izz>0.166667</izz>
          </inertia>
        </inertial>
      </link>
    </model>
  </world>
</sdf>
```

## Physics Parameters Explained

### Time Step Configuration
- `max_step_size`: Maximum time step for physics updates (smaller = more accurate but slower)
- `real_time_factor`: Target simulation speed relative to real time
- `real_time_update_rate`: Rate at which physics is updated

### Gravity
- Default: `0 0 -9.8` (standard Earth gravity)
- Can be modified for different environments (moon, space, etc.)

## Robot Model Integration

### Loading URDF into Gazebo

To load a URDF robot into Gazebo, you need to convert it to SDF or use the robot_state_publisher with joint_state_publisher:

```bash
# Launch the robot in Gazebo
ros2 launch gazebo_ros gazebo.launch.py world:=/path/to/your/world.sdf

# Spawn the robot
ros2 run gazebo_ros spawn_entity.py -file /path/to/robot.urdf -entity robot_name
```

### URDF to SDF Conversion

For better Gazebo integration, you might want to convert URDF to SDF:

```bash
# Convert URDF to SDF
gz sdf -p /path/to/robot.urdf > /path/to/robot.sdf
```

## Physics Engine Options

### ODE (Open Dynamics Engine)
- Default physics engine
- Good performance for most applications
- Supports contacts, friction, and joint constraints

### Bullet
- More accurate collision detection
- Better for complex contact scenarios
- Can be selected in physics configuration

### DART
- Advanced dynamics and kinematics
- Better for complex articulated systems
- Requires additional installation

## Gazebo ROS 2 Integration

### Required Packages

Install Gazebo ROS 2 packages:
```bash
sudo apt install ros-humble-gazebo-ros-pkgs
sudo apt install ros-humble-gazebo-plugins
```

### ROS 2 Interface

Gazebo provides ROS 2 interfaces for:
- Model spawning and control
- Sensor data publishing
- Joint state feedback
- Physics parameter control

### Launch File Example

```xml
<launch>
  <!-- Start Gazebo with a custom world -->
  <include file="$(find-pkg-share gazebo_ros)/launch/gazebo.launch.py">
    <arg name="world" value="$(find-pkg-share your_package)/worlds/your_world.sdf"/>
    <arg name="gui" value="true"/>
  </include>

  <!-- Spawn robot in Gazebo -->
  <node name="spawn_entity" pkg="gazebo_ros" exec="spawn_entity.py"
        args="-topic robot_description -entity simple_humanoid"/>

  <!-- Robot state publisher -->
  <node name="robot_state_publisher" pkg="robot_state_publisher" exec="robot_state_publisher"
        output="screen">
    <param name="robot_description" value="$(command 'xacro $(find-pkg-share your_package)/urdf/robot.urdf.xacro')"/>
  </node>
</launch>
```

## Performance Optimization

### Reducing Computational Load
- Reduce `max_step_size` only as needed
- Use simpler collision geometries where possible
- Limit the number of contacts calculated
- Adjust update rates based on requirements

### Real-time Performance
- Monitor real-time factor to ensure performance
- Use GPU acceleration when available
- Optimize model complexity
- Consider using OGRE multithreading

## Debugging Tips

1. Check physics parameters if robot behaves unexpectedly
2. Verify inertial properties in URDF/SDF
3. Use Gazebo's built-in visualization tools
4. Monitor joint states and forces through ROS 2
5. Use smaller time steps for more stable simulation

## Best Practices

1. **Realistic Parameters**: Use realistic mass, inertia, and friction values
2. **Collision Geometry**: Use simplified collision geometries for better performance
3. **Testing**: Start with simple models and gradually increase complexity
4. **Validation**: Compare simulation behavior with real-world expectations
5. **Documentation**: Comment complex physics configurations