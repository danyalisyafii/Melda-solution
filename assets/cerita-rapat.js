/* Cerita WO: kantor yang kebakaran. Ruang rapat -> kamera berputar ke pintu kiri -> ruang kedua penuh chat klien
   -> lewat jendela ke langit -> turun ke ruang pelaminan yang berantakan -> enam lampu menyala satu per satu,
   tiap lampu satu solusi -> semuanya rapi.
   Waktu cerita: 0 pembuka, 1 rapat, 2 chat klien, 3 pelaminan berantakan, 4-9 enam solusi, 10 rapi. */
{
  const F = .5, KIRI = -90, N = 1.42; // KIRI: arah pintu; semua ruangan sesudahnya berbaris di arah itu
  const halus = t => t * t * t * (t * (t * 6 - 15) + 10);
  const kf = (p, k) => {
    if (p <= k[0]) return k[1];
    for (let i = 2; i < k.length; i += 2) if (p < k[i]) return k[i - 1] + (k[i + 1] - k[i - 1]) * halus((p - k[i - 2]) / (k[i] - k[i - 2]));
    return k[k.length - 1];
  };
  const maju = [0, -.3, 1, .25, 1.3, 0, 1.36, 0, 2, 2.75, 2.08, 2.75, 3, 9.4, 9, 9.4, 10, 9.1];
  const tinggi = [2.1, 0, 2.38, .28, 2.5, .28, 2.7, .9, 3, 0]; // sejajar tengah kaca jendela, lalu naik di antara awan
  Cerita({
    tamat: 10, langkah: [[0, 1600], [1, 3000], [2, 5600], [3, 6200], [4, 2200], [5, 1700], [6, 2100], [7, 1700], [8, 1700], [9, 1900], [10, 2300]],
    putar: [1, 0, N, KIRI], miring: [1, 0, 1.2, -1.2, N, 0], jauh: 1, cerah: -1, tutup: 9.7, senja: [2.74, 9.5],
    cahaya: [2.68, 1, 2.9, 0.28, 3.6, 0.28, 3.8, 0.38, 4.6, 0.38, 4.8, 0.47, 5.6, 0.47, 5.8, 0.56, 6.6, 0.56, 6.8, 0.65, 7.6, 0.65, 7.8, 0.73, 8.6, 0.73, 8.8, 0.81, 9.2, 0.81, 9.8, 1], napas: .3,
    maju,
    tinggi,
    langit: { biru2: [0, 1] },
    bara: [0, .75, 1, 1, 1.5, .8, 1.9, .4, 2.3, .15, 2.5, 0], kertas: [0, 1, 3.2, 1, 3.6, 0],
    sinar: [0, 0], tepi: [0, .12, 1, .22, 1.6, .15, 2.3, 0], kabut: [0, 0], lantai: [0, 0],
    adegan({ add, img }) {
      const hp = (a, b) => (p, h) => h ? b : a, hidup = (n, d, k) => img('w-' + n, { g: 'gemetar', d, balik: k });
      const bayang = (a, x, R, w, o) => add(img('bayang'), { a, w, h: w * .13, x, y: F + .02, R: R + .01, o });
      const kata = (a, ucap, r, x, y, R, o, skala = 1.05, lain) => add({ ucap, r, tetap: 1, ...lain }, { a, x, y, R, o, skala, skalaHp: skala * .82, terang: 1 });
      const o1 = [1.48, 1, 1.54, 0], o2 = [1.04, 0, 1.06, 1, 2.5, 1, 2.52, 0], o3 = [2.6, 0, 2.64, 1];

      // ---- Api: dua lapis kobaran, cahaya di belakangnya, dan asap yang naik
      const kobaran = (a, x, y, R, w, h, n, o) => {
        add(img('pijar', { g: 'kedip' }), { a, awal: 1, w: w * 2.6, x, y: (p, m) => (typeof y === 'function' ? y(p, m) : y) + h * .75, R: R + .012, o });
        for (let i = 0; i < 2; i++) add(img('api', { t: n * .37 + R + i * 2.3 }), { a, awal: a === 0, w: w * (1.25 - i * .3), h: h * (1.35 - i * .35), x: (p, m) => (typeof x === 'function' ? x(p, m) : x) + (i ? .08 * w : 0), y, R: R - i * .002, o });
        for (let i = 0; i < 4; i++) add(img('asap'), { a, w: w * (.9 + i * .25), x: (p, m, t) => (typeof x === 'function' ? x(p, m) : x) + Math.sin(t * .4 + i * 2) * .08, y: (p, m, t) => (typeof y === 'function' ? y(p, m) : y) - h * .55 - ((t * .13 + i / 4) % 1) * .8 + w * .4, R: R + .011, o: (p, m, t) => kf(p, o) * Math.sin(((t * .13 + i / 4) % 1) * Math.PI) * .8 });
      };

      // ---- 1. Ruang rapat
      add(img('karpet'), { awal: 1, lantai: 1, y: F });
      add(img('w-r1'), { awal: 1, w: 6.4, x: hp(.05, -.55), y: F, R: 2.4, o: o1 });
      kobaran(0, hp(.7, .2), F - .12, 2.3, 1.5, 1.05, 9, o1);
      kobaran(0, hp(1.95, 1.15), F, 2.1, .7, .8, 6, o1);
      const orang = (a, n, x, R, w, o, d, k) => { bayang(a, x, R, w * .75, o); add(hidup(n, d, k), { a, awal: a === 0, w, kecil: .85, x, y: F + .02, R, o }); };
      orang(0, 'a3', hp(1.32, .56), 1.95, .72, o1, 4.4);
      orang(0, 'a1', hp(-.2, -.44), 1.72, .72, o1, 2.6);
      orang(0, 'a2', hp(.62, .2), 1.68, .72, o1, 3);
      add(img('w-meja'), { awal: 1, w: 1.25, kecil: .9, x: hp(.5, .02), y: F + .05, R: 1.42, o: o1 });
      add(img('w-kursik-buram'), { w: .62, x: [0, -.62, 1, -.95], y: F + .5, R: .95, o: [1.02, 1, 1.14, 0] });
      add(img('w-kursik-buram'), { w: .66, x: [0, .85, 1, 1.2], y: F + .55, R: .9, o: [1.02, 1, 1.14, 0] });
      const s1 = d => [.82 + d, 0, .94 + d, 1, 1.05, 1, 1.18, 0];
      kata(0, 'Rundown terakhir\nyang mana?!', 0, hp(-.02, -.4), hp(-.46, -.36), 1.66, s1(0));
      kata(0, 'Ya yang aku kirim\ntadi malam!', 1, hp(.66, .16), hp(-.4, -.56), 1.64, s1(.03));
      kata(0, 'Santai, masih H-1.', 1, hp(1.36, .5), hp(-.43, -.42), 1.9, s1(.05), .95);

      // ---- Dinding kiri dengan pintu: tepat menyambung di sudut ruangan
      add(img('w-kiri'), { a: KIRI, w: 5.8, x: -.5, y: F, R: 2.399, o: [1.9, 1, 1.95, 0] });
      add(img('w-daun'), { a: KIRI, engsel: 1, w: .55, x: -.273, y: F, R: 2.405, ry: [1.12, 0, 1.45, 105], o: [1.9, 1, 1.95, 0] });
      kobaran(KIRI, -1.25, F, 2.3, .8, .75, 6, [1.02, 0, 1.05, 1, 1.72, 1, 1.8, 0]);

      // ---- 2. Ruang chat klien
      // Kamera keluar lewat tengah kaca kiri, bukan tiang jendela. Di HP dindingnya bergeser dulu supaya kaca itu tepat di depan.
      const sisi = p => kf(p, [2.08, 0, 2.36, .31]), ikut = (a, b) => (p, h) => h ? b + sisi(p) : a;
      add(img('w-r2'), { a: KIRI, w: 9, x: (p, h) => h ? sisi(p) : .31, y: F, R: 5, o: o2 });
      kobaran(KIRI, hp(1.22, 1.3), F, 4.85, .5, .5, 5, o2);
      orang(KIRI, 'b2', ikut(1.44, .72), 4.7, .62, o2, 2.8);
      orang(KIRI, 'b1', ikut(-.72, -.72), 4.7, .62, o2, 3.3);
      add(hidup('sofa', 5), { a: KIRI, w: 1, kecil: .68, x: hp(.35, 0), y: F + .05, R: 4.4, o: [1.04, 0, 1.06, 1, 2.2, 1, 2.32, 0] });
      // Lawan bicara di telepon: membesar dari HP yang dipegang, lalu bergetar seperti panggilan masuk
      const telepon = (n, dari, ke, m) => {
        const u = p => kf(p, [m, 0, m + .24, 1]), c = (p, h, k) => dari[h ? k + 2 : k] + (ke[h ? k + 2 : k] - dari[h ? k + 2 : k]) * u(p);
        add(img('w-' + n), { a: KIRI, w: p => .1 + .52 * u(p), x: (p, h) => c(p, h, 0), y: (p, h, t) => c(p, h, 1) + Math.sin(t * 1.3 + m * 50) * .012, rz: (p, h, t) => Math.sin(t * 26) * 1.1 * Math.max(0, Math.sin(t * 1.7 + m * 40)), R: 4.3, o: [m, 0, m + .05, 1, 2.14, 1, 2.28, 0] });
      };
      telepon('t1', [-.42, 0, -.42, .1], [-.2, -.2, -.36, -.23], 1.58);
      telepon('t2', [1.02, 0, .4, .1], [.79, -.2, .36, -.23], 1.66);
      // Balon: [ucapan, ekor kanan, laptop x y, HP x y, jarak, warna]. Tim berdebat di telepon, chat klien (berwarna) terus masuk
      const H = { latar: '#d9f2c7', warna: '#1f3a2c' }, P = { latar: '#ffffff', warna: '#2b2433' }, K = { latar: '#ffd9cf', warna: '#6b1f22' };
      [['Kan aku bilang\nwarnanya ganti!', 0, .34, -.62, -.24, -.1, 4.2], ['Klien bilangnya\nke siapa?!', 1, -.95, .1, -.46, .36, 4.1], ['Tamu nambah 200,\nmasa belum tahu?!', 1, .34, -.42, .24, -.1, 4.2], ['Nggak ada yang\nkasih tahu aku!', 0, 1.17, -.52, .46, .36, 4.15], ['Jadi ikut yang mana?', 0, .34, -.25, 0, -.02, 4],
        ['Kak, warnanya ganti\nsage aja ya', 0, -1.13, .36, -.42, .6, 3.9, H], ['Kak???', 0, -.32, .1, -.08, .74, 4.05, K], ['Mama maunya\nadat Solo', 1, .93, .14, -.4, .84, 4, P], ['Eh jangan, dusty pink!', 1, -.28, .5, .36, .56, 3.85, P], ['Kok belum dibalas?', 0, 1.02, .5, .34, .76, 3.8, K], ['P', 1, -.36, -.12, .06, .94, 3.95, H]].forEach(([u, r, x, y, xh, yh, R, w], i) => {
        const m = 1.7 + i * .02, z = (R - 2.75) / 1.6;
        kata(KIRI, u, r, (p, h, t) => (h ? xh : x) * z + Math.sin(t * .5 + i * 1.9) * .02, (p, h, t) => (h ? yh : y) * z + Math.sin(t * .8 + i * 2.3) * .018 + kf(p, [m, .15, m + .1, 0]), R, [m, 0, m + .08, 1, 2.1, 1, 2.26, 0], .95 * z, w);
      });

      // ---- 3. Langit di balik jendela. Tepi bawahnya mengikuti garis lantai di dinding, jadi karpet tidak tembus ke luar
      const m2 = p => Math.min(4.9, kf(p, maju));
      add(img('siang'), { a: KIRI, w: 60, h: 90, x: 0, y: p => (F + kf(p, tinggi)) * (12 - m2(p)) / (5 - m2(p)) - kf(p, tinggi) + .02, R: 12, o: [1.04, 0, 1.06, 1, 2.6, 1, 2.64, 0] });
      for (const [x, y, R, w] of [[.5, -.35, 11.5, 3.2], [-2.6, -.7, 11, 3.6], [2.9, -.9, 10.5, 3.4], [-.4, -1.2, 9.6, 3], [1.5, -.55, 8.8, 2.6], [-1.6, -.4, 8.2, 2.8], [.2, -.95, 7.6, 2.4], [1.2, .1, 7.1, 2.2], [-.9, .3, 6.7, 2]])
        add(img(R * 10 % 2 < 1 ? 'w-mega' : 'w-mega2', { balik: x > 0 }), { a: KIRI, w, x: (p, h, t) => x + Math.sin(t * .15 + R) * .1, y: y + .5, R, o: [1.04, 0, 1.06, 1, 2.74, 1, 2.86, 0] });
      add(img('putih'), { lensa: 1, w: 4, h: 4, x: 0, y: 2, R: .6, o: [2.5, 0, 2.6, 1, 2.64, 1, 2.78, 0] });
      for (const [x, y, w, k] of [[-.5, .2, 1.5, 0], [.55, .35, 1.6, 1], [0, .75, 1.9, 0]]) add(img('w-mega', { balik: k }), { lensa: 1, w, x: p => x * (1 + kf(p, [2.62, 0, 2.97, 1.6])), y: p => y + kf(p, [2.48, .35, 2.6, 0, 2.97, -.5]), R: .59, o: [2.48, 0, 2.58, 1, 2.66, 1, 2.9, 0] });

      // ---- Ruang pelaminan: tiap barang punya tempat berantakan dan tempat rapi
      add(img('w-aula'), { a: KIRI, w: 13, h: 7, x: 0, y: F, R: 13, o: o3 });
      add(img('w-pelaminan'), { a: KIRI, w: 2.55, kecil: .86, x: hp(.66, 0), y: F, R: 12.6, o: o3 });
      // Enam lampu, enam solusi: tiap lampu yang menyala membereskan satu bagian. Lampu ke-n menyala di waktu 3 + n.
      const beres = (n, i = 0) => [2.5 + n + i * .03, 0, 2.8 + n + i * .03, 1];
      const barang = (n, w, R, lampu, i, dari, ke) => { // [x laptop, x hp, y, putaran]; tanpa tujuan = diangkut pergi
        const u = p => kf(p, beres(lampu, i)), k2 = ke || dari, c = (p, k) => dari[k] + (k2[k] - dari[k]) * u(p), lompat = p => Math.sin(u(p) * Math.PI) * .22;
        add(img('w-' + n, { balik: i % 2 }), { a: KIRI, w, x: (p, h) => c(p, h ? 1 : 0), y: p => F + c(p, 2) - lompat(p), rz: p => c(p, 3), R, o: ke ? o3 : p => kf(p, o3) * (1 - u(p)) });
      };
      [-.24, .25, .74, 1.23, 1.72, 2.14].forEach((x, i) => {
        const n = i + 1, X = hp(x + .15, -1.05 + i * .42), o = [2.45 + n, 0, 2.62 + n, .8, 2.68 + n, .45, 2.76 + n, 1], gantung = [2.6, 0, 2.64, 1], R = 12.25 + (i % 2) * .1, y = (p, h) => (h ? -.98 - kf(p, [9.1, 0, 9.8, 2.4]) : -.86) + (i % 2) * .09;
        add(img('malam'), { a: KIRI, w: .008, h: 3, x: X, y: (p, h) => y(p, h) - (h ? .3 : .38), R: R + .002, o: (p, h) => kf(p, gantung) * (h ? .18 : 1) });
        add(img('sorot-hangat', { g: 'ayun', d: 11, t: -i }), { a: KIRI, terang: 1, w: 1.05, h: 1.75, x: X, y: F + .1, R: R - .4, o: p => kf(p, o) * kf(p, [9.2, .5, 9.8, .18]) });
        add(img('kristal'), { a: KIRI, w: .5, kecil: .74, x: X, y, R, o: gantung });
        add(img('kristal-nyala'), { a: KIRI, terang: 1, w: .5, kecil: .74, x: X, y, R: R - .002, o });
      });
      // 1 dan 2: tim tenang kembali. 3: kursi. 4: bunga dari vendor. 5: kardus. 6: lampu sorot pergi, tugas terpantau di tablet
      const ganti = (dari, ke, x, akhir, n, d) => {
        const X = (p, h) => { const k = h ? 1 : 0; return x[k] + (akhir[k] - x[k]) * kf(p, [8.5, 0, 8.85, 1]); };
        orang(KIRI, dari, X, 11.72, .62, [2.6, 0, 2.64, 1, 2.55 + n, 1, 2.75 + n, 0], 2.8); orang(KIRI, ke, X, 11.72, .62, [2.55 + n, 0, 2.75 + n, 1], d);
      };
      ganti('c1', 'd1', [-.02, -.32], [.12, -.42], 1, 3.8); ganti('c2', 'd3', [.86, .3], [1.12, .44], 2, 4.6);
      orang(KIRI, 'd2', hp(.62, .02), 11.7, .6, [8.6, 0, 8.85, 1], 4.2);
      const kursi = [[-1.35, -.72, 0, -78], [-.5, -.3, -.02, 24], [.1, .12, 0, 96], [.75, .55, -.05, -32], [1.5, .8, 0, 70], [-1.75, -.9, -.03, -20], [.45, .4, -.3, 160], [1.85, .3, -.28, -120]];
      kursi.forEach((k, i) => barang('kursi', .25, 12.05 - (i >> 2) * .32, 3, i, k, [[-.2, .3, .95, 1.45][i % 4], [-.66, -.36, .36, .66][i % 4], 0, 0]));
      barang('bunga', .42, 11.6, 4, 1, [.2, .1, .05, 0], [-.42, -.62, 0, 0]); barang('bunga', .36, 11.7, 4, 4, [.95, .3, .04, 40], [1.66, .62, 0, 0]);
      barang('kardus', .5, 11.75, 5, 0, [-1.05, -.55, .02, -6]); barang('kardus', .42, 11.8, 5, 1, [-.78, -.36, -.32, 9]); barang('kardus', .55, 11.5, 5, 2, [1.4, .62, .05, 5]);
      barang('sorot', .4, 11.45, 6, 1, [-.25, -.25, .06, 14]); barang('sorot', .36, 11.9, 6, 2, [1.12, .4, .02, -160]);
      const s3 = d => [2.84 + d, 0, 2.94 + d, 1, 3.05, 1, 3.18, 0];
      kata(KIRI, 'Kursinya baru\ndatang separuh!', 0, hp(-.02, -.28), hp(-.33, -.36), 11.6, s3(0)); kata(KIRI, 'Kotak angpao\nsiapa yang bawa?!', 1, hp(.86, .24), hp(-.33, -.56), 11.58, s3(.03));
    }
  });
}
