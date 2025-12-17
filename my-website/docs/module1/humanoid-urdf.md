---
sidebar_position: 4
---

# Humanoid URDF Setup and Validation

## Overview

URDF (Unified Robot Description Format) is an XML format used in ROS to describe robot models. For humanoid robots, URDF defines the physical structure, joints, and properties that enable simulation and control.

## URDF Structure for Humanoid Robots

A humanoid URDF typically includes:
- A base/root link
- Links for each body part (head, torso, arms, legs)
- Joints connecting the links
- Inertial properties
- Visual and collision properties
- Transmission definitions for actuators

## Basic Humanoid URDF Example

Here's a simplified example of a humanoid robot URDF:

```xml
<?xml version="1.0"?>
<robot name="simple_humanoid">
  <!-- Base/Root Link -->
  <link name="base_link">
    <inertial>
      <mass value="10.0"/>
      <origin xyz="0 0 0.5"/>
      <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
    </inertial>
    <visual>
      <origin xyz="0 0 0.5"/>
      <geometry>
        <box size="0.3 0.3 1.0"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <origin xyz="0 0 0.5"/>
      <geometry>
        <box size="0.3 0.3 1.0"/>
      </geometry>
    </collision>
  </link>

  <!-- Head -->
  <link name="head">
    <inertial>
      <mass value="2.0"/>
      <origin xyz="0 0 0"/>
      <inertia ixx="0.1" ixy="0.0" ixz="0.0" iyy="0.1" iyz="0.0" izz="0.1"/>
    </inertial>
    <visual>
      <origin xyz="0 0 0"/>
      <geometry>
        <sphere radius="0.15"/>
      </geometry>
      <material name="white">
        <color rgba="1 1 1 1"/>
      </material>
    </visual>
    <collision>
      <origin xyz="0 0 0"/>
      <geometry>
        <sphere radius="0.15"/>
      </geometry>
    </collision>
  </link>

  <!-- Neck Joint -->
  <joint name="neck_joint" type="revolute">
    <parent link="base_link"/>
    <child link="head"/>
    <origin xyz="0.0 0.0 1.0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100.0" velocity="1.0"/>
  </joint>

  <!-- Left Arm -->
  <link name="left_upper_arm">
    <inertial>
      <mass value="1.0"/>
      <origin xyz="0 0 -0.15"/>
      <inertia ixx="0.05" ixy="0.0" ixz="0.0" iyy="0.05" iyz="0.0" izz="0.01"/>
    </inertial>
    <visual>
      <origin xyz="0 0 -0.15"/>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <material name="gray">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
    <collision>
      <origin xyz="0 0 -0.15"/>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
    </collision>
  </link>

  <!-- Left Shoulder Joint -->
  <joint name="left_shoulder_joint" type="revolute">
    <parent link="base_link"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.2 0.0 0.6"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100.0" velocity="1.0"/>
  </joint>
</robot>
```

## URDF Elements Explained

### Links
- `<link>`: Defines a rigid body
- Contains inertial, visual, and collision properties
- Each link represents a physical part of the robot

### Joints
- `<joint>`: Defines connection between two links
- Types: fixed, revolute, continuous, prismatic, floating, planar
- Specifies motion constraints and limits

### Inertial Properties
- Mass and center of mass
- Moment of inertia tensor
- Critical for physics simulation

### Visual Properties
- Geometry (mesh, box, cylinder, sphere)
- Materials and colors
- How the robot appears in simulation

### Collision Properties
- Collision geometry
- Used for physics simulation and collision detection
- May differ from visual geometry for efficiency

## Creating a Complete Humanoid URDF

For a full humanoid, you'll typically need:

### Body Links
- base_link (torso)
- head
- left/right upper arm, lower arm, hand
- left/right upper leg, lower leg, foot
- spine segments (optional, for more realistic motion)

### Joint Definitions
- Neck joint (head to torso)
- Shoulder joints (arms to torso)
- Elbow joints (upper to lower arms)
- Wrist joints (lower arms to hands)
- Hip joints (legs to torso)
- Knee joints (upper to lower legs)
- Ankle joints (lower legs to feet)

## URDF Visualization and Validation

### URDF Visualization in RViz2

Once you have your URDF model, you can visualize it in RViz2 to verify the structure and joint relationships:

```bash
# Launch RViz2 with robot state publisher
ros2 launch urdf_tutorial display.launch.py model:=/path/to/your/robot.urdf

# Or launch robot state publisher separately
ros2 run robot_state_publisher robot_state_publisher --ros-args -p robot_description:='$(cat /path/to/robot.urdf)'

# Then launch RViz2
ros2 run rviz2 rviz2
```

