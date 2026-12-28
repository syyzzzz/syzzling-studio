import { compile } from "./cues.mjs";
const el = (id) => document.getElementById(id);
let plan = {
    duration: 30,
    sections: [
      { time: 0, label: "Entrance" },
      { time: 9, label: "Ensemble" },
      { time: 21, label: "Spotlight" },
      { time: 27, label: "Final pose" },
    ],
    pose: "closeup",
  },
  show,
  frame;
function stop() {
  cancelAnimationFrame(frame);
  frame = null;
  el("play").textContent = "▶ Preview";
}
function seek(t) {
  el("slider").value = t;
  const s = plan.sections.filter((c) => c.time <= t).at(-1);
  el("clock").textContent = t.toFixed(2) + " / " + plan.duration + " s";
  el("active").textContent =
    (s?.label ?? "Pre-roll") +
    (s === plan.sections.at(-1) ? " · " + plan.pose : "");
}
function refresh() {
  stop();
  el("error").textContent = "";
  el("track").replaceChildren();
  try {
    compile(plan);
  } catch (e) {
    el("error").textContent = e.message;
    return;
  }
  el("slider").max = plan.duration;
  if (plan.sections[0].time > 0) {
    const space = document.createElement("span");
    space.style.flex = plan.sections[0].time + " 1 0";
    el("track").append(space);
  }
  plan.sections.forEach((s, i) => {
    const b = document.createElement("button");
    b.textContent = "  " + s.label;
    b.style.flex =
      (plan.sections[i + 1]?.time ?? plan.duration) - s.time + " 1 0";
    b.onclick = () => seek(s.time);
    el("track").append(b);
  });
  seek(+el("slider").value);
}
function draw() {
  el("rows").replaceChildren();
  el("duration").value = plan.duration;
  el("pose").value = plan.pose;
  plan.sections.forEach((s, i) => {
    const row = document.createElement("div");
    row.className = "row";
    for (const key of ["time", "label"]) {
      const input = document.createElement("input");
      input.value = s[key];
      input.type = key === "time" ? "number" : "text";
      input.setAttribute("aria-label", key + " " + (i + 1));
      input.oninput = () => {
        s[key] = key === "time" ? input.valueAsNumber : input.value;
        refresh();
      };
      row.append(input);
    }
    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.ariaLabel = "Delete cue " + (i + 1);
    remove.disabled = !i || plan.sections.length <= 2;
    remove.onclick = () => {
      plan.sections.splice(i, 1);
      draw();
    };
    row.append(remove);
    el("rows").append(row);
  });
  refresh();
}
function safe(fn) {
  return async () => {
    try {
      await fn();
    } catch (e) {
      el("error").textContent = e.message;
    }
  };
}
el("duration").oninput = (e) => {
  plan.duration = e.target.valueAsNumber;
  refresh();
};
el("pose").onchange = (e) => {
  plan.pose = e.target.value;
  refresh();
};
el("slider").oninput = safe(() => {
  compile(plan);
  seek(+el("slider").value);
});
el("add").onclick = safe(() => {
  compile(plan);
  const a = plan.sections;
  if (a.length === 32) throw Error("Maximum 32 cues");
  const time = (a.at(-1).time + a.at(-2).time) / 2;
  a.splice(-1, 0, { time, label: "New cue" });
  draw();
});
el("play").onclick = safe(() => {
  if (frame) return stop();
  compile(plan);
  el("play").textContent = "Ⅱ Pause";
  let last = performance.now(),
    t = +el("slider").value;
  if (t >= plan.duration) t = 0;
  function tick(now) {
    t += (now - last) / 1000;
    last = now;
    seek(Math.min(t, plan.duration));
    if (t >= plan.duration) return stop();
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
});
el("file").onchange = safe(async () => {
  const file = el("file").files[0];
  if (!file) return;
  const data = JSON.parse(await file.text());
  if (
    typeof data.audio === "string" &&
    Array.isArray(data.voices) &&
    data.voices.length
  ) {
    show = data;
    el("existing").hidden =
      !Array.isArray(show.sections) || !show.sections.length;
    el("export").textContent = "Export show.json";
    el("status").textContent =
      "Show loaded. Export replaces sections and endingFairy. Keep your original.";
    refresh();
  } else {
    const { sections } = compile(data);
    plan = { duration: data.duration, pose: data.pose, sections };
    draw();
  }
});
el("existing").onclick = safe(() => {
  const sections = structuredClone(show.sections);
  const start = show.endingFairy?.start ?? sections.at(-1).time;
  if (start < sections.at(-1).time)
    throw Error(
      "This ending precedes the last section. Keep the original show.",
    );
  if (start > sections.at(-1).time)
    sections.push({ time: start, label: "Final pose" });
  const duration = Math.ceil(start + 0.45 * (show.voices.length - 1) + 4);
  const pose = show.endingFairy?.pose ?? "closeup";
  const checked = compile({ duration, sections, pose });
  plan = { duration, sections: checked.sections, pose };
  el("status").textContent =
    "Show cues loaded. Duration estimated from last cue. Set the recording length before exporting.";
  draw();
});
function save(isPlan) {
  const patch = compile(plan, show),
    a = document.createElement("a");
  a.download = isPlan ? "plan.json" : show ? "show.json" : "patch.json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(isPlan ? plan : patch, null, 2)], {
      type: "application/json",
    }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
el("save").onclick = safe(() => save(true));
el("export").onclick = safe(() => save(false));
draw();

if (new URLSearchParams(location.search).get("demo") === "director") {
  plan = { duration: 30, ...{
  "pose": "hip-waist",
  "sections": [
    { "time": 0, "label": "Solo entrance" },
    { "time": 8, "label": "Group reveal" },
    { "time": 18, "label": "Return to center" },
    { "time": 26, "label": "Hold the pose" }
  ]
} };
  el("status").textContent = "Hand-written Vocal Director demo. Select any section to preview its timing.";
  draw();
}

window.addEventListener('message', e=>{
 if(e.origin!==location.origin || e.source!==parent || parent===window)return
 if(e.data?.type==='pause')stop()
 if(e.data?.type==='stage-plan')safe(()=>{
   const data=e.data.plan
   const {sections}=compile(data)
   stop()
   plan={duration:data.duration, pose:data.pose, sections}
   draw()
   seek(0)
   el('status').textContent='Performance Agent · imported'
 })()
})
