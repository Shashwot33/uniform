import { Resend } from 'resend';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { contactContent } from '../../../data/contact';
import { isRecord, validateEnquiry } from '../../lib/enquiry';
import { orderDirectory } from '../../lib/shop-orders';

export const runtime = 'nodejs';

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function isSyntaxError(error: unknown): error is SyntaxError {
  return error instanceof SyntaxError;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  return (realIp || forwarded || 'unknown').slice(0, 100);
}

function isRateLimited(ip: string, now: number): { limited: boolean; retryAfter: number } {
  for (const [key, entry] of rateLimits) {
    if (entry.resetAt <= now) rateLimits.delete(key);
  }

  const current = rateLimits.get(ip);
  if (!current) {
    rateLimits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { limited: false, retryAfter: 0 };
  }
  if (current.count >= RATE_LIMIT) {
    return {
      limited: true,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { limited: false, retryAfter: 0 };
}

export async function POST(request: Request) {
  const limit = isRateLimited(clientIp(request), Date.now());
  if (limit.limited) {
    return Response.json(
      { ok: false, message: contactContent.errors.rateLimit },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } },
    );
  }

  const rawBody = await request.text();
  if (rawBody.length > 16_384) {
    return Response.json(
      { ok: false, message: contactContent.apiErrors.oversized },
      { status: 413 },
    );
  }

  let input: unknown;
  try {
    input = JSON.parse(rawBody);
  } catch (error) {
    if (!isSyntaxError(error)) throw error;
    return Response.json(
      { ok: false, message: contactContent.apiErrors.invalidJson },
      { status: 400 },
    );
  }

  if (!isRecord(input)) {
    return Response.json(
      { ok: false, message: contactContent.apiErrors.invalidObject },
      { status: 400 },
    );
  }

  if (typeof input.website === 'string' && input.website.trim()) {
    return Response.json(
      { ok: false, message: contactContent.apiErrors.rejected },
      { status: 400 },
    );
  }

  const validation = validateEnquiry(input);
  if (!validation.value) {
    return Response.json(
      {
        ok: false,
        message: contactContent.errors.request,
        errors: validation.errors,
      },
      { status: 422 },
    );
  }

  const enquiry = validation.value;
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = process.env.ENQUIRY_TO?.trim();
  if (!apiKey || !recipient) {
    try {
      const folder=path.join(orderDirectory(),'enquiries');
      await mkdir(folder,{recursive:true,mode:0o700});
      await writeFile(path.join(folder,randomUUID()+'.json'),JSON.stringify({receivedAt:new Date().toISOString(),...enquiry}),{flag:'wx',mode:0o600});
      return Response.json({ ok: true });
    } catch {
      return Response.json({ ok:false,message:contactContent.genericError },{status:503});
    }
  }

  const resend = new Resend(apiKey);
  const sender = process.env.ENQUIRY_FROM?.trim() || 'Uniform enquiries <onboarding@resend.dev>';
  const subjectInstitution = enquiry.institution.replace(/[\r\n]+/g, ' ');
  const message = [
    `Name: ${enquiry.name}`,
    `Phone: ${enquiry.phone}`,
    `Email: ${enquiry.email || 'Not provided'}`,
    `Institution: ${enquiry.institution}`,
    `Category: ${enquiry.category}`,
    `Approximate students: ${enquiry.students}`,
    `Estimate: ${enquiry.estimate || 'Not provided'}`,
    '',
    enquiry.message,
  ].join('\n');

  try {
    const result = await resend.emails.send({
      from: sender,
      to: [recipient],
      subject: `Uniform enquiry from ${subjectInstitution}`,
      text: message,
    });
    if (result.error) {
      console.error('Resend rejected an enquiry email.', result.error);
      return Response.json(
        { ok: false, message: contactContent.genericError },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error('Unable to deliver an enquiry email.', error);
    return Response.json(
      { ok: false, message: contactContent.genericError },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
