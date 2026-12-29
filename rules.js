// Dipakai halaman user dan admin, supaya preview admin sama persis dengan tampilan user.
export const DEFAULT_RULES = [
    'Nama Manusia',
    'Tanggal Lahir Bebas',
    'Tahun Lahir **1990 - 1999**',
    'Gender Pilih **Tidak Ingin Memberi Tahu**',
    'Menggunakan Password {password}',
    'Proses Pengecekan Memakan Waktu **1 × 24 jam** Saldo Akan Bertambah Setelah Pengecekan Selesai',
    'Setelah Gmail Disetujui Harap **Log Out Gmail** Sebelum Melakukan Withdraw',
    'Nama Gmail Tidak Boleh Terlalu Banyak **Huruf / Angka** Yang Sama'
].join('\n');
export const DEFAULT_NOTE = 'Reward **{rate}** Pergmail Yang Disetujui.';

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function format(text, password, rate) {
    const pill = '<span class="pass-pill"><strong>' + escapeHtml(password) + '</strong>' +
        '<button class="btn-copy-pass" onclick="copyPassword(this)" type="button"><i class="fa-solid fa-copy fa-icon" aria-hidden="true"></i> SALIN PASSWORD</button></span>';
    return escapeHtml(text)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .split('{password}').join(pill)
        .split('{rate}').join('<span class="js-rate">' + escapeHtml(rate) + '</span>');
}

export function renderRules(rules, note, password, rate) {
    const items = String(rules).split('\n').map(x => x.trim().replace(/^([-•*]\s+|\d+[.)]\s+)/, '')).filter(Boolean);
    return '<ol class="rules-list">' + items.map(x => '<li><div>' + format(x, password, rate) + '</div></li>').join('') + '</ol>' +
        (String(note).trim() ? '<p class="rules-note">' + format(String(note).trim(), password, rate) + '</p>' : '');
}
