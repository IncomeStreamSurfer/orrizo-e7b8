const RESEND_API = 'https://api.resend.com/emails';

type SendEmailArgs = {
  from?: string;
  to: string | string[];
  subject: string;
  html: string;
  reply_to?: string;
};

export async function sendEmail(args: SendEmailArgs): Promise<{ ok: boolean; id?: string; error?: string }> {
  const key = import.meta.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: 'RESEND_API_KEY not set' };

  const body = {
    from: args.from || 'Orrizo <onboarding@resend.dev>',
    to: Array.isArray(args.to) ? args.to : [args.to],
    subject: args.subject,
    html: args.html,
    reply_to: args.reply_to,
  };

  try {
    const res = await fetch(RESEND_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data?.message || `HTTP ${res.status}` };
    return { ok: true, id: data?.id };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'fetch failed' };
  }
}

export function guestReservationEmail(r: {
  guest_name: string;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  special_requests?: string | null;
}): string {
  const dateFmt = new Date(r.reservation_date + 'T00:00:00').toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  return `
  <div style="font-family:Georgia,serif;background:#f5efe6;padding:40px 20px;color:#2a2420;">
    <div style="max-width:560px;margin:0 auto;background:#fbf7f0;padding:48px 40px;border:1px solid #e5ddd0;">
      <p style="font-size:11px;letter-spacing:0.32em;text-transform:uppercase;color:#b4513b;margin:0 0 8px;">Reservation received</p>
      <h1 style="font-size:32px;margin:0 0 24px;letter-spacing:-0.02em;font-weight:400;">Grazie, ${escapeHtml(r.guest_name)}.</h1>
      <p style="line-height:1.7;font-size:16px;margin:0 0 24px;">We've received your request and our host will confirm shortly. You'll hear from us within a few hours.</p>
      <div style="border-top:1px solid #d4cab8;border-bottom:1px solid #d4cab8;padding:20px 0;margin:28px 0;">
        <table style="width:100%;font-family:Georgia,serif;font-size:14px;">
          <tr><td style="padding:6px 0;color:#7a6f65;letter-spacing:0.12em;text-transform:uppercase;font-size:11px;">Date</td><td style="padding:6px 0;text-align:right;">${escapeHtml(dateFmt)}</td></tr>
          <tr><td style="padding:6px 0;color:#7a6f65;letter-spacing:0.12em;text-transform:uppercase;font-size:11px;">Time</td><td style="padding:6px 0;text-align:right;">${escapeHtml(r.reservation_time)}</td></tr>
          <tr><td style="padding:6px 0;color:#7a6f65;letter-spacing:0.12em;text-transform:uppercase;font-size:11px;">Party</td><td style="padding:6px 0;text-align:right;">${r.party_size} ${r.party_size === 1 ? 'guest' : 'guests'}</td></tr>
        </table>
      </div>
      ${r.special_requests ? `<p style="line-height:1.7;font-size:14px;color:#4a3f37;"><em>Your note:</em><br/>"${escapeHtml(r.special_requests)}"</p>` : ''}
      <p style="line-height:1.7;font-size:14px;margin-top:32px;color:#4a3f37;">If plans change, reply to this email — we'd rather know than leave a table empty.</p>
      <p style="margin-top:40px;font-size:12px;color:#7a6f65;letter-spacing:0.1em;">Orrizo · 42 Rivington Street · Shoreditch · EC2A 3QP</p>
    </div>
  </div>`;
}

export function restaurantReservationEmail(r: {
  guest_name: string;
  guest_email: string;
  guest_phone?: string | null;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  special_requests?: string | null;
}): string {
  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#fff;padding:24px;color:#111;">
    <h2 style="margin:0 0 12px;">New reservation request</h2>
    <p style="margin:0 0 20px;color:#555;">A new booking has landed. Confirm or reply to the guest directly.</p>
    <table style="width:100%;max-width:520px;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 0;color:#888;">Name</td><td style="padding:8px 0;"><strong>${escapeHtml(r.guest_name)}</strong></td></tr>
      <tr><td style="padding:8px 0;color:#888;">Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(r.guest_email)}">${escapeHtml(r.guest_email)}</a></td></tr>
      <tr><td style="padding:8px 0;color:#888;">Phone</td><td style="padding:8px 0;">${escapeHtml(r.guest_phone || '—')}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Date</td><td style="padding:8px 0;">${escapeHtml(r.reservation_date)}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Time</td><td style="padding:8px 0;">${escapeHtml(r.reservation_time)}</td></tr>
      <tr><td style="padding:8px 0;color:#888;">Party size</td><td style="padding:8px 0;">${r.party_size}</td></tr>
      <tr><td style="padding:8px 0;color:#888;vertical-align:top;">Notes</td><td style="padding:8px 0;">${escapeHtml(r.special_requests || '—')}</td></tr>
    </table>
  </div>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
