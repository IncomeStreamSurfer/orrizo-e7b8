import type { APIRoute } from 'astro';
import { supabase } from '../../lib/supabase';
import { sendEmail, guestReservationEmail, restaurantReservationEmail } from '../../lib/email';

export const prerender = false;

const RESTAURANT_EMAIL = import.meta.env.RESTAURANT_EMAIL || 'reservations@orrizo.co.uk';

function ok(obj: any, status = 200) {
  return new Response(JSON.stringify({ ok: true, ...obj }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
function fail(message: string, status = 400) {
  return new Response(JSON.stringify({ ok: false, error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const POST: APIRoute = async ({ request }) => {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return fail('Invalid JSON body');
  }

  const guest_name = String(body.guest_name || '').trim();
  const guest_email = String(body.guest_email || '').trim();
  const guest_phone = body.guest_phone ? String(body.guest_phone).trim() : null;
  const reservation_date = String(body.reservation_date || '').trim();
  const reservation_time = String(body.reservation_time || '').trim();
  const party_size = Number(body.party_size);
  const special_requests = body.special_requests ? String(body.special_requests).trim() : null;

  if (!guest_name || guest_name.length < 2) return fail('Please include your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guest_email)) return fail('Please use a valid email.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reservation_date)) return fail('Please pick a valid date.');
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(reservation_time)) return fail('Please pick a valid time.');
  if (!Number.isInteger(party_size) || party_size < 1 || party_size > 20) return fail('Party size must be between 1 and 20.');

  const [y, m, d] = reservation_date.split('-').map(Number);
  const resDate = new Date(Date.UTC(y, m - 1, d));
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (resDate < today) return fail('Please pick a future date.');

  // No .select() — we don't need to read back, and RLS has no SELECT policy.
  const { error } = await supabase
    .from('orrizo_reservations')
    .insert({
      guest_name,
      guest_email,
      guest_phone,
      reservation_date,
      reservation_time,
      party_size,
      special_requests,
    });

  if (error) {
    console.error('Supabase insert error:', error);
    return fail('We couldn\'t save your reservation. Please try again.', 500);
  }

  const guestResult = await sendEmail({
    to: guest_email,
    subject: `Orrizo — reservation received, ${guest_name.split(' ')[0]}`,
    html: guestReservationEmail({
      guest_name,
      reservation_date,
      reservation_time,
      party_size,
      special_requests,
    }),
    reply_to: RESTAURANT_EMAIL,
  });

  const restaurantResult = await sendEmail({
    to: RESTAURANT_EMAIL,
    subject: `New reservation — ${guest_name} · ${reservation_date} ${reservation_time} · party of ${party_size}`,
    html: restaurantReservationEmail({
      guest_name,
      guest_email,
      guest_phone,
      reservation_date,
      reservation_time,
      party_size,
      special_requests,
    }),
    reply_to: guest_email,
  });

  if (!guestResult.ok) console.error('Guest email failed:', guestResult.error);
  if (!restaurantResult.ok) console.error('Restaurant email failed:', restaurantResult.error);

  return ok({});
};
