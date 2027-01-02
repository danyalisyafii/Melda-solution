// Panel admin Melda — menu Rekanan (vendor rekanan untuk katalog Melda Hub). Butuh schema_v17_rekanan.sql di Supabase Hub.
// Dimuat setelah skrip utama admin/index.html dan memakai alat-alatnya (el, put, table, openForm, openPanel, …).
// Semua tindakan dijaga di database: fungsi admin_partner_* memeriksa is_platform_admin.

const RK = { list: null, leads: null, error: null, loading: false };
const RK_FORM = key => HUB + 'rekanan.html?k=' + key;
const RK_STATUS = { diundang: ['Diundang', 'warn'], menunggu: ['Menunggu tinjauan', 'gold'], terbit: ['Terbit', 'on'], nonaktif: ['Ditarik', 'off'] };
const RK_LEAD = { baru: ['Baru', 'gold'], diproses: ['Diproses', 'warn'], deal: ['Deal', 'on'], batal: ['Batal', 'off'] };
const RK_CATS = ['Venue', 'Katering', 'Dekorasi', 'Rias & busana', 'Dokumentasi', 'Hiburan & MC', 'Undangan & suvenir', 'Transportasi', 'Lainnya'];
Object.assign(ACTIONS, { rekanan_undang: 'Undang vendor rekanan', rekanan_terbit: 'Terbitkan vendor rekanan', rekanan_status: 'Ubah status vendor rekanan' });

// Dialog tinjauan butuh ruang lebih lebar untuk tabel harga.
document.head.append(Object.assign(document.createElement('style'), { textContent: 'dialog.rkwide{width:min(960px,calc(100% - 24px))}' }));
dlg.addEventListener('close', () => dlg.classList.remove('rkwide'));

async function rkLoad() {
  RK.loading = true;
  const [a, b] = await Promise.all([sb.rpc('admin_partner_list'), sb.rpc('admin_partner_leads')]);
  RK.loading = false;
  RK.error = a.error || b.error || null;
  if (!RK.error) { RK.list = a.data || []; RK.leads = b.data || []; }
  if (page === 'rekanan') render();
}
const rkCopy = async (text, done) => { try { await navigator.clipboard.writeText(text); toast(done); } catch { prompt('Salin tautan ini:', text); } };
const rkDigits = v => { const d = String(v ?? '').replace(/\D/g, ''); return d ? Number(d) : null; };
const rkRow = (label, value) => value != null && value !== '' && [el('dt', {}, label), el('dd', { style: 'white-space:pre-wrap' }, String(value))];

function rkInvite() {
  openForm({
    title: 'Undang vendor', saveLabel: 'Buat tautan formulir',
    intro: el('p', { class: 'note' }, 'Vendor mengisi sendiri profil, paket, harga umum, aturan DP, rekening, dan fotonya lewat tautan formulir. Anda meninjau dan mengisi harga sebelum tampil di katalog.'),
    fields: [
      { k: 'name', label: 'Nama usaha vendor', required: true, placeholder: 'Rumah Dekor Kenanga' },
      { k: 'category', label: 'Kategori', type: 'select', options: [['', '— Pilih —'], ...RK_CATS.map(c => [c, c])] },
      { k: 'phone', label: 'Nomor WhatsApp vendor', type: 'tel', placeholder: '0812xxxxxxxx', hint: 'Untuk mengirim tautan formulirnya.' }
    ],
    onSave: async out => {
      const r = await sb.rpc('admin_partner_invite', { p_name: out.name, p_category: out.category, p_phone: out.phone });
      if (r.error) return r.error;
      const url = RK_FORM(r.data.form_key), num = waNum(out.phone);
      await rkLoad();
      setTimeout(() => openPanel('Tautan formulir ' + out.name,
        el('p', {}, 'Kirim tautan ini kepada vendor. Siapa pun yang memegang tautan ini bisa mengisi formulirnya, jadi kirim hanya kepada vendor tersebut.'),
        el('input', { readonly: true, value: url, onfocus: e => e.target.select() }),
        el('div', { class: 'actions', style: 'margin-top:.7rem' }, btn('Salin tautan', () => rkCopy(url, 'Tautan disalin.')),
          num && el('a', { class: 'btn ghost', target: '_blank', rel: 'noopener', href: 'https://wa.me/' + num + '?text=' + encodeURIComponent(
            'Halo, berikut formulir Rekanan Melda untuk ' + out.name + '. Mohon diisi profil, paket, harga, dan fotonya:\n' + url) }, 'Kirim lewat WhatsApp'))), 0);
    }
  });
}

