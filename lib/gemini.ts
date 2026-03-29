import { ExtractedData } from '../types';
import { supabase } from './supabase';
import { edgeFunctionUrl, API } from '../constants/api';

export async function processPhoto(base64Image: string): Promise<ExtractedData> {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  const response = await fetch(edgeFunctionUrl(API.EDGE_FUNCTIONS.PROCESS_CAPTURE), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: 'photo',
      base64: base64Image,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to process photo');
  }

  const data = await response.json();
  return data as ExtractedData;
}
