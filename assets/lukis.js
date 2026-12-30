/* Pelukis panggung cerita: menggambar langit, benda, kabut, dan partikel ke satu kanvas WebGL.
   Hitungan ruangnya sama dengan transform CSS: y ke bawah, satuan = S, kamera di titik nol menghadap -z. */
const dasarGambar = document.currentScript.src.replace(/lukis\.js.*$/, 'cerita/');
window.Lukis = (cv, B, berubah) => {
  const dasar = dasarGambar;
  const kecil = Math.min(innerWidth, innerHeight) < 700, rad = Math.PI / 180;
  const opsi = { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' };
  let gl = cv.getContext('webgl2', opsi), dua = !!gl; if (!gl) gl = cv.getContext('webgl', opsi);
  const kosong = () => {};
  if (!gl) return { ada: false, mulai: kosong, langit: kosong, sinar: kosong, kamera: kosong, benda: kosong, kabut: kosong, butir: kosong, selesai: kosong, muat: async () => {} };

  // ---- Langit: [pusat x, y, jari-jari x, y, lalu titik warna (posisi, r, g, b, a)]
  const LANGIT = {
    malam: [.5, .58, .6, .55, [0, 54, 82, 122, 1], [.38, 26, 47, 82, 1], [.78, 10, 22, 40, 1]],
    cahaya: [.5, .62, .75, .72, [0, 255, 230, 176, 1], [.3, 240, 176, 99, 1], [.62, 196, 104, 66, .8], [1, 110, 44, 48, .55]],
    bingung: [.5, .58, .6, .55, [0, 57, 69, 126, 1], [.45, 29, 36, 80, 1], [.86, 9, 12, 30, 1]],
    resepsi: [.5, .58, .56, .52, [0, 160, 74, 63, 1], [.42, 90, 34, 52, 1], [.86, 24, 8, 26, 1]],
    merahmuda: [.5, 1.1, 3, 1.25, [0, 255, 240, 230, 1], [.45, 254, 225, 219, 1], [1, 249, 202, 206, 1]],
    lembayung: [.5, 1.1, 3, 1.25, [0, 255, 232, 224, 1], [.45, 240, 208, 222, 1], [1, 200, 190, 226, 1]],
    toska: [.5, 1.1, 3, 1.25, [0, 236, 246, 236, 1], [.45, 206, 231, 232, 1], [1, 168, 206, 222, 1]],
    jingga: [.5, 1.1, 3, 1.25, [0, 255, 238, 205, 1], [.45, 255, 214, 172, 1], [1, 246, 170, 146, 1]],
    petang: [.5, 1.1, 3, 1.25, [0, 250, 178, 152, 1], [.4, 176, 116, 168, 1], [1, 78, 66, 140, 1]],
    biru2: [.5, 1.1, 3, 1.25, [0, 224, 243, 250, 1], [.45, 150, 208, 238, 1], [1, 84, 160, 216, 1]],
    biru: [.5, .55, .5, .55, [0, 92, 134, 189, 1], [.42, 41, 74, 125, 1], [1, 11, 26, 54, 1]],
    fajar: [.5, .66, .6, .62, [0, 255, 253, 244, 1], [.3, 255, 238, 194, 1], [.62, 243, 207, 139, 1], [1, 217, 167, 101, 1]]
  };
  for (const n in LANGIT) {
    const [x, y, rx, ry, ...t] = LANGIT[n]; while (t.length < 4) t.push([t[t.length - 1][0] + 1, ...t[t.length - 1].slice(1)]);
    LANGIT[n] = { k: [x, y, rx, ry], p: t.map(q => q[0]), c: t.flatMap(q => [q[1] / 255 * q[4], q[2] / 255 * q[4], q[3] / 255 * q[4], q[4]]) };
  }

  const PENUH = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const KEPALA = 'precision highp float;varying vec2 u;uniform vec2 L;float acak(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}';
  const KODE = {
    langit: [PENUH, KEPALA + 'uniform vec4 K,P,c0,c1,c2,c3;uniform float o;void main(){float d=length((u-K.xy)/K.zw);vec4 c=mix(c0,c1,clamp((d-P.x)/(P.y-P.x),0.,1.));c=mix(c,c2,clamp((d-P.y)/(P.z-P.y),0.,1.));c=mix(c,c3,clamp((d-P.z)/(P.w-P.z),0.,1.));c.rgb+=(acak(gl_FragCoord.xy)-.5)*.014*c.a;gl_FragColor=c*o;}'],
    sinar: [PENUH, KEPALA + 'uniform float o,r;float s(float a,float m,float l,float k){float d=abs(mod(a-m+180.,360.)-180.);return max(0.,1.-d/l)*k;}void main(){vec2 q=(u-vec2(.5,.62))*L;float d=length(q)/(1.1*max(L.x,L.y));float a=degrees(atan(q.x,-q.y)-r);float k=s(a,14.,17.,.3)+s(a,66.,17.,.2)+s(a,122.,23.,.32)+s(a,188.,19.,.22)+s(a,246.,22.,.3)+s(a,304.,17.,.2)+s(a,344.,14.,.18);gl_FragColor=vec4(k*o*clamp((.62-d)/.58,0.,1.));}'],
    kabut: [PENUH, KEPALA + 'uniform float o;uniform vec2 g;float b(vec2 q,vec2 c,vec2 r){return max(0.,1.-length((q-c)/r)/.7);}float l(float x,float a){vec2 q=vec2((u.x+.3-x)/1.6,(u.y-a)/.46);return b(q,vec2(.3,.6),vec2(.5))*.2+b(q,vec2(.72,.55),vec2(.4,.46))*.15;}void main(){gl_FragColor=vec4((l(g.x,.68)+l(g.y,.52)*.6)*o);}'],
    tepi: [PENUH, KEPALA + 'uniform float o;void main(){float d=length((u-vec2(.5,.52))/.75);float a=clamp((d-.55)/.45,0.,1.)*.62*o;gl_FragColor=vec4(vec3(4.,8.,18.)/255.*a,a);}'],
    benda: ['attribute vec4 p;attribute vec2 q;attribute vec3 r;varying vec2 u;varying vec3 v;void main(){u=q;v=r;gl_Position=p;}',
      'precision mediump float;varying vec2 u;varying vec3 v;uniform sampler2D g;void main(){vec4 c=texture2D(g,u,v.z);gl_FragColor=vec4(mix(vec3(dot(c.rgb,vec3(.3,.6,.1))),c.rgb,.6+.4*v.y)*v.y,c.a)*v.x;}']
  };
  // Kobaran api: dihitung dari derau yang mengalir ke atas. v.y = benih, v.x = opasitas
  KODE.api = [KODE.benda[0], 'precision highp float;varying vec2 u;varying vec3 v;uniform float t;float a(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(a(i),a(i+vec2(1.,0.)),f.x),mix(a(i+vec2(0.,1.)),a(i+1.),f.x),f.y);}float b(vec2 q){return n(q)*.54+n(q*2.1+7.)*.28+n(q*4.3+3.)*.18;}void main(){float y=1.-u.y,x=(u.x-.5)*2.;vec2 s=vec2(v.y*17.,v.y*31.);float g=b(vec2(x*1.6,y*1.5-t*.9)+s)-.5;x+=g*1.1*y;float k=b(vec2(x*2.6,y*2.1-t*1.7)+s*1.7);float l=b(vec2(x*2.2+t*.12,t*.5)+s*2.3);float f=(1.-x*x*1.15)*(.62+l*.75)-y*1.28+(k-.5)*1.45*(.35+y);f-=smoothstep(.55,1.,y)*1.1;f*=smoothstep(0.,.05,y)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);float o=smoothstep(.0,.34,f);vec3 c=mix(vec3(.62,.08,.02),vec3(.97,.36,.04),smoothstep(.02,.3,f));c=mix(c,vec3(1.,.72,.16),smoothstep(.25,.58,f));c=mix(c,vec3(1.,.95,.7),smoothstep(.55,.95,f));o*=v.x;gl_FragColor=vec4(c*o,o*.9);}'];
  let prog, layar, titik, pakai;
  const siapkan = () => {
    prog = {}; pakai = null;
    for (const n in KODE) {
      const p = gl.createProgram();
      KODE[n].forEach((k, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, k); gl.compileShader(s); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) console.error('cerita', n, gl.getProgramInfoLog(p));
      const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
      prog[n] = { p, u, q: gl.getAttribLocation(p, 'q'), r: gl.getAttribLocation(p, 'r') };
    }
    layar = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, layar); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    titik = gl.createBuffer();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };

  // ---- Tekstur
  const T = new Map(); // nama -> { tex, w, h, sejak }
  const unggah = (sumber, w, h) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sumber);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (dua) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, dua ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    return { tex, w, h, sejak: performance.now() };
  };
  const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g); return c; };
  // Bidang polos dan gradasi
  const POLOS = {
    lantai: () => kanvas(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(8,5,16,.85)'); q.addColorStop(.45, 'rgba(8,5,16,.75)'); q.addColorStop(1, 'rgba(8,5,16,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }),
    bayang: () => kanvas(256, 64, g => { g.scale(1, .25); const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(48,36,88,.6)'); q.addColorStop(.6, 'rgba(48,36,88,.35)'); q.addColorStop(1, 'rgba(48,36,88,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }),
    pijar: () => kanvas(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,238,180,.95)'); q.addColorStop(.2, 'rgba(255,214,130,.5)'); q.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }),
    rimbun: () => kanvas(8, 8, g => { g.fillStyle = '#1b423a'; g.fillRect(0, 0, 8, 8); }),
    asap: () => kanvas(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(70,52,58,.55)'); q.addColorStop(.5, 'rgba(70,52,58,.28)'); q.addColorStop(1, 'rgba(70,52,58,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }),
    putih: () => kanvas(8, 8, g => { g.fillStyle = '#f4fafd'; g.fillRect(0, 0, 8, 8); }),
    siang: () => kanvas(8, 256, g => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#5aa6da'); q.addColorStop(.9, '#8cc8ea'); q.addColorStop(1, '#c4e4f4'); g.fillStyle = q; g.fillRect(0, 0, 8, 256); }),
    karpet: () => kanvas(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, '#b8433c'); q.addColorStop(.5, '#a23a3a'); q.addColorStop(1, '#8c3038'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }),
    malam: () => kanvas(8, 128, g => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#16264a'); q.addColorStop(1, '#2c4470'); g.fillStyle = q; g.fillRect(0, 0, 8, 128); }),
    api: () => kanvas(2, 2, () => {}), // hanya penanda; gambarnya dihitung oleh program api
    tabir: () => kanvas(8, 8, g => { g.fillStyle = '#070a1a'; g.fillRect(0, 0, 8, 8); }),
    // Partikel sekali gambar: melati, mawar, dua sisi kertas, debu emas
    butir: () => kanvas(320, 64, g => {
      const kelopak = () => { g.moveTo(32, 8); g.bezierCurveTo(54, 18, 50, 44, 32, 56); g.bezierCurveTo(14, 44, 10, 18, 32, 8); };
      const lembar = () => { g.moveTo(20, 12); g.quadraticCurveTo(32, 8, 46, 13); g.quadraticCurveTo(50, 32, 45, 52); g.quadraticCurveTo(32, 48, 19, 53); g.quadraticCurveTo(14, 32, 20, 12); };
      [['#fff8ea', kelopak], ['#d0746a', kelopak], ['#f4e7d2', lembar], ['#cbb6a4', lembar]].forEach(([w, f], i) => { g.setTransform(1, 0, 0, 1, i * 64, 0); g.filter = 'blur(2.5px)'; g.fillStyle = w; g.beginPath(); f(); g.fill(); });
      g.setTransform(1, 0, 0, 1, 256, 0); g.filter = 'none';
      const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,240,190,1)'); q.addColorStop(.25, 'rgba(255,205,110,.75)'); q.addColorStop(1, 'rgba(255,180,70,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    })
  };
  // Tulisan di dalam adegan: gelembung ucapan dan pertanyaan. Ukurannya dalam em, jadi tajam di semua layar.
  const EM = 48, ukurTulis = document.createElement('canvas').getContext('2d');
  const gaya = getComputedStyle(document.documentElement), huruf = { ucap: '600 ' + EM + 'px ' + (gaya.getPropertyValue('--sans') || 'sans-serif'), tanya: 'italic 500 ' + EM + 'px ' + (gaya.getPropertyValue('--serif') || 'serif') };
  const tulis = isi => {
    const j = isi.ucap ? 'ucap' : 'tanya', teks = isi[j]; ukurTulis.font = huruf[j];
    const baris = teks.split('\n'), lt = Math.max(...baris.map(b => ukurTulis.measureText(b).width)), tepi = EM * (isi.ucap ? 1.6 : .7), w = lt + (isi.ucap ? 2.1 * EM : 0), h = EM * (isi.ucap ? 2.5 + (baris.length - 1) * 1.3 : 1.1);
    const c = kanvas(Math.ceil(w + tepi * 2), Math.ceil(h + tepi * 2), g => {
      g.translate(tepi, tepi); g.font = huruf[j]; g.textBaseline = 'middle';
      if (isi.ucap) {
        const r = EM * 1.24, s = EM * .5, [bl, br] = isi.r ? [r, s] : [s, r];
        g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, br); g.arcTo(0, h, 0, 0, bl); g.arcTo(0, 0, w, 0, r); g.closePath();
        g.shadowColor = 'rgba(20,5,12,.4)'; g.shadowBlur = EM * 1.1; g.shadowOffsetY = EM * .4; g.fillStyle = isi.latar || '#fff1dc'; g.fill();
        g.shadowColor = 'transparent'; g.fillStyle = isi.warna || '#3a1c1c'; baris.forEach((b, i) => g.fillText(b, EM * 1.05, h / 2 + EM * (.04 + (i - (baris.length - 1) / 2) * 1.3)));
      } else { g.shadowColor = 'rgba(8,20,44,.9)'; g.shadowBlur = EM * .5; g.fillStyle = '#d5e5ff'; g.fillText(teks, 0, h / 2); g.fillText(teks, 0, h / 2); }
    });
    return { ...unggah(c, c.width, c.height), tepi, isiW: w };
  };
  const kunci = isi => isi.n || isi.ucap || isi.tanya;
  const ambil = async nama => {
    // Sinyal HP bisa putus sebentar: unduhan yang gagal dicoba lagi dengan jeda yang makin panjang
    let i;
    for (let ke = 0; ; ke++) {
      i = new Image(); i.src = dasar + nama + '.webp' + (ke ? '?ulang=' + ke : '');
      try { await i.decode(); break; } catch (e) { if (ke >= 7) throw e; await new Promise(r => setTimeout(r, Math.min(8000, 500 * 2 ** ke))); }
    }
    // Di HP gambar besar cukup 70%: tetap setajam layarnya, memorinya separuh
    const k = kecil && i.naturalWidth > 1000 && i.naturalWidth < 2400 ? .7 : 1, w = Math.round(i.naturalWidth * k), h = Math.round(i.naturalHeight * k);
    let s = i;
    try { s = await createImageBitmap(i, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high', premultiplyAlpha: 'premultiply' }); } catch { if (k < 1) s = kanvas(w, h, g => g.drawImage(i, 0, 0, w, h)); }
    await new Promise(requestAnimationFrame); // satu unggahan per bingkai supaya gerakan tidak tersendat
    const t = unggah(s, i.naturalWidth, i.naturalHeight); s.close?.(); return t;
  };
  const janji = new Map();
  const muatSatu = isi => {
    const k = kunci(isi); if (janji.has(k)) return janji.get(k);
    const p = (async () => {
      await null; // panggung selesai disiapkan dulu
      if (isi.ucap || isi.tanya) { await document.fonts.load(huruf[isi.ucap ? 'ucap' : 'tanya'], k).catch(kosong); T.set(k, tulis(isi)); }
      else if (POLOS[k]) { const c = POLOS[k](); T.set(k, unggah(c, c.width, c.height)); }
      else T.set(k, await ambil(k));
      berubah();
    })().catch(e => { janji.delete(k); console.warn('cerita: gagal memuat', k, e); });
    janji.set(k, p); return p;
  };
  // Empat jalur unduh sekaligus, berurutan sesuai cerita
  const muat = async daftar => { const a = daftar.map(b => b.isi); let n = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (n < a.length) await muatSatu(a[n++]); })); };
  const awali = () => { siapkan(); T.clear(); janji.clear(); muatSatu({ n: 'butir' }); };
  awali();
  // Sistem HP boleh mengambil alih chip grafis (misalnya setelah pindah aplikasi); panggung dibangun ulang
  cv.addEventListener('webglcontextlost', e => e.preventDefault());
  cv.addEventListener('webglcontextrestored', () => { awali(); muat(B); });

  // ---- Gerakan kecil tiap benda. Hasil: putaran (derajat), skala tegak, opasitas, titik putar (0 = atas, 1 = bawah)
  const bolak = (t, d, g = 0) => .5 - .5 * Math.cos(Math.PI * (t - g) / d), jenjang = (u, k) => { for (let i = 2; i < k.length; i += 2) if (u < k[i]) { const s = (u - k[i - 2]) / (k[i] - k[i - 2]), e = s * s * (3 - 2 * s); return k[i - 1] + (k[i + 1] - k[i - 1]) * e; } return k[k.length - 1]; };
  const GERAK = {
    goyang: (t, i) => [2.6 * bolak(t, i.d || 7, i.t) - 1.3, 1, 1, 1],
    gemetar: (t, i) => { const b = bolak(t, i.d || 3.4); return [.7 * b - .35, 1 + .008 * b, 1, 1]; },
    ayun: (t, i) => [5.2 * bolak(t, i.d || 8, i.t) - 2.6, 1, 1, 0],
    senter: t => { const u = t / 9 % 2; return [jenjang(u > 1 ? 2 - u : u, [0, -13, .35, 7, .6, -4, 1, 14]), 1, 1, 0]; },
    kedip: t => [0, 1, jenjang(t / 6 % 1, [0, 1, .42, .86, .5, .98, .64, .8, 1, 1]), 1],
    hilang: (t, i) => [0, 1, .55 - .4 * Math.cos(2 * Math.PI * (t - (i.t || 0)) / 3.2), 1]
  };
  const DIAM = [0, 1, 1, 1];

  // ---- Satu bingkai: titik dikumpulkan dulu, dikirim sekali, baru digambar
  const MAKS = 400, isiTitik = new Float32Array(MAKS * 6 * 9);
  let W, H, S, n, urut, sebelum, sesudah, kam, kini;
  const kali = (a, b) => { const c = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return c; };
  const pindah = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z], pX = d => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };
  const pY = d => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; }, pZ = d => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
  const tulisTitik = (i, x, y, w, u, v, o, redup, buram) => { const k = i * 9; isiTitik[k] = x; isiTitik[k + 1] = y; isiTitik[k + 2] = 0; isiTitik[k + 3] = w; isiTitik[k + 4] = u; isiTitik[k + 5] = v; isiTitik[k + 6] = o; isiTitik[k + 7] = redup; isiTitik[k + 8] = buram; };
  const SUDUT = [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]];
  const catat = tex => { const a = urut[urut.length - 1]; if (a && a.tex === tex && !a.api) a.n += 6; else urut.push({ tex, i: n, n: 6 }); n += 6; };
  // sudut(u, v) -> posisi di bidang benda
  const bidang = (M, tex, sudut, o, balik, redup, buram, V) => {
    if (n + 6 > MAKS * 6) return;
    let depan = false, kr = 0, kn = 0, at = 0, bw = 0;
    SUDUT.forEach(([u, v], i) => {
      const [x, y] = sudut(u, v), X = M[0] * x + M[1] * y + M[3], Y = M[4] * x + M[5] * y + M[7], w = -(M[8] * x + M[9] * y + M[11]);
      if (w > 0) depan = true;
      const lx = X * 2 * S / W, ly = Y * 2 * S / H; if (lx < -w) kr++; if (lx > w) kn++; if (ly < -w) at++; if (ly > w) bw++;
      tulisTitik(n + i, X * 2 * S / W, -Y * 2 * S / H, w, balik ? 1 - u : u, V ? V[0] + v * (V[1] - V[0]) : v, o, redup, buram); // V: bagian gambar yang terlihat, dipakai layar yang bergulir
    });
    if (depan && kr < 6 && kn < 6 && at < 6 && bw < 6) catat(tex); // di luar layar tidak digambar
  };
  const pilih = nama => { const p = prog[nama]; if (pakai !== nama) { gl.useProgram(p.p); pakai = nama; } return p.u; };
  const penuh = (nama, f) => { const u = pilih(nama); if (u.L) gl.uniform2f(u.L, W, H); f(u); gl.bindBuffer(gl.ARRAY_BUFFER, layar); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  return {
    ada: true, muat,
    mulai(w, h, s) { W = w; H = h; S = s; n = 0; urut = []; sebelum = []; sesudah = null; kini = performance.now(); this.langit('malam', 1); },
    langit(nama, o) { if (o <= .003) return; if (o >= .999 && LANGIT[nama].c[11] === 1 && LANGIT[nama].c[15] === 1) sebelum = []; sebelum.push([nama, o]); }, // langit yang tertutup penuh tidak perlu digambar
    sinar(o, r) { this.s = [o, r]; },
    kamera(turun, z, x, y, gx, gy) { kam = [pindah(0, turun, 0), pZ(z), pX(x), pY(y), pindah(gx, gy, 0)].reduce(kali); },
    benda(b, x, y, ry, rz, t) {
      const i = b.isi, tk = T.get(kunci(i)); if (!tk) return;
      let o = b.O * Math.min(1, (kini - tk.sejak) / 350 + (t ? 0 : 1));
      if (b.lantai) return bidang(kali(kam, kali(pindah(0, b.L ?? y, 0), pX(90))), tk.tex, (u, v) => [u * 10 - 5, v * 10 - 5], o, 0, b.redup ?? 1, 0);
      if (b.daun) {
        const [k, d] = b.daun, q = d ? .62 : .8, h = b.W * tk.h / tk.w;
        return bidang(kali(kam, pindah(x, y, -b.J)), tk.tex, (u, v) => [-k * q * u * b.W, (d ? -q : q) * (.89 * b.W - h * (1 - v))], o, 0, 1, b.buram);
      }
      // lensa: menempel di depan kamera
      let M = b.lensa ? pindah(x, y, -b.J) : kali(kali(kam, pY(-b.a)), pindah(x, y, -b.J)); if (ry) M = kali(M, pY(ry)); if (rz) M = kali(M, pZ(rz));
      if (i.ucap || i.tanya) {
        const em = (i.ucap ? (W <= 640 ? .058 : .034) : (W <= 640 ? .08 : .075)) / EM * (b.skala || 1), w = tk.isiW * em, h = (tk.h - 2 * tk.tepi) * em, tp = tk.tepi * em;
        let gy = 0, sk = 1;
        if (i.ucap && !i.tetap) { // muncul, diam sebentar, lalu naik dan hilang; satu putaran 12 detik
          if (!t) { if (i.t > -10.7) return; } else {
            const c = ((t - i.t) / 12 % 1 + 1) % 1; if (c > .23) return;
            const m = jenjang(c, [0, 0, .03, 1, .19, 1, .23, 0]); o *= m; sk = c < .03 ? .8 + .2 * m : c > .19 ? .96 + .04 * m : 1;
            gy = h * jenjang(c, [0, .4, .03, 0, .19, -.04, .23, -.45]);
          }
        }
        const px = (i.r ? .38 : -.38) * w;
        return bidang(M, tk.tex, (u, v) => [px + (-w / 2 - tp + u * (w + 2 * tp) - px) * sk, gy + (v * (h + 2 * tp) - h - tp) * sk], o, 0, 1, 0);
      }
      if (i.n === 'api') { this.t = t; const h = b.T, p = urut.length; bidang(M, tk.tex, (u, v) => [(u - .5) * b.W, (v - 1) * h], o, 0, i.t || 0, 0); if (urut.length > p) urut[p].api = 1; return; }
      const h = b.T || b.W * tk.h / tk.w, x0 = b.engsel ? (b.engsel > 0 ? 0 : -b.W) : -b.W / 2, dasarY = b.bawah || 0;
      const [p, sy, og, pv] = b.roda ? [b.P, 1, 1, .5] : i.g && t ? GERAK[i.g](t, i) : DIAM, c = Math.cos(p * rad), s = Math.sin(p * rad), cx = x0 + b.W / 2, cy = -(1 - pv) * h;
      bidang(M, tk.tex, (u, v) => { const dx = x0 + u * b.W - cx, dy = ((v - 1) * h - cy) * sy; return [cx + dx * c - dy * s, cy + dx * s + dy * c + dasarY]; }, o * og, b.balik, b.redup, b.buram, b.V);
    },
    kabut(o, t) { sesudah = { i: urut.length, o, g: [.224 - .448 * bolak(t, 26), .448 * bolak(t, 38) - .224] }; urut.push({}); },
    // Partikel dalam piksel layar: pusat, sumbu datar, sumbu tegak
    butir(k, x, y, ax, ay, bx, by, o) {
      const tk = T.get('butir'); if (!tk || n + 6 > MAKS * 6) return;
      SUDUT.forEach(([u, v], i) => { const p = u * 2 - 1, q = v * 2 - 1; tulisTitik(n + i, (x + ax * p + bx * q) / W * 2 - 1, 1 - (y + ay * p + by * q) / H * 2, 1, (k + .02 + u * .96) / 5, v, o, 1, 0); });
      catat(tk.tex);
    },
    selesai(tepi) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, cv.width, cv.height);
      for (const [nama, o] of sebelum) { const l = LANGIT[nama]; penuh('langit', u => { gl.uniform4fv(u.K, l.k); gl.uniform4fv(u.P, l.p); for (let i = 0; i < 4; i++) gl.uniform4fv(u['c' + i], l.c.slice(i * 4, i * 4 + 4)); gl.uniform1f(u.o, o); }); }
      if (this.s[0] > .003) penuh('sinar', u => { gl.uniform1f(u.o, this.s[0]); gl.uniform1f(u.r, this.s[1]); });
      gl.bindBuffer(gl.ARRAY_BUFFER, titik); gl.bufferData(gl.ARRAY_BUFFER, isiTitik.subarray(0, n * 9), gl.DYNAMIC_DRAW);
      const pasang = (nama = 'benda') => {
        pilih(nama); const { q, r } = prog[nama]; gl.bindBuffer(gl.ARRAY_BUFFER, titik);
        gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(q); gl.enableVertexAttribArray(r);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 36, 16); gl.vertexAttribPointer(r, 3, gl.FLOAT, false, 36, 24);
      };
      const lepas = () => { gl.disableVertexAttribArray(prog.benda.q); gl.disableVertexAttribArray(prog.benda.r); };
      pasang();
      urut.forEach((a, i) => {
        if (i === sesudah.i) { // kabut hanya mengisi separuh bawah layar
          lepas(); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, cv.width, Math.ceil(cv.height * .5));
          penuh('kabut', u => { gl.uniform1f(u.o, sesudah.o); gl.uniform2fv(u.g, sesudah.g); });
          gl.disable(gl.SCISSOR_TEST); pasang(); return;
        }
        if (a.api) { lepas(); pasang('api'); gl.uniform1f(prog.api.u.t, this.t % 600); gl.drawArrays(gl.TRIANGLES, a.i, a.n); gl.disableVertexAttribArray(prog.api.q); gl.disableVertexAttribArray(prog.api.r); pasang(); return; }
        gl.bindTexture(gl.TEXTURE_2D, a.tex); gl.drawArrays(gl.TRIANGLES, a.i, a.n);
      });
      lepas();
      if (tepi > .003) penuh('tepi', u => gl.uniform1f(u.o, tepi));
    }
  };
};