// Tinjau isian vendor, isi harga jual dan harga setor, lalu terbitkan.
async function rkReview(row) {
  openPanel(row.name, el('p', { class: 'note' }, 'Memuat…'));
  const r = await sb.rpc('admin_partner_get', { p_id: row.id });
  if (r.error) return openPanel(row.name, el('div', { class: 'msg err' }, r.error.message));
  const { vendor: v, packages, photos } = r.data, pv = r.data.private || {}, d = v.draft;
  const prof = d ? d.profile || {} : Object.assign({}, v, pv), terms = d ? d.terms || {} : { dp_percent: v.dp_percent, settle_days: v.settle_days, note: v.terms_note };
  const bank = d ? d.bank || {} : { bank: pv.bank, number: pv.bank_number, holder: pv.bank_holder };
  // Dengan isian baru: paket dari isian vendor, harga lama dipakai sebagai nilai awal. Tanpa isian: paket yang sudah ada.
  const rows = (d ? (d.packages || []).filter(k => k.key && String(k.name || '').trim()) : packages).map(k => {
    const old = packages.find(x => x.key === k.key) || {};
    return { key: k.key, name: k.name, description: k.description, public_price: rkDigits(k.public_price) || 0,
      melda: el('input', { inputmode: 'numeric', value: old.melda_price ?? '', 'aria-label': 'Harga jual ' + k.name, style: 'width:9rem;margin:0' }),
      payout: el('input', { inputmode: 'numeric', value: old.payout_price ?? '', 'aria-label': 'Harga setor ' + k.name, style: 'width:9rem;margin:0' }),
      active: el('input', { type: 'checkbox', 'aria-label': 'Tampilkan ' + k.name }), margin: el('span', {}, '—'), on: d ? true : old.active !== false };
  });
  for (const k of rows) {
    k.active.checked = k.on;
    const calc = () => { const m = rkDigits(k.melda.value), p = rkDigits(k.payout.value); k.margin.textContent = m != null && p != null ? money(m - p) : '—'; k.margin.style.color = m != null && p != null && p > m ? 'var(--red)' : ''; };
    k.melda.addEventListener('input', calc); k.payout.addEventListener('input', calc); calc();
  }
  const msg = el('div', { class: 'msg err', hidden: true, role: 'status' });
  const publish = btn(v.status === 'terbit' && !d ? 'Simpan harga' : 'Terbitkan ke katalog', async () => {
    const bad = t => { msg.hidden = false; msg.textContent = t; };
    const prices = [];
    for (const k of rows) {
      const m = rkDigits(k.melda.value), p = rkDigits(k.payout.value);
      if (m == null || p == null) return bad('Isi harga jual dan harga setor untuk paket "' + k.name + '".');
      if (p > m) return bad('Harga setor paket "' + k.name + '" lebih besar dari harga jualnya.');
      prices.push({ key: k.key, melda_price: m, payout_price: p, active: k.active.checked });
    }
    if (!prices.some(p => p.active)) return bad('Minimal satu paket harus ditampilkan.');
    publish.disabled = true;
    const res = await sb.rpc('admin_partner_publish', { p_id: v.id, p_prices: prices });
    publish.disabled = false;
    if (res.error) return bad(res.error.message);
    dlg.close(); toast(v.name + ' tampil di katalog.'); rkLoad();
  });
  const url = RK_FORM(v.form_key);
  dlg.classList.add('rkwide');
  openPanel(prof.name || v.name,
    el('div', { class: 'actions' }, el('span', { class: 'badge ' + RK_STATUS[v.status][1] }, RK_STATUS[v.status][0]),
      d ? el('span', { class: 'badge gold' }, 'Isian baru ' + fmtTime(v.draft_at)) : el('span', { class: 'note' }, 'Tidak ada isian baru dari vendor.'),
      link('Salin tautan formulir', () => rkCopy(url, 'Tautan formulir disalin.'))),
    v.agreed_at ? el('p', { class: 'note', style: 'margin-top:.5rem' }, 'Perjanjian versi ' + v.agreed_version + ' disetujui oleh ' + v.agreed_name + ' pada ' + fmtTime(v.agreed_at) + '.')
      : el('div', { class: 'msg err' }, 'Vendor belum menyetujui perjanjian kerja sama, jadi belum bisa diterbitkan.'),
    el('h4', {}, 'Profil'), el('dl', { class: 'kv' }, rkRow('Kategori', prof.category), rkRow('Kota', prof.city), rkRow('Instagram', prof.instagram),
      rkRow('Tentang', prof.description), rkRow('Kontak', prof.contact_person), rkRow('WhatsApp', prof.phone), rkRow('Email', prof.email)),
    el('h4', {}, 'Aturan pembayaran'), el('dl', { class: 'kv' }, rkRow('DP', terms.dp_percent != null && terms.dp_percent !== '' ? terms.dp_percent + '%' : null),
      rkRow('Pelunasan', terms.settle_days != null && terms.settle_days !== '' ? 'H-' + terms.settle_days : null), rkRow('Ketentuan lain', terms.note)),
    el('h4', {}, 'Rekening pencairan'), el('dl', { class: 'kv' }, rkRow('Bank', bank.bank), rkRow('Nomor', bank.number), rkRow('Atas nama', bank.holder)),
    photos.length > 0 && [el('h4', {}, 'Foto (' + photos.length + ')'), el('div', { style: 'display:flex;gap:.4rem;flex-wrap:wrap' }, photos.map(p =>
      el('img', { src: p.thumb, alt: '', title: (p.pkg_key ? 'Foto paket' : 'Portofolio') + (p.live ? ' · tampil' : ' · belum tampil'),
        style: 'width:92px;height:69px;object-fit:cover;border-radius:8px;border:2px solid ' + (p.live ? 'var(--line)' : 'var(--gold)') })))],
    el('h4', {}, 'Paket dan harga'),
    rows.length ? table([
      { label: 'Paket', cell: k => [el('b', {}, k.name), k.description && el('div', { class: 'note', style: 'white-space:pre-wrap;max-width:26ch' }, k.description)] },
      { label: 'Harga umum', num: true, cell: k => money(k.public_price) },
      { label: 'Harga jual Melda', cell: k => k.melda },
      { label: 'Harga setor', cell: k => k.payout },
      { label: 'Untung', num: true, cell: k => k.margin },
      { label: 'Tampil', cell: k => k.active }
    ], rows) : el('div', { class: 'empty' }, 'Vendor belum mengisi paket.'),
    el('p', { class: 'note', style: 'margin-top:.5rem' }, 'Harga jual tampil di katalog. Harga setor adalah yang dibayarkan ke vendor dan hanya terlihat di sini.'),
    msg, rows.length > 0 && el('div', { class: 'actions', style: 'margin-top:.8rem' }, publish));
}

