/* Cerita halaman WO. Satu gulir = satu langkah: buka masalah, dekati masalah, pindah ke masalah berikutnya.
   Kantor -> geser ke kanan, lewat pintu -> ruang arsip -> turun ke area resepsi -> geser ke owner -> lampu ballroom menyala satu per satu -> terang. */
{
  const G = 2.875; // letak pintu kantor, di sebelah kanan ruang rapat
  const D = 2.6; // area resepsi berada sejauh ini di bawah ruang arsip
  Cerita({
    // [posisi cerita, lama gerak menuju ke sana (milidetik)]
    langkah: [[0, 1600], [.1, 2000], [.2, 1500], [.32, 3900], [.42, 1500], [.54, 2500], [.64, 1500], [.75, 2200], [.85, 2200], [.95, 1300], [1.05, 1300], [1.15, 1300], [1.25, 1300], [1.35, 1300], [1.5, 2300]],
    tamat: 1.5,
    putar: [0, 0], miring: [.2, 0, .26, -1.6, .32, 0], jauh: 1.22, cerah: 1.44,
    // Kamera turun ke area resepsi setelah ruang arsip
    tinggi: [.43, 0, .54, -D + .3, .64, -D + .2, .75, -D + .35, .85, -D + .42, 1.36, -D + .42, 1.5, -D + .55],
    // Ke kanan menuju pintu, masuk, lalu titik nolnya dikembalikan (ruang arsip ikut, jadi tidak terlihat).
    // Dari pelaminan bergeser ke kiri, ke tempat owner duduk, lalu kembali ke tengah.
    geser: [.2, 0, .256, G, .3, G, .3005, 0, .645, 0, .75, -1.25, .765, -1.25, .85, 0],
    geserHp: [.2, 0, .256, G, .3, G, .3005, 0, .645, 0, .75, -.94, .765, -.94, .85, 0],
    langit: { bingung: [.23, 0, .3, 1, .43, 1, .49, 0], resepsi: [.47, 0, .53, 1, .645, 1, .75, .3, .8, .3, .85, .5, .95, .65, 1.05, .8, 1.15, .9, 1.25, 1], cahaya: [.79, 0, .84, .28, .89, .28, .94, .46, .99, .46, 1.04, .62, 1.09, .62, 1.14, .76, 1.19, .76, 1.24, .89, 1.29, .89, 1.34, 1], fajar: [1.36, 0, 1.47, 1] },
    sinar: [1.05, 0, 1.35, .35, 1.49, .8], tepi: [.8, 1, .85, .85, .95, .68, 1.05, .5, 1.15, .34, 1.25, .2, 1.35, .1], kabut: [0, .4, .1, .7, .65, .7, .75, .35, 1.47, .6],
    kertas: [.03, 0, .09, 1, .645, 1, .74, 0], lantai: [0, .7, .43, .75, .48, 0],
    adegan({ add, img, F }) {
      // Nilai sebelum lampu menyala, lalu nilai setelah lampu ke-1 sampai ke-6
      const tangga = (...n) => n.flatMap((v, i) => i ? [.79 + (i - 1) * .1, n[i - 1], .84 + (i - 1) * .1, v] : []);
      // Gelembung selalu di atas kepala. Tiap sisi hanya menampilkan satu ucapan pada satu waktu.
      const ucap = (sisi, x, y, R, o, dy = 0) => sisi.forEach((t, i) =>
        add(`<span class="ucap ${x > 0 ? 'r' : ''}" style="animation-delay:${(i * 12 / sisi.length + (x > 0 ? 1.4 : 0) - 12).toFixed(2)}s">${t}</span>`, { kata: .62, rendah: x > 0 ? -.2 : 0, x, y: y + dy, R, o }));
      const hidup = (n, t) => `<div class="gemetar" style="animation-duration:${t}s">${img(n)}</div>`;
      const mayang = (k, d, cls) => ['belakang', 'tengah', 'depan'].forEach((n, i) =>
        add(`<div class="goyang ${' bc'[i]}">${img('mayang-' + n)}</div>`, d(i), (k < 0 ? 'balik ' : '') + cls));

      // 1. Kantor, berlapis: kota di luar, kerai, daun jendela, dinding berpintu, cahaya, orang, meja, bahu di latar depan
      const dinding = [0, 4.2, .1, 3.3, .2, 2.5, .25, 2.3, .3, .2], oD = [.02, 0, .08, 1, .287, 1, .297, 0];
      const agak = n => dinding.map((v, i) => i % 2 ? v + n : v);
      add('<div class="malam-kota"></div>', { w: 3.3, x: -.38, y: .16, R: agak(.52), o: oD });
      add(img('kota'), { w: 3.3, x: -.38, y: .04, R: agak(.5), o: oD });
      add(img('kerai'), { w: 2, y: [.09, -.36, .2, -.6], R: agak(.03), o: oD });
      add(img('kantor'), { w: 9.5, x: 1.25, y: F, R: dinding, o: oD });
      add(img('pintu'), { engsel: 1, w: .7, x: G - .35, y: F, R: agak(.01), ry: [.236, 0, .272, 100], o: oD });
      for (const k of [1, -1]) add(k > 0 ? img('jendela') : `<div class="cermin">${img('jendela')}</div>`, { engsel: k, w: 1, x: -k, y: -.1, R: agak(-.01), o: oD });
      const oA = [.03, 0, .085, 1, .245, 1, .255, 0];
      add(`<div class="kedip">${img('sorot-hangat')}</div>`, { w: 2.35, y: F + .22, R: [0, 2.9, .1, 2.3, .2, 1.6], o: [0, .85, .2, .95, .245, .95, .255, 0] });
      add(hidup('rapat', 3.4), { w: 2.1, y: F, R: [0, 3.1, .1, 2.15, .2, 1.48], o: oA });
      add(img('meja-rapat'), { w: 1.62, y: F + .03, R: [0, 2.9, .1, 1.98, .2, 1.33], o: oA });
      add(`<div class="ayun lambat">${img('lampu')}</div>`, { awal: 1, w: .4, y: [0, .02, .1, -.3, .2, -.32], R: [0, 2.8, .1, 2.15, .2, 1.6], o: [.245, 1, .255, 0] });
      const r1 = [.1, 2.05, .2, 1.4], o1 = [.07, 0, .1, 1, .2, 1, .222, 0];
      ucap(['Itu bukan tugasku!', 'Kemarin sudah kubilang!', 'Tunggu, dengar dulu!'], -.66, -.32, r1, o1);
      ucap(['Rundown terakhir yang mana?', 'Siapa yang janji ke vendor?', 'Bukannya sudah diganti?'], .64, -.32, r1, o1);
      add(img('bahu'), { dekat: 1, w: 2.5, y: 1.02, x: [.03, .4, .1, 0, .2, -.35], R: [.03, 1.6, .1, 1.12, .2, .62], o: [.04, 0, .09, 1, .14, 1, .19, 0] });

      // 2. Di balik pintu: klien berubah pikiran, tim mencari catatan
      const oK = [.222, 0, .234, 1, .45, 1, .505, 0], jarak = (a, b, c) => [.245, a, .32, b, .42, c];
      const di = x => [.3, G + x, .3005, x]; // berada di balik pintu sampai kamera masuk
      add(img('arsip'), { w: 4.8, x: di(0), y: F, R: jarak(5.4, 3.5, 2.7), o: oK });
      add(img('sorot-hangat'), { w: 1.75, x: di(-.62), y: F + .15, R: jarak(4.3, 2.35, 1.75), o: oK });
      add(`<div class="senter">${img('sorot-dingin')}</div>`, { w: 1.95, x: di(.5), y: F + .15, R: jarak(4.3, 2.35, 1.75), o: oK });
      add(hidup('tim-mencari', 3), { w: 1.32, x: di(.42), y: F + .02, R: jarak(4.1, 2.2, 1.55), o: oK });
      add(hidup('klien-bingung', 4.4), { w: .87, x: di(-.62), y: F + .02, R: jarak(4, 2.12, 1.52), o: oK });
      const oU = [.302, 0, .32, 1, .425, 1, .45, 0], rU = [.32, 2.05, .42, 1.45];
      ucap(['Kami mau adat Jawa.', 'Eh, internasional saja!', 'Atau outdoor, ya?', 'Tamunya jadi 800.'], -.62, -.27, rU, oU);
      ucap(['Catatannya di mana?', 'Ada di chat yang mana?', 'Yang disetujui yang mana?'], .5, -.27, rU, oU);

      // 3. Turun ke area resepsi: barang kurang
      const oL = [.445, 0, .52, 1], rTim = [.445, 2.7, .54, 2.4, .64, 1.75, .75, 3.2, .85, 3.4, 1.35, 3.25, 1.5, 3.2], oS = [.46, 0, .53, 1, .645, 1, .672, 0], y3 = F + D;
      add('<div class="lantai"></div>', { lantai: 1, y: y3, o: [.47, 0, .53, .78, .85, .78, 1.35, .6, 1.48, .14] });
      add(img('pelaminan'), { w: 3.5, y: y3, rendah: [1.36, 0, 1.5, 1.35], R: [.445, 5, .54, 4.4, .64, 3.3, .75, 5, .85, 5.2, 1.35, 5, 1.5, 5.2], o: [.445, 0, .52, 1, 1.36, 1, 1.48, .4] });
      for (const k of [-1, 1]) add(`<div class="ayun ${k > 0 ? 'lambat' : ''}">${img('sorot-hangat')}</div>`, { w: 2.1, x: k * .5, rz: k * 14, y: y3 + .2, R: [.54, 2.7, .64, 2.1], o: oS });
      add(hidup('tim-lapangan', 3.2), { w: 2.05, y: y3 + .02, R: rTim, o: [.445, 0, .52, 1, 1.07, 1, 1.15, 0] });
      const r3 = [.54, 2.3, .64, 1.68], o3 = [.51, 0, .54, 1, .645, 1, .668, 0];
      ucap(['Kursinya kurang 40!', 'Katanya sudah dicek?'], -.64, -.36, r3, o3, D);
      ucap(['Kotak angpao di mana?', 'Daftarnya yang mana?'], .62, -.36, r3, o3, D);
      add(img('meja-tamu'), { w: 2.7, y: y3 + .16, R: [.445, 2.3, .54, 2.1, .64, 1.4, .75, 2.65, .85, 2.8], o: [.445, 0, .52, 1, 1.36, 1, 1.45, 0] }, 'halus');
      // Garis putus-putus berpendar: kursi yang seharusnya ada
      [[-.42, 0], [-.16, 1.1], [.2, .5], [.46, 1.6]].forEach(([x, d]) => add(`<div class="hilang" style="animation-delay:${-d}s">${img('kursi-hilang')}</div>`, { w: .22, x, y: y3 + .15, R: [.54, 2.08, .64, 1.39], o: [.52, 0, .54, 1, .645, 1, .67, 0] }));

      // 4. Ruangan yang sama, kamera bergeser ke kiri: owner duduk sendirian memandangi timnya
      add('<div class="tabir"></div>', { w: 8, y: y3, R: 2.4, o: [.655, 0, .74, .78, ...tangga(.78, .54, .36, .22, .11, .04, 0)] });
      add(`<div class="ayun lambat">${img('sorot-dingin')}</div>`, { kata: .77, w: 1.7, x: -2.15, y: y3 + .14, R: 2.22, o: [.66, 0, .75, .8, .82, .8, .88, 0] });
      add(hidup('sendiri', 4), { kata: .77, w: .92, x: -2.15, y: y3 + .03, R: 2.2, o: [.645, 0, .69, 1, .85, 1, .9, 0] });

      // 5. Lampu ballroom, dari yang terdekat ke pelaminan sampai yang terdekat ke penonton. Satu gulir, satu lampu.
      [[-1.62, 3.2], [1.62, 3.2], [-1.45, 2.45], [1.45, 2.45], [-1.25, 1.8], [1.25, 1.8]].forEach(([x, R], i) => {
        const t = .85 + i * .1, d = { kata: .6, rendah: [1.36, -1.3, 1.48, -3.4], x, y: y3 - 1.38, w: .78, R };
        add(`<div class="ayun ${i % 2 ? 'lambat' : ''}">${img('sorot-hangat')}</div>`, { kata: .6, w: 1.9, x: x * .93, y: y3 + .16, R: R + .02, o: [t - .055, 0, t - .01, .85, 1.38, .85, 1.47, 0] });
        add(img('kristal'), { ...d, o: [.66, 0, .75, 1, 1.4, 1, 1.48, .5] });
        add(img('kristal-nyala'), { ...d, R: R - .005, o: [t - .06, 0, t - .015, 1] });
      });

      // 6. Terang: tim yang sama, sekarang kompak
      add(img('tim-kompak'), { rendah: [1.36, 0, 1.5, .85], w: 1.4, y: y3 + .02, R: rTim, o: [1.07, 0, 1.15, 1] });
      for (const k of [1, -1]) mayang(k, i => ({ rendah: [1.36, 0, 1.5, .75], w: .95, x: k * 1.5, y: y3 + .04, R: [1.36, 3.6 - i * .06, 1.5, 2.75 - i * .06], o: [1.37, 0, 1.47, 1] }), 'halus');

      // Pembuka: kembar mayang yang sudah terbuka, berdiri remang di kiri dan kanan lampu
      for (const k of [1, -1]) mayang(k, i => ({ awal: 1, dekat: 1, w: 1.15, x: [0, k * .74, .1, k * 1.05], y: .66, R: [0, 1.3 - i * .08, .1, .6 - i * .05], ry: [0, k * 14, .1, k * 50], o: [.05, 1, .09, 0] }), 'remang');
    }
  });
}
