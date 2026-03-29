import { supabase } from './supabase';
import { edgeFunctionUrl, API } from '../constants/api';

export async function generateCollage(dayEntryId: string): Promise<string> {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  const response = await fetch(edgeFunctionUrl(API.EDGE_FUNCTIONS.GENERATE_COLLAGE), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ day_entry_id: dayEntryId }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate collage');
  }

  const data = await response.json();
  return data.collage_url;
}