async function rkSetStatus(v, status) {
  if (!confirm(status === 'nonaktif' ? 'Tarik ' + v.name + ' dari katalog? Datanya tidak dihapus dan formulirnya ditutup.' : 'Tampilkan lagi ' + v.name + ' di katalog?')) return;
  const r = await sb.rpc('admin_partner_status', { p_id: v.id, p_status: status });
  if (r.error) return fail(r.error);
  toast(status === 'nonaktif' ? v.name + ' ditarik dari katalog.' : v.name + ' tampil lagi.'); rkLoad();
}

const rkLeadEdit = l => openForm({
  title: 'Prospek: ' + (l.vendor_name || 'vendor'), values: l,
  intro: el('p', { class: 'note' }, [l.who, l.event_name, l.package_name && l.package_name + ' · ' + money(l.price)].filter(Boolean).join(' — ')),
  fields: [
    { k: 'status', label: 'Status', type: 'select', options: Object.entries(RK_LEAD).map(([k, x]) => [k, x[0]]) },
    { k: 'deal_amount', label: 'Nilai deal (Rp)', type: 'number', hint: 'Isi bila sudah deal.' },
    { k: 'note', label: 'Catatan', type: 'textarea' }
  ],
  onSave: async out => {
    const r = await sb.rpc('admin_partner_lead_set', { p_id: l.id, p_status: out.status, p_deal_amount: out.deal_amount, p_note: out.note });
    if (r.error) return r.error;
    toast('Prospek diperbarui.'); rkLoad();
  }
});

