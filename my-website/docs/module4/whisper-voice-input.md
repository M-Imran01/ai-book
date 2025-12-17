---
sidebar_position: 2
---

# Whisper Voice Input Integration

## Overview

OpenAI's Whisper is a state-of-the-art speech recognition model that can be integrated into humanoid robots to enable natural voice interaction. This document covers the integration of Whisper with ROS 2 for real-time voice command processing and natural language understanding.

## Whisper Architecture

Whisper is a transformer-based model that:
- Converts audio to text with high accuracy
- Supports multiple languages
- Can be fine-tuned for specific domains
- Works well in noisy environments with proper preprocessing

## Installation and Setup

### Installing Whisper Dependencies

```bash
# Install Python dependencies
pip install openai-whisper
pip install sounddevice
pip install pyaudio
pip install webrtcvad
```

### ROS 2 Package Setup

Create a ROS 2 package for voice processing:

```bash
# Create the voice processing package
cd ~/ros2_ws/src
ros2 pkg create --build-type ament_python voice_command_processor
cd voice_command_processor
```

### Package Structure

```
voice_command_processor/
├── voice_command_processor/
│   ├── __init__.py
│   ├── voice_processor.py
│   └── whisper_node.py
├── setup.py
├── setup.cfg
├── package.xml
└── config/
    └── whisper_params.yaml
```

## Basic Whisper Node Implementation

### Whisper ROS 2 Node

```python
# voice_command_processor/whisper_node.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from audio_common_msgs.msg import AudioData
import whisper
import torch
import numpy as np
import pyaudio
import wave
import threading
import queue
import time

class WhisperNode(Node):
    def __init__(self):
        super().__init__('whisper_node')

        # Load Whisper model
        self.get_logger().info('Loading Whisper model...')
        self.model = whisper.load_model("base")  # Options: tiny, base, small, medium, large

        # Create publisher for recognized text
        self.text_pub = self.create_publisher(String, 'recognized_text', 10)

        # Create subscriber for audio data
        self.audio_sub = self.create_subscription(
            AudioData,
            'audio_input',
            self.audio_callback,
            10
        )

        # Audio processing parameters
        self.sample_rate = 16000
        self.chunk_size = 1024
        self.audio_buffer = b""
        self.min_audio_length = 1.0  # Minimum audio length in seconds
        self.max_audio_length = 30.0  # Maximum audio length in seconds

        # Processing queue
        self.process_queue = queue.Queue()
        self.processing_thread = threading.Thread(target=self.process_audio_thread)
        self.processing_thread.daemon = True
        self.processing_thread.start()

        self.get_logger().info('Whisper node initialized')

    def audio_callback(self, msg):
        """Callback for audio data"""
        # Add received audio data to buffer
        self.audio_buffer += msg.data

        # Check if we have enough audio data to process
        audio_length = len(self.audio_buffer) / (2 * self.sample_rate)  # 2 bytes per sample

        if audio_length >= self.min_audio_length:
            # Queue audio data for processing
            audio_data = self.audio_buffer
            self.audio_buffer = b""  # Clear buffer
            self.process_queue.put(audio_data)
            self.get_logger().info(f'Queued audio for processing ({audio_length:.2f}s)')

    def process_audio_thread(self):
        """Thread to process audio data with Whisper"""
        while rclpy.ok():
            try:
                # Wait for audio data to process
                audio_data = self.process_queue.get(timeout=1.0)

                # Convert audio data to numpy array
                audio_array = np.frombuffer(audio_data, dtype=np.int16)

                # Normalize to [-1, 1]
                audio_array = audio_array.astype(np.float32) / 32768.0

                # Process with Whisper
                result = self.model.transcribe(audio_array)
                recognized_text = result["text"].strip()

                if recognized_text:
                    # Publish recognized text
                    text_msg = String()
                    text_msg.data = recognized_text
                    self.text_pub.publish(text_msg)
                    self.get_logger().info(f'Recognized: "{recognized_text}"')

            except queue.Empty:
                continue
            except Exception as e:
                self.get_logger().error(f'Error processing audio: {e}')

    def destroy_node(self):
        """Clean up before node destruction"""
        if self.processing_thread.is_alive():
            self.processing_thread.join(timeout=1.0)
        super().destroy_node()

def main(args=None):
    rclpy.init(args=args)
    node = WhisperNode()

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

## Audio Input Setup

### Real-time Audio Capture Node

```python
# voice_command_processor/audio_capture.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from audio_common_msgs.msg import AudioData
import pyaudio
import threading
import time