In RViz2, add a RobotModel display and set the Robot Description parameter to "robot_description" to visualize your robot.

### URDF Validation Tools

#### Using check_urdf
```bash
# Install the tool if not already installed
sudo apt install ros-humble-urdf-tutorial

# Check your URDF file
check_urdf /path/to/your/robot.urdf

# This will output the robot structure, joint information, and any errors
```

#### Using pybullet for validation
You can also validate URDF models using PyBullet for physics simulation:
```python
import pybullet as p
import pybullet_data

# Connect to physics server
p.connect(p.DIRECT)  # or p.GUI for visualization
p.setAdditionalSearchPath(pybullet_data.getDataPath())

# Load URDF
robot_id = p.loadURDF("/path/to/your/robot.urdf")

# Get information about the robot
num_joints = p.getNumJoints(robot_id)
for i in range(num_joints):
    joint_info = p.getJointInfo(robot_id, i)
    print(f"Joint {i}: {joint_info[1]}")

p.disconnect()
```

### Xacro for Complex Humanoid URDF

Xacro (XML Macros) is essential for managing complex humanoid URDFs by reducing redundancy and enabling parameterization:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="advanced_humanoid">
  <!-- Properties -->
  <xacro:property name="M_PI" value="3.1415926535897931" />
  <xacro:property name="base_mass" value="10.0" />
  <xacro:property name="arm_mass" value="1.0" />
  <xacro:property name="leg_mass" value="2.0" />

  <!-- Materials -->
  <material name="blue">
    <color rgba="0 0 1 1"/>
  </material>
  <material name="white">
    <color rgba="1 1 1 1"/>
  </material>
  <material name="gray">
    <color rgba="0.5 0.5 0.5 1"/>
  </material>

  <!-- Macro for creating symmetrical limbs -->
  <xacro:macro name="limb" params="name parent reflect:=1">
    <joint name="${name}_shoulder_joint" type="revolute">
      <parent link="${parent}"/>
      <child link="${name}_upper"/>
      <origin xyz="${0.2 * reflect} 0 0.2"/>
      <axis xyz="0 1 0"/>
      <limit lower="${-M_PI/2}" upper="${M_PI/2}" effort="100.0" velocity="1.0"/>
    </joint>

    <link name="${name}_upper">
      <inertial>
        <mass value="${arm_mass}"/>
        <origin xyz="0 0 -0.15"/>
        <inertia ixx="0.05" ixy="0.0" ixz="0.0" iyy="0.05" iyz="0.0" izz="0.01"/>
      </inertial>
      <visual>
        <origin xyz="0 0 -0.15"/>
        <geometry>
          <cylinder length="0.3" radius="0.05"/>
        </geometry>
        <material name="gray"/>
      </visual>
      <collision>
        <origin xyz="0 0 -0.15"/>
        <geometry>
          <cylinder length="0.3" radius="0.05"/>
        </geometry>
      </collision>
    </link>

    <joint name="${name}_elbow_joint" type="revolute">
      <parent link="${name}_upper"/>
      <child link="${name}_lower"/>
      <origin xyz="0 0 -0.3"/>
      <axis xyz="0 1 0"/>
      <limit lower="0" upper="${M_PI}" effort="100.0" velocity="1.0"/>
    </joint>

    <link name="${name}_lower">
      <inertial>
        <mass value="${arm_mass * 0.8}"/>
        <origin xyz="0 0 -0.1"/>
        <inertia ixx="0.03" ixy="0.0" ixz="0.0" iyy="0.03" iyz="0.0" izz="0.008"/>
      </inertial>
      <visual>
        <origin xyz="0 0 -0.1"/>
        <geometry>
          <cylinder length="0.2" radius="0.04"/>
        </geometry>
        <material name="gray"/>
      </visual>
      <collision>
        <origin xyz="0 0 -0.1"/>
        <geometry>
          <cylinder length="0.2" radius="0.04"/>
        </geometry>
      </collision>
    </link>
  </xacro:macro>

  <!-- Robot structure -->
  <link name="base_link">
    <inertial>
      <mass value="${base_mass}"/>
      <origin xyz="0 0 0.5"/>
      <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
    </inertial>
    <visual>
      <origin xyz="0 0 0.5"/>
      <geometry>
        <box size="0.3 0.3 1.0"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0 0 0.5"/>
      <geometry>
        <box size="0.3 0.3 1.0"/>
      </geometry>
    </collision>
  </link>

  <!-- Use macros for symmetrical limbs -->
  <xacro:limb name="left_arm" parent="base_link" reflect="1"/>
  <xacro:limb name="right_arm" parent="base_link" reflect="-1"/>
