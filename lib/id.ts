export function uid(prefix: string) {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const body = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${body}`;
}
