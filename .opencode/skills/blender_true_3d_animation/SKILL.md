# Blender True 3D Animation

## Match the reference honestly

- Analyse a reference video for style, story structure, camera, lighting and pacing before building. Keep characters and stories original and borrow only the craft.

- When the user asks for animation like a 3D reference, build real 3D geometry with real lighting in Blender. Flat layered cards, parallax planes or 2.5D tricks do not meet that bar and will be sent back.

- Say early if the available route can only produce flat output, and offer the true 3D route instead of delivering flat work as if it matched.

- Keep one consistent style across scenes, characters and props. Check a few rendered frames from different scenes side by side before rendering the full episode.

## Render on a route that can finish

- Prefer a GPU route for Blender renders, such as the Google Colab CLI connector doc when it is set up, or a CI render workflow when the user chooses it. Confirm the route and any cost or quota limit before a long render.

- Read the connector doc for the chosen route before provisioning anything, and stop or tear down any session you allocated when the render ends.

- Render a short test segment or still frames first to prove style, lighting and timing. A full render of the wrong look wastes the longest step.

- Send progress and the log during long renders without waiting to be asked. Silence during a slow render reads as a hang.

## Deliver and decide

- Show the finished video itself for the user's verdict before uploading, publishing or building more episodes on the same style.

- Keep source files, scripts and skills in the repo and deliver video as a build artifact or release only when the user agrees. Do not commit large video files unless the repo rules allow it.

- Record what was verified, such as duration, resolution and audio, and what only the user can judge, such as whether the style matches the reference.

## Available connectors

- [Google Colab CLI](~/workspace/custom-connectors/custom.google-colab/CONNECTOR.md) for GPU sessions that can run Blender headless, when that custom connector is present.

- [GitHub](/opt/hatch/connectors/github/CONNECTOR.md) for storing sources and skills, opening pull requests and reading render workflow results.

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Use a CI render workflow for short or repeatable renders when GPU quota is unavailable, and reserve GPU sessions for full episodes.

- Storyboard the episode beats before modelling, so scene count and shot lengths are fixed before expensive rendering starts.
