/* Mesin panggung parallax 3D, dipakai cerita-perorangan.js, cerita-wo.js, dan cerita-jalan.js. Kamera berdiri di tengah dunia, adegan disusun melingkar.
   Seluruh adegan digambar chip grafis (WebGL) di satu kanvas, jadi memori HP tidak habis oleh ratusan lapisan.
   Satuan jarak = S. Benda berjarak R tampil sebesar 1/R. Waktu cerita p berjalan 0..1 mengikuti gulir. */
window.Cerita = naskah => {
  const el = document.querySelector('.cerita'), track = document.querySelector('.lintasan'), loop = document.querySelector('.putar');
  const nav = document.querySelector('.nav'), cv = el.querySelector('canvas');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const T = naskah.tamat || 1; // waktu cerita di akhir lintasan
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = t => t * t * t * (t * (t * 6 - 15) + 10);
  const mix = (a, b, t) => a + (b - a) * t;
  // kf(p, [p0,v0, p1,v1, ...]) : nilai halus di antara titik waktu
  const kf = (p, k) => {
    if (p <= k[0]) return k[1];
    for (let i = 2; i < k.length; i += 2) if (p < k[i]) return mix(k[i - 1], k[i + 1], ease((p - k[i - 2]) / (k[i] - k[i - 2])));
    return k[k.length - 1];
  };

  // ---- Daftar benda: a = arah (derajat), x/y/R = posisi, w = lebar, o = opasitas; tiap nilai boleh daftar waktu.
  // engsel: 1 = berputar di sisi kiri, -1 = di sisi kanan (daun jendela)
  const F = .5; // tinggi lantai
  // img(nama, gerak): gerak = { g: jenis, d: lama satu ayunan (detik), t: geseran waktu, balik: cermin }
  const img = (n, gerak = {}) => ({ n, ...gerak });
  const B = [];
  const add = (isi, d, cls = '') => B.push({ a: 0, x: 0, y: F, R: 2, ry: 0, rz: 0, o: 1, w: 0, no: B.length, isi, balik: cls.includes('balik') !== !!isi.balik, buram: cls.includes('remang') ? 1.2 : cls.includes('halus') ? .6 : 0, redup0: cls.includes('remang') ? .5 : 1, ...d });
  // Lantai gelap membentang di bawah semua adegan
  add(img('lantai'), { lantai: 1, o: naskah.lantai });
  naskah.adegan({ add, img, F, kf });

  const teks = [...el.querySelectorAll('.teks')].map(e => ({ e, k: e.dataset.p.split(',').map(Number) }));
  const isyarat = el.querySelector('.isyarat'), lewati = el.querySelector('.lewati');
  const L = Lukis(cv, B, () => { gambar.siap = false; });

  let hemat = 1, W, H, S, turun, dpr, tEnd, loopTop, isiTop;
  const ukur = () => {
    const p = tEnd && scrollY <= tEnd ? scrollY / tEnd : -1;
    W = el.clientWidth; H = el.clientHeight; S = Math.min(H, W); turun = .07 + Math.max(0, H / S - 1) * .1;
    dpr = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.5) * hemat; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    tEnd = track.offsetHeight - H; loopTop = loop.offsetTop; isiTop = track.nextElementSibling.offsetTop; // awal isi halaman, setelah jeda peralihan
    if (naskah.langkah && p > 0) scrollTo({ top: p * tEnd, behavior: 'instant' });
  };

  // ---- Partikel: melati, mawar, kertas, debu emas, dalam ruang 3D yang ikut berputar
  const N = innerWidth < 700 ? 70 : 150, D = [];
  for (let i = 0; i < N; i++) D.push({ x: Math.random(), y: Math.random(), z: Math.random(), r: Math.random() * 6.3, v: .4 + Math.random(), t: i % 5 });
  const partikel = (p, th, t, dt, laju) => {
    const bara = naskah.bara ? kf(p, naskah.bara) : 0; // bagian partikel yang menjadi percikan api
    const kertas = kf(p, naskah.kertas), span = Math.max(W, H) * 1.5;
    for (const q of D) {
      const api = q.r / 6.3 < bara;
      q.y += dt * .035 * q.v * (api ? -4.2 : q.t > 2 ? -.6 : 1); q.z -= dt * .012 * q.v + laju * .9;
      q.x += Math.sin(t * .5 * q.v + q.r) * dt * .012;
      q.y -= Math.floor(q.y); q.z -= Math.floor(q.z); q.x -= Math.floor(q.x);
      const d = .35 + q.z * 1.9; let u = q.x + th / 180 * .9; u -= Math.floor(u);
      const x = W / 2 + (u - .5) * span / d, y = H / 2 + (q.y - .5) * span * .85 / d;
      if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
      const a = clamp(q.z * 7) * clamp((1 - q.z) * 5), s = S * .0105 / d;
      if (api) { // percikan: naik cepat, meliuk, dan memanjang searah gerak
        const g = s * (1.1 + .5 * Math.sin(t * 9 * q.v + q.r)), w = Math.sin(t * 2.2 * q.v + q.r * 4);
        L.butir(4, x + w * S * .03 / d, y, g, 0, -w * g * .9, g * 2.1, a * (.7 + .3 * Math.sin(t * 11 * q.v + q.r))); continue;
      }
      if (q.t > 2) { const g = s * (2 + Math.sin(t * 2 * q.v + q.r)); L.butir(4, x, y, g, 0, 0, g, a * (.55 + .45 * Math.sin(t * 1.7 * q.v + q.r))); continue; }
      const c = Math.cos(q.r + t * .5 * q.v), n = Math.sin(q.r + t * .5 * q.v), f = Math.sin(t * 1.3 * q.v + q.r * 3);
      const kr = q.t === 1 ? kertas : 0;
      const g = s * (kr > .5 ? 3.4 : 2.3);
      L.butir(kr > .5 ? (f > 0 ? 2 : 3) : (q.t === 2 ? 1 : 0), x, y, c * g, n * g, -n * f * g, c * f * g, a * .78);
    }
  };

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; } }, { passive: true });

  const v = (q, p) => Array.isArray(q) ? kf(p, q) : typeof q === 'function' ? q(p, W < 700, waktu) : q;
  let waktu = 0;
  const gambar = (p, t, dt, laju) => {
    waktu = t;
    const th = v(naskah.putar, p), miring = v(naskah.miring, p), tunduk = naskah.tunduk ? v(naskah.tunduk, p) : 0, tinggi = naskah.tinggi ? v(naskah.tinggi, p) : 0; // tinggi kamera, positif = naik
    const geser = naskah.geser ? v(W < 700 && naskah.geserHp || naskah.geser, p) : 0; // geser kamera, negatif = ke kiri
    const goyah = 1 - (naskah.tegun ? naskah.tegun(p) : 0); // tegun: kamera makin mantap saat mendekati satu benda kecil
    const nx = (mx + Math.sin(t * .31) * .09) * goyah, ny = (my + Math.sin(t * .23 + 1) * .1) * goyah; // kamera tidak pernah benar-benar diam
    L.mulai(W, H, S);
    for (const n in naskah.langit) L.langit(n, kf(p, naskah.langit[n]));
    L.sinar(kf(p, naskah.sinar), (p * 50 + t * .5) / 57.3);
    L.kamera(turun * goyah, miring, -ny * 2.6 - tunduk, th + nx * 5, -nx * (naskah.napas || .1) * Math.cos(th / 57.3) - geser, tinggi + (naskah.napas ? ny * naskah.napas * .5 : 0));
    const maju = naskah.maju ? v(naskah.maju, p) : 0, cahaya = naskah.cahaya ? kf(p, naskah.cahaya) : 1; // kamera mendekat: benda dekat membesar lebih cepat daripada yang jauh
    const tampil = [];
    for (const b of B) {
      const o = v(b.o, p); if (o <= .004) continue;
      if (!b.lantai && Math.abs(((b.a - th) % 360 + 540) % 360 - 180) >= 100) continue;
      b.O = o; b.redup = b.redup0 * (b.terang ? 1 : cahaya); b.J = b.lantai ? 99 : v(b.R, p) * (W < 700 && !b.dekat ? naskah.jauh : 1) - (b.lensa ? 0 : maju); if (b.jendela) b.V = b.jendela(t); if (b.skalaHp) { b.skala0 ??= b.skala; b.skala = W < 700 ? b.skalaHp : b.skala0; } tampil.push(b);
    }
    tampil.sort((a, b) => b.J - a.J || a.no - b.no); // yang jauh digambar dulu
    for (const b of tampil) {
      let x = v(b.x, p), y = v(b.y, p);
      b.W = v(b.w, p) * (W < 700 && b.kecil || 1); b.T = W < 700 && b.hHp || b.h; // ukuran khusus HP
      if (b.roda) b.P = v(b.roda, p);
      if (W < 700) { x *= b.kata || 1; y += b.rendah ? v(b.rendah, p) : 0; }
      if (b.daun) { // melekat di sudut layar, lalu terdorong keluar
        const [k, d] = b.daun; L.benda(b, k * W / S / 2, (d ? 1 : -1) * H / S / 2 - turun, 0, 0, t);
      } else L.benda(b, x, y, v(b.ry, p), v(b.rz, p), t);
    }
    L.kabut(kf(p, naskah.kabut), t);
    if (!still.matches) partikel(p, th, t, dt, laju);
    L.selesai(kf(p, naskah.tepi));
    if (!L.ada) el.style.background = p > naskah.cerah - .02 ? '#f3cf8b' : '#0a1628';
    isyarat.style.opacity = kf(p, [.01, 1, .05, 0]);
    const tutup = naskah.tutup ?? naskah.cerah; lewati.style.opacity = kf(p, [tutup - .03, 1, tutup, 0]); lewati.style.visibility = p > tutup ? 'hidden' : 'visible';
    // Teks penutup ikut naik dan memudar saat halaman mulai digulir
    const lepas = scrollY > tEnd && scrollY < loopTop - H ? clamp((scrollY - tEnd) / (H * .55)) : 0;
    for (const { e, k: [a, b, c, d] } of teks) {
      const i = a < 0 ? 1 : ease(clamp((p - a) / (b - a))), u = d > T ? 0 : ease(clamp((p - c) / (d - c))), o = i * (1 - u) * (1 - lepas);
      e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.opacity = o;
      e.style.transform = `translate3d(-50%,${(1 - i) * 40 - u * 50 - lepas * H * .3}px,0)`;
    }
  };

  // ---- Gulir: kamera mengejar posisi gulir dengan halus; di ujung halaman cerita kembali ke awal
  const HENTI = naskah.langkah ? naskah.langkah.map(l => l[0]) : naskah.henti;
  let cam = 0, kejar = 0, lalu = 0, akhirY = scrollY, tidur = null;
  const sasaran = () => {
    const y = scrollY; if (y > loopTop - H * 1.2) return 0;
    const p = clamp(y / tEnd) * T;
    return still.matches ? HENTI.reduce((a, b) => Math.abs(b - p) < Math.abs(a - p) ? b : a) : p;
  };
  // ---- Putaran tanpa ujung, dua arah. Setelah footer ada salinan layar pembuka; di sana posisi dipindah ke awal
  // (atau sebaliknya) tanpa terlihat. Sisa jarak dibawa serta, jadi laju gulir tidak terputus.
  const putar = (sisa = 0) => { cam = kejar = 0; akhirY = sisa; scrollTo({ top: sisa, behavior: 'instant' }); };
  let luncuran = 0, arahAkhir = 0, tenang = 0, jari = false, rodaAkhir = 0, diAtas = performance.now();
  const seret = (ke, lama) => {
    const dari = scrollY, mulai = performance.now(), no = ++luncuran || ++luncuran; seret.jalan = true; seret.arah = ke - dari;
    const tik = now => {
      if (no !== luncuran) return;
      const u = clamp((now - mulai) / lama);
      scrollTo({ top: mix(dari, ke, .5 - Math.cos(Math.PI * u) / 2), behavior: 'instant' });
      if (u < 1) requestAnimationFrame(tik); else seret.jalan = false;
    };
    requestAnimationFrame(tik);
  };
  const lepasSeret = () => { luncuran++; seret.jalan = false; };
  // Dari layar pembuka ke atas: masuk lewat footer
  const mundur = () => { akhirY = loopTop; arahAkhir = -1; cam = kejar = 0; scrollTo({ top: loopTop, behavior: 'instant' }); seret(loopTop - H, 1100); };
  const bolehMundur = () => !still.matches && !seret.jalan && scrollY <= 1 && performance.now() - diAtas > 600 && !document.querySelector('dialog[open]');
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y > 1) diAtas = Infinity; else if (diAtas === Infinity) diAtas = performance.now();
    // Lompatan jauh (tombol End, tautan) tidak ikut memutar ulang
    if (!still.matches && y >= loopTop && y > akhirY && y - akhirY < H) { lepasSeret(); putar(naskah.langkah ? 0 : Math.min(y - loopTop, H * .5)); return; }
    if (y !== akhirY) arahAkhir = Math.sign(y - akhirY);
    akhirY = y;
    // Berhenti di antara footer dan layar pembuka: selesaikan searah gerakan terakhir
    clearTimeout(tenang);
    if (still.matches || seret.jalan || y <= loopTop - H + 2 || y >= loopTop) return;
    const rapi = () => {
      if (jari) { tenang = setTimeout(rapi, 160); return; }
      const m = (scrollY - loopTop + H) / H; if (m <= 0 || m >= 1) return;
      if (arahAkhir < 0) seret(loopTop - H, 400 + 700 * m); else if (m > .1) seret(loopTop + 1, 500 + 900 * (1 - m)); // sedikit lewat footer dibiarkan
    };
    tenang = setTimeout(rapi, 180);
  }, { passive: true });
  addEventListener('touchstart', () => { jari = true; lepasSeret(); }, { passive: true });
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, () => { jari = false; }, { passive: true });
  addEventListener('wheel', e => {
    if (e.ctrlKey || still.matches) return;
    const jeda = e.timeStamp - rodaAkhir; rodaAkhir = e.timeStamp;
    if (seret.jalan) {
      if (e.deltaY * seret.arah > 0) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      lepasSeret(); // berbalik arah: kendali kembali ke pengunjung
    }
    if (e.deltaY > 0 && scrollY >= loopTop) { e.preventDefault(); e.stopImmediatePropagation(); putar(); return; }
    // Hanya gerakan baru yang memutar ke belakang; sisa momentum berhenti di layar pembuka
    if (e.deltaY < 0 && jeda > 400 && bolehMundur()) { e.preventDefault(); e.stopImmediatePropagation(); mundur(); }
  }, { passive: false });
  addEventListener('keydown', e => {
    if ((e.key === 'ArrowUp' || e.key === 'PageUp') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && bolehMundur()) { e.preventDefault(); e.stopImmediatePropagation(); mundur(); }
    else if (seret.jalan) lepasSeret();
  });

  // ---- Mode langkah: satu gerakan gulir = satu langkah cerita. Di luar lintasan cerita, gulir kembali biasa.
  let maju = null;
  if (naskah.langkah) {
    const L = naskah.langkah, akhir = L.length - 1;
    let jalan = false, selesai = 0, rodaLalu = 0, rodaBesar = 0, diam = 0, bebas = 0, dariY = scrollY, sentuh = null;
    const aktif = () => !still.matches && !document.querySelector('dialog[open]') && scrollY <= tEnd + 2;
    const tujuan = arah => { const p = scrollY / tEnd * T; return arah > 0 ? L.findIndex(l => l[0] > p + .004) : L.findLastIndex(l => l[0] < p - .004); };
    const pergi = i => {
      if (jalan || i < 0) return;
      const dari = scrollY, ke = L[i][0] / T * tEnd, naik = ke < dari;
      const lama = Math.max(700, L[naik ? Math.min(i + 1, akhir) : i][1] * (naik ? .75 : 1)), mulai = performance.now();
      jalan = true;
      const tik = now => {
        const u = clamp((now - mulai) / lama);
        scrollTo({ top: mix(dari, ke, .5 - Math.cos(Math.PI * u) / 2), behavior: 'instant' });
        if (u < 1) return requestAnimationFrame(tik);
        jalan = false; selesai = performance.now(); dariY = scrollY;
      };
      requestAnimationFrame(tik);
    };
    maju = arah => pergi(tujuan(arah));
    addEventListener('wheel', e => {
      const t = e.timeStamp, d = Math.abs(e.deltaY), lepas = t - selesai;
      if (e.ctrlKey || !aktif()) { rodaLalu = t; rodaBesar = d; return; }
      // Sisa momentum trackpad bukan gerakan baru; putaran roda yang terus-menerus tetap diterima setelah jeda
      const baru = t - rodaLalu > 160 || d > rodaBesar * 1.6 + 4 || lepas > 650 && d >= 20 && d >= rodaBesar;
      rodaLalu = t; rodaBesar = d;
      if (!jalan && e.deltaY > 0 && scrollY >= tEnd - 2 && baru) return;
      e.preventDefault();
      if (!jalan && baru && lepas > 120 && d > 3) maju(e.deltaY);
    }, { passive: false });
    addEventListener('keydown', e => {
      if (!aktif() || e.ctrlKey || e.metaKey || e.altKey) return;
      const spasi = e.key === ' ' && !e.target.closest('a,button');
      const arah = e.key === 'ArrowDown' || e.key === 'PageDown' || spasi && !e.shiftKey ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || spasi ? -1 : 0;
      if (!arah || !jalan && arah > 0 && scrollY >= tEnd - 2) return;
      e.preventDefault(); maju(arah);
    });
    el.addEventListener('touchstart', e => { sentuh = e.touches.length === 1 && scrollY < tEnd - 2 ? e.touches[0].clientY : null; }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (sentuh === null || !aktif()) return;
      const d = sentuh - e.touches[0].clientY;
      if (Math.abs(d) > 34) { sentuh = null; if (d < 0 && bolehMundur()) mundur(); else maju(d); }
    }, { passive: true });
    document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) bebas = performance.now() + 3000; }, true);
    // Menyeret bilah gulir atau momentum dari bawah: rapikan ke langkah terdekat searah gerakan
    addEventListener('scroll', () => {
      if (jalan) return;
      clearTimeout(diam);
      if (dariY > tEnd + 2 && scrollY <= tEnd + 2) selesai = performance.now();
      const rapikan = () => {
        // Tautan seperti "Lewati cerita" boleh melintas tanpa dihentikan
        if (performance.now() < bebas) { diam = setTimeout(rapikan, 200); return; }
        const y = scrollY, arah = y - dariY; dariY = y;
        if (jalan || !aktif() || L.some(l => Math.abs(l[0] / T * tEnd - y) < 3)) return;
        pergi(tujuan(arah < 0 ? -1 : 1));
      };
      diam = setTimeout(rapikan, 160);
    }, { passive: true });
  }

  let lambat = 16, hitung = 0;
  const bingkai = ms => {
    requestAnimationFrame(bingkai);
    const dt = Math.min(.05, (ms - lalu) / 1000 || .016), jeda = ms - lalu; lalu = ms;
    const y = scrollY, tutup = y >= isiTop && y <= loopTop - H;
    if (tutup !== tidur) { tidur = tutup; el.classList.toggle('tidur', tutup); }
    const s = sasaran();
    if (naskah.langkah) el.style.touchAction = y < tEnd - 2 && !still.matches ? 'none' : 'pan-y';
    nav.classList.toggle('padat', y > isiTop - 60 && y < loopTop - 60);
    if (tutup) { cam = kejar = s; return; }
    const dulu = cam;
    if (still.matches || Math.abs(s - cam) > .7 * T) cam = kejar = s;
    else {
      // Dua tahap pengejaran memberi awal dan akhir gerak yang lembut; kecepatannya dibatasi supaya adegan tidak melompat
      const k = 1 - Math.exp(-dt * (naskah.langkah ? 13 : 6.5)), batas = naskah.langkah ? 1 : dt * naskah.laju;
      kejar += (s - kejar) * k; cam += clamp((kejar - cam) * k, -batas, batas);
    }
    if (still.matches && cam === dulu && gambar.siap) return;
    gambar.siap = true;
    mx += (tx - mx) * (1 - Math.exp(-dt * 3)); my += (ty - my) * (1 - Math.exp(-dt * 3));
    nav.classList.toggle('cerah', cam > naskah.cerah && !(naskah.senja && cam > naskah.senja[0] && cam < naskah.senja[1]));
    gambar(cam, still.matches ? 0 : ms / 1000, dt, clamp(cam - dulu, -.02, .02));
    // HP yang kewalahan: ketajaman kanvas diturunkan bertahap, gerakan tetap mulus
    if (jeda < 100 && el.classList.contains('lengkap')) { lambat += (jeda - lambat) * .05; if (++hitung > 50 && lambat > 21 && dpr > (W < 700 ? 1.5 : .8)) { hemat *= .8; hitung = 0; lambat = 16; ukur(); } }
  };
  new ResizeObserver(() => { ukur(); gambar.siap = false; }).observe(document.body);
  still.addEventListener('change', () => { cam = kejar = sasaran(); gambar.siap = false; });
  // Meluncur pelan ke satu titik cerita (dipakai tombol pilihan); berhenti bila pengunjung menggulir sendiri
  const luncur = (tuju, lama) => new Promise(beres => {
    if (still.matches) { scrollTo({ top: tuju / T * tEnd, behavior: 'instant' }); return beres(); }
    const dari = scrollY >= loopTop - H ? 0 : scrollY, mulai = performance.now(); let henti = false;
    ['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, () => { henti = true; }, { once: true, passive: true }));
    const maju = now => {
      if (henti) return beres();
      const u = clamp((now - mulai) / lama); scrollTo({ top: mix(dari, tuju / T * tEnd, ease(u)), behavior: 'instant' });
      if (u < 1) requestAnimationFrame(maju); else beres();
    };
    requestAnimationFrame(maju);
  });
  el.addEventListener('click', async e => {
    const a = e.target.closest('[data-luncur],[data-buka],[data-maju]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if ('maju' in a.dataset) return still.matches || !maju ? luncur(+a.dataset.maju, 0) : maju(1);
    if (a.dataset.luncur) return luncur(+a.dataset.luncur, 5200);
    // Gerbang terbuka, layar meredup, lalu pindah halaman
    if (!still.matches) { setTimeout(() => el.classList.remove('siap'), 500); await luncur(.13, 1700); }
    location.href = a.href;
  });
  addEventListener('pageshow', e => { if (e.persisted) { el.classList.add('siap'); putar(); } });
  // Tirai dibuka setelah gambar pembuka siap, paling lama 4 detik
  Promise.race([L.muat(B.filter(b => b.awal || b.daun)), new Promise(d => setTimeout(d, 4000))]).then(() => el.classList.add('siap'));
  // Sisanya dimuat bergiliran sesuai urutan cerita
  L.muat(B).then(() => el.classList.add('lengkap'));
  ukur(); cam = kejar = sasaran(); requestAnimationFrame(bingkai);
};
