import { getAuthStatus } from './auth';
import type { Env, ProjectDTO, ProjectRow, SiteSettingsDTO } from './types';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const PHOTO_KEY_REGEX = /^[a-zA-Z0-9._-]+$/;

const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/jpg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

const DEFAULT_SETTINGS: SiteSettingsDTO = {
  availabilityBadge: 'Available This Week',
  availabilityEnabled: true,
};

let schemaInitialized = false;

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

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function stripForbiddenDashes(text: string): string {
  return text.replace(/\s*[—–]\s*/g, ', ').replace(/\s{2,}/g, ' ').trim();
}

function rowToDTO(row: ProjectRow): ProjectDTO {
  return {
    id: row.id,
    title: row.title,
    city: row.city,
    serviceType: row.service_type,
    description: row.description,
    beforeImageKey: row.before_image_key,
    afterImageKey: row.after_image_key,
    beforeImageUrl: row.before_image_key ? `/api/photos/${encodeURIComponent(row.before_image_key)}` : null,
    afterImageUrl: `/api/photos/${encodeURIComponent(row.after_image_key)}`,
    beforeAlt: row.before_alt,
    afterAlt: row.after_alt,
    featured: row.featured === 1,
    published: row.published === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaInitialized) return;
  await db.batch([
    db.prepare(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        city TEXT NOT NULL,
        service_type TEXT NOT NULL,
        description TEXT NOT NULL,
        before_image_key TEXT,
        after_image_key TEXT NOT NULL,
        before_alt TEXT,
        after_alt TEXT NOT NULL,
        featured INTEGER NOT NULL DEFAULT 0,
        published INTEGER NOT NULL DEFAULT 1,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE INDEX IF NOT EXISTS idx_projects_published_order
        ON projects (published, featured DESC, sort_order ASC, created_at DESC)
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      INSERT OR IGNORE INTO site_settings (key, value)
      VALUES ('availability_badge', 'Available This Week')
    `),
    db.prepare(`
      INSERT OR IGNORE INTO site_settings (key, value)
      VALUES ('availability_enabled', '1')
    `),
  ]);
  schemaInitialized = true;
}

async function readSiteSettings(db: D1Database): Promise<SiteSettingsDTO> {
  await ensureSchema(db);
  const { results } = await db
    .prepare('SELECT key, value FROM site_settings WHERE key IN (?, ?)')
    .bind('availability_badge', 'availability_enabled')
    .all<{ key: string; value: string }>();

  let availabilityBadge = DEFAULT_SETTINGS.availabilityBadge;
  let availabilityEnabled = DEFAULT_SETTINGS.availabilityEnabled;

  for (const row of results) {
    if (row.key === 'availability_badge' && row.value.trim()) {
      availabilityBadge = row.value.trim();
    } else if (row.key === 'availability_enabled') {
      availabilityEnabled = row.value !== '0' && row.value !== 'false';
    }
  }

  return { availabilityBadge, availabilityEnabled };
}

export async function handlePublicProjects(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'GET' });
  }

  if (!env.DB) {
    return jsonResponse({ ok: true, configured: false, projects: [] });
  }

  try {
    await ensureSchema(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT id, title, city, service_type, description, before_image_key, after_image_key,
              before_alt, after_alt, featured, published, sort_order, created_at, updated_at
       FROM projects
       WHERE published = 1
       ORDER BY featured DESC, sort_order ASC, created_at DESC`,
    ).all<ProjectRow>();

    return jsonResponse({
      ok: true,
      configured: true,
      projects: results.map(rowToDTO),
    });
  } catch (error) {
    console.error('Failed to load public projects:', error instanceof Error ? error.message : String(error));
    return jsonResponse({ ok: false, error: 'Could not load projects.' }, 500);
  }
}

export async function handlePublicSiteSettings(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'GET' });
  }

  if (!env.DB) {
    return jsonResponse({ ok: true, configured: false, settings: DEFAULT_SETTINGS });
  }

  try {
    const settings = await readSiteSettings(env.DB);
    return jsonResponse({ ok: true, configured: true, settings });
  } catch (error) {
    console.error('Failed to load site settings:', error instanceof Error ? error.message : String(error));
    return jsonResponse({ ok: true, configured: false, settings: DEFAULT_SETTINGS });
  }
}

