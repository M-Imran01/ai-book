---
sidebar_position: 4
---

# ROS 2 Action Execution

## Overview

ROS 2 actions provide a robust mechanism for executing long-running tasks with feedback and goal preemption. This document covers the implementation of action execution for the humanoid robot system, particularly focusing on how LLM-generated plans are executed as ROS 2 actions.

## Action Architecture

ROS 2 actions follow a client-server pattern with three main components:

1. **Goal**: Request to perform an action with specific parameters
2. **Feedback**: Continuous updates on action progress
3. **Result**: Final outcome of the action execution

## Action Types for Humanoid Robot

### 1. Navigation Actions

```python
# Using Nav2's NavigateToPose action
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient

class NavigationActionExecutor:
    def __init__(self, node):
        self._action_client = ActionClient(node, NavigateToPose, 'navigate_to_pose')

    def send_goal(self, x, y, theta):
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose.pose.position.x = x
        goal_msg.pose.pose.position.y = y
        goal_msg.pose.pose.orientation.z = theta

        self._action_client.wait_for_server()
        return self._action_client.send_goal_async(goal_msg)
```

### 2. Manipulation Actions

```python
# Using MoveIt2's MoveGroup action
from moveit_msgs.action import MoveGroup
from rclpy.action import ActionClient

class ManipulationActionExecutor:
    def __init__(self, node):
        self._action_client = ActionClient(node, MoveGroup, 'move_group')

    def send_manipulation_goal(self, group_name, target_pose):
        goal_msg = MoveGroup.Goal()
        goal_msg.request.group_name = group_name
        goal_msg.request.workspace_parameters.header.frame_id = 'base_link'
        goal_msg.request.workspace_parameters.header.stamp = node.get_clock().now().to_msg()
        goal_msg.request.workspace_parameters.min_corner.x = -1.0
        goal_msg.request.workspace_parameters.min_corner.y = -1.0
        goal_msg.request.workspace_parameters.min_corner.z = -1.0
        goal_msg.request.workspace_parameters.max_corner.x = 1.0
        goal_msg.request.workspace_parameters.max_corner.y = 1.0
        goal_msg.request.workspace_parameters.max_corner.z = 1.0
        goal_msg.request.goal_constraints.append(self.create_pose_constraint(target_pose))

        self._action_client.wait_for_server()
        return self._action_client.send_goal_async(goal_msg)
```

### 3. Custom Action Definitions

For humanoid-specific behaviors, we define custom actions:

```python
# Custom action: SpeakText
# Definition in action/SpeakText.action:
# string text
# ---
# bool success
# string message
# ---

# Generated files: SpeakText.action, SpeakText.msg, etc.

from your_package_msgs.action import SpeakText
from rclpy.action import ActionServer

class SpeakActionServer:
    def __init__(self, node):
        self._action_server = ActionServer(
            node,
            SpeakText,
            'speak_text',
            self.execute_callback)

    def execute_callback(self, goal_handle):
        result = SpeakText.Result()

        try:
            # Execute the speaking action
            self.speak_text(goal_handle.request.text)
            result.success = True
            result.message = "Successfully spoke the text"
        except Exception as e:
            result.success = False
            result.message = f"Failed to speak: {str(e)}"

        goal_handle.succeed()
        return result
```

## Action Execution Pipeline

### 1. Plan Execution Node

```python
import rclpy
from rclpy.action import ActionClient
from rclpy.node import Node
from std_msgs.msg import String
import json

class PlanExecutionNode(Node):
    def __init__(self):
        super().__init__('plan_execution_node')
        self.subscription = self.create_subscription(
            String,
            'llm_plan',
            self.plan_callback,
            10)

        # Initialize action clients for different capabilities
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        self.manip_client = ActionClient(self, MoveGroup, 'move_group')
        self.speak_client = ActionClient(self, SpeakText, 'speak_text')

    def plan_callback(self, msg):
        plan = json.loads(msg.data)
        self.execute_plan_sequentially(plan)

    async def execute_plan_sequentially(self, plan):
        for action in plan:
            success = await self.execute_single_action(action)
            if not success:
                self.get_logger().error(f"Action failed: {action}")
                break

    async def execute_single_action(self, action):
        action_type = action['action']

        if action_type == 'navigate':
            return await self.execute_navigation(action['target'])
        elif action_type == 'grasp_object':
            return await self.execute_manipulation(action['object'])
        elif action_type == 'speak':
            return await self.execute_speech(action['text'])
        # Add more action types as needed

        return False
```

## Error Handling and Recovery

### 1. Goal Preemption

Actions can be preempted if a higher priority goal is received:

```python
def execute_callback(self, goal_handle):
    self.get_logger().info('Executing goal...')

    # Check if the goal was canceled
    if goal_handle.is_cancel_requested:
        goal_handle.canceled()
        result = YourAction.Result()
        result.success = False
        return result

    # Check for new goal preemption
    if goal_handle.is_new_goal_available:
        # Handle preemption
        goal_handle.abort()
        result = YourAction.Result()
        result.success = False
        return result
```

### 2. Timeout Handling

```python
async def send_goal_with_timeout(self, goal_msg, timeout_sec=60.0):
    self._action_client.wait_for_server()
    goal_handle_future = self._action_client.send_goal_async(goal_msg)

    try:
        goal_handle = await asyncio.wait_for(goal_handle_future, timeout=timeout_sec)
        result_future = goal_handle.get_result_async()
        result = await asyncio.wait_for(result_future, timeout=timeout_sec)
        return result.result
    except asyncio.TimeoutError:
        # Handle timeout
        goal_handle.cancel_goal()
        return None
```

## Best Practices

1. **State Consistency**: Maintain consistent robot state during action execution
2. **Timeout Management**: Set appropriate timeouts for different action types
3. **Feedback Reporting**: Provide regular feedback during long-running actions
4. **Goal Preemption**: Handle preemption gracefully for interruptible actions
5. **Error Recovery**: Implement retry mechanisms and fallback behaviors
6. **Logging**: Log all action executions for debugging and analysis

## Integration with LLM Planning

The action execution system receives plans from the LLM task planner and executes them sequentially or in parallel where appropriate. The system provides feedback to the LLM system about execution status, allowing for dynamic replanning if needed.