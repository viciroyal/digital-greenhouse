import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@5';
import { z } from 'npm:zod@3';
import { allSavedSpots, PHOTO_TYPES, MAX_PHOTO_BYTES, spotPhotoPrefix, isOwnSpotPhoto } from './plantedSpots.ts';

// Trusted issuer from this app's public Clerk publishable key, never from a request.
const clerkIssuer = 'https://ready-troll-19.clerk.accounts.dev';
const jwks = createRemoteJWKSet(new URL(`${clerkIssuer}/.well-known/jwks.json`));
const allowedOrigins = new Set([
  'http://localhost:8080',
  'https://digital-greenhouse-lab.lovable.app',
  'https://id-preview--1475b5b1-ada1-41db-9f50-9432603a2cea.lovable.app',
  'https://1475b5b1-ada1-41db-9f50-9432603a2cea.lovableproject.com',
]);
const numberText = z.string().max(40).refine(v => v === '' || (/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v) && Number.isFinite(Number(v)) && Number(v) > 0));
const choice = z.object({ included: z.boolean(), start: z.enum(['', 'seeds', 'starts']), spacing: numberText }).strict();
const mark = z.tuple([z.number().int().min(1).max(100000), z.number().int().min(1).max(100000)]);
const bedSchema = z.object({ width: numberText, length: numberText, custom: z.boolean(), choices: z.record(z.string().uuid(), choice) }).strict();
const slotsSchema = z.array(z.string().uuid().nullable()).max(13);
const marksSchema = z.record(z.string().uuid(), z.array(mark).max(1500));
// A garden place is one bed or pot. The first place is the plan's own bed; others are listed in extraPlaces.
const roundedCoordinate = (limit: number) => z.number().min(-limit).max(limit).refine(v => Math.round(v * 100) / 100 === v);
const placeMeta = { id: z.string().regex(/^[a-z0-9]{1,12}$/), kind: z.enum(['bed', 'pot']), name: z.string().min(1).max(40), reason: z.string().max(300) };
type PlaceData = { bed: z.infer<typeof bedSchema>; marks?: z.infer<typeof marksSchema> };
const planSchema = z.object({
  bed: bedSchema,
  environment: z.enum(['pot', 'raised-bed', 'farm', 'high-tunnel', 'food-forest']),
  zoneHz: z.array(z.number().int().refine(hz => [396,417,528,639,741,852,963].includes(hz))).min(1).max(7),
  proMode: z.boolean(),
  hardinessZone: z.number().min(1).max(14).nullable(),
  hardinessSubZone: z.string().max(10).nullable(),
  selectedState: z.string().max(100).nullable(),
  // The month the family chose to plant, 1 = January. Older saved gardens have none.
  plantingMonth: z.number().int().min(1).max(12).optional(),
  // The rounded weather area a family allowed. Exact positions are refused.
  weatherLocation: z.object({ lat: roundedCoordinate(90), lon: roundedCoordinate(180) }).strict().optional(),
  slots: slotsSchema,
  // Marked planting spots per plant, [row, column]; only for plants in this bed.
  marks: marksSchema.optional(),
  firstPlace: z.object(placeMeta).strict().optional(),
  extraPlaces: z.array(z.object({ ...placeMeta, bed: bedSchema, slots: slotsSchema, marks: marksSchema.optional() }).strict()).max(7).optional(),
}).strict().refine(p => {
  const all: PlaceData[] = [p, ...(p.extraPlaces ?? [])];
  const ids = [p.firstPlace?.id ?? 'main', ...(p.extraPlaces ?? []).map(place => place.id)];
  return new Set(ids).size === ids.length && (!p.extraPlaces?.length || !!p.firstPlace)
    && all.every(place => Object.keys(place.bed.choices).length <= 13 && Object.keys(place.marks ?? {}).every(id => id in place.bed.choices))
    && all.reduce((sum, place) => sum + Object.values(place.marks ?? {}).reduce((n, list) => n + list.length, 0), 0) <= 1500;
});
const requestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('tool-load'), key: z.string().regex(/^[a-z0-9:-]{1,180}$/) }).strict(),
  z.object({ action: z.literal('tool-save'), key: z.string().regex(/^[a-z0-9:-]{1,180}$/), value: z.unknown() }).strict(),
  z.object({ action: z.literal('file-upload'), mime: z.enum(['image/jpeg','image/png','image/gif','image/webp','application/pdf']) }).strict(),
  z.object({ action: z.literal('file-url'), path: z.string().max(1000) }).strict(),
  z.object({ action: z.literal('load') }).strict(),
  z.object({ action: z.literal('planted-load') }).strict(),
  z.object({ action: z.literal('planted-save'), spotKey: z.string().min(1).max(256), planted: z.boolean(), plantedAt: z.string().datetime().optional(), notes: z.string().max(2000), photoPath: z.string().max(1000).nullable() }).strict(),
  z.object({ action: z.literal('photo-upload'), spotKey: z.string().min(1).max(256), mime: z.enum(['image/jpeg','image/png','image/webp']) }).strict(),
  z.object({ action: z.literal('save'), plan: planSchema }).strict(),
]);
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const token = req.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return json({ error: 'Sign in to save your bed settings.' }, 401);
  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
  let owner: string;
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer: clerkIssuer, algorithms: ['RS256'], requiredClaims: ['exp', 'nbf', 'sub', 'sid'] });
    if (!payload.sub || typeof payload.azp !== 'string' || !allowedOrigins.has(payload.azp) || payload.sts === 'pending') throw new Error('Invalid session');
    owner = `clerk:${payload.sub}`;
  } catch {
    // The app also has existing Lovable Cloud sign-in sessions; verify, never decode-and-trust.
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) return json({ error: 'Please sign in again to save your bed settings.' }, 401);
    owner = `cloud:${data.user.id}`;
  }
  try {
    if (Number(req.headers.get('Content-Length') || 0) > 25000) return json({ error: 'Plan is too large.' }, 400);
    const raw = await req.text();
    if (raw.length > 25000) return json({ error: 'Plan is too large.' }, 400);
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return json({ error: 'Check your request and try again.' }, 400); }
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) return json({ error: 'Check your bed dimensions and spacing before saving.' }, 400);
    if (parsed.data.action === 'tool-load' || parsed.data.action === 'tool-save') {
      // A separate server-derived row per tool avoids overwriting the bed snapshot.
      const toolOwner = `${owner}:tool:${parsed.data.key}`;
      if (parsed.data.action === 'tool-load') {
        const { data, error } = await client.from('current_garden_plans').select('plan_data').eq('owner_id', toolOwner).maybeSingle();
        if (error) throw error;
        return json({ value: data?.plan_data?.value ?? null });
      }
      const { error } = await client.from('current_garden_plans').upsert({ owner_id: toolOwner, plan_data: { value: parsed.data.value ?? null }, updated_at: new Date().toISOString() });
      if (error) throw error;
      return json({ saved: true });
    }
    if (parsed.data.action === 'file-upload' || parsed.data.action === 'file-url') {
      const prefix = `${encodeURIComponent(owner)}/personal/`;
      const bucket = client.storage.from('field-journal');
      if (parsed.data.action === 'file-upload') {
        const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'application/pdf': 'pdf' })[parsed.data.mime];
        const path = `${prefix}${crypto.randomUUID()}.${ext}`;
        const { data, error } = await bucket.createSignedUploadUrl(path);
        if (error) throw error;
        return json({ path, token: data.token });
      }
      const path = parsed.data.path;
      if (!path.startsWith(prefix) || !/^[a-f0-9-]+\.(jpg|png|gif|webp|pdf)$/.test(path.slice(prefix.length))) return json({ error: 'Choose your own journal file.' }, 400);
      const { data: info, error: infoError } = await bucket.info(path);
      if (infoError || !info || info.size > 10 * 1024 * 1024) return json({ error: 'Choose a journal file under 10 MB.' }, 400);
      const { data, error } = await bucket.createSignedUrl(path, 3600);
      if (error) throw error;
      return json({ url: data.signedUrl });
    }
    if (parsed.data.action === 'load') {
      const { data, error } = await client.from('current_garden_plans').select('plan_data,updated_at').eq('owner_id', owner).maybeSingle();
      if (error) throw error;
      return json({ plan: data?.plan_data ?? null, savedAt: data?.updated_at ?? null });
    }
    if (parsed.data.action !== 'save') {
      const body = parsed.data;
      const bucket = client.storage.from('planted-spot-photos');
      const prefix = `${encodeURIComponent(owner)}/`;
      const { data: saved, error: planError } = await client.from('current_garden_plans').select('plan_data').eq('owner_id', owner).maybeSingle();
      if (planError) throw planError;
      const validPlan = planSchema.safeParse(saved?.plan_data);
      const spots = validPlan.success ? allSavedSpots(validPlan.data) : [];
      const keys = new Set(spots.map(s => s.key));
      if (body.action === 'planted-load') {
        // Only current saved spots are returned. Older journals remain private, not reassigned.
        if (!keys.size) return json({ records: [] });
        const records: Record<string, unknown>[] = [];
        for (let offset = 0; ; ) {
          const { data, error } = await client.from('planted_spot_records').select('spot_key,planted,planted_at,notes,photo_path,updated_at').eq('owner_id', owner).order('spot_key').range(offset, offset + 499);
          if (error) throw error;
          if (!data?.length) break;
          for (const record of data) if (keys.has(record.spot_key)) {
            let photoUrl: string | null = null;
            if (record.photo_path?.startsWith(prefix)) {
              const { data: link, error: linkError } = await bucket.createSignedUrl(record.photo_path, 3600);
              if (linkError) throw linkError;
              photoUrl = link.signedUrl;
            }
            records.push({ ...record, photoUrl });
          }
          offset += data.length;
        }
        return json({ records });
      }
      if (!keys.has(body.spotKey)) return json({ error: 'Save your marked spots before recording planting.' }, 400);
      const spotPrefix = spotPhotoPrefix(owner, body.spotKey);
      if (body.action === 'photo-upload') {
        const extension = body.mime === 'image/jpeg' ? 'jpg' : body.mime === 'image/png' ? 'png' : 'webp';
        const path = `${spotPrefix}${crypto.randomUUID()}.${extension}`;
        const { data, error } = await bucket.createSignedUploadUrl(path);
        if (error) throw error;
        return json({ path, token: data.token });
      }
      if (body.photoPath !== null) {
        if (!isOwnSpotPhoto(body.photoPath, owner, body.spotKey)) return json({ error: 'Choose your own garden photo.' }, 400);
        const { data: info, error } = await bucket.info(body.photoPath);
        if (error || !info || !PHOTO_TYPES.includes(info.contentType) || info.size > MAX_PHOTO_BYTES) return json({ error: 'Upload a JPG, PNG, or WebP photo under 5 MB.' }, 400);
      }
      const { data: existing, error: existingError } = await client.from('planted_spot_records').select('planted,planted_at,photo_path').eq('owner_id', owner).eq('spot_key', body.spotKey).maybeSingle();
      if (existingError) throw existingError;
      const { error } = await client.from('planted_spot_records').upsert({ owner_id: owner, spot_key: body.spotKey, planted: body.planted, planted_at: body.planted ? body.plantedAt ?? existing?.planted_at ?? new Date().toISOString() : null, notes: body.notes, photo_path: body.photoPath, updated_at: new Date().toISOString() });
      if (error) throw error;
      if (existing?.photo_path?.startsWith(prefix) && existing.photo_path !== body.photoPath) await bucket.remove([existing.photo_path]);
      return json({ saved: true });
    }
    const savedAt = new Date().toISOString();
    const { error } = await client.from('current_garden_plans').upsert({ owner_id: owner, plan_data: parsed.data.plan, updated_at: savedAt });
    if (error) throw error;
    return json({ savedAt });
  } catch {
    return json({ error: 'Your bed settings could not be saved or loaded. Please try again.' }, 500);
  }
});