class AudioCaptureNode(Node):
    def __init__(self):
        super().__init__('audio_capture_node')

        # Create publisher for audio data
        self.audio_pub = self.create_publisher(AudioData, 'audio_input', 10)

        # Audio parameters
        self.rate = 16000
        self.chunk = 1024
        self.format = pyaudio.paInt16
        self.channels = 1

        # Initialize PyAudio
        self.audio = pyaudio.PyAudio()

        # Start audio capture thread
        self.capture_thread = threading.Thread(target=self.capture_audio)
        self.capture_thread.daemon = True
        self.capture_thread.start()

        self.get_logger().info('Audio capture node initialized')

    def capture_audio(self):
        """Capture audio from microphone"""
        stream = self.audio.open(
            format=self.format,
            channels=self.channels,
            rate=self.rate,
            input=True,
            frames_per_buffer=self.chunk
        )

        self.get_logger().info('Starting audio capture...')

        try:
            while rclpy.ok():
                data = stream.read(self.chunk)

                # Create and publish audio message
                audio_msg = AudioData()
                audio_msg.data = data
                audio_msg.encoding = "PCM_16"
                audio_msg.sample_rate = self.rate
                audio_msg.channels = self.channels

                self.audio_pub.publish(audio_msg)

        except Exception as e:
            self.get_logger().error(f'Audio capture error: {e}')
        finally:
            stream.stop_stream()
            stream.close()

    def destroy_node(self):
        """Clean up before node destruction"""
        self.audio.terminate()
        super().destroy_node()

def main(args=None):
    rclpy.init(args=args)
    node = AudioCaptureNode()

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

## Voice Command Processing

### Command Recognition and Processing

```python
# voice_command_processor/command_processor.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from builtin_interfaces.msg import Duration
import re

class CommandProcessorNode(Node):
    def __init__(self):
        super().__init__('command_processor_node')

        # Subscribe to recognized text
        self.text_sub = self.create_subscription(
            String,
            'recognized_text',
            self.text_callback,
            10
        )

        # Publisher for robot commands
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)

        # Publisher for command responses
        self.response_pub = self.create_publisher(String, 'command_response', 10)

        # Define command patterns
        self.command_patterns = {
            'move_forward': r'go forward|move forward|forward|go ahead',
            'move_backward': r'go backward|move backward|backward|back',
            'turn_left': r'turn left|left|go left',
            'turn_right': r'turn right|right|go right',
            'stop': r'stop|halt|freeze|pause',
            'speed_up': r'faster|speed up|go faster',
            'slow_down': r'slower|slow down|go slower'
        }

        self.get_logger().info('Command processor node initialized')

    def text_callback(self, msg):
        """Process recognized text commands"""
        text = msg.data.lower().strip()
        self.get_logger().info(f'Received command: "{text}"')

        # Process the command
        command_executed = False
        for command_type, pattern in self.command_patterns.items():
            if re.search(pattern, text):
                self.execute_command(command_type)
                command_executed = True
                response = f"Executing {command_type.replace('_', ' ')}"
                break

        if not command_executed:
            response = f"Unknown command: {text}"
            self.get_logger().warn(response)

        # Publish response
        response_msg = String()
        response_msg.data = response
        self.response_pub.publish(response_msg)

    def execute_command(self, command_type):
        """Execute the specified command"""
        twist = Twist()

        if command_type == 'move_forward':
            twist.linear.x = 0.5  # m/s
        elif command_type == 'move_backward':
            twist.linear.x = -0.5
        elif command_type == 'turn_left':
            twist.angular.z = 0.5  # rad/s
        elif command_type == 'turn_right':
            twist.angular.z = -0.5
        elif command_type == 'stop':
            # Already zero
            pass
        elif command_type == 'speed_up':
            # This would require a speed controller
            pass
        elif command_type == 'slow_down':
            # This would require a speed controller
            pass

        self.cmd_vel_pub.publish(twist)
        self.get_logger().info(f'Published command: {command_type}')

def main(args=None):
    rclpy.init(args=args)
    node = CommandProcessorNode()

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

## Configuration and Parameters

### Parameter Configuration

```yaml
# config/whisper_params.yaml
whisper_node:
  ros__parameters:
    model_size: "base"  # Options: tiny, base, small, medium, large
    sample_rate: 16000
    chunk_size: 1024
    min_audio_length: 1.0
    max_audio_length: 30.0
    language: "en"  # Language code
    device: "cuda"  # or "cpu"
