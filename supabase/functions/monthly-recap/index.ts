import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

serve(async (req) => {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    const { data: proUsers } = await supabase
      .from('profiles')
      .select('id, display_name, currency_symbol')
      .eq('is_pro', true);

    if (!proUsers?.length) {
      return new Response(JSON.stringify({ message: 'No pro users to process' }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const monthStart = lastMonth.toISOString().split('T')[0];
    const monthEnd = lastMonthEnd.toISOString().split('T')[0];

    const results = [];

    for (const user of proUsers) {
      const { data: entries } = await supabase
        .from('day_entries')
        .select('title, journal_text, total_spent')
        .eq('user_id', user.id)
        .gte('entry_date', monthStart)
        .lte('entry_date', monthEnd)
        .eq('status', 'done');

      const { data: expenses } = await supabase
        .from('expenses')
        .select('amount, category')
        .eq('user_id', user.id)
        .gte('expense_date', monthStart)
        .lte('expense_date', monthEnd);

      if (!entries?.length) continue;

      const totalSpent = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) ?? 0;
      const categoryBreakdown: Record<string, number> = {};
      expenses?.forEach((e) => {
        const cat = e.category ?? 'other';
        categoryBreakdown[cat] = (categoryBreakdown[cat] ?? 0) + Number(e.amount);
      });

      const prompt = `Monthly journal recap for ${user.display_name ?? 'a user'}.
Month: ${lastMonth.toLocaleString('en', { month: 'long', year: 'numeric' })}
Journal entries: ${entries.length} days
Titles: ${entries.map((e) => e.title).join(', ')}
Total spent: ${user.currency_symbol}${totalSpent.toFixed(2)}
Spending by category: ${JSON.stringify(categoryBreakdown)}

Write a warm 3-4 sentence monthly recap summarizing their month and one spending insight.
Return ONLY valid JSON:
{ "title": string, "recap_text": string }`;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 256,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const result = await response.json();
      const text = result.content?.[0]?.text ?? '{}';
      const parsed = JSON.parse(text);

      await supabase.from('day_entries').insert({
        user_id: user.id,
        entry_date: monthEnd,
        status: 'done',
        title: parsed.title ?? 'Monthly Recap',
        journal_text: parsed.recap_text,
        total_spent: totalSpent,
      });

      results.push({ user_id: user.id, status: 'done' });
    }

    return new Response(JSON.stringify({ processed: results.length, results }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to generate monthly recaps' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
