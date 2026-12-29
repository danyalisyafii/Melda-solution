/* Menu, tahun, dan harga untuk halaman utama dan halaman WO */
{
  const m = document.getElementById('menu');
  document.querySelector('.nav .tombol-menu').addEventListener('click', () => m.showModal());
  // Klik tautan, tombol Tutup, atau area gelap di luar panel akan menutup menu
  m.addEventListener('click', e => { if (e.target === m && e.clientX > m.getBoundingClientRect().left) return; if (e.target === m || e.target.closest('a,button')) m.close(); });
  document.getElementById('y').textContent = new Date().getFullYear();

  // Harga mengikuti pengaturan di panel admin. Bila gagal dimuat, angka yang tertulis di atas tetap tampil.
  (async () => {
    try {
      const key = 'sb_publishable_37uVSbnxfi077ChhjttbpA_z9RVXZeQ';
      const r = await fetch('https://hfdouilkoeyzomuzjwaa.supabase.co/rest/v1/platform_settings?id=eq.1&select=data', { headers: { apikey: key, Authorization: 'Bearer ' + key } });
      if (!r.ok) return;
      const rows = await r.json();
      const prices = rows && rows[0] && rows[0].data && rows[0].data.prices;
      if (!prices) return;
      for (const n of document.querySelectorAll('[data-price]')) {
        const v = Number(prices[n.dataset.price]);
        if (v > 0) n.textContent = 'Rp ' + Math.round(v).toLocaleString('id-ID');
      }
    } catch (e) { /* pakai angka bawaan */ }
  })();

  // Lampu menyala saat sebuah baris fitur masuk layar
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('nyala'); io.unobserve(e.target); } }), { threshold: .45 });
  document.querySelectorAll('.kasus article').forEach(a => io.observe(a));

  // ---- Gerak teks: huruf judul berjatuhan ke tempatnya, paragraf dan kartu menyusul naik. Mengikuti gulir, dua arah.
  const diam = matchMedia('(prefers-reduced-motion:reduce)'), putar = document.querySelector('.putar'), kaki = document.querySelector('footer.site');
  const G = []; // {e, induk, jeda, dy, dx, rz}
  const jepit = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const acak = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
  // Pecah teks menjadi kata (dan huruf bila diminta); pembaca layar tetap membaca kalimat utuhnya
  const pecah = (n, huruf, hasil) => {
    for (const c of [...n.childNodes]) {
      if (c.nodeType === 1) { pecah(c, huruf, hasil); continue; }
      if (c.nodeType !== 3) continue;
      const f = document.createDocumentFragment();
      for (const kata of c.data.split(/(\s+)/)) {
        if (!kata.trim()) { f.append(kata ? ' ' : ''); continue; }
        const w = document.createElement('span'); w.className = 'kt'; w.ariaHidden = 'true';
        if (huruf) for (const h of kata) { const s = document.createElement('span'); s.className = 'hf'; s.textContent = h; w.append(s); hasil.push(s); }
        else { w.textContent = kata; hasil.push(w); }
        f.append(w);
      }
      c.replaceWith(f);
    }
    return hasil;
  };
  const jatuh = (sel, huruf) => document.querySelectorAll(sel).forEach(h => {
    const baca = document.createElement('span'); baca.className = 'baca'; baca.textContent = h.textContent.trim().replace(/\s+/g, ' ');
    const b = pecah(h, huruf, []); h.prepend(baca);
    b.forEach((e, i) => G.push({ e, induk: h, jeda: i / b.length * .11 + acak(i) * .06, dy: -(huruf ? 70 + acak(i + 9) * 110 : 34 + acak(i + 3) * 40), dx: (acak(i + 5) - .5) * 26, rz: (acak(i + 2) - .5) * (huruf ? 70 : 16) }));
  });
  if (!diam.matches) {
    // Di HP yang jatuh per kata, bukan per huruf, supaya tetap ringan
    jatuh('main h1, main h2, .terangi .lain', innerWidth >= 700 && innerHeight >= 480);
    jatuh('.kasus .soal h3, .steps h3, .pains h3', false);
    // Kelompok: anak-anaknya muncul berurutan
    const naik = (sel, d) => document.querySelectorAll(sel).forEach(e => { const i = [...e.parentElement.children].indexOf(e); G.push({ e, induk: e, jeda: d.urut ? (i % d.urut) * .06 : .05, dy: 46, dx: 0, rz: 0, ...d }); });
    naik('main section .script', { dy: -26, dx: -40 });
    naik('.lead, .hero .wrap>div>p, .invite p, p.group, .paynote, main .cta, .final small', {});
    naik('.pains p, .steps p, .kasus .soal p', { dy: 26, jeda: .12 });
    naik('.steps li', { dy: 0, urut: 3 });
    naik('.card', { urut: 2, dy: 70 });
    naik('.daftar>div', { urut: 4, dy: 54 });
    naik('.plan', { urut: 4, dy: 80 });
    naik('.kasus article', { dy: 60 });
    naik('.rundown', { dy: -90, rz: 7 });
    naik('.gallery figure', { urut: 4, dy: -150, rz: -16 });
    naik('.photo-stack img, .invite img', { dy: 90 });
    for (const g of G) g.t = -1;
    // Posisi dihitung dari tata letak, bukan dari hasil gerak
    const atas = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
    let H = 1, jalan = 0, lalu = 0, ujung = 0;
    const ukur = () => { H = innerHeight; ujung = putar.offsetTop; const m = new Map(); for (const g of G) { if (!m.has(g.induk)) m.set(g.induk, atas(g.induk)); g.top = m.get(g.induk); } bangun(); };
    const langkah = ms => {
      const dt = Math.min(.05, (ms - lalu) / 1000 || .016), k = 1 - Math.exp(-dt * 10), y = scrollY; lalu = ms; let sibuk = false;
      for (const g of G) {
        // Lapisan grafis disiapkan sejak mendekati layar dan dilepas setelah jauh, supaya tidak dibuat ulang saat bergerak
        const dekat = g.top > y - H && g.top < y + H * 2;
        if (dekat !== g.dekat) { g.dekat = dekat; g.e.style.willChange = dekat ? 'translate,rotate,opacity' : ''; }
        const tuju = jepit(((y + H * .98 - g.top) / H - g.jeda) / .22);
        if (g.t === tuju) continue;
        // Di luar layar langsung ke tujuan; di dalam layar menyusul dengan halus
        const jauh = g.t < 0 || g.top > y + H * 1.2 || g.top < y - H;
        g.t = jauh || Math.abs(tuju - g.t) < .002 ? tuju : g.t + (tuju - g.t) * k;
        if (g.t !== tuju) sibuk = true;
        const s = (1 - g.t) ** 3, st = g.e.style;
        st.translate = s ? (g.dx * s).toFixed(1) + 'px ' + (g.dy * s).toFixed(1) + 'px' : '';
        st.rotate = s && g.rz ? (g.rz * s).toFixed(2) + 'deg' : '';
        st.opacity = s ? jepit(g.t * 1.7).toFixed(3) : '';
      }
      const sisa = ujung - H; if (y > sisa - H || y < H) kaki.style.setProperty('--pudar', jepit(1 - (y - sisa) / (H * .7)).toFixed(3));
      jalan = sibuk ? requestAnimationFrame(langkah) : 0;
    };
    const bangun = () => { if (!jalan) { lalu = performance.now(); jalan = requestAnimationFrame(langkah); } };
    addEventListener('scroll', bangun, { passive: true });
    new ResizeObserver(ukur).observe(document.querySelector('main'));
    addEventListener('resize', ukur); ukur();
  }
}
