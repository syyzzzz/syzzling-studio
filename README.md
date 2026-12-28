# Syzzling Studio

[Open Studio](https://syyzzzz.github.io/) · [Score & timing](https://syyzzzz.github.io/syzzling-studio/) · [Download the Codex skill](https://syyzzzz.github.io/syzzling-studio/syzzling-studio.zip)

Choose a single-line MIDI track to prepare melody.json with neutral syllables and tempo-aware durations. Use an original recording to place markers and export plan.json. Files are processed locally. MIDI parsing uses @tonejs/midi and dependencies under [these licenses](vendor/NOTICE.txt). The agent skill renders WAV and telemetry locally inside [the CHIMERA fork](https://github.com/syyzzzz/chimera-vocal-synth).

[Vocal Director](https://syyzzzz.github.io/#direct) handles breathing and delivery. Stage Director is the browser cue editor for multi-voice CHIMERA performances. Scrub through a silent stage plan, name sections, and choose when the performers hold their final pose. Files stay on your device.

![Studio with a 30-second Director plan](studio.png)

## Try the workflow

Run `python3 -m http.server 8000 --bind 127.0.0.1` here and open http://127.0.0.1:8000. No build or API key required. For a free static deployment, serve the root of main with GitHub Pages.

1. Choose **Edit stage cues**. Preview the sample or import a stage plan from director.mjs. A plan contains duration in seconds, an ordered sections array of time and label pairs with an optional pre-roll, and a closeup or hip-waist pose.
2. Set the duration to match your own recording. Keep the last cue early enough for all performers. The player staggers leads by 0.45 seconds each.
3. Save a plan to resume editing. Export a patch for just the two player fields, or import an existing show.json as a merge target. The editor replaces sections and endingFairy on export. Choose **Replace timeline with show cues** to edit existing sections. Check the estimated duration against your recording. The editor does not inspect media lengths.
4. Use the exported show.json in a copy of your local show directory with the Syzzling CHIMERA fork. The standalone editor does not render vocals or load audio.

Run `node --test test.mjs` with Node 22+. The optional Codex workflow is in skills/syzzling-studio.

MIT · Syzzling. Designed for the performance extensions to [Jameson Hodge’s CHIMERA](https://github.com/jamesondh/chimera-vocal-synth). [Performance channel](https://www.youtube.com/channel/UCEUDosKMsRLTXAOWBUviyGg).
