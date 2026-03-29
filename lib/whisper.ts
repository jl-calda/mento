import { ExtractedData } from '../types';
import { supabase } from './supabase';
import { edgeFunctionUrl, API } from '../constants/api';

export async function processVoiceMemo(base64Audio: string): Promise<{
  transcript: string;
  extracted: ExtractedData;
}> {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  const response = await fetch(edgeFunctionUrl(API.EDGE_FUNCTIONS.PROCESS_CAPTURE), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: 'voice',
      base64: base64Audio,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to process voice memo');
  }

  return response.json();
}
