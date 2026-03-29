import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

serve(async (req) => {
  try {
    const { day_entry_id } = await req.json();

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    const { data: entry } = await supabase
      .from('day_entries')
      .select('*, captures(*)')
      .eq('id', day_entry_id)
      .single();

    if (!entry) {
      return new Response(JSON.stringify({ error: 'Entry not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_pro')
      .eq('id', entry.user_id)
      .single();

    if (!profile?.is_pro) {
      return new Response(JSON.stringify({ error: 'Pro feature only' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const captions = (entry.captures ?? [])
      .map((c: { extracted_data?: { caption?: string } }) => c.extracted_data?.caption)
      .filter(Boolean)
      .join(', ');

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-image-1',
        prompt: `Create a beautiful magazine-style photo collage journal page inspired by these moments: ${captions}. Clean, editorial, warm aesthetic. No text overlays.`,
        n: 1,
        size: '1024x1024',
        quality: 'medium',
      }),
    });

    const imageResult = await response.json();
    const imageB64 = imageResult.data?.[0]?.b64_json;

    if (!imageB64) {
      throw new Error('No image generated');
    }

    const imageBytes = Uint8Array.from(atob(imageB64), (c) => c.charCodeAt(0));
    const storagePath = `collages/${entry.user_id}/${day_entry_id}.jpg`;

    await supabase.storage.from('collages').upload(storagePath, imageBytes, {
      contentType: 'image/jpeg',
      upsert: true,
    });

    const { data: publicUrl } = supabase.storage.from('collages').getPublicUrl(storagePath);

    await supabase
      .from('day_entries')
      .update({ collage_url: publicUrl.publicUrl })
      .eq('id', day_entry_id);

    return new Response(JSON.stringify({ collage_url: publicUrl.publicUrl }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to generate collage' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
