---
sidebar_position: 4
---

# Unity Interaction and Visualization

## Overview

Unity provides a powerful 3D visualization environment that can complement Gazebo's physics simulation. This module covers how to set up Unity for robotics visualization, create interactive environments, and establish communication between Unity and ROS 2.

## Unity Setup for Robotics

### Installation Requirements

To use Unity for robotics applications:
- Unity Hub (latest LTS version recommended)
- Unity Editor (2022.3 LTS or later)
- Unity Robotics Package
- ROS# package for ROS communication

### Required Packages

Install the following Unity packages:
1. **Unity Robotics Hub**: Centralized access to robotics tools
2. **ROS-TCP-Connector**: For ROS 2 communication
3. **Unity-Robotics-Instructor**: For educational content
4. **XR packages** (if using VR/AR)

## Unity ROS# Integration

### Setting up ROS# Communication

1. **Install ROS# Package**:
   - Import the ROS# package into your Unity project
   - This provides TCP communication between Unity and ROS 2

2. **Configure ROS Bridge**:
```csharp
using Unity.Robotics.ROSTCPConnector;

public class RobotController : MonoBehaviour
{
    ROSConnection ros;
    string rosIP = "127.0.0.1"; // Default IP
    int rosPort = 10000; // Default port

    void Start()
    {
        ros = ROSConnection.instance;
        ros.Initialize(rosIP, rosPort);
    }
}
```

### Basic ROS Message Publishing

```csharp
using Unity.Robotics.ROSTCPConnector;
using Unity.Robotics.ROSTCPConnector.MessageTypes.Std;

public class UnityPublisher : MonoBehaviour
{
    public float publishRate = 10f;
    float timeElapsed = 0;

    void Update()
    {
        timeElapsed += Time.deltaTime;
        if (timeElapsed > 1 / publishRate)
        {
            timeElapsed = 0;

            // Publish a string message
            ROSConnection.GetOrCreateInstance().Send<string>(
                "unity_message",
                "Hello from Unity!"
            );
        }
    }
}
```

### Receiving ROS Messages in Unity

```csharp
using Unity.Robotics.ROSTCPConnector;
using Unity.Robotics.ROSTCPConnector.MessageTypes.Std;
using UnityEngine;

public class UnitySubscriber : MonoBehaviour
{
    void Start()
    {
        // Subscribe to ROS messages
        ROSConnection.GetOrCreateInstance().Subscribe<StringMsg>(
            "ros_message",
            OnROSMessageReceived
        );
    }

    void OnROSMessageReceived(StringMsg message)
    {
        Debug.Log("Received from ROS: " + message.data);
    }
}
```

## Creating Robot Models in Unity

### Importing Robot Models

Unity supports several ways to import robot models:
1. **URDF Importer**: Direct import of URDF files
2. **FBX/GLTF**: Standard 3D model formats
3. **Custom Import**: Manual creation of robot hierarchy

### Robot Hierarchy Setup

Create a proper transform hierarchy for your robot:
```
RobotBase
├── Torso
│   ├── Head
│   ├── LeftArm
│   │   ├── UpperArm
│   │   ├── LowerArm
│   │   └── Hand
│   ├── RightArm
│   │   ├── UpperArm
│   │   ├── LowerArm
│   │   └── Hand
│   ├── LeftLeg
│   │   ├── UpperLeg
│   │   ├── LowerLeg
│   │   └── Foot
│   └── RightLeg
│       ├── UpperLeg
│       ├── LowerLeg
│       └── Foot
```

### Joint Configuration

Configure joints for realistic robot movement:

```csharp
using UnityEngine;

public class JointController : MonoBehaviour
{
    public ConfigurableJoint joint;
    public float targetAngle = 0f;
    public float speed = 10f;

    void Update()
    {
        // Set target rotation for the joint
        if (joint != null)
        {
            JointDrive drive = joint.angularXDrive;
            drive.target = targetAngle;
            joint.angularXDrive = drive;
        }
    }

    public void SetTargetAngle(float angle)
    {
        targetAngle = angle;
    }
}
```

## Visualization Techniques

### Camera Systems

Set up multiple camera views for comprehensive visualization:
- **Follow Camera**: Third-person view following the robot
- **First-Person Camera**: View from robot's perspective
- **Overhead Camera**: Top-down view of the environment
- **Sensor Cameras**: Cameras matching robot's sensors

