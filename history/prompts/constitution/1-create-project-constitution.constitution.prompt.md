---
id: 1
title: Create Project Constitution
stage: constitution
date: 2025-12-17
surface: agent
model: claude-sonnet-4-5-20250929
feature: none
branch: master
user: claude-sonnet-4-5-20250929
command: /sp.constitution
labels: [constitution,setup,project]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
  - history/prompts/constitution/1-create-project-constitution.constitution.prompt.md
tests:
  - none
---

## Prompt

/sp.constitution

Project:
AI / Spec-Driven Book Creation – Physical AI & Humanoid Robotics

Purpose:
Write a Docusaurus book (GitHub Pages) that teaches Embodied Intelligence and Physical AI through humanoid robotics.

Principles:
- Simulation-first, hardware-optional
- Technically accurate (ROS 2, Gazebo, Unity, NVIDIA Isaac)
- Concept → Architecture → Code → Lab
- Reproducible and student-friendly

Audience:
Senior AI, Robotics, and CS students

## Response snapshot

Created the initial project constitution for the AI / Spec-Driven Book Creation – Physical AI & Humanoid Robotics project. The constitution includes six core principles aligned with the project goals, technology stack requirements, development workflow guidelines, and governance rules.

## Outcome

- ✅ Impact: Created initial project constitution with 6 core principles
- 🧪 Tests: none
- 📁 Files: Updated .specify/memory/constitution.md, created history/prompts/constitution/1-create-project-constitution.constitution.prompt.md
- 🔁 Next prompts: Continue with feature specification using /sp.specify
- 🧠 Reflection: The constitution properly captures the simulation-first, technically accurate, and student-friendly nature of the project

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): Begin feature specification phase