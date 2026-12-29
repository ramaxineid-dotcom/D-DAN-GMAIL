// Chat ID tujuan ditentukan di server. Bisa diganti lewat env (pisahkan dengan koma).
const list = (value, fallback) => (value || fallback).split(',').map(x => x.trim()).filter(Boolean);

async function send(method, chatIds, makeInit) {
    const results = await Promise.all(chatIds.map(async chatId => {
        try {
            const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, makeInit(chatId));
            const data = await res.json();
            if (!data.ok) console.warn(method, chatId, data.description);
            return data.ok;
        } catch (e) { console.warn(method, chatId, e.message); return false; }
    }));
    const ok = results.every(Boolean);
    return Response.json({ ok }, { status: ok ? 200 : 502 });
}

export async function POST(request) {
    // Tolak panggilan dari website lain.
    const origin = request.headers.get('origin');
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return Response.json({ ok: false }, { status: 403 });
    if (!process.env.TELEGRAM_BOT_TOKEN) return Response.json({ ok: false, error: 'TELEGRAM_BOT_TOKEN belum diisi' }, { status: 500 });

    const admins = list(process.env.TELEGRAM_CHAT_IDS, '8853226026,8934938123');
    try {
        if ((request.headers.get('content-type') || '').startsWith('multipart/form-data')) {
            const input = await request.formData();
            const photo = input.get('photo');
            if (!photo || typeof photo === 'string') return Response.json({ ok: false }, { status: 400 });
            return await send('sendPhoto', admins, chatId => {
                const body = new FormData();
                body.append('chat_id', chatId);
                body.append('caption', String(input.get('caption') || '').slice(0, 1024));
                body.append('parse_mode', 'HTML');
                body.append('photo', photo, photo.name || 'qris.jpg');
                return { method: 'POST', body };
            });
        }
        const { target, text, password } = await request.json();
        // Channel publik: hanya admin yang boleh mengirim.
        if (target === 'jobopen' && (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD)) return Response.json({ ok: false }, { status: 401 });
        if (!text) return Response.json({ ok: false }, { status: 400 });
        const chats = target === 'jobopen' ? list(process.env.TELEGRAM_JOB_OPEN_CHAT_IDS, '@kirimgmail_info') : admins;
        return await send('sendMessage', chats, chatId => ({
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text: String(text).slice(0, 4096), parse_mode: 'HTML', disable_web_page_preview: true })
        }));
    } catch (e) {
        return Response.json({ ok: false }, { status: 400 });
    }
}
