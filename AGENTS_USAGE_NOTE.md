# Agents usage

This is an honest breakdown of how the project was built regarding use of AI. Lately I tend to write less and less code myself, but I took this opportunity to reconnect with typescript and three.js and actually wrote the vast majority of the code myself.

AI (Claude Opus 4.8) was used for:

- Doing research about UTM coordinates and common problems in 3D viewers.
- Double checking my logic. Especially to validate my code around the UTM-3D back and forth conversion.
- Accelerate finding bugs when I was not seeing them.
- README.md - AI does great documentation. Written by AI, reshaped/reviewed by me.
- Tests - I normally let AI write tests and then I review and fix them.
- Zoom/Framing calculations in renderPipeline.ts - I've done camera math a lot and didn't want to spend time on it again, honestly.
