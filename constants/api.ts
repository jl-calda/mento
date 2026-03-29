export const API = {
  SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  EDGE_FUNCTIONS: {
    PROCESS_CAPTURE: '/functions/v1/process-capture',
    WRAP_UP_DAY: '/functions/v1/wrap-up-day',
    GENERATE_COLLAGE: '/functions/v1/generate-collage',
    MONTHLY_RECAP: '/functions/v1/monthly-recap',
    SEND_NOTIFICATION: '/functions/v1/send-notification',
  },
} as const;

export function edgeFunctionUrl(path: string): string {
  return `${API.SUPABASE_URL}${path}`;
}
