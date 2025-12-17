---
sidebar_position: 2
---

# ROS 2 Concepts and Architecture

## Overview

ROS 2 (Robot Operating System 2) is a flexible framework for writing robot software. It's a collection of tools, libraries, and conventions that aim to simplify the task of creating complex and robust robot behavior across a wide variety of robot platforms.

## Key Concepts

### Nodes
Nodes are processes that perform computation. In ROS 2, nodes are written in various programming languages and can be run on different machines. Each node can publish to or subscribe to multiple topics.

<div class="lab-exercise">

### Lab Exercise: Creating Your First Node
Let's create a simple ROS 2 node using Python:

```python
import rclpy
from rclpy.node import Node

class MinimalNode(Node):
    def __init__(self):
        super().__init__('minimal_node')
        self.get_logger().info('Minimal node started')

def main(args=None):
    rclpy.init(args=args)
    node = MinimalNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

To run this node:
1. Create a new package: `ros2 pkg create --build-type ament_python my_robot_nodes`
2. Save the code in `my_robot_nodes/my_robot_nodes/minimal_node.py`
3. Make it executable: `chmod +x my_robot_nodes/my_robot_nodes/minimal_node.py`
4. Build and run: `ros2 run my_robot_nodes minimal_node`

</div>

### Topics and Messages
Topics are named buses over which nodes exchange messages. Messages are the data packets sent from publishers to subscribers over topics. Topics enable asynchronous communication between nodes.

<div class="callout-hint">

### Hint: Topic Communication
In topic-based communication, publishers and subscribers are decoupled in time and space. This means:
- Publishers don't know who subscribes to their topics
- Subscribers don't know who publishes to their topics
- Communication continues even if one node is temporarily unavailable
- Multiple nodes can publish to or subscribe from the same topic

</div>

#### Publisher Example
```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class MinimalPublisher(Node):
    def __init__(self):
        super().__init__('minimal_publisher')
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1
```

#### Subscriber Example
```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class MinimalSubscriber(Node):
    def __init__(self):
        super().__init__('minimal_subscriber')
        self.subscription = self.create_subscription(
            String,
            'topic',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info(f'I heard: "{msg.data}"')
```

### Services
Services provide a request/response communication pattern. A service client sends a request message to a service server, which processes the request and sends back a response.

<div class="lab-exercise">

### Lab Exercise: Creating a Service Server and Client
**Service Definition (add_two_ints.srv):**
```
int64 a
int64 b
---
int64 sum
```

**Service Server:**
```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalService(Node):
    def __init__(self):
        super().__init__('minimal_service')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'Returning {request.a} + {request.b} = {response.sum}')
        return response
```

**Service Client:**
```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalClient(Node):
    def __init__(self):
        super().__init__('minimal_client')
        self.cli = self.create_client(AddTwoInts, 'add_two_ints')
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')
        self.req = AddTwoInts.Request()

    def send_request(self, a, b):
        self.req.a = a
        self.req.b = b
        self.future = self.cli.call_async(self.req)
        rclpy.spin_until_future_complete(self, self.future)
        return self.future.result()
```

</div>

### Actions
Actions are similar to services but designed for long-running tasks. They provide feedback during execution and can be canceled or preempted.

Actions have three parts:
- **Goal**: Request to perform an action with specific parameters
- **Feedback**: Continuous updates on action progress
- **Result**: Final outcome of the action execution

<div class="lab-exercise">

### Lab Exercise: Creating an Action Server and Client
**Action Definition (Fibonacci.action):**
```
int32 order
---
int32[] sequence
---
int32[] partial_sequence
```

**Action Server:**
```python
from rclpy.action import ActionServer
from rclpy.node import Node
from example_interfaces.action import Fibonacci

class MinimalActionServer(Node):
    def __init__(self):
        super().__init__('minimal_action_server')
        self._action_server = ActionServer(
            self,
            Fibonacci,
            'fibonacci',
            self.execute_callback)

    def execute_callback(self, goal_handle):
        self.get_logger().info('Executing goal...')

        feedback_msg = Fibonacci.Feedback()
        feedback_msg.partial_sequence = [0, 1]

        for i in range(1, goal_handle.request.order):
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                self.get_logger().info('Goal canceled')
                return Fibonacci.Result()

            feedback_msg.partial_sequence.append(
                feedback_msg.partial_sequence[i] + feedback_msg.partial_sequence[i-1])

            goal_handle.publish_feedback(feedback_msg)
            time.sleep(1)

        goal_handle.succeed()
        result = Fibonacci.Result()
        result.sequence = feedback_msg.partial_sequence
        self.get_logger().info(f'Result: {result.sequence}')

        return result
```

</div>

### Packages
Packages are the basic building blocks of ROS 2. They contain libraries, executables, configuration files, and other resources needed for robot applications.

## Architecture

### DDS (Data Distribution Service)
ROS 2 uses DDS as its middleware. DDS provides the underlying communication infrastructure that enables nodes to discover each other and exchange messages, services, and actions.

### Client Libraries
ROS 2 provides client libraries for different programming languages:
- rclcpp for C++
- rclpy for Python
- rcljava for Java
- rclnodejs for Node.js

### Launch Files
Launch files allow you to start multiple nodes with a single command, along with their configurations and parameters.

## Communication Patterns

### Publisher/Subscriber (Topics)
Asynchronous, many-to-many communication pattern where publishers send messages to topics and subscribers receive messages from topics.

<div class="callout-warning">

### Important: Quality of Service (QoS)
When working with topics, pay attention to Quality of Service settings which control:
- **Reliability**: Whether messages are delivered reliably or best-effort
- **Durability**: Whether late-joining subscribers get old messages
- **History**: How many messages to store
- **Depth**: Size of the message queue

Example QoS configuration:
```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, HistoryPolicy

qos_profile = QoSProfile(
    depth=10,
    reliability=ReliabilityPolicy.RELIABLE,
    history=HistoryPolicy.KEEP_LAST
)
publisher = self.create_publisher(String, 'topic', qos_profile)
```

</div>

### Client/Server (Services)
Synchronous, one-to-one communication pattern where clients send requests to servers and receive responses.

### Action Client/Server (Actions)
Asynchronous, one-to-one communication pattern for long-running tasks with feedback and goal management.

## ROS 2 Tools

### Command Line Tools
- `ros2 run`: Run a node
- `ros2 topic`: View and interact with topics
- `ros2 service`: View and interact with services
- `ros2 action`: View and interact with actions
- `ros2 launch`: Launch multiple nodes at once
- `ros2 bag`: Record and replay data

#### Useful Commands:
- `ros2 topic list`: List all active topics
- `ros2 topic echo <topic_name>`: Print messages from a topic
- `ros2 topic pub <topic_name> <msg_type> <args>`: Publish to a topic
- `ros2 node list`: List all active nodes
- `ros2 node info <node_name>`: Get information about a specific node

## Launch Files

Launch files allow you to start multiple nodes with a single command, along with their configurations and parameters. They are essential for managing complex robotic systems with multiple interconnected components.

### Python Launch Files

ROS 2 uses Python-based launch files that provide a powerful and flexible way to define complex launch scenarios:

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        # Declare launch arguments
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation clock if true'),

        # Launch a simple node
        Node(
            package='turtlesim',
            executable='turtlesim_node',
            name='sim',
            parameters=[
                {'use_sim_time': LaunchConfiguration('use_sim_time')}
            ],
            output='screen'
        ),

        # Launch another node with remappings
        Node(
            package='turtlesim',
            executable='draw_square',
            name='draw_square',
            remappings=[
                ('/turtle1/cmd_vel', '/cmd_vel')
            ]
        )
    ])
```

