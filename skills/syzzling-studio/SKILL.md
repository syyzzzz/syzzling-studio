---
name: syzzling-studio
description: Prepare, direct, test or package Syzzling performances using the CHIMERA performance fork, Syzzling Studio cue editor or Grok Vocal Director. Use for stage cues, Korean display alignment, layer timing and release review. Skip unrelated music and generic portfolio tasks.
---

# Syzzling performance workflow

Locate the three repos by name. Read the active checkout’s instructions and inspect its status. Distinguish the production checkout with private songs from the publishable fork. Check for sections and endingFairy in src/ui/components/DuetPage.tsx. Preserve the existing mix, voice assignments and timing unless requested.

## Prepare and direct

- Work on a copy of show.json. Check each voice and backing telemetry file, melody, audio and addon path against the show directory. Check layer offsets and gain before changing synthesis.
- Preserve Korean display spelling in displayLyrics separately from phonetic lyrics. Check explicit syllables, which take precedence. Compare sounding-note count to syllables, allowing rests and melisma parents. Inspect caption boundaries at slow speed and keep Hangul free of inserted hyphens.
- For a silent preview run node director.mjs --demo in grok-vocal-director and save its stdout as a fresh plan.json. Use live mode only for a requested model call with configured XAI_MODEL and XAI_API_KEY. Send just the direction and duration. Keep credentials out of browser code.
- Launch the editor locally as documented. Import the plan, then the show as merge target. Start at zero, use increasing section times in seconds, and budget 0.45 seconds per additional lead plus time to hold the final pose. Use closeup for a face finish or hip-waist for a full-body pose. Section labels are navigation only.
- Diff the export against the source. Only sections and endingFairy should change. Check the last cue, scrub, pause, resume, backing layers, caption placement and final framing in the actual player. A silent editor check alone does not verify rendering. For requested video exports, check frame cadence, end sync and credits at the requested dimensions.

## Release

Run node --test test.mjs in each standalone tool and bun run typecheck plus bun run test for fork changes. Report failures and untested paths separately. Keep local shows, production scripts containing song material, source recordings, scores, exports and secrets private. Review staged files explicitly. Preserve Jameson Hodge’s MIT notice, upstream contributors and data credits. Credit Syzzling for extensions and identify source works separately. Do not add unearned coauthors or rewrite inherited history. Publish only within the user's authorized scope.
