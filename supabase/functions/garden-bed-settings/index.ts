import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@5';
import { z } from 'npm:zod@3';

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
const planSchema = z.object({
  bed: z.object({ width: numberText, length: numberText, custom: z.boolean(), choices: z.record(z.string().uuid(), choice) }).strict(),
  environment: z.enum(['pot', 'raised-bed', 'farm', 'high-tunnel', 'food-forest']),
  zoneHz: z.array(z.number().int().refine(hz => [396,417,528,639,741,852,963].includes(hz))).min(1).max(7),
  proMode: z.boolean(),
  hardinessZone: z.number().min(1).max(14).nullable(),
  hardinessSubZone: z.string().max(10).nullable(),
  selectedState: z.string().max(100).nullable(),
  slots: z.array(z.string().uuid().nullable()).max(13),
  // Marked planting spots per plant, [row, column]; only for plants in this bed.
  marks: z.record(z.string().uuid(), z.array(mark).max(1500)).optional(),
}).strict().refine(p => Object.keys(p.bed.choices).length <= 13)
  .refine(p => Object.keys(p.marks ?? {}).every(id => id in p.bed.choices)
    && Object.values(p.marks ?? {}).reduce((sum, list) => sum + list.length, 0) <= 1500);
const requestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('load') }).strict(),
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
    if (parsed.data.action === 'load') {
      const { data, error } = await client.from('current_garden_plans').select('plan_data,updated_at').eq('owner_id', owner).maybeSingle();
      if (error) throw error;
      return json({ plan: data?.plan_data ?? null, savedAt: data?.updated_at ?? null });
    }
    const savedAt = new Date().toISOString();
    const { error } = await client.from('current_garden_plans').upsert({ owner_id: owner, plan_data: parsed.data.plan, updated_at: savedAt });
    if (error) throw error;
    return json({ savedAt });
  } catch {
    return json({ error: 'Your bed settings could not be saved or loaded. Please try again.' }, 500);
  }
});