```

## Launch Files

### Complete Voice System Launch

```python
# launch/voice_system.launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, RegisterEventHandler
from launch.event_handlers import OnProcessExit
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory
import os

def generate_launch_description():
    # Arguments
    use_sim_time = LaunchConfiguration('use_sim_time')
    params_file = LaunchConfiguration('params_file')

    # Whisper node
    whisper_node = Node(
        package='voice_command_processor',
        executable='whisper_node',
        name='whisper_node',
        parameters=[
            params_file,
            {'use_sim_time': use_sim_time}
        ],
        output='screen'
    )

    # Audio capture node
    audio_capture_node = Node(
        package='voice_command_processor',
        executable='audio_capture',
        name='audio_capture_node',
        parameters=[{'use_sim_time': use_sim_time}],
        output='screen'
    )

    # Command processor node
    command_processor_node = Node(
        package='voice_command_processor',
        executable='command_processor',
        name='command_processor',
        parameters=[{'use_sim_time': use_sim_time}],
        output='screen'
    )

    return LaunchDescription([
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation clock if true'
        ),
        DeclareLaunchArgument(
            'params_file',
            default_value=os.path.join(
                get_package_share_directory('voice_command_processor'),
                'config',
                'whisper_params.yaml'
            ),
            description='Path to parameters file'
        ),
        audio_capture_node,
        whisper_node,
        command_processor_node
    ])
```

## Performance Optimization

### Optimizing Whisper for Real-time Use

1. **Model Selection**: Use smaller models (tiny/base) for real-time applications
2. **Batch Processing**: Process audio in chunks to reduce latency
3. **GPU Acceleration**: Use CUDA if available for faster inference
4. **Audio Preprocessing**: Apply noise reduction and audio enhancement

### Real-time Considerations

- **Latency**: Balance between accuracy and response time
- **Resource Usage**: Monitor CPU/GPU usage during operation
- **Memory Management**: Efficiently handle audio buffers
- **Threading**: Use separate threads for audio capture and processing

## Troubleshooting

### Common Issues

1. **High Latency**: Reduce model size or optimize audio chunk size
2. **Recognition Errors**: Improve audio quality or adjust model parameters
3. **Memory Issues**: Monitor and optimize buffer sizes
4. **ROS Communication**: Ensure proper topic synchronization

### Debugging Tips

- Monitor audio input quality
- Check Whisper model loading time
- Verify ROS message publishing rates
- Test with pre-recorded audio samples

## Best Practices

1. **Model Selection**: Choose appropriate model size for your hardware
2. **Audio Quality**: Use good quality microphones for better recognition
3. **Error Handling**: Implement robust error handling for audio issues
4. **User Feedback**: Provide audio/visual feedback for command recognition
5. **Security**: Consider privacy implications of voice data processing
6. **Testing**: Test with various accents and environmental conditions