export function compile(plan, show = {}) {
  if (!show || typeof show !== "object" || Array.isArray(show))
    throw Error("Expected a show object");
  const { duration, sections, pose } = plan;
  if (
    !Number.isFinite(duration) ||
    duration < 2 ||
    duration > 7200 ||
    !Array.isArray(sections) ||
    sections.length < 2 ||
    sections.length > 32 ||
    !["hip-waist", "closeup"].includes(pose)
  )
    throw Error("Use 2–32 cues, 2–7200 seconds and a supported pose.");
  const cleaned = sections.map(({ time, label }, i) => {
    if (
      !Number.isFinite(time) ||
      (i === 0 ? time !== 0 : time <= sections[i - 1].time) ||
      time >= duration ||
      typeof label !== "string" ||
      !label.trim() ||
      label.length > 60
    )
      throw Error(
        "Check cue " +
          (i + 1) +
          ". Start at 0, then increase times within duration. Name each cue.",
      );
    return { time, label: label.trim() };
  });
  return {
    ...show,
    sections: cleaned,
    endingFairy: { start: cleaned.at(-1).time, pose },
  };
}
