import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

interface NotificationPayload {
  expo_push_token: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

async function sendExpoNotification(payload: NotificationPayload) {
  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: payload.expo_push_token,
      title: payload.title,
      body: payload.body,
      data: payload.data ?? {},
      sound: 'default',
    }),
  });
  return response.json();
}

serve(async (req) => {
  try {
    const { type, expo_push_token, user_name, data } = await req.json();

    const messages: Record<string, { title: string; body: string }> = {
      morning_nudge: {
        title: 'Good morning!',
        body: 'Ready to capture your day?',
      },
      daily_wrap_up: {
        title: `Your ${new Date().toLocaleDateString('en', { weekday: 'long' })} is ready`,
        body: 'Your day is ready to wrap up ✦',
      },
      goal_overspend: {
        title: 'Budget alert',
        body: `${data?.category ?? 'A category'} is over budget this month`,
      },
      friend_share: {
        title: `${user_name ?? 'A friend'} shared their journal`,
        body: `${user_name ?? 'A friend'} shared their ${new Date().toLocaleDateString('en', { weekday: 'long' })} journal`,
      },
    };

    const message = messages[type];
    if (!message) {
      return new Response(JSON.stringify({ error: 'Unknown notification type' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const result = await sendExpoNotification({
      expo_push_token,
      title: message.title,
      body: message.body,
      data,
    });

    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to send notification' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