### YAML Launch Files

You can also use YAML files for launch configurations:

```yaml
launch:
  - node:
      pkg: "turtlesim"
      exec: "turtlesim_node"
      name: "turtlesim"
      parameters:
        - {use_sim_time: false}
      output: "screen"
  - node:
      pkg: "turtlesim"
      exec: "turtle_teleop_key"
      name: "teleop"
      parameters:
        - {use_sim_time: false}
      output: "screen"
```

<div class="lab-exercise">

### Lab Exercise: Creating a Launch File for Humanoid Robot

Create a launch file that starts multiple nodes for a humanoid robot:

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory

def generate_launch_description():
    # Declare launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='false')
    robot_name = LaunchConfiguration('robot_name', default='humanoid_robot')

    # Get package directories
    robot_description_path = PathJoinSubstitution([
        get_package_share_directory('humanoid_description'),
        'urdf',
        'humanoid.urdf.xacro'
    ])

    return LaunchDescription([
        # Declare launch arguments
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation clock if true'),
        DeclareLaunchArgument(
            'robot_name',
            default_value='humanoid_robot',
            description='Name of the robot'),

        # Robot state publisher
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            parameters=[
                {'use_sim_time': use_sim_time},
                {'robot_description': robot_description_path}
            ],
            output='screen'
        ),

        # Joint state publisher
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            parameters=[
                {'use_sim_time': use_sim_time}
            ],
            output='screen'
        ),

        # Humanoid controller manager
        Node(
            package='controller_manager',
            executable='ros2_control_node',
            parameters=[
                robot_description_path,
                {'use_sim_time': use_sim_time}
            ],
            output='screen'
        )
    ])