export async function handleServePhoto(request: Request, env: Env, rawKey: string): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const key = decodeURIComponent(rawKey);
  if (!key || !PHOTO_KEY_REGEX.test(key)) {
    return new Response('Invalid photo key', { status: 400 });
  }

  if (!env.PHOTOS) {
    return new Response('Photo storage is not configured.', { status: 503 });
  }

  const object = await env.PHOTOS.get(key);
  if (!object) {
    return new Response('Not found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.get('Content-Type')) {
    headers.set('Content-Type', key.endsWith('.png') ? 'image/png' : key.endsWith('.webp') ? 'image/webp' : 'image/jpeg');
  }
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');

  return new Response(request.method === 'HEAD' ? null : object.body, {
    status: 200,
    headers,
  });
}

async function requireAdmin(request: Request, env: Env): Promise<Response | null> {
  const status = await getAuthStatus(request, env);
  if (!status.authenticated) {
    return jsonResponse({ ok: false, error: 'Unauthorized. Please sign in.' }, 401);
  }
  return null;
}

export async function handleAdminSession(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'GET' });
  }
  const auth = await getAuthStatus(request, env);
  return jsonResponse({
    ok: true,
    authenticated: auth.authenticated,
    method: auth.method,
    email: auth.email ?? null,
    usingLocalDefaultPasscode: auth.usingLocalDefaultPasscode,
    bindings: {
      db: Boolean(env.DB),
      photos: Boolean(env.PHOTOS),
      ai: Boolean(env.GEMINI_API_KEY?.trim()),
      passcode: auth.configured,
    },
  });
}

export async function handleAdminListProjects(request: Request, env: Env): Promise<Response> {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (!env.DB) {
    return jsonResponse({ ok: true, configured: false, projects: [] });
  }

  await ensureSchema(env.DB);
  const { results } = await env.DB.prepare(
    `SELECT id, title, city, service_type, description, before_image_key, after_image_key,
            before_alt, after_alt, featured, published, sort_order, created_at, updated_at
     FROM projects
     ORDER BY featured DESC, sort_order ASC, created_at DESC`,
  ).all<ProjectRow>();

  return jsonResponse({
    ok: true,
    configured: true,
    projects: results.map(rowToDTO),
  });
}

export async function handleAdminUploadPhoto(request: Request, env: Env): Promise<Response> {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'POST' });
  }

  if (!env.PHOTOS) {
    return jsonResponse(
      { ok: false, error: 'R2 photo storage (PHOTOS binding) is not configured in Cloudflare yet.' },
      503,
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ ok: false, error: 'Expected multipart form upload.' }, 400);
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return jsonResponse({ ok: false, error: 'No image file provided.' }, 400);
  }

  const ext = ALLOWED_IMAGE_TYPES.get(file.type.toLowerCase());
  if (!ext) {
    return jsonResponse({ ok: false, error: 'Please upload a JPEG, PNG, or WebP image.' }, 400);
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return jsonResponse({ ok: false, error: 'Image must be smaller than 10 MB.' }, 400);
  }

  const key = `proj-${crypto.randomUUID()}.${ext}`;
  const buffer = await file.arrayBuffer();

  await env.PHOTOS.put(key, buffer, {
    httpMetadata: {
      contentType: file.type.toLowerCase() === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase(),
      cacheControl: 'public, max-age=31536000, immutable',
    },
  });

  return jsonResponse({
    ok: true,
    key,
    url: `/api/photos/${encodeURIComponent(key)}`,
  });
}

