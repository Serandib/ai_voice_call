export function formatStamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatDuration(start: string, end?: string) {
  if (!end) return "Live";
  const seconds = Math.max(0, Math.round((+new Date(end) - +new Date(start)) / 1000));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function outcomeLabel(outcome: string) {
  if (outcome === "in_progress") return "Live";
  if (outcome === "transferred") return "Transferred";
  if (outcome === "abandoned") return "Hung up";
  if (outcome === "completed") return "Completed";
  return outcome;
}
