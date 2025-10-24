import PixelRetro from "./PixelRetro";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type Session = { name: string; email: string; gender: 'male' | 'female' };

export const runtime = 'nodejs';

export default async function PfpPage() {
  const store = await cookies();
  const raw = store.get('pfp_session')?.value;
  if (!raw) redirect('/signup');
  let session: Session | null = null;
  try {
    const json = Buffer.from(raw!, 'base64url').toString();
    session = JSON.parse(json) as Session;
  } catch {
    session = null;
  }
  if (!session) redirect('/signup');
  const { email, gender, name } = session;
  const seed = `${email}|${gender}`;
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ display: 'grid', gap: 16, justifyItems: 'center' }}>
        <h1 style={{ fontSize: 24, fontWeight: 600 }}>
          {name ? `${name}'s` : 'Your'} Retro PFP
        </h1>
        <PixelRetro seed={seed} gender={gender} />
      </div>
    </div>
  );
}
