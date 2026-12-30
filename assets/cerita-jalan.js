/* Cerita calon pengantin: naik Vespa keliling kota, bertemu empat pasangan yang berantem, lalu masuk ke layar HP.
   Tiap benda berdiri sendiri dengan jarak R berbeda, jadi posisinya saling bergeser saat kamera bergerak.
   Waktu cerita: 0 pembuka, 1 taman, 2 ATM, 3 hutan, 4 toko, 4.6 menepi, 5 jawaban, 6 dari atas, 7 di dalam layar HP. */
{
  const F = .5, TAMAT = 7, SAPU = 5.5, LAMPU = [36.95];
  const halus = t => t * t * t * (t * (t * 6 - 15) + 10), batas = t => t < 0 ? 0 : t > 1 ? 1 : t;
  const kf = (p, k) => {
    if (p <= k[0]) return k[1];
    for (let i = 2; i < k.length; i += 2) if (p < k[i]) return k[i - 1] + (k[i + 1] - k[i - 1]) * halus((p - k[i - 2]) / (k[i] - k[i - 2]));
    return k[k.length - 1];
  };
  const jalur = [0, 0, .3, 1.7, .75, 7.4, 1, 8.1, 1.7, 14.5, 2, 15.4, 2.7, 21.8, 3, 22.8, 3.7, 29.2, 4, 30, 4.6, 36.4];
  const kam = p => kf(p, jalur);

  // ---- Vespa
  const V = 1.5, u = .95 / 1020;
  const vespa = (p, hp) => kam(p) + kf(p, hp
    ? [.75, 0, 1, -.42, 1.4, 0, 1.75, 0, 2, -.62, 2.4, 0, 2.75, 0, 3, -.62, 3.4, 0, 3.75, 0, 4, -.42, 4.6, -.04]
    : [0, -.02, .3, -.2, .75, -.5, 1, -.72, 1.4, -.1, 1.75, -.3, 2, -.72, 2.4, -.1, 2.75, -.3, 3, -.72, 3.4, -.1, 3.75, -.5, 4, -.72, 4.6, .12]);

  const maju0 = [0, 0, .3, -.22, .56, .16, .78, -.14, 1, 0, 1.35, -.2, 1.7, 0, 2, .5, 2.35, -.2, 2.7, 0, 3, .5, 3.35, .1, 3.75, -.14, 4, 0, 4.3, -.2, 4.6, .2, 5, .35];
  const tinggi0 = [0, 0, .3, .13, .6, -.05, .8, .1, 1, 0, 1.4, .13, 1.7, -.04, 2, .02, 2.4, .14, 2.7, -.04, 3, .02, 3.4, .12, 3.75, .06, 4, 0, 4.3, .12, 4.6, 0];
  const rendah0 = [.8, 0, 1, .045, 1.3, 0, 3.75, 0, 4, .045, 4.3, 0]; // di laptop kamera turun sedikit supaya trotoar dekat terlihat utuh

  // ---- Orbit: kamera naik memutari Vespa, menembus daun, lalu tiba tepat di atas mereka.
  // Tampak atas berdiri sendiri jauh di kanan (x = ATAS); perpindahannya tertutup daun pada saat SAPU.
  const orbit = (p, hp) => {
    const m = Math.min(1, Math.max(0, (p - 5) / (SAPU - 5))), a = 52 * m / 57.3, b = 24 * m / 57.3, px = vespa(5, hp), py = .05, D = V - kf(5, maju0), x0 = px - kam(5);
    const Y = Math.cos(a) * py + Math.sin(a) * D, Z = Math.cos(a) * D - Math.sin(a) * py;
    return { geser: px - Math.cos(b) * x0 - Math.sin(b) * Z, tinggi: Y - py, maju: V + Math.sin(b) * x0 - Math.cos(b) * Z, tunduk: 52 * m, putar: 24 * m };
  };
  // Semua ukuran tampak atas dihitung dari HP: q = satu piksel gambar, K = satuan isi layar saat memenuhi layar pengunjung
  const ATAS = 80, RH = 1.48, K = .033, q = .00025, D0 = .36, TURUN = .035;
  const tiba = p => 1 - Math.pow(1 - batas((p - SAPU) / (6 - SAPU)), 2), masuk = p => halus(batas(p - 6));
  const jarak = p => p < 6 ? 1.05 * Math.pow(D0 / 1.05, tiba(p)) : D0 * Math.pow(K / D0, masuk(p)); // mendekat dengan laju yang terasa tetap
  const sisa = p => jarak(p) / D0 * (1 - masuk(p));
  const fase = (awal, samping, atas) => (p, hp) => p <= 5 ? awal(p, hp) : p < SAPU ? orbit(p, hp)[samping] : atas(p);

  const fokus = [], kabur = []; // Vespa buram saat pasangan di depan kamera jadi pusat perhatian
  for (const n of [1, 2, 3, 4]) { fokus.push(n - .14, 1, n - .03, 0, n + .03, 0, n + .12, 1); kabur.push(n - .2, 0, n - .12, 1, n + .06, 1, n + .16, 0); }

  Cerita({
    tamat: TAMAT, laju: .5,
    langkah: [[0, 1600], [.3, 2400], [.75, 3800], [1, 2000], [1.7, 4200], [2, 1900], [2.7, 4200], [3, 1900], [3.7, 4200], [4, 1900], [4.6, 4000], [5, 2200], [6, 5200], [TAMAT, 4200]],
    putar: fase(() => 0, 'putar', () => 0), tunduk: fase(() => 0, 'tunduk', () => 0), miring: p => p < SAPU ? 0 : 90 * (1 - tiba(p)), jauh: 1, cerah: -1, senja: [4.35, 6.6], tutup: 6.7, napas: .4,
    geser: fase(kam, 'geser', () => ATAS),
    maju: fase(p => kf(p, maju0), 'maju', p => RH - jarak(p)),
    tinggi: fase((p, hp) => kf(p, tinggi0) - (hp ? 0 : kf(p, rendah0)), 'tinggi', p => -TURUN * Math.min(1, sisa(p))),
    tegun: p => p < 5 ? 0 : p < SAPU ? (p - 5) * 1.6 : 1 - .1 * Math.min(1, sisa(p)),
    cahaya: [4.05, 1, 4.6, .8],
    langit: { merahmuda: [0, 1], lembayung: [.3, 0, .8, .8, 1.3, .8, 1.8, 0], toska: [2.1, 0, 2.7, 1, 3.2, 1, 3.6, 0], jingga: [3.2, 0, 3.7, 1], petang: [4.05, 0, 4.6, 1] },
    sinar: [0, 0], tepi: [0, 0], kabut: [0, 0], kertas: [0, 0], lantai: [0, 0],
    adegan({ add: pasang, img }) {
      const daftar = [], add = (isi, d) => daftar.push([isi, d]);
      const ulang = (nama, n, w, x0, R, y, o) => { for (let i = 0; i < n; i++) add(img(nama, { balik: i % 2 }), { w, x: x0 + i * w * .992, y, R, ...o, awal: x0 + i * w < 4 }); };

      // ---- Latar yang memanjang
      ulang('j-awan', 4, 14, 2, 9, .7); ulang('j-jauh', 5, 12, 1, 8.4, 1.4, { o: .5 }); ulang('j-jauh', 7, 8.6, -1, 6, 1);
      ulang('j-rumput', 10, 5, -2, 3.4, F + 1.1); ulang('j-trotoar', 12, 4, -2, 2.6, F + .62); ulang('j-jalan', 12, 4, -2, 1.9, F + 1.94);
      // Trotoar di sisi dekat, tempat pasangan 1 dan 4 berdiri: bibir putih, trotoar, lalu rumput. Turun dari layar sebelum kamera menunduk
      const dekat = y => p => y + kf(p, [4.6, 0, 4.95, .9]), adaDekat = [4.95, 1, 4.96, 0];
      for (let i = 0; i < 19; i++) {
        const x = -2 + i * 2.58, balik = i % 2, awal = i < 3;
        add(img('j-trotoar', { balik }), { w: 2.6, x, y: dekat(.913), R: 1.28, awal, o: adaDekat });
        add(img('j-jalan', { balik }), { w: 2.6, h: .055, x, y: dekat(.512), R: 1.279, awal, o: adaDekat, jendela: () => [.011, .039] });
        add(img('j-rumput', { balik }), { w: 2.6, x, y: dekat(1.25), R: 1.09, awal, o: adaDekat });
      }
      for (const [x, y] of [[33, 3.86], [36.9, 3.86], [40.8, 3.86], [33, 5.8], [36.9, 5.8], [40.8, 5.8], [33, 7.7], [36.9, 7.7], [40.8, 7.7]]) add(img('j-jalan'), { w: 4, x, y: F + y, R: 1.901, o: [4.9, 0, 5, 1] }); // terlihat saat kamera menunduk
      for (const [x, k] of [[19, 0], [25.5, 1]]) add(img('j-bukit', { balik: k }), { w: 8, x, y: 1.2, R: 5.6 });

      // Area judul (kiri atas di laptop) dijaga kosong di tiap perhentian: yang tinggi di luar area itu, yang di belakangnya pendek
      // ---- Gedung: [gambar, x, lebar, jarak, cermin, ukuran di HP]
      for (const [n, x, w, R, k, kecil = .85] of [
        [1, .5, .8, 3.5, 0, .62], [2, 1.05, .88, 2.85], [3, 2.02, .78, 3.3], [4, 2.3, .74, 2.8], [5, 3.75, .82, 3.9], [6, 3.7, .88, 2.95], [5, 1.75, 1, 4.6, 1, .62], [1, 3.45, .95, 4.5, 1], [6, 7.2, .7, 4.7, 1],
        [4, 12, .8, 3.5, 1], [2, 12.6, .9, 2.9], [5, 11.3, .95, 4.4], [6, 13.7, .68, 3.9, 1], [2, 14.6, .63, 3.8, 1], [1, 17.4, .85, 3.6], [4, 17.5, .8, 2.9], [3, 18.3, .8, 3.3, 1],
        [3, 26.7, .8, 3], [5, 25.6, .9, 4.2, 1], [2, 27.5, .63, 3.8], [6, 28.4, .69, 3.9], [1, 32.9, .85, 3.5, 1], [4, 33.1, .8, 2.9], [5, 32.2, .9, 4.4],
        [6, 34.7, .7, 3.3], [2, 35.5, .7, 3.1, 1], [3, 37.3, .8, 3.4], [1, 38.1, .85, 3.9], [4, 38.3, .8, 2.95, 1], [2, 39.2, .9, 3.2]])
        add(img('j-gedung' + n, { balik: k }), { w, x: x < 5 ? (p, hp) => x - (hp ? 1.05 : 0) : x, y: F + (R > 3.6 ? .2 : .03), R, kecil, awal: x < 3 });
      add(img('j-pendopo'), { w: 2.7, x: (p, hp) => hp ? 8.6 : 9.5, y: F + .1, R: 3.9 });
      add(img('j-pendopo', { balik: 1 }), { w: 3, x: (p, hp) => hp ? 23.1 : 24.2, y: F + .1, R: 3.8 });
      add(img('j-atm'), { w: .98, x: (p, hp) => hp ? 15.42 : 16.35, y: F + .04, R: 2.55, kecil: .87 });
      add(img('j-toko'), { w: 2, x: (p, hp) => hp ? 30.05 : 31, y: F + .04, R: 2.75, kecil: .85 });

      // ---- Tanaman: [gambar, x, lebar, jarak, cermin]
      for (const [n, x, w, R, k] of [
        ['pohon', -3.6, 1.75, 2.8], ['palem', -.05, 1, 3], ['semak', 4.7, 1.8, 3.1], ['pohon', 4.6, 1.9, 2.7, 1], ['palem', 4.42, 1.1, 3.35], ['semak', 7, 2, 2.75, 1], ['semak', 9.9, 2, 3.2], ['pohon', 10.9, 1.9, 2.9, 1], ['palem', 9.05, 1.1, 3.3, 1],
        ['pohon', 12.1, 1.7, 2.7], ['semak', 13.6, 1.5, 2.8, 1], ['palem', 17, 1.1, 2.75],
        ['pinus', 18.9, .95, 2.8], ['pohon', 19.2, 1.9, 3.3], ['pinus', 19.4, 1.1, 3.5, 1], ['pinus', 20.2, .85, 2.75], ['pinus', 20.9, .36, 4.2], ['semak', 20.4, 1.9, 3], ['pinus', 21.4, .34, 3.6, 1], ['semak', 22.3, 1.8, 2.85, 1], ['pinus', 23.1, .9, 4.6],
        ['pinus', 25.1, .95, 2.9], ['pinus', 25.6, 1.1, 3.6, 1], ['pohon', 26, 1.8, 2.75], ['semak', 25.3, 1.9, 3.1], ['palem', 26.4, .9, 3.4], ['semak', 28.9, 1.4, 2.8], ['pohon', 33.4, 1.8, 2.7, 1], ['palem', 33.5, .9, 3.4], ['semak', 35.2, 1.6, 2.85], ['pohon', 38.6, 1.9, 2.7]])
        add(img('j-' + n, { balik: k, ...(n === 'semak' ? {} : { g: 'gemetar', d: 4 + x % 2 }) }), { w, x: x === -.05 ? (p, hp) => hp ? -.55 : x : x, y: F + .03, R, kecil: .85, awal: x < 1 });
      for (const x of [.55, 3.9, 5.6, 9.6, 12.9, 17.3, 27.2, 33, LAMPU[0]]) add(img('j-lampu'), { w: .3, x, y: F + .02, R: 2.45 });
      for (const x of LAMPU) add(img('pijar', { g: 'kedip' }), { w: 1.3, x, y: .29, R: 2.44, o: [4.1, 0, 4.55, .9], terang: 1 });
      add(img('j-bangku'), { w: .72, x: 7.75, y: F + .04, R: 2.4 });
      for (const [x, k] of [[23.15, 0], [24.9, 1]]) add(img('j-janur', { g: 'gemetar', d: 3.1, balik: k }), { w: .62, x: (p, hp) => x + (hp ? k ? -1 : -.75 : 0), y: F + .03, R: 2.6 });

      // ---- Vespa: tempatnya di layar hampir tetap, dunianya yang bergerak
      const vx = (d = 0) => (p, hp) => vespa(p, hp) + d, kali = (a, b) => p => kf(p, a) * kf(p, b), dasar = F + 50 * u;
      add(img('bayang'), { awal: 1, w: .95, h: .1, x: vx(), y: F + .05, R: V + .01 });
      for (const d of [-248, 232]) add(img('j-roda'), { awal: 1, w: 150 * u, x: vx(d * u), y: F, R: V + .005, roda: (p, hp) => vespa(p, hp) / .065 * 57.3, o: fokus });
      add(img('j-vespa', { g: 'gemetar', d: .22 }), { awal: 1, w: .95, x: vx(), y: dasar, R: V, o: p => p < 1 ? kf(p, fokus) : 0 });
      add(img('j-vespaCemas', { g: 'gemetar', d: .22 }), { w: .95, x: vx(), y: dasar, R: V, o: p => p >= 1 ? kf(p, fokus) * kf(p, [4.78, 1, 4.86, 0]) : 0 }); // makin cemas setelah melihat yang pertama
      add(img('j-vespaHp'), { w: .95, x: vx(), y: dasar, R: V - .002, o: [4.76, 0, 4.84, 1] });
      for (const [n, w, h, y] of [['hp', .126, 0, .1134], ['layar', .08, .19, .095]]) add(img('j-' + n), { w, h, x: vx(102 * u), y: F + 50 * u - 515 * u + y, R: V - (n === 'hp' ? .02 : .021), o: [4.76, 0, 4.84, 1], terang: 1 });
      add(img('j-isiHp'), { w: .08, h: .19, x: vx(102 * u), y: F + 50 * u - 515 * u + .095, R: V - .022, o: [4.76, 0, 4.84, 1], terang: 1, jendela: () => [0, .5] });
      add(img('j-vespa-buram'), { w: .95, x: vx(), y: dasar, R: V - .001, o: kabur });
      const kata = (ucap, r, d, y, o, skala = 1.16) => add({ ucap, r, tetap: 1 }, { x: Array.isArray(d) ? (p, hp) => vespa(p, hp) + d[+hp] : vx(d), y: Array.isArray(y) ? (p, hp) => y[+hp] : y, R: V - .03, o, skala, skalaHp: skala === 1.12 ? .84 : 1 });
      kata('Nikah, yuk?', 0, .16, -.17, [.16, 0, .24, 1, .34, 1, .4, 0]);
      kata('Yuk! Nyiapinnya\nmulai dari mana, ya?', 1, -.27, -.36, [.22, 0, .3, 1, .36, 1, .42, 0]);
      kata('Eh, mereka kok\nberantem di taman?', 0, -.05, -.17, [.68, 0, .74, 1, .78, 1, .84, 0]);
      kata('Yang di ATM itu\nribut soal uang nikah, ya?', 0, 0, -.17, [1.6, 0, 1.68, 1, 1.75, 1, 1.82, 0]);
      kata('Tema nikahan kita\nnanti gimana, ya?', 1, -.1, -.17, [2.6, 0, 2.68, 1, 2.75, 1, 2.82, 0]);
      kata('Seserahan kita nanti\nisinya apa aja, ya?', 0, 0, -.17, [3.6, 0, 3.68, 1, 3.75, 1, 3.82, 0]);

      kata('Kita gak bisa kayak mereka,\nini acara 1x seumur hidup.', 1, [-.36, -.08], [-.16, -.34], [4.44, 0, 4.56, 1, 5.06, 1, 5.18, 0], 1.12);
      kata('Yaudah, aku pakai\nmeldasolutions.com aja, ya.', 0, [.34, .07], [-.19, -.13], [4.84, 0, 4.96, 1, 5.06, 1, 5.18, 0], 1.12);

      // ---- Pasangan di depan Vespa: datang buram, lalu fokus pindah ke mereka
      const depan = (n, nama, pos) => {
        const P = 1.2, X = kf(n, jalur);
        for (const [i, r] of [1.25, 1.12].entries()) { // keduanya juga beda jarak
          const k = r / P, [w, dx, bx] = pos[i], x = (p, hp) => X + ((hp ? .02 : .42) + dx) * k, d = { w: w * k, x, y: (F + .03) * k };
          add(img('bayang'), { w: .45, h: .07, x: (p, hp) => x(p, hp) + bx * k, y: (F + .045) * k, R: r + .01 });
          add(img('j-' + nama[i] + '-buram'), { ...d, R: r + .001, o: [n - .1, 1, n - .01, 0, n + .02, 0, n + .1, 1] });
          add(img('j-' + nama[i], { g: 'gemetar', d: 1.5 + r / 4 }), { ...d, R: r, o: [n - .18, 0, n - .07, 1, n + .08, 1, n + .18, 0] });
        }
      };
      depan(1, ['dia', 'dirinya'], [[1.06, 0, -.24], [1.06, 0, .24]]);
      depan(4, ['tokoP', 'tokoL'], [[.655, -.24, -.04], [.655, .24, .04]]);

      // ---- Pasangan di belakang Vespa: kamera yang mendekat ke mereka
      const belakang = (n, nama) => {
        const X = kf(n, jalur);
        for (const [i, r] of [2.2, 2.06].entries()) {
          const x = (p, hp) => X + (hp ? .06 : .74) + (i ? .25 : -.25);
          add(img('bayang'), { w: .42, h: .06, x, y: F + .035, R: r + .01 });
          add(img('j-' + nama[i], { g: 'gemetar', d: 1.5 + r / 5 }), { w: .6, x, y: F + .02, R: r });
        }
      };
      belakang(2, ['atmP', 'atmL']); belakang(3, ['temaP', 'temaL']);

      const debat = (n, jauh, ...isi) => isi.forEach((ucap, r) => {
        const R = jauh ? 2.02 : 1.18, X = kf(n, jalur), s = jauh ? 1.27 : 1;
        add({ ucap, r, tetap: 1 }, { skala: jauh ? 1.2 : 1, skalaHp: jauh ? .87 : .68, x: (p, hp) => X + (hp ? .02 : jauh ? .72 : .42) + (hp ? (r ? .32 : -.4) * s * .55 : jauh ? r ? .24 : -.36 : r ? .33 : -.3), y: (p, hp) => (hp ? r ? -.485 : -.33 : r ? -.36 : -.32) * s + (jauh ? .02 : 0), R, o: [n - .1 + r * .04, 0, n - .03 + r * .03, 1, n + .06, 1, n + .13, 0] });
      });
      debat(1, 0, 'Masa sepupumu yang\ndiundang 40 orang?!', 'Itu baru daftar\ntamu dari Ibu!');
      debat(2, 1, 'Tabungan nikah kita\nkok tinggal segini?!', 'Kan udah kepakai\nbuat DP katering!');
      debat(3, 1, 'Katanya nikahannya\npakai tema adat!', 'Aku kan bilangnya\ntema rustic!');
      debat(4, 0, 'Seserahan yang belum\ndibeli apa lagi, ya?', 'Lho, daftarnya kan\nkamu yang pegang!');

      // ---- Kamera naik menembus daun
      add(img('rimbun'), { lensa: 1, w: 3, h: 3, x: 0, y: 1.5, R: .51, o: [5.38, 0, 5.46, 1, 5.53, 1, 5.62, 0] });
      for (const [x, dy, w, k, r] of [[-.5, 0, 1.7, 0, .505], [.55, -.25, 1.6, 1, .5], [.05, .3, 1.8, 0, .495], [-.75, -.6, 1.4, 1, .49], [.8, .55, 1.5, 0, .485]])
        add(img('j-daun-buram', { balik: k }), { lensa: 1, w: w / 2, x: x / 2, y: p => (1.1 + dy + (p - SAPU) * 9) / 2, R: r, o: [5.08, 0, 5.1, 1, 5.9, 1, 5.92, 0] });

      // ---- Dari atas: berdua melihat satu HP. nol = titik tengah HP di gambar, s = skala gambar
      const atas = (n, [w, h], nol, s, R, [dx, dy] = [0, 0], lain) => {
        const x = ATAS + ((w / 2 - nol[0]) / s + dx) * q, y = ((h - nol[1]) / s + dy) * q;
        add(img('j-' + n), { w: w / s * q, x, y, R: RH + R, ...lain });
      };
      const dariAtas = [SAPU - .02, 0, SAPU, 1];
      for (const [n, w, x, y, R] of [['jalan', 4, .55, 0, .34], ['jalan', 4, 2.4, 0, .341], ['trotoar', 4, -1.42, 0, .33], ['rumput', 5, -2.3, 0, .335]]) add(img('j-' + n), { w, x: ATAS + x, y, R: RH + R, rz: -90, bawah: w * .25, o: dariAtas });
      add(img('bayang'), { w: .5, h: .75, x: ATAS + .02, y: .5, R: RH + .32, o: dariAtas });
      atas('atasVespa', [900, 1300], [450, 480], .5, .1);
      atas('atasBadan', [1000, 620], [430, -190], .5, .03);
      atas('atasLengan', [620, 520], [560, -150], .6, .008);
      add(img('pijar', { g: 'kedip' }), { w: .5, x: ATAS, y: .25, R: RH + .006, o: [5.6, 0, 6, .55, 6.5, 0], terang: 1 });
      atas('atasHelmP', [560, 860], [280, 300], 1, -.03, [345, 590]);
      atas('atasHelmL', [560, 600], [280, 320], 1, -.045, [-150, 640]);

      // Jari menggulir: tiap 2,6 detik layar naik satu kartu, jari ikut naik lalu kembali
      const usap = t => { const c = t / 2.6, k = Math.floor(c), f = c - k; return [k + halus(batas((f - .12) / .4)), halus(batas((f - .12) / .4)) - halus(batas((f - .58) / .34)), f > .55 && f < .95 ? Math.sin((f - .55) / .4 * Math.PI) : 0]; };
      add(img('j-hp'), { w: .126, x: ATAS, y: .1134, R: RH + .0015, terang: 1 });
      add(img('j-layar'), { w: .08, h: .19, x: ATAS, y: .095, R: RH, terang: 1 });
      add(img('j-isiHp'), { w: .08, h: .19, x: ATAS, y: .095, R: RH - .0002, terang: 1, o: [6.12, 1, 6.42, 0], jendela: t => { const v = usap(t)[0] % 4 / 8; return [v, v + .5]; } });
      add(img('j-atasJari'), { w: 1000 * q, x: (p, hp, t) => ATAS + (40 + usap(t)[2] * 26 + 460 + kf(p, [6, 0, 6.35, 900])) * q, y: (p, hp, t) => (150 - usap(t)[1] * 190 + 1200 + kf(p, [6, 0, 6.35, 700])) * q, R: RH - .012 });

      // ---- Isi layar terakhir: keempat pasangan tadi, sekarang akur
      const muncul = [6.3, 0, 6.5, 1];
      ['Daftar tamu', 'Anggaran', 'Rundown', 'Seserahan'].forEach((ucap, i) => {
        const x = (p, hp) => ATAS + (hp ? (i % 2 ? .24 : -.24) : -.63 + i * .42) * K, y = hp => (hp ? i < 2 ? .43 : .84 : .475) * K;
        add(img('bayang'), { w: .24 * K, h: .03 * K, x, y: (p, hp) => y(hp) + .008 * K, R: RH - .0006, o: muncul, terang: 1 });
        add(img('j-akur' + (i + 1), { g: 'gemetar', d: 2.4 + i * .3 }), { w: .25 * K, kecil: .84, x, y: (p, hp) => y(hp), R: RH - .001 - i * .0001, o: muncul, terang: 1 });
        add({ ucap, tetap: 1 }, { skala: .025, x, y: (p, hp) => y(hp) - (hp ? .325 : .378) * K, R: RH - .0016, o: [6.62 + i * .06, 0, 6.76 + i * .06, 1] });
      });

      // ---- Paling depan: daun dan tiang buram yang melintas cepat
      for (const [n, x, y, w, k] of [['daun', -1.15, 1.05, .95], ['daun', 1.35, 1.1, .9, 1], ['lampu', 3.1, .95, .42], ['daun', 4.9, 1.02, 1.1], ['daun', 6.35, 1.12, .95, 1], ['daun', 9.05, 1.2, .8],
        ['daun', 11.2, 1.05, 1, 1], ['lampu', 12.6, .95, .42], ['daun', 13.4, 1.15, .9], ['daun', 17, 1.05, 1, 1], ['daun', 18.6, 1, 1.15], ['daun', 20.2, 1.1, 1, 1], ['daun', 24.4, 1.05, 1.1], ['lampu', 26, .95, .42], ['daun', 27.6, 1.12, .95, 1], ['daun', 31.6, 1.05, .95], ['lampu', 32.8, .95, .42], ['daun', 34.4, 1.1, 1, 1]])
        add(img('j-' + n + '-buram', { balik: k }), { w, x: (p, hp) => x + (hp && x < 0 ? .35 : 0), y, R: .82, awal: x < 0 });

      // Diunduh berurutan sesuai jalan cerita
      const letak = d => typeof d.x === 'function' ? d.x(0, false, 0) : d.lensa ? 40 : d.x;
      daftar.sort((a, b) => letak(a[1]) - letak(b[1])).forEach(([isi, d]) => pasang(isi, d));
    }
  });
}