export async function handleAdminCreateProject(request: Request, env: Env): Promise<Response> {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'POST' });
  }

  if (!env.DB) {
    return jsonResponse(
      { ok: false, error: 'D1 database (DB binding) is not configured in Cloudflare yet.' },
      503,
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const title = stripForbiddenDashes(cleanText(body.title));
  const city = stripForbiddenDashes(cleanText(body.city));
  const serviceType = stripForbiddenDashes(cleanText(body.serviceType));
  const description = stripForbiddenDashes(cleanText(body.description));
  const afterImageKey = cleanText(body.afterImageKey);
  const beforeImageKey = cleanText(body.beforeImageKey) || null;
  const afterAlt = stripForbiddenDashes(cleanText(body.afterAlt)) || `${title} finished interior painting project in ${city}`;
  const beforeAlt = beforeImageKey
    ? stripForbiddenDashes(cleanText(body.beforeAlt)) || `${title} before painting in ${city}`
    : null;
  const featured = body.featured ? 1 : 0;
  const published = body.published === false ? 0 : 1;
  const sortOrder = typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder) ? Math.trunc(body.sortOrder) : 0;

  if (title.length < 2 || title.length > 120) {
    return jsonResponse({ ok: false, error: 'Please enter a project title (between 2 and 120 characters).' }, 400);
  }
  if (city.length < 2 || city.length > 80) {
    return jsonResponse({ ok: false, error: 'Please enter a city name.' }, 400);
  }
  if (serviceType.length < 2 || serviceType.length > 100) {
    return jsonResponse({ ok: false, error: 'Please choose a service type.' }, 400);
  }
  if (description.length < 5 || description.length > 1000) {
    return jsonResponse({ ok: false, error: 'Please enter a brief project description.' }, 400);
  }
  if (!afterImageKey || !PHOTO_KEY_REGEX.test(afterImageKey)) {
    return jsonResponse({ ok: false, error: 'After photo is required.' }, 400);
  }
  if (beforeImageKey && !PHOTO_KEY_REGEX.test(beforeImageKey)) {
    return jsonResponse({ ok: false, error: 'Invalid before photo reference.' }, 400);
  }

  await ensureSchema(env.DB);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO projects (
       id, title, city, service_type, description,
       before_image_key, after_image_key, before_alt, after_alt,
       featured, published, sort_order
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      title,
      city,
      serviceType,
      description,
      beforeImageKey,
      afterImageKey,
      beforeAlt,
      afterAlt,
      featured,
      published,
      sortOrder,
    )
    .run();

  const row = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<ProjectRow>();
  if (!row) {
    return jsonResponse({ ok: false, error: 'Project was saved but could not be reloaded.' }, 500);
  }

  return jsonResponse({ ok: true, project: rowToDTO(row) }, 201);
}

export async function handleAdminUpdateProject(
  request: Request,
  env: Env,
  id: string,
): Promise<Response> {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'D1 database is not configured.' }, 503);
  }

  await ensureSchema(env.DB);
  const existing = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<ProjectRow>();
  if (!existing) {
    return jsonResponse({ ok: false, error: 'Project not found.' }, 404);
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const swapPhotos = body.swapPhotos === true;
  let beforeImageKey = existing.before_image_key;
  let afterImageKey = existing.after_image_key;
  let beforeAlt = existing.before_alt;
  let afterAlt = existing.after_alt;

  if (swapPhotos) {
    if (!existing.before_image_key) {
      return jsonResponse({ ok: false, error: 'Cannot swap photos when only one photo is attached.' }, 400);
    }
    beforeImageKey = existing.after_image_key;
    afterImageKey = existing.before_image_key;
    beforeAlt = existing.after_alt;
    afterAlt = existing.before_alt || `${existing.title} finished project`;
  } else {
    if ('beforeImageKey' in body) {
      const next = cleanText(body.beforeImageKey);
      beforeImageKey = next && PHOTO_KEY_REGEX.test(next) ? next : null;
    }
    if ('afterImageKey' in body) {
      const next = cleanText(body.afterImageKey);
      if (!next || !PHOTO_KEY_REGEX.test(next)) {
        return jsonResponse({ ok: false, error: 'Invalid after photo key.' }, 400);
      }
      afterImageKey = next;
    }
    if ('beforeAlt' in body) {
      beforeAlt = stripForbiddenDashes(cleanText(body.beforeAlt)) || null;
    }
    if ('afterAlt' in body) {
      const next = stripForbiddenDashes(cleanText(body.afterAlt));
      if (next) afterAlt = next;
    }
  }

  const title = 'title' in body ? stripForbiddenDashes(cleanText(body.title)) : existing.title;
  const city = 'city' in body ? stripForbiddenDashes(cleanText(body.city)) : existing.city;
  const serviceType = 'serviceType' in body ? stripForbiddenDashes(cleanText(body.serviceType)) : existing.service_type;
  const description = 'description' in body ? stripForbiddenDashes(cleanText(body.description)) : existing.description;
  const featured = 'featured' in body ? (body.featured ? 1 : 0) : existing.featured;
  const published = 'published' in body ? (body.published ? 1 : 0) : existing.published;
  const sortOrder =
    'sortOrder' in body && typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
      ? Math.trunc(body.sortOrder)
      : existing.sort_order;

  if (!title || !city || !serviceType || !description) {
    return jsonResponse({ ok: false, error: 'Title, city, service type, and description cannot be empty.' }, 400);
  }

  await env.DB.prepare(
    `UPDATE projects
     SET title = ?, city = ?, service_type = ?, description = ?,
         before_image_key = ?, after_image_key = ?, before_alt = ?, after_alt = ?,
         featured = ?, published = ?, sort_order = ?, updated_at = datetime('now')
     WHERE id = ?`,
  )
    .bind(
      title,
      city,
      serviceType,
      description,
      beforeImageKey,
      afterImageKey,
      beforeAlt,
      afterAlt,
      featured,
      published,
      sortOrder,
      id,
    )
    .run();

  const updated = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<ProjectRow>();
  if (!updated) {
    return jsonResponse({ ok: false, error: 'Could not reload updated project.' }, 500);
  }

  return jsonResponse({ ok: true, project: rowToDTO(updated) });
}

