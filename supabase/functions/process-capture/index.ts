import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')!;
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')!;

const GEMINI_SYSTEM = `You are extracting structured data from a photo for a personal journal app.
Return ONLY valid JSON, no markdown, no explanation.
Schema:
{
  "merchant": string | null,
  "amount": number | null,
  "currency_code": string | null,
  "category": "food" | "transport" | "shopping" | "health" | "entertainment" | "other" | null,
  "activity": string | null,
  "caption": string,
  "confidence": number
}`;

async function processPhotoWithGemini(base64: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: GEMINI_SYSTEM }] },
        contents: [
          {
            parts: [
              { text: 'Extract structured data from this photo.' },
              { inline_data: { mime_type: 'image/jpeg', data: base64 } },
            ],
          },
        ],
        generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
      }),
    }
  );

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  return JSON.parse(text);
}

async function processVoiceWithWhisper(base64: string) {
  const binaryData = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const formData = new FormData();
  formData.append('file', new Blob([binaryData], { type: 'audio/m4a' }), 'audio.m4a');
  formData.append('model', 'whisper-1');

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
    body: formData,
  });

  const result = await response.json();
  return result.text ?? '';
}

async function extractFromTranscript(transcript: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: GEMINI_SYSTEM }] },
        contents: [
          {
            parts: [
              {
                text: `Extract structured data from this voice memo transcript: "${transcript}"`,
              },
            ],
          },
        ],
        generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
      }),
    }
  );

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  return JSON.parse(text);
}

serve(async (req) => {
  try {
    const { type, base64 } = await req.json();

    if (type === 'photo') {
      const extracted = await processPhotoWithGemini(base64);
      return new Response(JSON.stringify(extracted), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (type === 'voice') {
      const transcript = await processVoiceWithWhisper(base64);
      const extracted = await extractFromTranscript(transcript);
      return new Response(JSON.stringify({ transcript, extracted }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid capture type' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to process capture' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
