import { NextResponse } from 'next/server';
import { LAYER_ORDER, TRAITS, Gender } from '../../../lib/traits';
import { seededRandom, pickWeighted } from '../../../lib/rng';
import path from 'path';
import fs from 'fs/promises';
import sharp from 'sharp';

export const runtime = 'nodejs'; // required on Vercel (Serverless / Node)
export const dynamic = 'force-dynamic'; // avoid static optimization for this route

type Session = { name: string; email: string; gender: Gender };

function readSessionCookie(cookieHeader?: string): Session | null {
  const cookie = cookieHeader?.split(';').find(c => c.trim().startsWith('pfp_session='));
  if (!cookie) return null;
  try {
    const json = Buffer.from(cookie.split('=')[1], 'base64url').toString();
    return JSON.parse(json) as Session;
  } catch { return null; }
}

export async function GET(req: Request) {
  const session = readSessionCookie(req.headers.get('cookie') || undefined);
  if (!session) return NextResponse.json({ error: 'No session' }, { status: 401 });

  const { gender, email } = session;

  const width = 1024, height = 1024;
  const rand = seededRandom(email.toLowerCase());

  const baseDir = path.join(process.cwd(), 'public', 'traits', gender);
  const overlays: { input: Buffer }[] = [];
  const chosen: Record<string, string> = {};

  for (const layer of LAYER_ORDER) {
    const def = TRAITS[gender][layer];
    const pick = pickWeighted(def.files, rand);
    chosen[layer] = pick.file;
    const imgPath = path.join(baseDir, layer, pick.file);
    const buf = await fs.readFile(imgPath);
    overlays.push({ input: buf });
  }

  // Start with a transparent canvas, then composite each layer
  const base = sharp({
    create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
  }).png();

  const out = await base
    .composite(overlays) // draws in array order: background → … → accessory
    .png()
    .toBuffer();

  // Convert Buffer to an exact ArrayBuffer slice for Web Response
  const arrayBuf = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
  return new Response(arrayBuf, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'no-store',
      'X-Traits': JSON.stringify(chosen),
    },
  });
}
