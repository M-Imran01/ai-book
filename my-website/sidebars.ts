import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  // By default, Docusaurus generates a sidebar from the docs folder structure
  tutorialSidebar: [
    {
      type: 'category',
      label: 'Introduction',
      items: ['intro'],
    },
    {
      type: 'category',
      label: 'Module 1: ROS 2 - Robotic Nervous System',
      items: [
        'module1/intro',
        'module1/ros2-concepts',
        'module1/rclpy-examples',
        'module1/humanoid-urdf',
      ],
    },
    {
      type: 'category',
      label: 'Module 2: Digital Twins - Gazebo & Unity',
      items: [
        'module2/intro',
        'module2/gazebo-physics',
        'module2/sensor-modeling',
        'module2/unity-interaction',
      ],
    },
    {
      type: 'category',
      label: 'Module 3: AI Robot Brain - NVIDIA Isaac',
      items: [
        'module3/intro',
        'module3/isaac-sim',
        'module3/vslam-nav2',
      ],
    },
    {
      type: 'category',
      label: 'Module 4: Vision-Language-Action Systems',
      items: [
        'module4/intro',
        'module4/whisper-voice-input',
        'module4/llm-task-planning',
        'module4/ros2-action-execution',
      ],
    },
    {
      type: 'category',
      label: 'Module 5: Capstone - Autonomous Humanoid',
      items: [
        'module5/intro',
        'module5/end-to-end-demo',
      ],
    },
  ],

  // But you can create a sidebar manually
  /*
  tutorialSidebar: [
    'intro',
    'hello',
    {
      type: 'category',
      label: 'Tutorial',
      items: ['tutorial-basics/create-a-document'],
    },
  ],
   */
};

export default sidebars;