NAV.splice(NAV.findIndex(n => n[0] === 'finance'), 0, ['rekanan', 'Rekanan']);
PAGES.rekanan = () => {
  const title = head('Rekanan', 'Vendor rekanan untuk katalog di Melda Hub. Vendor mengisi formulirnya sendiri; harga jual dan harga setor Anda yang menentukan.',
    el('a', { class: 'btn ghost', href: HUB + 'rekanan.html?perjanjian', target: '_blank', rel: 'noopener' }, 'Draf perjanjian'), btn('+ Undang vendor', rkInvite));
  if (!RK.list && !RK.error) { if (!RK.loading) rkLoad(); return put($('#view'), title, el('p', { class: 'note' }, 'Memuat…')); }
  if (RK.error) return put($('#view'), title, el('div', { class: 'panel' }, el('h3', {}, 'Menu Rekanan belum siap'), el('p', {}, RK.error.message),
    el('p', { class: 'note', style: 'margin-top:.5rem' }, 'Jalankan schema_v17_rekanan.sql (dari proyek hub-melda) di Supabase, lalu muat ulang.'),
    el('div', { class: 'actions', style: 'margin-top:.6rem' }, btn('Coba lagi', () => { RK.error = null; render(); }, 'ghost'))));
  const L = RK.list, leads = RK.leads;
  put($('#view'), title,
    el('div', { class: 'stats' }, stat(String(L.filter(v => v.status === 'terbit').length), 'Vendor tampil di katalog'),
      stat(String(L.filter(v => v.pending).length), 'Isian menunggu tinjauan'), stat(String(leads.filter(l => l.status === 'baru').length), 'Prospek baru'),
      stat(money(sum(leads.filter(l => l.status === 'deal'), l => l.deal_amount)), 'Total nilai deal', 'pos')),
    el('div', { class: 'panel' }, el('h3', {}, 'Vendor'), table([
      { label: 'Vendor', cell: v => [el('b', {}, v.name), el('div', { class: 'note' }, [v.category, v.city].filter(Boolean).join(' · ') || '—')] },
      { label: 'Status', cell: v => [el('span', { class: 'badge ' + RK_STATUS[v.status][1] }, RK_STATUS[v.status][0]), v.pending && v.status !== 'menunggu' && el('span', { class: 'badge gold', style: 'margin-left:.3rem' }, 'Isian baru')] },
      { label: 'Paket', num: true, cell: v => v.packages },
      { label: 'Prospek baru', num: true, cell: v => v.leads_new || '—' },
      { label: 'Diisi', cell: v => v.draft_at ? ago(v.draft_at) : 'Belum diisi' },
      { label: '', ops: true, cell: v => [link('Tautan formulir', () => rkCopy(RK_FORM(v.form_key), 'Tautan formulir disalin.')), link(v.pending ? 'Tinjau' : 'Buka', () => rkReview(v)),
        v.status === 'terbit' && link('Tarik', () => rkSetStatus(v, 'nonaktif'), 'red'), v.status === 'nonaktif' && link('Tampilkan lagi', () => rkSetStatus(v, 'terbit'))] }
    ], L, 'Belum ada vendor. Klik "Undang vendor" untuk membuat tautan formulir pertama.')),
    el('div', { class: 'panel' }, el('h3', {}, 'Prospek'), el('p', { class: 'note', style: 'margin-bottom:.5rem' }, 'Tercatat setiap kali pengguna Hub menekan Tanya atau Pilih di katalog. 500 terbaru.'), table([
      { label: 'Waktu', cell: l => fmtTime(l.created_at) },
      { label: 'Jenis', cell: l => el('span', { class: 'badge ' + (l.kind === 'pilih' ? 'on' : '') }, l.kind === 'pilih' ? 'Pilih' : 'Tanya') },
      { label: 'Dari', cell: l => [l.who || '—', l.event_name && el('div', { class: 'note' }, l.event_name + (l.event_date ? ' · ' + fmtDate(l.event_date) : ''))] },
      { label: 'Vendor dan paket', cell: l => [l.vendor_name || '—', l.package_name && el('div', { class: 'note' }, l.package_name)] },
      { label: 'Harga', num: true, cell: l => l.price != null ? money(l.price) : '—' },
      { label: 'Status', cell: l => [el('span', { class: 'badge ' + RK_LEAD[l.status][1] }, RK_LEAD[l.status][0]), l.deal_amount != null && el('div', { class: 'note' }, money(l.deal_amount))] },
      { label: '', ops: true, cell: l => link('Ubah', () => rkLeadEdit(l)) }
    ], leads, 'Belum ada prospek.')));
};
// Tombol "Muat ulang data" ikut memuat ulang menu ini.
$('#reloadBtn').addEventListener('click', () => { if (page === 'rekanan') rkLoad(); else { RK.list = null; RK.error = null; } });
if (S.user) render();
