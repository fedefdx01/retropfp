import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { name, email, gender } = await req.json();
  if (!name || !email || !['male','female'].includes(gender)) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  // Minimal MVP: store in a signed cookie (swap to DB later)
  // In production, use a JWT session cookie.
  const payload = Buffer.from(JSON.stringify({ name, email, gender })).toString('base64url');

  const res = NextResponse.json({ ok: true });
  res.headers.set('Set-Cookie', `pfp_session=${payload}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`);
  return res;
}