```

To launch this file:
```bash
ros2 launch humanoid_bringup humanoid_robot.launch.py
```

</div>

## Parameter Management

Parameters in ROS 2 provide a way to configure nodes at runtime. They can be set through launch files, command line arguments, or parameter files.

### Parameter Files

Parameters can be stored in YAML files:

```yaml
/**:
  ros__parameters:
    use_sim_time: false
    publish_frequency: 50.0

/robot_state_publisher:
  ros__parameters:
    use_tf_static: true
    ignore_timestamp: false

/joint_state_publisher:
  ros__parameters:
    rate: 50
    source_list: ["joint_states"]
```

### Setting Parameters in Code

```python
import rclpy
from rclpy.node import Node

class ParameterNode(Node):
    def __init__(self):
        super().__init__('parameter_node')

        # Declare parameters with default values
        self.declare_parameter('robot_name', 'default_robot')
        self.declare_parameter('control_rate', 50)
        self.declare_parameter('safety_limits', [1.0, 1.0, 1.0])

        # Get parameter values
        self.robot_name = self.get_parameter('robot_name').value
        self.control_rate = self.get_parameter('control_rate').value
        self.safety_limits = self.get_parameter('safety_limits').value

        # Add parameter callback for dynamic reconfiguration
        self.add_on_set_parameters_callback(self.parameter_callback)

    def parameter_callback(self, params):
        for param in params:
            if param.name == 'control_rate' and param.type_ == Parameter.Type.INTEGER:
                self.control_rate = param.value
                self.get_logger().info(f'Control rate changed to {self.control_rate}')
        return SetParametersResult(successful=True)
```

## Debugging and Monitoring Techniques

Effective debugging and monitoring are crucial for developing and maintaining complex robotic systems. ROS 2 provides several tools and techniques to help you understand and troubleshoot your robot's behavior.

### Logging

ROS 2 provides a standardized logging interface with different severity levels:

```python
import rclpy
from rclpy.node import Node

class LoggingNode(Node):
    def __init__(self):
        super().__init__('logging_node')

        # Different logging levels
        self.get_logger().debug('Debug message - detailed information for diagnosing problems')
        self.get_logger().info('Info message - general information about program execution')
        self.get_logger().warn('Warning message - something unexpected happened but system continues')
        self.get_logger().error('Error message - a serious problem occurred')
        self.get_logger().fatal('Fatal message - a very serious error occurred')
```

### Command Line Debugging Tools

ROS 2 provides several command-line tools for debugging:

#### ros2 topic
```bash
# List all topics
ros2 topic list

# Echo messages from a topic
ros2 topic echo /topic_name std_msgs/msg/String

# Get information about a topic
ros2 topic info /topic_name

# Publish to a topic directly from command line
ros2 topic pub /topic_name std_msgs/msg/String "data: 'Hello World'"
```

#### ros2 node
```bash
# List all nodes
ros2 node list

# Get information about a specific node
ros2 node info /node_name

# Get detailed information including publishers, subscribers, services, etc.
ros2 node info /robot_state_publisher
```

#### ros2 service
```bash
# List all services
ros2 service list

# Call a service from command line
ros2 service call /service_name service_package/srv/ServiceType "request_data: value"

# Get information about a service
ros2 service info /service_name
```

#### ros2 action
```bash
# List all actions
ros2 action list

# Send a goal to an action server
ros2 action send_goal /action_name action_package/action/ActionType "goal_data: value"
```

### Visualization Tools

#### rqt
rqt is a Qt-based framework for GUI plugins in ROS. It provides many useful tools for debugging:

- **rqt_graph**: Visualize the node graph
- **rqt_plot**: Plot numerical values over time
- **rqt_console**: View log messages
- **rqt_bag**: Record and replay messages
- **rqt_reconfigure**: Dynamically reconfigure node parameters

```bash
# Launch rqt
rqt

# Launch specific plugins
rqt_graph
rqt_console
```

#### rviz2
RViz2 is the 3D visualization tool for ROS 2, essential for visualizing robot state, sensor data, and planning results:

```bash
# Launch RViz2
rviz2

# Launch with a specific configuration file
rviz2 -d /path/to/config.rviz
```

### Advanced Debugging Techniques

#### Remote Debugging
For debugging nodes running on remote robots or embedded systems:

```python
import pdb
import sys

def some_function():
    # Set a breakpoint
    pdb.set_trace()
    # Your code here
```

#### Performance Monitoring
Monitor node performance and resource usage:

```bash
# Monitor CPU and memory usage of ROS nodes
htop
# or
top

# Monitor network traffic
iftop
# or
nethogs
```

#### Bag Files for Data Recording
Record and replay data for offline analysis:

```bash
# Record all topics
ros2 bag record -a

# Record specific topics
ros2 bag record /joint_states /tf /imu/data

# Record with compression
ros2 bag record --compression-mode file --compression-format zstd /topic_name

# Play back recorded data
ros2 bag play /path/to/bag_file
```

<div class="callout-warning">

### Important: Debugging Best Practices
1. **Use appropriate log levels**: Don't flood the console with debug messages in production
2. **Parameterize debug output**: Use parameters to control debugging behavior
3. **Clean up after debugging**: Remove temporary debug code before deployment
4. **Document your debugging process**: Keep notes on common issues and solutions
5. **Use simulation first**: Test and debug in simulation before running on real hardware

</div>

## Practical Examples and Use Cases

ROS 2 is used in a wide variety of robotic applications. Here are some practical examples and use cases relevant to humanoid robotics:

### Humanoid Robot Control Architecture

A typical humanoid robot control system uses multiple ROS 2 nodes working together:

<div class="robotics-diagram">

```
                    ROS 2 Communication Architecture
                              |
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   ┌────▼────┐          ┌─────▼─────┐        ┌─────▼─────┐
   │Sensors  │          │Perception │        │Planning   │
   │         │          │           │        │           │
   │- IMU    │◄─────────┤- Object   │        │- Path     │
   │- Cameras│          │  Detection│◄───────┤  Planning │
   │- Joint  │          │- SLAM     │        │- Behavior │
   │  Encoders│         │- Tracking │        │  Planning │
   └────┬────┘          └─────┬─────┘        └─────┬─────┘
        │                     │                     │
        │              ┌──────▼──────┐              │
        │              │             │              │
        │              │  ROS 2      │              │
        │              │  Middleware │              │
        │              │  (DDS)      │              │
        │              │             │              │
        └──────────────►             ◄──────────────┘
                       │             │
                   ┌───┴─────┬───────┴───┐
                   │         │           │
              ┌────▼────┐   │      ┌────▼────┐
              │Control  │   │      │Actuators│
              │         │   │      │         │
              │- Joint  │   │      │- Motors │
              │  Control│   │      │- Servos │
              │- Trajec-│   │      │- Grips  │
              │  tory   │   │      │         │
              │- Imped- │   │      │         │
              │  ance   │   │      │         │
              └─────────┘   │      └─────────┘
                          ┌─▼─┐
                          │HMI│
                          │   │
                          │- Voice I/O
                          │- Touch Screen
                          │- Buttons
                          └───┘
```

**ROS 2 Communication Flow:**
1. **Sensors** publish data (joint states, camera feeds, IMU data)
2. **Perception nodes** process sensor data to understand the environment
3. **Planning nodes** determine what actions to take
4. **Control nodes** execute planned actions by commanding actuators
5. **HMI (Human-Machine Interface)** allows user interaction

</div>

### Communication Patterns Visualization

<div class="robotics-diagram">

**Publisher/Subscriber (Topics) Pattern:**
```
Node A (Publisher)      Topic Channel       Node B (Subscriber)
     │                        │                    │
     │   ┌──────────────┐     │   ┌──────────────┐ │
     │   │Publish Msg   │─────┼──▶│Subscribe to  │ │
     │   │to /topic     │     │   │/topic        │ │
     │   └──────────────┘     │   └──────────────┘ │
     │                        │                    │
     │   ┌──────────────┐     │   ┌──────────────┐ │
     └──▶│Msg: JointState│     │   │Process:      │ │
         │position: 1.5 │     │   │Update UI     │ │
         │velocity: 0.2 │     │   │Log data      │ │
         └──────────────┘     │   └──────────────┘ │
                              │                    │
         Multiple publishers  │  Multiple          │
         can send to same    │  subscribers can   │
         topic               │  listen to same    │
                             │  topic             │
```

**Client/Server (Services) Pattern:**
```
Client Node                    Service Server Node
     │                              │
     │   Request: AddTwoInts        │
     │   a=5, b=3                 │
     ├─────────────────────────────►│
     │                              │   Process request
     │                              │   Compute result
     │                              │   result = 8
     │   Response: AddTwoInts       │
     │   sum=8                      │
     │◄─────────────────────────────┤
     │                              │
```

**Action Client/Server Pattern:**
```
Action Client                    Action Server
     │                                 │
     │   Goal: Move to (x=2, y=3)      │
     ├────────────────────────────────►│
     │                                 │   Start processing
     │   Feedback: 25% complete        │
     │◄────────────────────────────────┤
     │                                 │   Continue processing
     │   Feedback: 50% complete        │
     │◄────────────────────────────────┤
     │                                 │   Continue processing
     │   Feedback: 75% complete        │
     │◄────────────────────────────────┤
     │                                 │   Complete task
     │   Result: Success               │
     │◄────────────────────────────────┤
     │                                 │
```

</div>

### Example: Humanoid Walking Controller

Here's a complete example of a humanoid walking controller node:

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
from std_msgs.msg import Bool
import numpy as np

class HumanoidWalkingController(Node):
    def __init__(self):
        super().__init__('humanoid_walking_controller')

        # Publishers and subscribers
        self.joint_trajectory_pub = self.create_publisher(
            JointTrajectory, '/joint_trajectory_controller/joint_trajectory', 10)
        self.joint_state_sub = self.create_subscription(
            JointState, '/joint_states', self.joint_state_callback, 10)
        self.start_walking_sub = self.create_subscription(
            Bool, '/start_walking', self.start_walking_callback, 10)

        # Timer for walking control
        self.timer = self.create_timer(0.02, self.walk_step)  # 50 Hz

        # Walking state
        self.is_walking = False
        self.joint_states = JointState()
        self.step_counter = 0

        # Walking parameters
        self.step_height = 0.05  # meters
        self.step_length = 0.3   # meters
        self.step_duration = 1.0  # seconds

    def joint_state_callback(self, msg):
        self.joint_states = msg

    def start_walking_callback(self, msg):
        self.is_walking = msg.data
        if self.is_walking:
            self.get_logger().info('Starting to walk')
            self.step_counter = 0
        else:
            self.get_logger().info('Stopping walk')

    def walk_step(self):
        if not self.is_walking:
            return

        # Generate walking pattern based on step counter
        t = (self.step_counter * 0.02) % self.step_duration  # Time within step cycle
        phase = t / self.step_duration  # Normalized phase (0 to 1)

        # Calculate joint positions for walking pattern
        joint_trajectory = JointTrajectory()
        joint_trajectory.joint_names = [
            'left_hip_joint', 'left_knee_joint', 'left_ankle_joint',
            'right_hip_joint', 'right_knee_joint', 'right_ankle_joint'
        ]

        # Create trajectory point
        point = JointTrajectoryPoint()

        # Simple walking gait - in practice, this would use inverse kinematics
        left_hip = np.sin(phase * 2 * np.pi) * 0.1
        left_knee = np.sin(phase * 2 * np.pi + np.pi) * 0.1
        left_ankle = np.sin(phase * 2 * np.pi) * 0.05

        right_hip = np.sin(phase * 2 * np.pi + np.pi) * 0.1
        right_knee = np.sin(phase * 2 * np.pi) * 0.1
        right_ankle = np.sin(phase * 2 * np.pi + np.pi) * 0.05

        point.positions = [left_hip, left_knee, left_ankle,
                          right_hip, right_knee, right_ankle]
        point.time_from_start.sec = 0
        point.time_from_start.nanosec = 20000000  # 20ms

        joint_trajectory.points = [point]

        # Publish trajectory
        self.joint_trajectory_pub.publish(joint_trajectory)
        self.step_counter += 1

def main(args=None):
    rclpy.init(args=args)
    controller = HumanoidWalkingController()

    try:
        rclpy.spin(controller)
    except KeyboardInterrupt:
        pass
    finally:
        controller.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Example: Multi-Robot Coordination

ROS 2's DDS middleware enables seamless multi-robot coordination:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import PoseStamped
import json

class MultiRobotCoordinator(Node):
    def __init__(self):
        super().__init__('multi_robot_coordinator')

        # Robot ID (passed as parameter)
        self.declare_parameter('robot_id', 'robot_0')
        self.robot_id = self.get_parameter('robot_id').value

        # Publishers and subscribers
        self.coordination_pub = self.create_publisher(
            String, '/coordination_topic', 10)
        self.pose_sub = self.create_subscription(
            PoseStamped, f'/{self.robot_id}/current_pose', self.pose_callback, 10)

        # Timer for coordination updates
        self.timer = self.create_timer(1.0, self.coordinate_robots)

        # Robot positions
        self.robot_positions = {}

    def pose_callback(self, msg):
        self.robot_positions[self.robot_id] = {
            'x': msg.pose.position.x,
            'y': msg.pose.position.y,
            'z': msg.pose.position.z
        }

    def coordinate_robots(self):
        # Share current position with other robots
        coord_msg = String()
        coord_data = {
            'robot_id': self.robot_id,
            'position': self.robot_positions.get(self.robot_id, {}),
            'timestamp': self.get_clock().now().nanoseconds
        }
        coord_msg.data = json.dumps(coord_data)
        self.coordination_pub.publish(coord_msg)

def main(args=None):
    rclpy.init(args=args)
    coordinator = MultiRobotCoordinator()

    try:
        rclpy.spin(coordinator)
    except KeyboardInterrupt:
        pass
    finally:
        coordinator.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Real-World Use Cases

#### 1. Healthcare Robotics
- **Telepresence robots**: Remote patient monitoring and consultation
- **Assistive robots**: Helping elderly or disabled individuals with daily tasks
- **Surgical robots**: Precise surgical assistance with haptic feedback

#### 2. Industrial Applications
- **Collaborative robots**: Working alongside humans in manufacturing
- **Inspection robots**: Monitoring equipment and facilities
- **Logistics robots**: Warehouse automation and material handling

#### 3. Research and Education
- **Human-robot interaction studies**: Understanding how humans and robots can work together
- **Cognitive robotics**: Developing robots with human-like learning capabilities
- **Embodied AI**: AI systems with physical form and interaction capabilities

#### 4. Service Robotics
- **Concierge robots**: Providing information and guidance in public spaces
- **Entertainment robots**: Interactive robots for education and entertainment
- **Personal assistants**: Home robots for household tasks and companionship

<div class="lab-exercise">

### Lab Exercise: Implement a Simple Humanoid Behavior

Create a node that implements a simple behavior for a humanoid robot:

1. **Behavior**: Make the robot wave its arm
2. **Implementation**: Create a node that publishes joint trajectories to make the robot wave
3. **Parameters**: Allow the wave speed and amplitude to be configured
4. **Safety**: Include limits to prevent dangerous movements

**Steps**:
1. Create a new package: `ros2 pkg create --build-type ament_python humanoid_behavior`
2. Create the wave node with the code structure shown above
3. Add parameters for wave amplitude and frequency
4. Implement safety limits for joint positions
5. Test in simulation before running on hardware

</div>

## rclpy Programming Examples and Tutorials

rclpy is the Python client library for ROS 2. It provides a Python API for creating ROS 2 nodes, publishing and subscribing to topics, making service calls, and using actions.

### Basic Node Structure

Every ROS 2 Python node follows the same basic structure:

```python
import rclpy
from rclpy.node import Node

class BasicNode(Node):
    def __init__(self):
        # Initialize the node with a name
        super().__init__('basic_node')

        # Node initialization code goes here
        self.get_logger().info('Basic node initialized')

def main(args=None):
    # Initialize the ROS client library
    rclpy.init(args=args)

    # Create an instance of the node
    node = BasicNode()

    try:
        # Keep the node running until interrupted
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        # Clean up resources
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Publisher Example

Here's a more complete example of a publisher node:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import sys

class TalkerNode(Node):
    def __init__(self):
        super().__init__('talker')

        # Create a publisher
        self.publisher = self.create_publisher(String, 'chatter', 10)

        # Create a timer to publish messages at regular intervals
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)

        # Counter for messages
        self.i = 0

        self.get_logger().info('Talker node started')

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello World: {self.i}'

        # Publish the message
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')

        self.i += 1

def main(args=None):
    rclpy.init(args=args)

    node = TalkerNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        print('Interrupted by user')
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Subscriber Example

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class ListenerNode(Node):
    def __init__(self):
        super().__init__('listener')

        # Create a subscriber
        self.subscription = self.create_subscription(
            String,
            'chatter',
            self.listener_callback,
            10)

        # Prevent unused variable warning
        self.subscription

    def listener_callback(self, msg):
        self.get_logger().info(f'I heard: "{msg.data}"')

def main(args=None):
    rclpy.init(args=args)

    node = ListenerNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Service Client and Server Example

**Service Server:**

```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalService(Node):
    def __init__(self):
        super().__init__('minimal_service')

        # Create a service
        self.srv = self.create_service(
            AddTwoInts,
            'add_two_ints',
            self.add_two_ints_callback)

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'Returning {request.a} + {request.b} = {response.sum}')
        return response

def main(args=None):
    rclpy.init(args=args)

    minimal_service = MinimalService()

    try:
        rclpy.spin(minimal_service)
    except KeyboardInterrupt:
        pass
    finally:
        minimal_service.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Service Client:**

```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalClient(Node):
    def __init__(self):
        super().__init__('minimal_client')

        # Create a client
        self.cli = self.create_client(AddTwoInts, 'add_two_ints')

        # Wait for the service to be available
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')

        self.req = AddTwoInts.Request()

    def send_request(self, a, b):
        self.req.a = a
        self.req.b = b

        # Make an asynchronous service call
        self.future = self.cli.call_async(self.req)
        rclpy.spin_until_future_complete(self, self.future)

        return self.future.result()

def main(args=None):
    rclpy.init(args=args)

    minimal_client = MinimalClient()
    response = minimal_client.send_request(1, 2)

    if response:
        minimal_client.get_logger().info(f'Result: {response.sum}')
    else:
        minimal_client.get_logger().info('Service call failed')

    minimal_client.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Action Client and Server Example

**Action Server:**

```python
from rclpy.action import ActionServer
from rclpy.node import Node
from example_interfaces.action import Fibonacci
import time

class FibonacciActionServer(Node):
    def __init__(self):
        super().__init__('fibonacci_action_server')

        # Create an action server
        self._action_server = ActionServer(
            self,
            Fibonacci,
            'fibonacci',
            self.execute_callback)

    def execute_callback(self, goal_handle):
        self.get_logger().info('Executing goal...')

        # Create feedback and result messages
        feedback_msg = Fibonacci.Feedback()
        feedback_msg.partial_sequence = [0, 1]

        # Execute the goal
        for i in range(1, goal_handle.request.order):
            # Check if the goal has been canceled
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                self.get_logger().info('Goal canceled')
                return Fibonacci.Result()

            # Update feedback
            feedback_msg.partial_sequence.append(
                feedback_msg.partial_sequence[i] + feedback_msg.partial_sequence[i-1])

            # Publish feedback
            goal_handle.publish_feedback(feedback_msg)

            # Sleep to simulate work
            time.sleep(1)

        # Complete the goal
        goal_handle.succeed()
        result = Fibonacci.Result()
        result.sequence = feedback_msg.partial_sequence
        self.get_logger().info(f'Result: {result.sequence}')

        return result

def main(args=None):
    rclpy.init(args=args)

    fibonacci_action_server = FibonacciActionServer()

    try:
        rclpy.spin(fibonacci_action_server)
    except KeyboardInterrupt:
        pass
    finally:
        fibonacci_action_server.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Working with Parameters

```python
import rclpy
from rclpy.node import Node
from rcl_interfaces.msg import ParameterType
from rcl_interfaces.srv import SetParameters, GetParameters, ListParameters

class ParameterNode(Node):
    def __init__(self):
        super().__init__('parameter_node')

        # Declare parameters with default values and descriptions
        self.declare_parameter('robot_name', 'default_robot',
                              'Name of the robot')
        self.declare_parameter('control_rate', 50,
                              'Control loop rate in Hz')
        self.declare_parameter('safety_limits', [1.0, 1.0, 1.0],
                              'Safety limits for joint positions')

        # Access parameter values
        self.robot_name = self.get_parameter('robot_name').value
        self.control_rate = self.get_parameter('control_rate').value
        self.safety_limits = self.get_parameter('safety_limits').value

        self.get_logger().info(f'Robot name: {self.robot_name}')
        self.get_logger().info(f'Control rate: {self.control_rate} Hz')
        self.get_logger().info(f'Safety limits: {self.safety_limits}')

        # Add callback for dynamic parameter changes
        self.add_on_set_parameters_callback(self.parameters_callback)

    def parameters_callback(self, parameters):
        """
        Callback function for handling parameter changes.
        """
        for param in parameters:
            if param.name == 'control_rate' and param.type_ == ParameterType.PARAMETER_INTEGER:
                self.control_rate = param.value
                self.get_logger().info(f'Control rate changed to {self.control_rate} Hz')
            elif param.name == 'robot_name' and param.type_ == ParameterType.PARAMETER_STRING:
                self.robot_name = param.value
                self.get_logger().info(f'Robot name changed to {self.robot_name}')

        # Return success result
        from rcl_interfaces.msg import SetParametersResult
        return SetParametersResult(successful=True)

def main(args=None):
    rclpy.init(args=args)

    node = ParameterNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

<div class="lab-exercise">

### Lab Exercise: Complete rclpy Tutorial

Create a complete ROS 2 application using rclpy that includes:

1. A publisher node that publishes sensor data
2. A subscriber node that processes the sensor data
3. A service server that performs calculations
4. A service client that uses the service
5. Parameter handling for configuration

**Steps**:
1. Create a new ROS 2 package: `ros2 pkg create --build-type ament_python rclpy_tutorial`
2. Create the publisher node (sensor_simulator.py)
3. Create the subscriber node (data_processor.py)
4. Create the service server (math_service.py)
5. Create the service client (math_client.py)
6. Create a launch file to start all nodes
7. Test the complete system

</div>

## Humanoid URDF (Unified Robot Description Format) Setup

URDF (Unified Robot Description Format) is an XML format for representing a robot model. It defines the physical and visual properties of a robot, including its links, joints, and other components. For humanoid robots, URDF is essential for simulation, visualization, and control.

### Basic URDF Structure

A basic URDF file has the following structure:

```xml
<?xml version="1.0"?>
<robot name="humanoid_robot" xmlns:xacro="http://www.ros.org/wiki/xacro">
  <!-- Links: rigid bodies of the robot -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.2 0.1 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.1 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>
    </inertial>
  </link>

  <!-- Joints: connections between links -->
  <joint name="base_to_wheel" type="continuous">
    <parent link="base_link"/>
    <child link="wheel_link"/>
    <origin xyz="0.1 0 0" rpy="0 0 0"/>
    <axis xyz="0 0 1"/>
  </joint>

  <link name="wheel_link">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.02"/>
      </geometry>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.05" length="0.02"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.1"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
    </inertial>
  </link>
</robot>
```

### Humanoid Robot URDF Example

Here's a more complex example of a humanoid robot URDF:

```xml
<?xml version="1.0"?>
<robot name="simple_humanoid" xmlns:xacro="http://www.ros.org/wiki/xacro">
  <!-- Materials -->
  <material name="black">
    <color rgba="0.0 0.0 0.0 1.0"/>
  </material>
  <material name="blue">
    <color rgba="0.0 0.0 0.8 1.0"/>
  </material>
  <material name="green">
    <color rgba="0.0 0.8 0.0 1.0"/>
  </material>
  <material name="grey">
    <color rgba="0.2 0.2 0.2 1.0"/>
  </material>
  <material name="orange">
    <color rgba="1.0 0.423529411765 0.0392156862745 1.0"/>
  </material>
  <material name="brown">
    <color rgba="0.870588235294 0.811764705882 0.764705882353 1.0"/>
  </material>
  <material name="red">
    <color rgba="0.8 0.0 0.0 1.0"/>
  </material>
  <material name="white">
    <color rgba="1.0 1.0 1.0 1.0"/>
  </material>

  <!-- Base link -->
  <link name="base_link">
    <visual>
      <origin xyz="0 0 0.1" rpy="0 0 0"/>
      <geometry>
        <box size="0.2 0.15 0.2"/>
      </geometry>
      <material name="white"/>
    </visual>
    <collision>
      <origin xyz="0 0 0.1" rpy="0 0 0"/>
      <geometry>
        <box size="0.2 0.15 0.2"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <origin xyz="0 0 0.1" rpy="0 0 0"/>
      <inertia ixx="0.05" ixy="0.0" ixz="0.0" iyy="0.06" iyz="0.0" izz="0.02"/>
    </inertial>
  </link>

  <!-- Torso -->
  <link name="torso">
    <visual>
      <origin xyz="0 0 0.25" rpy="0 0 0"/>
      <geometry>
        <box size="0.25 0.2 0.5"/>
      </geometry>
      <material name="grey"/>
    </visual>
    <collision>
      <origin xyz="0 0 0.25" rpy="0 0 0"/>
      <geometry>
        <box size="0.25 0.2 0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="8.0"/>
      <origin xyz="0 0 0.25" rpy="0 0 0"/>
      <inertia ixx="0.1" ixy="0.0" ixz="0.0" iyy="0.15" iyz="0.0" izz="0.08"/>
    </inertial>
  </link>

  <joint name="torso_joint" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 0.2" rpy="0 0 0"/>
  </joint>

  <!-- Head -->
  <link name="head">
    <visual>
      <origin xyz="0 0 0.1" rpy="0 0 0"/>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="white"/>
    </visual>
    <collision>
      <origin xyz="0 0 0.1" rpy="0 0 0"/>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2.0"/>
      <origin xyz="0 0 0.1" rpy="0 0 0"/>
      <inertia ixx="0.008" ixy="0.0" ixz="0.0" iyy="0.008" iyz="0.0" izz="0.008"/>
    </inertial>
  </link>

  <joint name="neck_joint" type="revolute">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.5" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-0.5" upper="0.5" effort="100" velocity="1"/>
  </joint>

  <!-- Left Arm -->
  <link name="left_upper_arm">
    <visual>
      <origin xyz="0 0 -0.15" rpy="1.57079632679 0 0"/>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.15" rpy="1.57079632679 0 0"/>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <origin xyz="0 0 -0.15" rpy="0 0 0"/>
      <inertia ixx="0.01" ixy="0.0" ixz="0.0" iyy="0.01" iyz="0.0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="left_shoulder_joint" type="revolute">
    <parent link="torso"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.15 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="2"/>
  </joint>

  <link name="left_lower_arm">
    <visual>
      <origin xyz="0 0 -0.15" rpy="1.57079632679 0 0"/>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.15" rpy="1.57079632679 0 0"/>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.8"/>
      <origin xyz="0 0 -0.15" rpy="0 0 0"/>
      <inertia ixx="0.008" ixy="0.0" ixz="0.0" iyy="0.008" iyz="0.0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="left_elbow_joint" type="revolute">
    <parent link="left_upper_arm"/>
    <child link="left_lower_arm"/>
    <origin xyz="0 0 -0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="30" velocity="2"/>
  </joint>

  <!-- Left Hand -->
  <link name="left_hand">
    <visual>
      <geometry>
        <box size="0.1 0.08 0.15"/>
      </geometry>
      <material name="white"/>
    </visual>
    <collision>
      <geometry>
        <box size="0.1 0.08 0.15"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.3"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="left_wrist_joint" type="revolute">
    <parent link="left_lower_arm"/>
    <child link="left_hand"/>
    <origin xyz="0 0 -0.3" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.0" upper="1.0" effort="10" velocity="2"/>
  </joint>

  <!-- Right Arm (symmetric to left) -->
  <link name="right_upper_arm">
    <visual>
      <origin xyz="0 0 -0.15" rpy="1.57079632679 0 0"/>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.15" rpy="1.57079632679 0 0"/>
      <geometry>
        <cylinder radius="0.05" length="0.3"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <origin xyz="0 0 -0.15" rpy="0 0 0"/>
      <inertia ixx="0.01" ixy="0.0" ixz="0.0" iyy="0.01" iyz="0.0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="right_shoulder_joint" type="revolute">
    <parent link="torso"/>
    <child link="right_upper_arm"/>
    <origin xyz="-0.15 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="2"/>
  </joint>

  <link name="right_lower_arm">
    <visual>
      <origin xyz="0 0 -0.15" rpy="1.57079632679 0 0"/>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.15" rpy="1.57079632679 0 0"/>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.8"/>
      <origin xyz="0 0 -0.15" rpy="0 0 0"/>
      <inertia ixx="0.008" ixy="0.0" ixz="0.0" iyy="0.008" iyz="0.0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="right_elbow_joint" type="revolute">
    <parent link="right_upper_arm"/>
    <child link="right_lower_arm"/>
    <origin xyz="0 0 -0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="30" velocity="2"/>
  </joint>

  <!-- Right Hand -->
  <link name="right_hand">
    <visual>
      <geometry>
        <box size="0.1 0.08 0.15"/>
      </geometry>
      <material name="white"/>
    </visual>
    <collision>
      <geometry>
        <box size="0.1 0.08 0.15"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.3"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="right_wrist_joint" type="revolute">
    <parent link="right_lower_arm"/>
    <child link="right_hand"/>
    <origin xyz="0 0 -0.3" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.0" upper="1.0" effort="10" velocity="2"/>
  </joint>

  <!-- Left Leg -->
  <link name="left_upper_leg">
    <visual>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <geometry>
        <cylinder radius="0.06" length="0.4"/>
      </geometry>
      <material name="green"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <geometry>
        <cylinder radius="0.06" length="0.4"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2.0"/>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <inertia ixx="0.04" ixy="0.0" ixz="0.0" iyy="0.04" iyz="0.0" izz="0.01"/>
    </inertial>
  </link>

  <joint name="left_hip_joint" type="revolute">
    <parent link="base_link"/>
    <child link="left_upper_leg"/>
    <origin xyz="0.05 0.05 -0.05" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.0" upper="1.0" effort="100" velocity="1"/>
  </joint>

  <link name="left_lower_leg">
    <visual>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <geometry>
        <cylinder radius="0.05" length="0.4"/>
      </geometry>
      <material name="green"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <geometry>
        <cylinder radius="0.05" length="0.4"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.5"/>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <inertia ixx="0.03" ixy="0.0" ixz="0.0" iyy="0.03" iyz="0.0" izz="0.01"/>
    </inertial>
  </link>

  <joint name="left_knee_joint" type="revolute">
    <parent link="left_upper_leg"/>
    <child link="left_lower_leg"/>
    <origin xyz="0 0 -0.4" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-2.0" upper="0.2" effort="100" velocity="1"/>
  </joint>

  <link name="left_foot">
    <visual>
      <geometry>
        <box size="0.15 0.08 0.05"/>
      </geometry>
      <material name="black"/>
    </visual>
    <collision>
      <geometry>
        <box size="0.15 0.08 0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.002" iyz="0.0" izz="0.002"/>
    </inertial>
  </link>

  <joint name="left_ankle_joint" type="revolute">
    <parent link="left_lower_leg"/>
    <child link="left_foot"/>
    <origin xyz="0 0 -0.4" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-0.5" upper="0.5" effort="50" velocity="1"/>
  </joint>

  <!-- Right Leg (symmetric to left) -->
  <link name="right_upper_leg">
    <visual>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <geometry>
        <cylinder radius="0.06" length="0.4"/>
      </geometry>
      <material name="green"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <geometry>
        <cylinder radius="0.06" length="0.4"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2.0"/>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <inertia ixx="0.04" ixy="0.0" ixz="0.0" iyy="0.04" iyz="0.0" izz="0.01"/>
    </inertial>
  </link>

  <joint name="right_hip_joint" type="revolute">
    <parent link="base_link"/>
    <child link="right_upper_leg"/>
    <origin xyz="0.05 -0.05 -0.05" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.0" upper="1.0" effort="100" velocity="1"/>
  </joint>

  <link name="right_lower_leg">
    <visual>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <geometry>
        <cylinder radius="0.05" length="0.4"/>
      </geometry>
      <material name="green"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <geometry>
        <cylinder radius="0.05" length="0.4"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.5"/>
      <origin xyz="0 0 -0.2" rpy="0 0 0"/>
      <inertia ixx="0.03" ixy="0.0" ixz="0.0" iyy="0.03" iyz="0.0" izz="0.01"/>
    </inertial>
  </link>

  <joint name="right_knee_joint" type="revolute">
    <parent link="right_upper_leg"/>
    <child link="right_lower_leg"/>
    <origin xyz="0 0 -0.4" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-2.0" upper="0.2" effort="100" velocity="1"/>
  </joint>

  <link name="right_foot">
    <visual>
      <geometry>
        <box size="0.15 0.08 0.05"/>
      </geometry>
      <material name="black"/>
    </visual>
    <collision>
      <geometry>
        <box size="0.15 0.08 0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.002" iyz="0.0" izz="0.002"/>
    </inertial>
  </link>

  <joint name="right_ankle_joint" type="revolute">
    <parent link="right_lower_leg"/>
    <child link="right_foot"/>
    <origin xyz="0 0 -0.4" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-0.5" upper="0.5" effort="50" velocity="1"/>
  </joint>

  <!-- Transmission elements for ros_control -->
  <transmission name="left_shoulder_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="left_shoulder_joint">
      <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
    </joint>
    <actuator name="left_shoulder_motor">
      <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>

  <transmission name="right_shoulder_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="right_shoulder_joint">
      <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
    </joint>
    <actuator name="right_shoulder_motor">
      <hardwareInterface>hardware_interface/PositionJointInterface</hardwareInterface>
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>

  <!-- Additional transmissions for other joints would follow the same pattern -->

  <!-- Gazebo plugin for simulation -->
  <gazebo>
    <plugin name="gazebo_ros_control" filename="libgazebo_ros_control.so">
      <robotNamespace>/humanoid</robotNamespace>
    </plugin>
  </gazebo>
</robot>
```

### Using Xacro for Complex URDFs

For complex humanoid robots, it's recommended to use Xacro (XML Macros) to make URDFs more manageable:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="humanoid_xacro">

  <!-- Define constants -->
  <xacro:property name="M_PI" value="3.1415926535897931" />
  <xacro:property name="torso_height" value="0.5" />
  <xacro:property name="upper_arm_length" value="0.3" />
  <xacro:property name="lower_arm_length" value="0.3" />

  <!-- Macro for creating a simple link -->
  <xacro:macro name="simple_link" params="name xyz size mass *origin *geometry">
    <link name="${name}">
      <visual>
        <xacro:insert_block name="origin" />
        <xacro:insert_block name="geometry" />
        <material name="white"/>
      </visual>
      <collision>
        <xacro:insert_block name="origin" />
        <xacro:insert_block name="geometry" />
      </collision>
      <inertial>
        <mass value="${mass}"/>
        <xacro:insert_block name="origin" />
        <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>
      </inertial>
    </link>
  </xacro:macro>

  <!-- Base link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.2 0.15 0.1"/>
      </geometry>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.15 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <origin xyz="0 0 0.05" rpy="0 0 0"/>
      <inertia ixx="0.05" ixy="0.0" ixz="0.0" iyy="0.06" iyz="0.0" izz="0.02"/>
    </inertial>
  </link>

  <!-- Torso using macro -->
  <xacro:simple_link name="torso" xyz="0 0 ${0.1 + torso_height/2}" size="${torso_height}" mass="8.0">
    <origin xyz="0 0 ${torso_height/2}" rpy="0 0 0"/>
    <geometry>
      <box size="0.25 0.2 ${torso_height}"/>
    </geometry>
  </xacro:simple_link>

  <joint name="torso_joint" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 0.1" rpy="0 0 0"/>
  </joint>

  <!-- Include other parts using xacro:include if they are in separate files -->
  <!-- <xacro:include filename="$(find humanoid_description)/urdf/arms.urdf.xacro" /> -->
  <!-- <xacro:include filename="$(find humanoid_description)/urdf/legs.urdf.xacro" /> -->

</robot>
```

<div class="lab-exercise">

### Lab Exercise: Create Your Own Humanoid URDF

Create a simplified humanoid robot URDF with the following specifications:

1. A base/torso link
2. A head with neck joint
3. Two arms with shoulder, elbow, and wrist joints
4. Two legs with hip, knee, and ankle joints
5. Proper inertial properties for each link
6. Visual and collision properties
7. Use Xacro to make the URDF more maintainable

**Steps**:
1. Create a new package: `ros2 pkg create --build-type ament_python humanoid_description`
2. Create a URDF directory: `mkdir -p humanoid_description/urdf`
3. Create the humanoid URDF file using Xacro
4. Validate the URDF using `check_urdf` tool
5. Visualize the robot in RViz2

</div>

## URDF Visualization and Validation Techniques

Once you've created your URDF, it's important to visualize and validate it to ensure it represents your robot correctly.

### URDF Validation

#### 1. Using check_urdf Tool

The `check_urdf` tool is the primary way to validate your URDF:

```bash
# Install the tool if not already available
sudo apt-get install ros-humble-urdf

# Validate your URDF
check_urdf /path/to/your/robot.urdf

# For Xacro files, first convert to URDF
xacro your_robot.urdf.xacro > temp_robot.urdf
check_urdf temp_robot.urdf
```

The tool will report:
- Robot name
- Link information (names, visual, collision, inertial properties)
- Joint information (names, types, parent/child links, limits)
- Transmission information
- Joint limits and safety limits

#### 2. Using xacro to Check Syntax

```bash
# Check Xacro syntax without generating output
xacro --check-order your_robot.urdf.xacro

# Check with verbose output
xacro -v your_robot.urdf.xacro
```

#### 3. Using robot_state_publisher to Test

```bash
# Launch robot_state_publisher with your URDF
ros2 run robot_state_publisher robot_state_publisher --ros-args -p robot_description:=$(xacro your_robot.urdf.xacro)
```

### URDF Visualization

#### 1. Using RViz2

RViz2 is the primary visualization tool for ROS 2:

```bash
# Launch RViz2
rviz2

# Or launch with a specific configuration
rviz2 -d /path/to/your/config.rviz
```

In RViz2, add these displays to visualize your robot:
- **RobotModel**: Shows the robot with its visual representation
- **TF**: Shows the transform frames of your robot
- **JointState**: Visualizes joint positions (requires joint state messages)

#### 2. Using RobotModel Display in RViz2

To properly visualize your robot in RViz2:

1. Add a "RobotModel" display
2. Set the "Robot Description" parameter to your robot_description (usually `/robot_description`)
3. Make sure the robot_state_publisher node is running

#### 3. Using joint_state_publisher for Interactive Visualization

For interactive visualization of joints:

```bash
# Launch joint_state_publisher with GUI
ros2 run joint_state_publisher joint_state_publisher --ros-args -p use_gui:=true

# Or without GUI (publishes default joint positions)
ros2 run joint_state_publisher joint_state_publisher
```

#### 4. Creating a Complete Visualization Launch File

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory

def generate_launch_description():
    # Declare arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='false')
    urdf_file = LaunchConfiguration('urdf_file', default='humanoid.urdf.xacro')

    # Get URDF path
    urdf_path = PathJoinSubstitution([
        get_package_share_directory('humanoid_description'),
        'urdf',
        urdf_file
    ])

    return LaunchDescription([
        # Declare launch arguments
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation clock if true'),
        DeclareLaunchArgument(
            'urdf_file',
            default_value='humanoid.urdf.xacro',
            description='URDF file to load'),

        # Robot state publisher
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            parameters=[
                {'use_sim_time': use_sim_time},
                {'robot_description': urdf_path}
            ],
            output='screen'
        ),

        # Joint state publisher (with GUI for interactive control)
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            parameters=[
                {'use_sim_time': use_sim_time}
            ],
            arguments=['--ros-args', '-p', 'use_gui:=true']
        ),

        # RViz2
        Node(
            package='rviz2',
            executable='rviz2',
            name='rviz2',
            arguments=['-d', PathJoinSubstitution([
                get_package_share_directory('humanoid_description'),
                'rviz',
                'humanoid.rviz'
            ])],
            parameters=[
                {'use_sim_time': use_sim_time}
            ]
        )
    ])
```

### Common URDF Issues and Troubleshooting

#### 1. Missing Materials

If materials aren't defined, links may appear black or with default colors:

```xml
<!-- Make sure to define all materials used -->
<material name="blue">
  <color rgba="0 0 1 1"/>
</material>
```

#### 2. Inconsistent Units

Ensure all dimensions, masses, and inertias use consistent units (SI units: meters, kilograms, etc.).

#### 3. Incorrect Inertial Values

Use proper inertial values for simulation stability:

```xml
<!-- For a box: Ixx = 1/12 * m * (h² + d²) -->
<inertial>
  <mass value="1.0"/>
  <origin xyz="0 0 0" rpy="0 0 0"/>
  <inertia ixx="0.0083" ixy="0" ixz="0" iyy="0.0083" iyz="0" izz="0.0083"/>
</inertial>
```

#### 4. Joint Limit Issues

Set appropriate joint limits to prevent dangerous configurations:

```xml
<joint name="shoulder_joint" type="revolute">
  <parent link="torso"/>
  <child link="upper_arm"/>
  <origin xyz="0.1 0 0.5" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-1.57" upper="1.57" effort="50" velocity="2"/>
  <safety_controller k_position="10" k_velocity="10" soft_lower_limit="-1.5" soft_upper_limit="1.5"/>
</joint>
```

### Advanced Visualization: Gazebo Simulation

For physics-based visualization and simulation:

```xml
<!-- Add Gazebo plugin to your URDF -->
<gazebo>
  <plugin name="gazebo_ros_control" filename="libgazebo_ros_control.so">
    <robotNamespace>/humanoid</robotNamespace>
    <robotSimType>gazebo_ros_control/DefaultRobotHWSim</robotSimType>
  </plugin>
</gazebo>

<!-- Include Gazebo materials for links -->
<gazebo reference="base_link">
  <material>Gazebo/White</material>
</gazebo>
```

<div class="callout-warning">

### Important: URDF Best Practices
1. **Always validate URDF** before using in simulation or with real hardware
2. **Use consistent units** throughout your URDF (SI units recommended)
3. **Include proper inertial properties** for stable simulation
4. **Define all materials** used in visual elements
5. **Set appropriate joint limits** to prevent dangerous configurations
6. **Test with joint_state_publisher_gui** to verify joint ranges and directions

</div>

## ROS 2 Workspace and Package Creation Guides

A ROS 2 workspace is a directory where you develop and build ROS 2 packages. Understanding how to create and organize workspaces and packages is fundamental to ROS 2 development.

### Creating a ROS 2 Workspace

#### 1. Setting up the Workspace Directory

```bash
# Create a workspace directory
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws

# Source the ROS 2 installation (assuming Humble Hawksbill)
source /opt/ros/humble/setup.bash

# Build the workspace (even though it's empty, this creates necessary build directories)
colcon build

# Source the workspace
source install/setup.bash
```

#### 2. Workspace Structure

A typical ROS 2 workspace has the following structure:

```
ros2_ws/                    # Root workspace directory
├── src/                    # Source directory (contains packages)
│   ├── package1/
│   ├── package2/
│   └── ...
├── build/                  # Build artifacts (created by colcon build)
├── install/                # Installation directory (created by colcon build)
└── log/                    # Build logs
```

### Creating ROS 2 Packages

#### 1. Using ros2 pkg Command

The `ros2 pkg create` command creates a new package with the proper structure:

```bash
# Create a C++ package
ros2 pkg create --build-type ament_cmake my_robot_pkg

# Create a Python package
ros2 pkg create --build-type ament_python my_robot_py_pkg

# Create a package with dependencies
ros2 pkg create --build-type ament_python --dependencies rclpy std_msgs geometry_msgs my_robot_py_pkg
```

#### 2. Package Structure

A Python package created with `ament_python` has this structure:

```
my_robot_py_pkg/
├── my_robot_py_pkg/        # Python module directory
│   ├── __init__.py
│   └── my_node.py
├── test/
│   └── test_copyright.py
├── package.xml             # Package manifest
├── setup.cfg
├── setup.py
└── README.md
```

A CMake package created with `ament_cmake` has this structure:

```
my_robot_pkg/
├── CMakeLists.txt
├── include/
│   └── my_robot_pkg/
├── src/
│   └── my_node.cpp
├── test/
├── package.xml
└── README.md
```

### Package Configuration Files

#### 1. package.xml

This file describes the package and its dependencies:

```xml
<?xml version="1.0"?>
<?xml-model href="http://download.ros.org/schema/package_format3.xsd" schematypens="http://www.w3.org/2001/XMLSchema"?>
<package format="3">
  <name>my_robot_pkg</name>
  <version>0.0.0</version>
  <description>Package for my robot functionality</description>
  <maintainer email="user@example.com">User Name</maintainer>
  <license>Apache License 2.0</license>

  <buildtool_depend>ament_cmake</buildtool_depend>

  <depend>rclcpp</depend>
  <depend>std_msgs</depend>
  <depend>sensor_msgs</depend>

  <test_depend>ament_lint_auto</test_depend>
  <test_depend>ament_lint_common</test_depend>

  <export>
    <build_type>ament_cmake</build_type>
  </export>
</package>
```

#### 2. setup.py (for Python packages)

```python
from setuptools import find_packages, setup

package_name = 'my_robot_pkg'

setup(
    name=package_name,
    version='0.0.0',
    packages=find_packages(exclude=['test']),
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='Your Name',
    maintainer_email='your.email@example.com',
    description='Package for my robot functionality',
    license='Apache License 2.0',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'my_node = my_robot_pkg.my_node:main',
        ],
    },
)
```

### Building and Managing Packages

#### 1. Building with colcon

```bash
# Build the entire workspace
colcon build

# Build a specific package
colcon build --packages-select my_robot_pkg

# Build and automatically source the workspace
colcon build --symlink-install

# Build with verbose output
colcon build --event-handlers console_direct+

# Clean build artifacts
rm -rf build/ install/ log/
```

#### 2. Sourcing the Workspace

```bash
# Source the workspace in the current terminal
source ~/ros2_ws/install/setup.bash

# Add to your bashrc to source automatically
echo "source ~/ros2_ws/install/setup.bash" >> ~/.bashrc
```

### Best Practices for Workspace Organization

#### 1. Organizing Multiple Projects

For multiple projects, consider separate workspaces:

```
~/ros2_workspaces/
├── humanoid_robot_ws/
│   └── src/
│       ├── humanoid_description/
│       ├── humanoid_control/
│       └── humanoid_bringup/
├── mobile_robot_ws/
│   └── src/
│       ├── mobile_description/
│       ├── mobile_navigation/
│       └── mobile_perception/
└── common_ws/
    └── src/
        ├── common_msgs/
        └── common_utils/
```

#### 2. Using Colcon for Complex Builds

```bash
# Build with parallel jobs (faster compilation)
colcon build --parallel-workers 4

# Skip tests during build
colcon build --packages-skip-tests

# Build with specific CMake arguments
colcon build --cmake-args -DCMAKE_BUILD_TYPE=Release

# Build and run tests
colcon build && colcon test && colcon test-result --verbose
```

### Example: Complete Humanoid Robot Workspace

Here's an example of how to organize a humanoid robot project:

```bash
# Create the workspace
mkdir -p ~/humanoid_ws/src
cd ~/humanoid_ws

# Create packages for different components
cd src

# Robot description package
ros2 pkg create --build-type ament_python humanoid_description

# Robot control package
ros2 pkg create --build-type ament_python humanoid_control --dependencies rclpy std_msgs sensor_msgs trajectory_msgs

# Robot bringup package
ros2 pkg create --build-type ament_python humanoid_bringup --dependencies rclpy

# Robot perception package
ros2 pkg create --build-type ament_python humanoid_perception --dependencies rclpy sensor_msgs cv_bridge

# Go back to workspace root and build
cd ~/humanoid_ws
colcon build --symlink-install
source install/setup.bash
```

<div class="lab-exercise">

### Lab Exercise: Create a Complete ROS 2 Workspace

Create a complete workspace for a humanoid robot with multiple packages:

1. **Create a workspace** named `humanoid_ws`
2. **Create packages** for different robot components:
   - `humanoid_description`: Robot URDF and meshes
   - `humanoid_control`: Robot controllers and joint management
   - `humanoid_bringup`: Launch files and bringup scripts
   - `humanoid_msgs`: Custom message and service definitions
3. **Build the workspace** using colcon
4. **Test package creation** by creating a simple publisher/subscriber pair

**Steps**:
1. Create the workspace directory structure
2. Create each package with appropriate dependencies
3. Implement a simple node in one of the packages
4. Build the workspace
5. Verify that packages are properly created and buildable

</div>

## Best Practices

1. **Node Design**: Keep nodes focused on a single responsibility
2. **Topic Naming**: Use descriptive, consistent names (e.g., `/arm/joint_states` instead of `/js`)
3. **Message Design**: Keep messages simple and efficient
4. **Parameter Management**: Use parameters for configuration and make nodes configurable
5. **Launch Organization**: Group related nodes in launch files for easier management
6. **Error Handling**: Implement proper error handling and recovery
7. **Logging**: Use appropriate logging levels for debugging and monitoring
8. **Resource Management**: Properly clean up resources when nodes are destroyed
9. **Testing**: Write unit tests for your nodes and components
10. **Debugging**: Use appropriate tools and techniques for debugging and monitoring
11. **Safety**: Always implement safety checks and limits for physical robots
12. **URDF Validation**: Always validate URDF files before using in simulation or with real hardware
13. **Consistent Units**: Use consistent units throughout URDF (SI units recommended)
14. **Inertial Properties**: Include proper inertial properties for stable simulation
15. **Material Definitions**: Define all materials used in visual elements
16. **Joint Limits**: Set appropriate joint limits to prevent dangerous configurations
17. **Workspace Organization**: Organize packages logically within workspaces for maintainability
18. **Dependency Management**: Properly declare dependencies in package.xml and setup.py
19. **Build Optimization**: Use colcon build options to optimize compilation time
20. **Package Structure**: Follow ROS 2 conventions for package structure and naming