### Lighting and Environment

Create realistic environments:
- Use HDRP or URP for better lighting
- Add environmental lighting to match Gazebo
- Include shadows and reflections for realism

### UI Integration

Create interfaces to display sensor data:
```csharp
using UnityEngine;
using UnityEngine.UI;

public class SensorDisplay : MonoBehaviour
{
    public Text sensorText;
    public float sensorValue;

    void Update()
    {
        sensorText.text = "Sensor Value: " + sensorValue.ToString("F2");
    }

    public void UpdateSensorValue(float value)
    {
        sensorValue = value;
    }
}
```

## Unity-Gazebo Bridge

### Synchronization Strategies

1. **State Synchronization**: Keep Unity visualization in sync with Gazebo simulation
2. **Time Synchronization**: Match simulation time between both environments
3. **Physics Delegation**: Use Gazebo for physics, Unity for visualization

### Bridge Implementation

```csharp
using Unity.Robotics.ROSTCPConnector;
using Unity.Robotics.ROSTCPConnector.MessageTypes.Std;
using UnityEngine;

public class UnityGazeboBridge : MonoBehaviour
{
    public GameObject robotModel;
    ROSConnection ros;

    void Start()
    {
        ros = ROSConnection.instance;
        ros.Subscribe<Unity.Robotics.ROSTCPConnector.MessageTypes.Geometry.PoseMsg>(
            "robot_pose",
            OnPoseReceived
        );
    }

    void OnPoseReceived(
        Unity.Robotics.ROSTCPConnector.MessageTypes.Geometry.PoseMsg pose)
    {
        // Update robot position in Unity
        robotModel.transform.position = new Vector3(
            (float)pose.position.x,
            (float)pose.position.y,
            (float)pose.position.z
        );

        robotModel.transform.rotation = new Quaternion(
            (float)pose.orientation.x,
            (float)pose.orientation.y,
            (float)pose.orientation.z,
            (float)pose.orientation.w
        );
    }
}
```

## Interactive Elements

### User Controls

Implement user interaction with the robot:
```csharp
using UnityEngine;

public class RobotInputController : MonoBehaviour
{
    public float moveSpeed = 5f;
    public float rotateSpeed = 50f;

    void Update()
    {
        // Movement controls
        float horizontal = Input.GetAxis("Horizontal");
        float vertical = Input.GetAxis("Vertical");

        Vector3 movement = new Vector3(horizontal, 0, vertical) * moveSpeed * Time.deltaTime;
        transform.Translate(movement);

        // Rotation controls
        float rotation = Input.GetAxis("Mouse X") * rotateSpeed * Time.deltaTime;
        transform.Rotate(0, rotation, 0);
    }
}
```

### Environment Interaction

Create interactive elements in the Unity environment:
- Clickable objects that trigger ROS actions
- Interactive panels for robot control
- Visual feedback for robot states

## Performance Optimization

### Rendering Optimization

1. **LOD System**: Use Level of Detail for complex models
2. **Occlusion Culling**: Hide objects not in view
3. **Texture Compression**: Optimize textures for real-time rendering
4. **Shader Optimization**: Use efficient shaders for robot materials

### Physics Optimization

1. **Collision Meshes**: Use simplified collision meshes
2. **Joint Limits**: Properly configure joint constraints
3. **Fixed Timestep**: Match Unity physics timestep to ROS expectations

## Best Practices

1. **Modular Design**: Create reusable components for different robots
2. **Configuration Management**: Use scriptable objects for robot parameters
3. **Error Handling**: Implement robust error handling for ROS connections
4. **Performance Monitoring**: Monitor frame rates and adjust complexity as needed
5. **Documentation**: Comment Unity scripts for robotics integration
6. **Testing**: Validate that Unity visualization matches Gazebo simulation
7. **Scalability**: Design systems that can handle multiple robots

## Troubleshooting

### Common Issues
1. **Connection Problems**: Check ROS TCP connector settings
2. **Synchronization**: Verify time synchronization between systems
3. **Performance**: Monitor Unity profiler for bottlenecks
4. **Coordinate Systems**: Ensure consistent coordinate systems between ROS and Unity

### Debugging Tools
- Unity Profiler for performance analysis
- ROS tools for message inspection
- Custom debugging displays in Unity
- Logging systems for both environments