export async function handleAdminDeleteProject(
  request: Request,
  env: Env,
  id: string,
): Promise<Response> {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'D1 database is not configured.' }, 503);
  }

  await ensureSchema(env.DB);
  const existing = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<ProjectRow>();
  if (!existing) {
    return jsonResponse({ ok: false, error: 'Project not found.' }, 404);
  }

  await env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id).run();

  if (env.PHOTOS) {
    const keysToDelete = [existing.before_image_key, existing.after_image_key].filter(
      (k): k is string => Boolean(k && PHOTO_KEY_REGEX.test(k)),
    );
    await Promise.allSettled(keysToDelete.map((key) => env.PHOTOS!.delete(key)));
  }

  return jsonResponse({ ok: true, deletedId: id });
}

export async function handleAdminUpdateSiteSettings(request: Request, env: Env): Promise<Response> {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (request.method !== 'PATCH') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'PATCH' });
  }

  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'D1 database is not configured.' }, 503);
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const current = await readSiteSettings(env.DB);
  const availabilityBadge =
    'availabilityBadge' in body
      ? stripForbiddenDashes(cleanText(body.availabilityBadge)).slice(0, 60)
      : current.availabilityBadge;
  const availabilityEnabled =
    'availabilityEnabled' in body ? Boolean(body.availabilityEnabled) : current.availabilityEnabled;

  if (!availabilityBadge) {
    return jsonResponse({ ok: false, error: 'Availability badge text cannot be empty.' }, 400);
  }

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ('availability_badge', ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    ).bind(availabilityBadge),
    env.DB.prepare(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ('availability_enabled', ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    ).bind(availabilityEnabled ? '1' : '0'),
  ]);

  return jsonResponse({
    ok: true,
    settings: { availabilityBadge, availabilityEnabled },
  });
}

interface AnalyzeImageInput {
  base64?: unknown;
  mimeType?: unknown;
}

const VALID_SERVICE_TYPES = [
  'Interior Walls & Ceilings',
  'Kitchen Cabinet Refresh',
  'Full House Interior Painting',
  'Trim, Doors & Baseboards',
  'Single Room / Accent Wall',
];

