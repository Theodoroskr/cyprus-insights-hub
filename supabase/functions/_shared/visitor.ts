/** Only the platform-added header, never caller-controlled x-forwarded-for. */
export function clientAddress(headers: Headers): string | null {
  const ip = headers.get("sb-forwarded-for")?.split(",").at(-1)?.trim();
  if (!ip) return null;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip) && ip.split(".").every(n => Number(n) <= 255)) return ip;
  if (/^[a-fA-F0-9:]+$/.test(ip) && ip.includes(":")) {
    try { return new URL(`http://[${ip}]/`).hostname.slice(1, -1); } catch { return null; }
  }
  return null;
}

export async function visitorHash(secret: string, ip: string, agent: string, visitor: string, day: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(JSON.stringify([day, ip, agent.slice(0, 512), visitor])));
  return Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, "0")).join("");
}