// Memotong lembar 3 x 3, menghapus latar merah muda, lalu mengecilkan. Semua dikerjakan di perangkat ini.
const kanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export async function buka(berkas) {
  if (!/^image\/(png|jpeg|webp)$/.test(berkas.type)) throw new Error('Pakai gambar PNG, JPG, atau WebP.');
  if (berkas.size > 30e6) throw new Error('Gambarnya terlalu besar, maksimal 30 MB.');
  const b = await createImageBitmap(berkas).catch(() => { throw new Error('Gambarnya tidak bisa dibuka.'); });
  const k = Math.min(1, 2400 / Math.max(b.width, b.height)), c = kanvas(Math.round(b.width * k), Math.round(b.height * k));
  c.getContext('2d', { willReadFrequently: true }).drawImage(b, 0, 0, c.width, c.height); b.close();
  return c;
}
// Warna latar diambil dari tepi gambar. Yang dibandingkan ronanya, supaya krem dan putih aman walau latarnya merah muda pucat,
// dan bayangan di atas latar ikut terhapus. Tepi benda dihaluskan dari warna benda dan warna latar terdekat.
export function hapusLatar(c) {
  const x = c.getContext('2d', { willReadFrequently: true }), w = c.width, h = c.height, N = w * h, D = x.getImageData(0, 0, w, h), p = D.data;
  const tepi = []; for (let i = 0; i < w; i++) tepi.push(i, (h - 1) * w + i); for (let i = 0; i < h; i++) tepi.push(i * w, i * w + w - 1);
  if (tepi.filter(i => p[i * 4 + 3] < 20).length > tepi.length / 2) return c; // sudah transparan
  const tengah = o => { const a = tepi.map(i => p[i * 4 + o]).sort((m, n) => m - n); return a[a.length >> 1]; };
  const K = [tengah(0), tengah(1), tengah(2)], kM = Math.max(...K, 1), kr = K.map(v => v / kM);
  const jenuh = Math.hypot(1 - kr[0], 1 - kr[1], 1 - kr[2]), batas = jenuh > .12 ? jenuh * .42 : .06;
  // latar pucat: arah menuju putih dibatasi ketat supaya krem aman, arah lebih pekat dilonggarkan supaya bayangan ikut hilang
  const pucat = jenuh > .12 && jenuh < .36, pt = kr.map(v => 1 - v), J2 = jenuh * jenuh || 1;
  const latar = i => {
    const o = i * 4, m = Math.max(p[o], p[o + 1], p[o + 2], 1), a = p[o] / m - kr[0], b = p[o + 1] / m - kr[1], d = p[o + 2] / m - kr[2], jj = a * a + b * b + d * d;
    if (!pucat) return m > kM * .66 && Math.sqrt(jj) < batas && (jenuh > .12 || Math.abs(m - kM) < 14);
    const u = (a * pt[0] + b * pt[1] + d * pt[2]) / J2, tegak = Math.sqrt(Math.max(0, jj - u * u * J2)) / jenuh;
    return m > kM * .5 && u > -1.1 && u < .2 && tegak < (u > .02 ? .1 : .15);
  };
  const persis = i => Math.hypot(p[i * 4] - K[0], p[i * 4 + 1] - K[1], p[i * 4 + 2] - K[2]) < 20;
  const L = new Uint8Array(N), antre = [], masuk = i => { if (!L[i] && latar(i)) { L[i] = 1; antre.push(i); } };
  tepi.forEach(masuk);
  // lubang di dalam benda, misalnya gagang cangkir: mulai dari kotak 5 x 5 yang warnanya persis latar
  for (let b = 2; b < h - 2; b += 2) for (let k = 2; k < w - 2; k += 2) { const i = b * w + k; if (L[i] || !persis(i)) continue; let ya = true; for (let q = -2; ya && q <= 2; q++) for (let r = -2; r <= 2; r++) if (!persis(i + q * w + r)) { ya = false; break; } if (ya) masuk(i); }
  while (antre.length) { const i = antre.pop(), m = i % w; if (m) masuk(i - 1); if (m < w - 1) masuk(i + 1); if (i >= w) masuk(i - w); if (i < N - w) masuk(i + w); }
  // jarak ke batas, dirambatkan dari dua sisi sambil membawa titik asal warnanya
  const R = 3, rambat = nilai => { const j = new Uint8Array(N).fill(255), asal = new Int32Array(N); let a = []; for (let i = 0; i < N; i++) if (L[i] === nilai) { j[i] = 0; asal[i] = i; const m = i % w; if ((m && L[i - 1] !== nilai) || (m < w - 1 && L[i + 1] !== nilai) || (i >= w && L[i - w] !== nilai) || (i < N - w && L[i + w] !== nilai)) a.push(i); } for (let d = 1; d <= R * 2 + 1; d++) { const b = []; for (const i of a) { const m = i % w; for (const t of [m ? i - 1 : -1, m < w - 1 ? i + 1 : -1, i - w, i + w]) if (t >= 0 && t < N && j[t] === 255) { j[t] = d; asal[t] = asal[i]; b.push(t); } } a = b; } return j; };
  const keLatar = rambat(1), keBenda = rambat(0), S = new Uint8ClampedArray(p);
  // warna benda yang murni: rata-rata piksel di sekitar yang sudah cukup jauh dari latar
  const cari = (i, uji) => { const m = i % w, b = (i / w) | 0; let n = 0, s = [0, 0, 0]; for (let r = 2; r <= 6 && !n; r += 2) for (let q = -r; q <= r; q++) for (let t = -r; t <= r; t++) { const k = m + t, l = b + q; if (k < 0 || l < 0 || k >= w || l >= h) continue; const z = l * w + k; if (uji(z)) { n++; s[0] += S[z * 4]; s[1] += S[z * 4 + 1]; s[2] += S[z * 4 + 2]; } } return n ? s.map(v => v / n) : null; };
  for (let i = 0; i < N; i++) {
    const o = i * 4;
    if (L[i] && keBenda[i] > 1) { p[o + 3] = 0; continue; }
    if (!L[i] && keLatar[i] > R) continue;
    const B = cari(i, z => L[z] && keBenda[z] > 2) || K, F = cari(i, z => !L[z] && keLatar[z] > R) || (L[i] ? null : [S[o], S[o + 1], S[o + 2]]);
    if (!F) { p[o + 3] = 0; continue; }
    const v = [F[0] - B[0], F[1] - B[1], F[2] - B[2]], q = v[0] ** 2 + v[1] ** 2 + v[2] ** 2;
    let a = q < 60 ? (L[i] ? 0 : 1) : ((S[o] - B[0]) * v[0] + (S[o + 1] - B[1]) * v[1] + (S[o + 2] - B[2]) * v[2]) / q;
    a = Math.max(0, Math.min(1, (a - .06) / .88)); p[o + 3] = Math.round(a * 255);
    if (a < 1) for (let t = 0; t < 3; t++) p[o + t] = F[t];
  }
  x.putImageData(D, 0, 0);
  return c;
}
function rapat(c, besar, isi = .94, persegi = true) {
  const x = c.getContext('2d', { willReadFrequently: true }), w = c.width, h = c.height, p = x.getImageData(0, 0, w, h).data;
  // baris atau kolom dianggap berisi kalau ada cukup piksel, supaya bintik kecil tidak ikut
  const kol = new Uint32Array(w), bar = new Uint32Array(h);
  for (let i = 0; i < w * h; i++) if (p[i * 4 + 3] > 60) { kol[i % w]++; bar[(i / w) | 0]++; }
  const ujung = (a, b) => { let m = 0, n = a.length - 1; while (m < n && a[m] < b) m++; while (n > m && a[n] < b) n--; return [m, n]; };
  const [x0, x1] = ujung(kol, 2), [y0, y1] = ujung(bar, 2), lw = x1 - x0 + 1, lh = y1 - y0 + 1;
  if (lw < 8 || lh < 8) throw new Error('kosong');
  const k = besar * isi / Math.max(lw, lh), o = persegi ? kanvas(besar, besar) : kanvas(Math.round(lw * k), Math.round(lh * k)), z = o.getContext('2d'); z.imageSmoothingQuality = 'high';
  z.drawImage(c, x0, y0, lw, lh, (o.width - lw * k) / 2, (o.height - lh * k) / 2, lw * k, lh * k);
  return o;
}
const webp = async (c, q = .9) => { const b = await new Promise(r => c.toBlob(r, 'image/webp', q)); if (!b || b.type !== 'image/webp') throw new Error('Browser ini belum bisa menyimpan WebP. Coba dari Chrome.'); return b; };
export async function lembar(berkas) {
  const c = await buka(berkas), w = Math.floor(c.width / 3), h = Math.floor(c.height / 3), hasil = [];
  hapusLatar(c);
  for (let i = 0; i < 9; i++) { const k = kanvas(w, h); k.getContext('2d').drawImage(c, (i % 3) * w, ((i / 3) | 0) * h, w, h, 0, 0, w, h); try { hasil.push(await webp(rapat(k, 192))); } catch (e) { if (e.message !== 'kosong') throw e; hasil.push(null); } }
  return hasil;
}
export async function satu(berkas, jenis) {
  const c = await buka(berkas);
  if (jenis === 'ikon') return webp(rapat(hapusLatar(c), 192));
  if (jenis === 'wm') { const k = Math.min(1, 1600 / Math.max(c.width, c.height)), o = kanvas(c.width * k, c.height * k), z = o.getContext('2d'); z.fillStyle = '#fff'; z.fillRect(0, 0, o.width, o.height); z.drawImage(c, 0, 0, o.width, o.height); return webp(o, .82); }
  return webp(rapat(hapusLatar(c), 640, 1, false), .88);
}
