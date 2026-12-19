import { createCipheriv, createDecipheriv, createHash, randomBytes, randomInt } from "node:crypto";

/**
 * Stateless "are you human" check, so it works on serverless hosting with no database or cache.
 * The 5-digit code is sealed inside the token (AES-256-GCM), so only this server can read it.
 * Set CAPTCHA_SECRET in the host's environment variables; the fallback below is only for local use.
 */
const KEY = createHash("sha256").update(process.env.CAPTCHA_SECRET ?? "deeshawears-local-dev-secret").digest();
const TTL_MS = 10 * 60 * 1000;

export function newToken(): { token: string; code: string } {
  const code = String(randomInt(10000, 100000));
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", KEY, iv);
  const sealed = Buffer.concat([cipher.update(JSON.stringify({ c: code, e: Date.now() + TTL_MS }), "utf8"), cipher.final()]);
  return { token: Buffer.concat([iv, cipher.getAuthTag(), sealed]).toString("base64url"), code };
}

/** The code inside a token, or null if the token is forged, damaged or older than 10 minutes. */
export function readToken(token: string | null | undefined): string | null {
  try {
    const raw = Buffer.from(token ?? "", "base64url");
    if (raw.length < 29) return null;
    const decipher = createDecipheriv("aes-256-gcm", KEY, raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const body = JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8")) as { c: string; e: number };
    return body.e > Date.now() ? body.c : null;
  } catch {
    return null;
  }
}

/** 180x56 SVG: the digits, slightly rotated, behind a few curved lines. */
export function svg(code: string): string {
  const lines = Array.from({ length: 6 }, () => {
    const p = () => `${randomInt(0, 181)} ${randomInt(0, 57)}`;
    return `<path d="M${p()} Q${p()} ${p()}" stroke="#9aa6b8" stroke-width="1.2" fill="none"/>`;
  }).join("");
  const digits = [...code]
    .map((d, i) => {
      const x = 18 + i * 31;
      const y = 34 + randomInt(-3, 4);
      return `<text x="${x}" y="${y}" font-family="monospace" font-size="27" font-weight="700" fill="#1e293b" transform="rotate(${randomInt(-12, 13)} ${x} 30)">${d}</text>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="56" viewBox="0 0 180 56"><rect width="180" height="56" fill="#eef1f6"/>${lines}${digits}</svg>`;
}

/** Spoken-style alternative: one phone-keypad (DTMF) tone per digit, as a 16-bit mono WAV. */
export function wav(code: string): Buffer {
  const rate = 8000;
  const rows = [697, 770, 852, 941];
  const cols = [1209, 1336, 1477];
  const samples: number[] = [];
  for (const ch of code) {
    const n = Number(ch);
    const [lo, hi] = n === 0 ? [rows[3], cols[1]] : [rows[Math.floor((n - 1) / 3)], cols[(n - 1) % 3]];
    for (let i = 0; i < rate * 0.4; i++) {
      const fade = Math.min(1, i / 200, (rate * 0.4 - i) / 200);
      samples.push(Math.round(((Math.sin((2 * Math.PI * lo * i) / rate) + Math.sin((2 * Math.PI * hi * i) / rate)) / 2) * 0.6 * fade * 32767));
    }
    for (let i = 0; i < rate * 0.25; i++) samples.push(0);
  }
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(v, i * 2));
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}
