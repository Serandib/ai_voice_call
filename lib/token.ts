const SECRET = process.env.ADMIN_SECRET || "front-office-dev-secret";

function hex(buffer: ArrayBuffer) {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmac(payload: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return hex(signature);
}

function same(left: string, right: string) {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) {
    diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return diff === 0;
}

export async function signToken() {
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const payload = `v1:${exp}`;
  return `${payload}.${await hmac(payload)}`;
}

export async function verifyToken(token?: string | null) {
  if (!token) return false;
  const splitAt = token.lastIndexOf(".");
  if (splitAt <= 0) return false;
  const payload = token.slice(0, splitAt);
  const signature = token.slice(splitAt + 1);
  if (!same(signature, await hmac(payload))) return false;
  const exp = Number(payload.split(":")[1]);
  return Number.isFinite(exp) && exp > Date.now();
}

export async function passwordOk(input: string) {
  const expected = process.env.ADMIN_PASSWORD || "admin123";
  const encode = async (value: string) => {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return hex(digest);
  };
  return same(await encode(input), await encode(expected));
}
