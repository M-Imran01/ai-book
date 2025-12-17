---
sidebar_position: 3
---

# rclpy Programming Examples and Tutorials

rclpy is the Python client library for ROS 2. It provides a Python API for creating ROS 2 nodes, publishing and subscribing to topics, making service calls, and using actions. This document provides comprehensive examples and tutorials for using rclpy in humanoid robotics applications.

## Basic Node Structure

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

## Publisher Example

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

## Subscriber Example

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

## Service Client and Server Example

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

## Action Client and Server Example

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

## Working with Parameters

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

## Quality of Service (QoS) Examples

When working with topics, pay attention to Quality of Service settings:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from rclpy.qos import QoSProfile, ReliabilityPolicy, HistoryPolicy

class QoSPublisher(Node):
    def __init__(self):
        super().__init__('qos_publisher')

        # Create a publisher with custom QoS settings
        qos_profile = QoSProfile(
            depth=10,
            reliability=ReliabilityPolicy.RELIABLE,
            history=HistoryPolicy.KEEP_LAST
        )

        self.publisher = self.create_publisher(String, 'qos_topic', qos_profile)

        timer_period = 1.0  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'QoS Message: {self.i}'
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1

def main(args=None):
    rclpy.init(args=args)
    node = QoSPublisher()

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

## Humanoid Robot Control Example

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

## Launch Files for rclpy Nodes

Launch files allow you to start multiple nodes with a single command:

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory

def generate_launch_description():
    # Declare arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='false')

    return LaunchDescription([
        # Declare launch arguments
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation clock if true'),

        # Launch the walking controller node
        Node(
            package='humanoid_control',
            executable='walking_controller',
            name='walking_controller',
            parameters=[
                {'use_sim_time': use_sim_time},
                {'step_height': 0.05},
                {'step_length': 0.3},
                {'step_duration': 1.0}
            ],
            output='screen'
        ),

        # Launch other nodes as needed
        Node(
            package='humanoid_perception',
            executable='object_detector',
            name='object_detector',
            parameters=[
                {'use_sim_time': use_sim_time}
            ],
            output='screen'
        )
    ])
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

## Best Practices for rclpy

1. **Error Handling**: Always handle exceptions properly
2. **Node Lifecycle**: Properly initialize and shutdown nodes
3. **Parameter Management**: Use parameters for configuration
4. **Logging**: Use appropriate logging levels
5. **Threading**: Be aware of threading implications in callbacks
6. **Resource Management**: Clean up resources properly
7. **Testing**: Write unit tests for your nodes
8. **QoS Settings**: Use appropriate Quality of Service settings for your application
9. **Safety**: Always implement safety checks and limits for physical robots
10. **Documentation**: Document your nodes, parameters, and interfaces clearly