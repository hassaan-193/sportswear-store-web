import { readToken } from "@/lib/captcha";
import { handle } from "@/lib/data";
import type { Locale } from "@/lib/i18n";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Vercel functions accept request bodies up to 4.5 MB, so the logo limit is 4 MB here (the form checks the same).
const MAX_LOGO = 4 * 1024 * 1024;
type Errors = Record<string, string[]>;
const text = (fd: FormData, k: string) => (typeof fd.get(k) === "string" ? (fd.get(k) as string).trim() : "");

/**
 * Receives the inquiry form and emails it to the sales inbox through Resend (https://resend.com).
 * Set RESEND_API_KEY and INQUIRY_TO_EMAIL (and optionally INQUIRY_FROM_EMAIL) in the host's environment variables.
 * Without them the form answers "not set up" instead of pretending the message was sent.
 */
export async function POST(req: Request) {
  const fd = await req.formData().catch(() => null);
  if (!fd) return Response.json({ errors: { form: ["Bad request."] } }, { status: 400 });

  const errors: Errors = {};
  const name = text(fd, "name");
  const email = text(fd, "email");
  const company = text(fd, "company");
  const phone = text(fd, "phone");
  const qty = text(fd, "qty");
  const details = text(fd, "details");
  const captcha = text(fd, "captcha");
  const locale: Locale = text(fd, "locale") === "de" ? "de" : "en";

  if (!name || name.length > 120) errors.name = ["Please enter your name."];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) errors.email = ["Please enter a valid email."];
  if (company.length > 160) errors.company = ["Too long."];
  if (phone.length > 40) errors.phone = ["Too long."];
  if (qty && !/^\d{1,7}$/.test(qty)) errors.qty = ["Numbers only."];
  if (details.length > 4000) errors.details = ["Too long (4000 characters max)."];
  if (!text(fd, "consent")) errors.consent = ["Please accept to continue."];
  if (!/^\d{5}$/.test(captcha) || readToken(text(fd, "captcha_token")) !== captcha) errors.captcha = ["Wrong or expired code."];

  const logo = fd.get("logo");
  const file = logo instanceof File && logo.size > 0 ? logo : null;
  if (file) {
    if (file.size > MAX_LOGO) errors.logo = ["Max 4 MB."];
    else if (!/\.(png|jpe?g|pdf)$/i.test(file.name)) errors.logo = ["PNG, JPG or PDF only."];
  }
  if (Object.keys(errors).length) return Response.json({ message: "Invalid", errors }, { status: 422 });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO_EMAIL;
  if (!key || !to) return Response.json({ errors: { form: ["Inquiries are not set up on this site yet."] } }, { status: 503 });

  let items = "";
  try {
    const parsed = JSON.parse(text(fd, "items") || "[]") as { id?: number; qty?: number }[];
    items = (Array.isArray(parsed) ? parsed.slice(0, 30) : [])
      .map((i) => {
        const hit = handle(`/selection?ids=${Number(i.id) || 0}`, locale).body as { name: string }[];
        return `- ${hit[0]?.name ?? `Product #${Number(i.id) || "?"}`} × ${Math.max(1, Math.min(1000000, Number(i.qty) || 1))}`;
      })
      .join("\n");
  } catch {
    items = "";
  }

  const body = [
    `New inquiry from ${name} <${email}>`,
    company && `Company: ${company}`,
    phone && `Phone: ${phone}`,
    qty && `Quantity: ${qty}`,
    items && `\nQuote list:\n${items}`,
    details && `\nDetails:\n${details}`,
  ]
    .filter(Boolean)
    .join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.INQUIRY_FROM_EMAIL ?? "Deeshawears <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `New inquiry from ${name}`,
      text: body,
      attachments: file ? [{ filename: file.name, content: Buffer.from(await file.arrayBuffer()).toString("base64") }] : undefined,
    }),
  }).catch(() => null);

  if (!res || !res.ok) return Response.json({ errors: { form: ["Could not send right now. Please try again."] } }, { status: 502 });
  return Response.json({ ok: true }, { status: 201 });
}
