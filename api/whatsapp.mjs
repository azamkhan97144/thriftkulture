// WhatsApp webhook for the THRIFTKULTURE AI assistant.
// URL once deployed: https://<your-site>/api/whatsapp
// Setup steps: README.md → "WhatsApp AI assistant".

import { waitUntil } from '@vercel/functions';
import { handleWebhook, verifySignature } from './_lib/bot.mjs';

// Meta calls this once, when you add the webhook URL, to check it is yours.
export function GET(request) {
  const q = new URL(request.url).searchParams;
  const expected = (process.env.WHATSAPP_VERIFY_TOKEN || '').trim();
  if (expected && q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === expected) {
    return new Response(q.get('hub.challenge') || '', { status: 200 });
  }
  return new Response('Forbidden', { status: 403 });
}

// Every incoming WhatsApp message arrives here.
export async function POST(request) {
  const raw = await request.text();
  if (!verifySignature(raw, request.headers.get('x-hub-signature-256'))) {
    return new Response('Bad signature', { status: 401 });
  }
  let payload;
  try { payload = JSON.parse(raw); } catch { return new Response('Bad JSON', { status: 400 }); }

  // Answer Meta straight away, then think and reply in the background.
  waitUntil(handleWebhook(payload).catch(e => console.error('webhook error', e)));
  return new Response('OK', { status: 200 });
}
