import { handleAdminLogin, handleAdminLogout } from './worker/auth';
import {
  handleAdminAnalyzePhotos,
  handleAdminCreateProject,
  handleAdminDeleteProject,
  handleAdminListProjects,
  handleAdminSession,
  handleAdminUpdateProject,
  handleAdminUpdateSiteSettings,
  handleAdminUploadPhoto,
  handlePublicProjects,
  handlePublicSiteSettings,
  handleServePhoto,
} from './worker/projects';
import type { Env } from './worker/types';

interface QuotePayload {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  projectType?: unknown;
  zipCode?: unknown;
  notes?: unknown;
  website?: unknown;
}

const BUSINESS_EMAIL = 'quotes@colormeworld.net';
const BUSINESS_PHONE_DISPLAY = '(949) 350-1552';
const BUSINESS_PHONE_E164 = '+19493501552';

const VCARD_LINES = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  'N:Rodriguez;Antonio;;;',
  'FN:Antonio Rodriguez - Color Me World',
  'ORG:Color Me World',
  'TITLE:Interior Painting Specialist',
  'TEL;TYPE=CELL,VOICE:+19493501552',
  'EMAIL;TYPE=PREF,INTERNET:quotes@colormeworld.net',
  'URL:https://colormeworld.net',
  'X-SOCIALPROFILE;type=instagram:https://instagram.com/color_me_world',
  'END:VCARD',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function buildVCardResponse(method: string): Response {
  const payload = `${VCARD_LINES.join('\r\n')}\r\n`;
  return new Response(method === 'HEAD' ? null : payload, {
    status: 200,
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Antonio-Rodriguez-Color-Me-World.vcf"',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

function renderLeadEmailHtml(lead: {
  name: string;
  phone: string;
  email: string;
  projectType: string;
  zipCode: string;
  notes: string;
}): string {
  const name = escapeHtml(lead.name);
  const phone = escapeHtml(lead.phone);
  const phoneDigits = lead.phone.replace(/[^\d+]/g, '');
  const email = escapeHtml(lead.email);
  const projectType = escapeHtml(lead.projectType);
  const zipCode = escapeHtml(lead.zipCode);
  const notes = lead.notes ? escapeHtml(lead.notes).replace(/\n/g, '<br />') : '<em>None provided</em>';

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#FAFAF8;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#22252A;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E5E0D8;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="background-color:#4A6B5D;padding:20px 24px;color:#FFFFFF;">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;opacity:0.9;">Color Me World • New Website Lead</div>
          <h1 style="margin:6px 0 0;font-size:22px;line-height:1.3;color:#FFFFFF;">Free Estimate Request from ${name}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F3F1EC;border:1px solid #E5E0D8;border-radius:12px;padding:16px;">
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#5C636E;width:140px;vertical-align:top;"><strong>Customer</strong></td>
              <td style="padding:6px 0;font-size:14px;color:#22252A;">${name}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#5C636E;vertical-align:top;"><strong>Phone</strong></td>
              <td style="padding:6px 0;font-size:14px;"><a href="tel:${escapeHtml(phoneDigits)}" style="color:#4A6B5D;font-weight:600;text-decoration:none;">${phone}</a></td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#5C636E;vertical-align:top;"><strong>Email</strong></td>
              <td style="padding:6px 0;font-size:14px;"><a href="mailto:${email}" style="color:#4A6B5D;font-weight:600;text-decoration:none;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#5C636E;vertical-align:top;"><strong>Project Type</strong></td>
              <td style="padding:6px 0;font-size:14px;color:#22252A;">${projectType}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#5C636E;vertical-align:top;"><strong>ZIP / Area</strong></td>
              <td style="padding:6px 0;font-size:14px;color:#22252A;">${zipCode}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#5C636E;vertical-align:top;"><strong>Notes</strong></td>
              <td style="padding:6px 0;font-size:14px;color:#22252A;line-height:1.5;">${notes}</td>
            </tr>
          </table>

          <div style="margin-top:20px;">
            <a href="tel:${escapeHtml(phoneDigits)}" style="display:inline-block;padding:11px 18px;border-radius:10px;background-color:#D97736;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;margin-right:8px;">Call ${name}</a>
            <a href="sms:${escapeHtml(phoneDigits)}" style="display:inline-block;padding:11px 18px;border-radius:10px;background-color:#4A6B5D;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;">Text ${name}</a>
          </div>
          <p style="margin:18px 0 0;font-size:12px;color:#5C636E;">
            Tip: Hit Reply in your inbox to respond directly to ${email}.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function handleQuoteSubmission(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        Allow: 'POST, OPTIONS',
      },
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      { ok: false, error: 'Method not allowed' },
      405,
      { Allow: 'POST, OPTIONS' },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return jsonResponse({ ok: false, error: 'Invalid request payload.' }, 400);
  }

  const body = rawBody as QuotePayload;

  // Honeypot check: quietly succeed for bots without sending email.
  if (cleanString(body.website).length > 0) {
    return jsonResponse({
      ok: true,
      message: 'Thank you! Antonio received your request and will reach out within 24 hours.',
    });
  }

  const name = cleanString(body.name);
  const phone = cleanString(body.phone);
  const email = cleanString(body.email);
  const projectType = cleanString(body.projectType);
  const zipCode = cleanString(body.zipCode);
  const notes = cleanString(body.notes);

  const fieldErrors: Record<string, string> = {};

  if (name.length < 2 || name.length > 120) {
    fieldErrors.name = 'Please enter your full name (between 2 and 120 characters).';
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7 || phone.length > 40) {
    fieldErrors.phone = 'Please enter a valid phone number.';
  }

  if (!EMAIL_REGEX.test(email) || email.length > 200) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (projectType.length < 2 || projectType.length > 100) {
    fieldErrors.projectType = 'Please choose a project type.';
  }

  if (zipCode.length < 2 || zipCode.length > 60) {
    fieldErrors.zipCode = 'Please enter your ZIP code or neighborhood.';
  }

  if (notes.length > 2000) {
    fieldErrors.notes = 'Notes must be 2,000 characters or fewer.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return jsonResponse(
      {
        ok: false,
        error: 'Please check the highlighted fields and try again.',
        fieldErrors,
      },
      400,
    );
  }

  if (!env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY is not configured; cannot dispatch quote lead email.');
    return jsonResponse(
      {
        ok: false,
        error: `Quote email service is not configured yet. Please call or text Antonio directly at ${BUSINESS_PHONE_DISPLAY}.`,
      },
      503,
    );
  }

  const fromAddress = env.QUOTE_FROM_EMAIL || `Color Me World <${BUSINESS_EMAIL}>`;
  const toAddress = env.QUOTE_TO_EMAIL || BUSINESS_EMAIL;

  const textBody = [
    'New Free Estimate Request | Color Me World',
    '',
    `Customer: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Project Type: ${projectType}`,
    `ZIP / Area: ${zipCode}`,
    `Notes: ${notes || 'None provided'}`,
    '',
    `Direct call fallback: ${BUSINESS_PHONE_E164}`,
  ].join('\n');

  let resendResponse: Response;
  try {
    resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toAddress],
        reply_to: email,
        subject: `New Quote Request: ${projectType} from ${name} (${zipCode})`,
        html: renderLeadEmailHtml({ name, phone, email, projectType, zipCode, notes }),
        text: textBody,
      }),
    });
  } catch (error) {
    console.error('Failed to reach Resend API:', error instanceof Error ? error.message : String(error));
    return jsonResponse(
      {
        ok: false,
        error: `Could not reach our email service right now. Please call or text Antonio directly at ${BUSINESS_PHONE_DISPLAY}.`,
      },
      502,
    );
  }

  if (!resendResponse.ok) {
    const errorText = await resendResponse.text().catch(() => '');
    console.error('Resend API error:', resendResponse.status, errorText.slice(0, 300));
    return jsonResponse(
      {
        ok: false,
        error: `We could not deliver your request right now. Please call or text Antonio directly at ${BUSINESS_PHONE_DISPLAY}.`,
      },
      502,
    );
  }

  return jsonResponse({
    ok: true,
    message: 'Thank you! Antonio received your estimate request and will reach out within 24 hours.',
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const rawPath = url.pathname.replace(/\/+$/, '') || '/';
    const normalizedPath = rawPath.toLowerCase();

    if (normalizedPath === '/contact.vcf' || normalizedPath === '/tony.vcf') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', {
          status: 405,
          headers: { Allow: 'GET, HEAD' },
        });
      }
      return buildVCardResponse(request.method);
    }

    if (normalizedPath === '/api/quote') {
      return handleQuoteSubmission(request, env);
    }

    // Public project gallery & live site settings
    if (normalizedPath === '/api/projects') {
      return handlePublicProjects(request, env);
    }
    if (normalizedPath === '/api/site-settings') {
      return handlePublicSiteSettings(request, env);
    }
    if (normalizedPath.startsWith('/api/photos/')) {
      return handleServePhoto(request, env, rawPath.slice('/api/photos/'.length));
    }

    // Admin authentication & session
    if (normalizedPath === '/api/admin/session') {
      return handleAdminSession(request, env);
    }
    if (normalizedPath === '/api/admin/login') {
      return handleAdminLogin(request, env);
    }
    if (normalizedPath === '/api/admin/logout') {
      return handleAdminLogout(request);
    }

    // Admin project & settings API
    if (normalizedPath === '/api/admin/projects') {
      if (request.method === 'GET') return handleAdminListProjects(request, env);
      if (request.method === 'POST') return handleAdminCreateProject(request, env);
      return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'GET, POST' });
    }
    if (normalizedPath.startsWith('/api/admin/projects/')) {
      const id = decodeURIComponent(rawPath.slice('/api/admin/projects/'.length));
      if (!id) return jsonResponse({ ok: false, error: 'Missing project ID.' }, 400);
      if (request.method === 'PATCH') return handleAdminUpdateProject(request, env, id);
      if (request.method === 'DELETE') return handleAdminDeleteProject(request, env, id);
      return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'PATCH, DELETE' });
    }
    if (normalizedPath === '/api/admin/upload') {
      return handleAdminUploadPhoto(request, env);
    }
    if (normalizedPath === '/api/admin/analyze-photos') {
      return handleAdminAnalyzePhotos(request, env);
    }
    if (normalizedPath === '/api/admin/site-settings') {
      return handleAdminUpdateSiteSettings(request, env);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
