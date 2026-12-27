# Hybrid Animation Render QA

## Use the chosen technique skill, then prove the result

- Read the hybrid technique skill the user chose as the main reference for style, camera and character construction, and keep the user's own character designs and original story.

- Turn every user correction into a named check before coding, such as feet following a body turn, a prop truly held, or the character staying inside the frame while the camera rotates. A correction the user had to repeat becomes a standing check for later versions.

- Treat a named technique as no proof of the result. Foot planting, heading in world space or a billboard rig can all be present while the frames still read stiff, so judge the rendered frames and not the description of the method.

## Check the frames where it usually breaks

- Confirm the camera angle visibly changes between storyboard beats before rendering. A storyboard whose panels share one angle will render as a still camera no matter what the shot list says, so fix the panels first.

- Extract still frames from the render at the hard moments before delivering, covering each body turn, the extremes of camera rotation, and any prop handoff or jump. Compare them side by side with the reference or approved concept.

- Check the walk in the frames, not the code. Left and right feet alternate and step smoothly, the step phase keeps running while the body turns instead of freezing mid stride, the feet reorient with the new heading, and the arm swing follows the stride rhythm instead of swinging like a robot.

- Check contact in the frames. A held prop touches the hand that holds it with fingers or grip reading clearly, feet meet their shadows and ground contact, and nothing floats beside the character or overlaps another character's head.

- Check the frame edges at every camera extreme. Keep a safe margin around heads, feet and held props while the camera rotates, widening the field of view or pulling the camera back when a character is cropped, and keep captions clear of feet and faces.

- Fix what the stills show and re-extract the same moments after the fix. Deliver only when the same frames that failed now pass, and name any flaw that remains instead of presenting the version as fully fixed.

## Render cheap first

- Prefer the CI render route with package and browser cache for browser based renders such as HyperFrames, and render tests at a low frame rate such as 12 fps until the look and movement are approved. Reserve the full frame rate for the approved version.

- Match the render route to the workload. A GPU session only helps GPU bound work such as Blender, while a browser and ffmpeg render is CPU bound and can run slower on a GPU notebook than in CI, so say so before starting a long render on the wrong route.

- Watch a render with a background or scheduled check that reports once when it finishes, instead of polling in chat. Send progress and the log link during a long wait so silence does not read as a hang.

- Compress the delivered video to the agreed size budget for its duration and resolution, and report the actual duration, resolution, frame rate and file size from the finished file.

## Available connectors

- [GitHub](/opt/hatch/connectors/github/CONNECTOR.md) for the CI render workflow, its cache, run status and the video artifact.

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Batch the user's visual corrections into one brief before re-rendering, so one render answers every named flaw instead of one flaw per render.

- Send the inspection stills and the source HTML with the video when the user wants to check the work, so the verdict can point at exact frames.