export async function handleAdminAnalyzePhotos(request: Request, env: Env): Promise<Response> {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'POST' });
  }

  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return jsonResponse(
      {
        ok: false,
        error:
          'AI Auto-Fill is not configured yet. Add GEMINI_API_KEY as a Worker secret in Cloudflare, or fill in the project details below manually.',
      },
      503,
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const notes = cleanText(body.notes).slice(0, 500);
  const after = body.after as AnalyzeImageInput | undefined;
  const before = body.before as AnalyzeImageInput | undefined;

  const afterBase64 = cleanText(after?.base64);
  const afterMime = cleanText(after?.mimeType) || 'image/jpeg';
  if (!afterBase64) {
    return jsonResponse({ ok: false, error: 'Please add an After photo first.' }, 400);
  }

  const beforeBase64 = cleanText(before?.base64);
  const beforeMime = cleanText(before?.mimeType) || 'image/jpeg';

  const parts: Array<Record<string, unknown>> = [
    {
      text: [
        'You are the copywriter for Color Me World, a friendly, owner-operated residential interior painting business in Orange County, California run by Antonio Rodriguez.',
        'Analyze the attached job site photo(s) and return strictly valid JSON with these exact keys:',
        '- "title": short appealing project title (3 to 7 words, e.g., "Warm Sage Kitchen Cabinet Refresh").',
        '- "city": Orange County city mentioned in the notes if present (otherwise empty string "").',
        `- "serviceType": exactly one of ${JSON.stringify(VALID_SERVICE_TYPES)}.`,
        '- "description": exactly 2 friendly, factual homeowner-facing sentences describing the visible painting transformation and finish quality. Do not invent facts you cannot see.',
        '- "beforeAlt": concise descriptive alt text for the Before photo (or "" if no Before photo was provided).',
        '- "afterAlt": concise descriptive alt text for the After photo.',
        '- "suggestedSwap": boolean true ONLY if a Before photo was provided AND visual clues (such as painter tape, drop cloths, unpainted trim, primer, or older dated cabinets/walls appearing in the After slot instead of the Before slot) strongly indicate the two photos were uploaded in reverse order.',
        '- "swapReason": short 1 sentence explanation if suggestedSwap is true, otherwise "".',
        'Writing rules: NEVER use em dashes, en dashes, or unnecessary hyphens as sentence breaks. Use commas or periods instead. Keep copy warm, human, and concise.',
        notes ? `Owner note from Antonio: "${notes}"` : 'No owner note provided.',
      ].join('\n'),
    },
  ];

  if (beforeBase64) {
    parts.push({ text: 'Photo labeled BEFORE:' });
    parts.push({ inline_data: { mime_type: beforeMime, data: beforeBase64 } });
  }
  parts.push({ text: 'Photo labeled AFTER:' });
  parts.push({ inline_data: { mime_type: afterMime, data: afterBase64 } });

  let geminiRes: Response;
  try {
    geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.4,
          },
        }),
      },
    );
  } catch (error) {
    console.error('Failed to reach Gemini API:', error instanceof Error ? error.message : String(error));
    return jsonResponse({ ok: false, error: 'Could not reach the AI service right now. Please try again or fill in details manually.' }, 502);
  }

  if (!geminiRes.ok) {
    const errBody = await geminiRes.text().catch(() => '');
    console.error('Gemini API error:', geminiRes.status, errBody.slice(0, 300));
    return jsonResponse({ ok: false, error: 'AI analysis returned an error. Please try again or fill in details manually.' }, 502);
  }

  const data = (await geminiRes.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const serviceCandidate = cleanText(parsed.serviceType);
    return jsonResponse({
      ok: true,
      suggestion: {
        title: stripForbiddenDashes(cleanText(parsed.title)),
        city: stripForbiddenDashes(cleanText(parsed.city)),
        serviceType: VALID_SERVICE_TYPES.includes(serviceCandidate)
          ? serviceCandidate
          : VALID_SERVICE_TYPES[0],
        description: stripForbiddenDashes(cleanText(parsed.description)),
        beforeAlt: stripForbiddenDashes(cleanText(parsed.beforeAlt)),
        afterAlt: stripForbiddenDashes(cleanText(parsed.afterAlt)),
        suggestedSwap: Boolean(beforeBase64 && parsed.suggestedSwap === true),
        swapReason: stripForbiddenDashes(cleanText(parsed.swapReason)),
      },
    });
  } catch {
    console.error('Gemini returned non-JSON text:', rawText.slice(0, 200));
    return jsonResponse({ ok: false, error: 'AI returned an unexpected format. Please try again.' }, 502);
  }
}