</robot>
```

### Converting Xacro to URDF
```bash
# Convert xacro to urdf
xacro input.xacro > output.urdf

# Or directly use with robot state publisher
ros2 run robot_state_publisher robot_state_publisher --ros-args -p robot_description:='$(xacro /path/to/robot.xacro)'
```

## Loading URDF in ROS 2

### Robot State Publisher
The robot_state_publisher node is responsible for publishing the joint states and robot description to the TF tree:

```bash
# Using URDF file directly
ros2 run robot_state_publisher robot_state_publisher --ros-args -p robot_description:='$(cat /path/to/robot.urdf)'

# Using Xacro file
ros2 run robot_state_publisher robot_state_publisher --ros-args -p robot_description:='$(xacro /path/to/robot.xacro)'
```

### Launch File Example
```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import Command, LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare

def generate_launch_description():
    # Declare arguments
    urdf_model_path = LaunchConfiguration('urdf_model', default='urdf/humanoid.xacro')

    # Get robot description from xacro file
    robot_description_content = Command([
        'xacro ',
        PathJoinSubstitution([FindPackageShare('humanoid_description'), 'urdf', 'humanoid.xacro'])
    ])

    # Robot state publisher node
    robot_state_publisher = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        parameters=[{
            'robot_description': robot_description_content,
            'use_sim_time': True
        }],
        output='screen'
    )

    return LaunchDescription([
        robot_state_publisher
    ])
```

### Joint State Publisher
For visualization purposes, you may also need the joint_state_publisher to provide joint positions:

```bash
# Publish static joint states (useful for fixed joints)
ros2 run joint_state_publisher joint_state_publisher --ros-args -p use_gui:=false

# Or with GUI for manual joint control
ros2 run joint_state_publisher joint_state_publisher --ros-args -p use_gui:=true
```

## Advanced URDF Features for Humanoid Robots

### Transmission Elements
For controlling the robot's joints, you need to define transmission elements:

```xml
<!-- Transmission for a joint -->
<transmission name="left_elbow_trans">
  <type>transmission_interface/SimpleTransmission</type>
  <joint name="left_elbow_joint">
    <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
  </joint>
  <actuator name="left_elbow_motor">
    <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
    <mechanicalReduction>1</mechanicalReduction>
  </actuator>
</transmission>
```

### Gazebo-Specific Elements
For simulation in Gazebo, you can add Gazebo-specific elements:

```xml
<!-- Gazebo material -->
<gazebo reference="base_link">
  <material>Gazebo/Blue</material>
</gazebo>

<!-- Gazebo plugin for ros control -->
<gazebo>
  <plugin name="gazebo_ros_control" filename="libgazebo_ros_control.so">
    <robotNamespace>/humanoid</robotNamespace>
  </plugin>
</gazebo>
```

## URDF Best Practices for Humanoid Robots

1. **Mass and Inertia**: Use CAD software to calculate accurate inertial properties, or use online calculators for basic shapes
2. **Joint Limits**: Set realistic joint limits based on human anatomy or robot hardware specifications
3. **Collision vs Visual**: Use simpler geometries for collision detection to improve simulation performance
4. **Xacro Usage**: Leverage Xacro macros for symmetrical parts like arms and legs
5. **Naming Conventions**: Use consistent naming (e.g., left_arm_joint, right_arm_joint) for easier scripting
6. **Documentation**: Comment complex URDF files to explain design decisions
7. **Testing**: Validate URDF with check_urdf before simulation and test in RViz2
8. **Scale**: Ensure all dimensions are in meters as per ROS standards
9. **Origin Consistency**: Maintain consistent coordinate frame conventions throughout the model
10. **Mesh Files**: For complex geometries, use mesh files (STL, DAE, OBJ) instead of primitive shapes

## Troubleshooting Common URDF Issues

### Common Errors and Solutions
- **"No link elements found"**: Check that all joint parent/child links exist
- **"Invalid XML"**: Validate XML syntax and ensure proper closing tags
- **"Inertia matrix not positive definite"**: Ensure all inertia values are positive and satisfy the triangle inequality
- **"Joint not connected to base"**: Verify the kinematic chain connects all parts to the base link
- **"Visual/collision elements not showing"**: Check that origin and geometry elements are properly defined

### Validation Commands
```bash
# Check URDF syntax
check_urdf /path/to/robot.urdf

# Check for common issues
urdf_to_graphiz /path/to/robot.urdf  # Creates graphviz visualization of the kinematic tree

# View the kinematic tree
ls /tmp/robot_*.ps  # Check for generated postscript files
```