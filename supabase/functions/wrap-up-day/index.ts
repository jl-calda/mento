import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const stylePrompts: Record<string, string> = {
  diary: 'Write warmly and reflectively in first person, like a personal diary entry.',
  log: 'Write concisely and factually. Bullet key events and amounts.',
  story: 'Write engagingly as a short narrative with vivid details.',
  poetic: 'Write with imagery and emotion in a lyrical tone.',
};

serve(async (req) => {
  try {
    const { day_entry_id, captures, total_spent, journal_style, user_name } = await req.json();

    const prompt = `User: ${user_name}
Date: ${new Date().toLocaleDateString()}
Captures today: ${JSON.stringify(captures)}
Total spent: ${total_spent}
Style: ${stylePrompts[journal_style] ?? stylePrompts.story}

Generate:
1. A short poetic title (5 words max, no quotes)
2. A journal entry (3-4 sentences max)
3. A layout_json object selecting the best 4-5 photo IDs for the collage

Return ONLY valid JSON:
{
  "title": string,
  "journal_text": string,
  "layout_json": {
    "hero_capture_id": string,
    "supporting_capture_ids": string[],
    "layout": "magazine"
  }
}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 512,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const result = await response.json();
    const text = result.content?.[0]?.text ?? '{}';
    const parsed = JSON.parse(text);

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    await supabase
      .from('day_entries')
      .update({
        status: 'done',
        title: parsed.title,
        journal_text: parsed.journal_text,
        layout_json: parsed.layout_json,
      })
      .eq('id', day_entry_id);

    return new Response(JSON.stringify(parsed), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to generate journal' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
