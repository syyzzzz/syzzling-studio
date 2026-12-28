"""Run inside CHIMERA. Never overwrite an existing performance."""
import argparse, json, math, os, pathlib, subprocess, wave
P=pathlib.Path
a=argparse.ArgumentParser()
a.add_argument("score",type=P)
a.add_argument("destination",type=P)
a.add_argument("--voice",choices=["male","female","child"],default="female")
args=a.parse_args()
if not P("crates/chimera-cli").is_dir(): a.error("Run from the CHIMERA repository root.")
score=json.loads(args.score.read_text())
notes=score["notes"]
if not 1<=score["bpm"]<=600 or not 0<=score.get("t0",.3)<=30 or not 1<=len(notes)<=8500:a.error("Check tempo, lead-in and note count.")
if not all(0<=p<=127 and math.isfinite(d) and d>0 for p,d in notes):a.error("Invalid note.")
if sum(d for p,d in notes)*60/score["bpm"]>1201:a.error("Limit the score to 20 minutes.")
out=args.destination.resolve()
out.mkdir(parents=True,exist_ok=False)
cmd=[os.environ['CHIMERA_BIN']] if os.getenv('CHIMERA_BIN') else ['cargo','run','--release','-p','chimera-cli','--']
subprocess.run(cmd+['render','notes',str(args.score.resolve()),str(out/'voice'),args.voice,'--tele',str(out/'voice.tele')],check=True)
with wave.open(str(out/'voice.wav'),'rb') as f:
 seconds=f.getnframes()/f.getframerate()
size=(out/'voice.tele').stat().st_size
if not size or not seconds:raise ValueError("Empty render")
print(f"Verified {seconds:.2f}s WAV and {size} bytes of telemetry in {out}")
