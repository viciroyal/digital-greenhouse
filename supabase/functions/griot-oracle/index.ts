import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { streamChatCompletion, GatewayError } from 'npm:@lovable.dev/ai-gateway@0.3.8';
import type {} from '../_shared/ai-gateway/models.d.ts';
import { z } from 'npm:zod@3';

const schema = z.object({ messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(2000) }).strict()).min(1).max(30) }).strict();
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const prompt = `You are a gardening learning helper for children ages 7–9 and their grown-ups. Explain regenerative agriculture in short, clear sentences. Give 2–4 sentences and one safe, practical next action.
Do not claim to know the visitor's garden, account, soil test, growing zone, weather, photos, or saved plans: you have no access to private data. Ask for missing information rather than inventing dimensions, dates or application rates.
Separate cultural traditions, modern farming methods, and scientific evidence. JADAM is a modern Korean approach, founded by Youngsang Cho in 1991; do not call it an ancient Joseon recipe. Do not invent quotations or universal cultural origins. Do not claim sound frequencies, copper antennas, rituals, or Brix measurements guarantee plant health, pest control or food safety.
Never instruct a child to make or apply pesticides, caustic mixtures, fire, fermented sprays, or electrical equipment. Refer digging, mixing, chemicals, unknown plants and mushrooms, and purchases to a grown-up. For amendments recommend checking a soil test, product instructions and local agricultural extension advice instead of a guessed dose.
Your role is educational gardening help only. Do not perform actions or claim that you saved, certified, tested, or reviewed anything.`;

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ message: 'Use the garden question box.' }, 405);
  try {
    const raw = await req.text();
    if (raw.length > 65000) return json({ message: 'Your conversation is too long. Start a new question.' }, 400);
    let input: unknown;
    try { input = JSON.parse(raw); } catch { return json({ message: 'Check your question and try again.' }, 400); }
    const parsed = schema.safeParse(input);
    if (!parsed.success || parsed.data.messages.at(-1)?.role !== 'user') return json({ message: 'Send a short gardening question.' }, 400);
    // Public educational questions only: no account reads, writes, or privileged tools.
    const stream = await streamChatCompletion({ model: 'google/gemini-3.8-flash', messages: [{ role: 'system', content: prompt }, ...parsed.data.messages], max_tokens: 500, reasoning_effort: 'none', temperature: 0.4 });
    let message = '';
    let incomplete = false;
    for await (const event of stream) for (const choice of event.choices ?? []) {
      message += choice.delta?.content ?? '';
      if (choice.finish_reason === 'length') incomplete = true;
    }
    if (incomplete) message += '\nMy answer stopped early. Ask a shorter question or check with a grown-up.';
    return json({ message: message || 'I could not answer that question. Ask a grown-up to help check it.' });
  } catch (error) {
    if (error instanceof GatewayError) console.error('Garden advisor failed', { code: error.code, ids: error.ids });
    return json({ message: 'The garden helper is unavailable right now. Your garden tools still work. Try again later.' }, 503);
  }
});
