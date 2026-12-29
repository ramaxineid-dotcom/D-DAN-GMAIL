import { createHash, timingSafeEqual } from 'node:crypto';

const hash = v => createHash('sha256').update(String(v)).digest();

export async function POST(request) {
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected) return Response.json({ ok: false }, { status: 500 });
    const { password = '' } = await request.json().catch(() => ({}));
    const ok = timingSafeEqual(hash(password), hash(expected));
    if (!ok) await new Promise(r => setTimeout(r, 800));
    return Response.json({ ok }, { status: ok ? 200 : 401 });
}
