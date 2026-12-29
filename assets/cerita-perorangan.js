/* Cerita halaman utama: kembar mayang, pasangan yang tersesat, lalu jalan keluar. */
{
  // Waktu asli adegan pasangan (.4..1) dipetakan ke .07..1, mulai berputar selagi gerbang masih terbuka
  const g = t => .07 + (t - .4) * .93 / .6, m = (...k) => k.map((v, i) => i % 2 ? v : g(v));
  Cerita({
    putar: m(.4, 0, .54, 180), miring: m(.4, 0, .47, -4, .54, 0), laju: .3, jauh: 1, cerah: g(.87), henti: [0, .43, 1],
    langit: { biru: [.05, 0, .2, 1, g(.76), 1, g(.86), 0], fajar: m(.74, 0, .87, 1) },
    sinar: m(.42, 0, .5, .12, .74, .12, .9, .8), tepi: m(.78, 1, .9, .12), kabut: [0, .55, .2, .9, .8, .9, .95, .6],
    kertas: [.1, 0, .2, 1, g(.6), 1, g(.68), 0], lantai: [.05, 0, .13, .8, g(.78), .8, g(.88), .16],
    adegan({ add, img, F }) {
      const mayang = (k, d, cls) => ['belakang', 'tengah', 'depan'].forEach((n, i) =>
        add(img('mayang-' + n, { g: 'goyang', d: [7, 9, 5.5][i], t: [0, -4, -2][i] }), d(i), (k < 0 ? 'balik ' : '') + cls));
      // Labirin: pintu yang tadinya acak menjadi sejajar
      add(img('dinding-3'), { a: 180, w: 6.4, x: m(.76, 1.5, .81, 0), y: .51, R: m(.5, 5.4, .72, 5, .92, .5), o: m(.45, 0, .5, 1, .86, 1, .895, 0) });
      add(img('dinding-2'), { a: 180, w: 5.4, x: m(.74, -1.15, .79, 0), y: .51, R: m(.5, 4, .72, 3.6, .87, .35), o: m(.45, 0, .5, 1, .83, 1, .86, 0) });
      add(img('dinding-1'), { a: 180, w: 4.6, x: m(.72, .95, .77, 0), y: .51, R: m(.5, 2.9, .72, 2.5, .82, .3), o: m(.45, 0, .5, 1, .79, 1, .815, 0) });
      add(img('benang'), { a: 180, w: 1.9, y: .55, R: m(.5, 2.4, .72, 2), rz: m(.5, -8, .72, 6), o: m(.52, 0, .58, .7, .7, .7, .745, 0) }, 'halus');
      add(img('sorot-dingin', { g: 'ayun' }), { a: 180, w: 2, y: F + .12, R: m(.5, 2.5, .72, 1.9), o: m(.5, 0, .58, .7, .7, .7, .75, 0) });
      add(img('pasangan-buntu', { g: 'gemetar', d: 5 }), { a: 180, w: 1.08, x: .04, y: F + .02, R: m(.5, 2.3, .72, 1.6), o: m(.45, 0, .5, 1, .715, 1, .75, 0) });
      [['Mulai dari mana?', -.52, -.12, 1.8], ['Berkas nikah?', .55, -.1, 1.7], ['Anggarannya cukup?', -.55, .16, 1.45], ['Pakai adat apa?', .56, .15, 1.4], ['Tanya siapa?', .1, .5, 1.2]]
        .forEach(([t, x, y, R], i) => add({ tanya: t }, { a: 180, kata: .57, x, y: m(.55, y + .08, .7, y - .04), R, o: m(.55 + i * .014, 0, .59 + i * .014, .95, .69, .95, .72, 0) }));
      [50, 90, 130].forEach((a, i) => add(img('benang'), { a, w: 1.75, y: .62 + (i % 2) * .05, R: 1.9, o: m(.4, 0, .43, .6, .53, .6, .57, 0) }, 'halus'));
      // Jalan keluar
      for (const k of [1, -1]) add(img('penjor', k > 0 ? { g: 'goyang', d: 9, t: -4 } : { g: 'goyang' }), { a: 180, w: 1.5, x: k * -1.3, y: .62, R: m(.8, 5, 1, 2.3), o: m(.8, 0, .86, 1) }, k < 0 ? 'balik halus' : 'halus');
      add(img('pasangan-jalan'), { a: 180, w: .72, rendah: m(.84, 0, .95, .65), y: F + .06, R: m(.74, 1.75, .8, 2.3, 1, 3), o: m(.745, 0, .775, 1) });
      for (const k of [1, -1]) mayang(k, i => ({ a: 180, w: .95, kata: .69, kecil: .6, rendah: .35, x: k * .92, y: .66, R: m(.82, 3.8 - i * .06, 1, 1.9 - i * .06), o: m(.83, 0, .88, 1) }), 'halus');
      // Gerbang kembar mayang: membuka seperti daun pintu
      for (const k of [1, -1]) mayang(k, i => ({ awal: 1, dekat: 1, kata: .8, kecil: .56, rendah: -.1, w: 1.25, x: [.015, k * .33, .15, k * 1.02], y: .7, R: [0, 1.3 - i * .09, .16, .55 - i * .05], ry: [.015, 0, .14, k * 62], o: [.12, 1, .165, 0] }), 'halus');
      [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(d => add(img('daun'), { w: 1, kecil: d[1] ? .5 : 1, dekat: 1, daun: d, R: [0, 1, .17, .42], o: [.13, 1, .175, 0] }, 'halus'));
    }
  });
}
