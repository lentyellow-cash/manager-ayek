import { garis, LEMBAR, ILUS, WM } from './ikon.js';

// ---------- alat kecil
class Aman { constructor(s) { this.s = s; } toString() { return this.s; } }
const lolos = v => v instanceof Aman ? v.s : Array.isArray(v) ? v.map(lolos).join('') : v === false || v == null ? '' : String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const h = (a, ...v) => new Aman(a.reduce((s, x, i) => s + x + (i < v.length ? lolos(v[i]) : ''), ''));
const ga = (n, z) => new Aman(garis(n, z));
const $ = s => document.querySelector(s);
const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
let geser = 0;
const kini = () => new Date(Date.now() + 7 * 3600e3 + geser).toISOString();
const ini = () => kini().slice(0, 10), menit = () => +kini().slice(11, 13) * 60 + +kini().slice(14, 16);
const tgl = s => new Date(s + 'T00:00:00Z'), tambah = (s, n) => { const d = tgl(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const beda = (a, b) => Math.round((tgl(a) - tgl(b)) / 864e5), dow = s => tgl(s).getUTCDay();
const dJam = j => +j.slice(0, 2) * 60 + +j.slice(3), jamM = m => String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
const namaT = (s, p) => { const n = beda(s, ini()); return n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : n === -1 ? 'Kemarin' : `${p ? '' : HARI[dow(s)] + ', '}${+s.slice(8)} ${BLN[+s.slice(5, 7) - 1]}${s.slice(0, 4) !== ini().slice(0, 4) ? ' ' + s.slice(0, 4) : ''}`; };
const detik = d => String(Math.floor(d / 60)).padStart(2, '0') + '.' + String(Math.floor(d % 60)).padStart(2, '0');
const senin = () => tambah(ini(), (8 - dow(ini())) % 7 || 7);
const lokal = { ambil: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, simpan: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

// ---------- keadaan
const S = { ai: false, ide: lokal.ambil('ide', ''), I: new Map(), st: {}, gb: {}, L: 'rumah', panel: null, obrol: [], teks: '', hari: null, bulan: null, cari: '', malam: null, malas: null, impor: null, bag: ['agenda', 'tugas', 'tunggu', 'uang', 'kebiasaan'], rentang: 30, met: '20:80', awal: [], sibuk: false };
const xs = (j, f = () => true) => [...S.I.values()].filter(i => i.jenis === j && f(i));
const aktif = i => i.status === 'aktif';
const NAMA = () => S.st.nama || 'Pak Farid';

async function api(m, p, b) {
  let r;
  try { r = await fetch('/api/' + p, { method: m, headers: b instanceof Blob ? {} : b ? { 'content-type': 'application/json' } : {}, body: b instanceof Blob ? b : b && JSON.stringify(b) }); }
  catch { throw new Error('Tidak ada sambungan internet. Tulisanmu belum tersimpan.'); }
  if (r.status === 401 && p !== 'masuk') { halamanMasuk(); throw new Error('Silakan masuk lagi.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.pesan || 'Ada gangguan. Coba sebentar lagi.');
  return j;
}
const serap = r => { r.item.forEach(i => S.I.set(i.id, i)); r.hapus.forEach(id => S.I.delete(id)); };
async function kirim(ops, teks) {
  try { const r = await api('POST', 'ubah', { ops }); serap(r); if (teks) pesan(teks, r.balik); gambar(); return r; }
  catch (e) { pesan(e.message); return null; }
}
async function setel(k, v, teks) { const lama = S.st[k]; S.st[k] = v; gambar(); try { await api('PUT', 'setelan', { kunci: k, nilai: v }); if (teks) pesan(teks); } catch (e) { S.st[k] = lama; pesan(e.message); gambar(); } }

let wp;
function pesan(t, balik) {
  clearTimeout(wp);
  $('#pesan').innerHTML = t ? h`<div class="pesan" role="status"><span>${t}</span>${balik && balik.length ? h`<button data-f="urung">Batalkan</button>` : ''}</div>`.s : '';
  S.balik = balik; if (t) wp = setTimeout(() => pesan(''), 7000);
}

// ---------- gambar ikon
const WARNA = { kopi: 'merah', bensin: 'kuning', koin: 'hijau', uang: 'hijau', malas: 'ungu', tugas: 'mawar', kerja: 'mawar', tunggu: 'kuning', ide: 'kuning', catatan: 'tosca', tautan: 'tosca', kado: 'merah', latih: 'hijau', rapat: 'jingga', mata: 'tosca', gerak: 'jingga', shalat: 'hijau', tidur: 'ungu', makan: 'merah', malam: 'ungu', ubah: 'hijau', semua: 'tosca' };
// gambar yang dipasang sendiri menang atas gambar bawaan
const BAWAAN = new Set([...LEMBAR.flatMap(l => l.s.map(x => 'ikon-' + x[0])), ...ILUS.map(x => 'ilus-' + x[0])]);
const ada = s => !!S.gb[s] || BAWAAN.has(s);
const src = s => S.gb[s] ? `/api/gambar/${s}?v=${S.gb[s]}` : `/gambar/bawaan/${s}.webp`;
const LATAR = [['gunung', 'Gunung'], ['meja', 'Meja kerja'], ['tanpa', 'Tanpa gambar']];
const latar = k => (S.st.latar || {})[k] || { hp: 'gunung', laptop: 'meja' }[k];
const ik = (n, g = '') => ada('ikon-' + n) ? h`<span class="ubin g" style="${g}"><img src="${src('ikon-' + n)}" alt=""></span>` : h`<span class="ubin w-${WARNA[n] || 'biru'}" style="${g}">${ga(n)}</span>`;
const ilus = n => ada('ilus-' + n) ? h`<img class="ilus" src="${src('ilus-' + n)}" alt="">` : '';
const ikAcara = i => { const x = i.judul.toLowerCase(); return ik(/ulang tahun|ultah/.test(x) ? 'kado' : /rapat|meeting/.test(x) ? 'rapat' : /latih|kelas|seminar|webinar/.test(x) ? 'latih' : /klien/.test(x) ? 'klien' : 'agenda'); };
const ikUang = i => ik(i.data.arah === 'masuk' ? 'uang' : { Makan: /kopi/i.test(i.judul) ? 'kopi' : 'makan', Transport: 'bensin', Kerja: 'kerja' }[i.data.kategori] || 'koin');

// ---------- otak manager (aturan tetap)
const skor = t => { const n = t.tanggal ? beda(t.tanggal, ini()) : 30; return (n < 0 ? 60 - Math.min(-n, 20) / 2 : n === 0 ? 55 : n === 1 ? 42 : n <= 3 ? 30 : n <= 7 ? 18 : 4) + (t.data.penting ? 20 : 0) + (t.data.untuk || /klien/i.test(t.judul) ? 14 : 0) + (t.data.jumlah ? 6 : 0) + (t.data.utama === ini() ? 100 : 0); };
const tugas = () => xs('tugas', aktif).sort((a, b) => skor(b) - skor(a) || a.dibuat.localeCompare(b.dibuat));
const acara = d => xs('agenda', i => aktif(i) && i.tanggal === d).sort((a, b) => (a.jam || '99').localeCompare(b.jam || '99'));
const uangKeluar = f => xs('uang', i => i.data.arah !== 'masuk' && f(i)), jml = a => a.reduce((s, i) => s + i.data.jumlah, 0);
const catatLog = (kode, d) => xs('log', i => i.data.kode === kode && i.tanggal === d).reduce((s, i) => s + i.data.n, 0);
const program = () => xs('perubahan', aktif)[0];
const hariProgram = p => beda(ini(), p.data.mulai) + 1;
const cepat = () => S.st.cepat || [{ n: 'Kopi', i: 'kopi', k: 'Makan' }, { n: 'Bensin', i: 'bensin', k: 'Transport' }];
const lewat = () => { const l = S.st.lewat || {}; return { tgl: ini(), k: l.tgl === ini() ? l.k || [] : [], tunda: l.tgl === ini() ? l.tunda || {} : {}, abai: l.abai || {} }; };
const lewati = (k, abai) => { const l = lewat(); l.k.push(k); if (abai !== undefined) l.abai[abai] = (l.abai[abai] || 0) + 1; return setel('lewat', l); };

function kartu() {
  const m = menit(), l = lewat(), boleh = k => !l.k.includes(k) && !(l.tunda[k] > m), H = ini(), C = [];
  const tunda = k => ({ n: '10 menit lagi', f: () => { const x = lewat(); x.tunda[k] = m + 10; setel('lewat', x); } });
  acara(H).filter(a => a.jam && dJam(a.jam) - m <= 180 && dJam(a.jam) - m > -15).forEach(a => {
    const k = 'a' + a.id, s = dJam(a.jam) - m, belum = (a.data.siapkan || []).filter(x => !x.ok);
    C.push({ k, j: s <= 0 ? `${a.judul} sudah mulai` : `${a.judul} ${s < 60 ? s + ' menit lagi' : 'jam ' + a.jam}`, t: [a.data.tempat && 'Di ' + a.data.tempat + '.', belum.length ? 'Siapkan ' + belum.map(x => x.n).join(', ') + '.' : 'Cek barang bawaan sebelum berangkat.'].filter(Boolean).join(' '), b: [{ n: 'Sudah siap', u: 1, f: async () => { if (belum.length) await kirim([{ a: 'ubah', id: a.id, set: { data: { siapkan: a.data.siapkan.map(x => ({ ...x, ok: true })) } } }]); lewati(k); } }, tunda(k)] });
  });
  const wkt = m >= 450 && m < 660 ? ['sarapan', 300, 660] : m >= 750 && m < 960 ? ['makan siang', 660, 960] : m >= 1140 && m < 1290 ? ['makan malam', 1020, 1320] : null;
  if (wkt && (l.abai[wkt[0]] || 0) < 3) {
    const diWaktu = i => { const x = +i.dibuat.slice(11, 13) * 60; return i.data.kategori === 'Makan' && x >= wkt[1] - 30 && x < wkt[2]; }, lalu = uangKeluar(i => diWaktu(i) && i.tanggal < H).sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
    if (!uangKeluar(i => diWaktu(i) && i.tanggal === H).length) {
      const g = lalu.find(i => dow(i.tanggal) === dow(H)) || lalu[0], k = 'm' + wkt[0], N = wkt[0][0].toUpperCase() + wkt[0].slice(1);
      C.push({ k, j: `Tadi beli ${wkt[0]} di luar?`, t: g ? `Terakhir ${g.judul}, ${rp(g.data.jumlah)}.` : 'Kalau ya, tinggal pilih jumlahnya.', b: [g ? { n: 'Ya, sama', u: 1, f: async () => { await uang(g.judul, g.data.kategori, g.data.jumlah); lewati(k); } } : { n: 'Ya', u: 1, f: () => bukaJumlah({ judul: N, k: 'Makan', kartu: k }) }, ...(g ? [{ n: 'Beda jumlah', f: () => bukaJumlah({ judul: N, k: 'Makan', kartu: k }) }] : []), { n: 'Tidak', f: () => lewati(k, g ? undefined : wkt[0]) }] });
    }
  }
  if (m >= 1230 && S.st.malam?.tgl !== H) C.push({ k: 'malam', j: 'Cek malam sebentar?', t: 'Empat pertanyaan, tinggal ketuk. Besok kuaturkan.', b: [{ n: 'Mulai', u: 1, f: mulaiMalam }, tunda('malam')] });
  const p = program();
  if (p && !p.data.hari[H] && hariProgram(p) <= 14) C.push({ k: 'p', j: ukuran(p) + '?', t: `Hari ke-${hariProgram(p)} dari 14.`, b: [{ n: 'Sudah', u: 1, f: () => sudahProgram(p) }, { n: 'Nanti', f: () => { const x = lewat(); x.tunda.p = m + 120; setel('lewat', x); } }] });
  tugas().filter(t => t.tanggal && t.tanggal <= H).slice(0, 5).forEach(t => { const n = t.data.tunda || 0; C.push({ k: 't' + t.id, j: t.judul, t: t.tanggal < H ? `Lewat ${-beda(t.tanggal, H)} hari.${n >= 3 ? ' Sudah tiga kali mundur. Kerjakan 15 menit saja, atau hapus kalau memang tidak perlu.' : ''}` : 'Tenggatnya hari ini.', b: [{ n: 'Sudah selesai', u: 1, f: () => selesai(t) }, { n: 'Mulai 2 menit', f: () => { S.malas = { id: t.id }; pergi('malas'); } }, { n: 'Besok', f: () => mundur(t) }] }); });
  xs('tunggu', i => aktif(i) && i.tanggal && i.tanggal <= H).forEach(w => C.push({ k: 'w' + w.id, j: `${w.judul} sudah diterima?`, t: w.data.dari ? `Menunggu dari ${w.data.dari}.` : 'Saatnya ditanyakan lagi.', b: [{ n: 'Sudah', u: 1, f: () => selesai(w) }, { n: 'Belum, tanya lagi nanti', f: () => kirim([{ a: 'ubah', id: w.id, set: { tanggal: tambah(H, 3) } }], 'Kuingatkan lagi 3 hari lagi') }] }));
  tugas().filter(t => !t.tanggal && !t.data.nanti).slice(0, 3).forEach(t => C.push({ k: 'n' + t.id, j: `"${t.judul}" harus selesai kapan?`, t: 'Pilih yang paling dekat.', b: tenggat(t.id) }));
  return C.find(c => boleh(c.k));
}
const tenggat = id => [['Hari ini', ini()], ['Besok', tambah(ini(), 1)], ['Senin', senin()], ['Tidak ada tenggat', null]].map(([n, d], i) => ({ n, u: i === 1, f: async () => { S.obrol.forEach(o => { if (o.tanya?.id === id) o.tanya = null; }); await kirim([{ a: 'ubah', id, set: d ? { tanggal: d } : { data: { nanti: true } } }], d ? 'Tenggat: ' + namaT(d).toLowerCase() : 'Kusimpan di Boleh nanti'); } }));
const selesai = t => kirim([{ a: 'ubah', id: t.id, set: { status: 'selesai' } }], `Beres: ${t.judul}`);
const mundur = t => kirim([{ a: 'ubah', id: t.id, set: { tanggal: tambah(ini(), 1), data: { tunda: (t.data.tunda || 0) + 1 } } }], 'Dipindah ke besok');
const uang = (judul, k, jumlah) => kirim([{ a: 'buat', jenis: 'uang', judul, tanggal: ini(), data: { jumlah, arah: 'keluar', kategori: k } }], `${judul} ${rp(jumlah)} tercatat`);
const minum = (kode = 'air', n = 1) => { const b = xs('kebiasaan', i => i.data.kode === kode)[0]; return kirim([{ a: 'buat', jenis: 'log', judul: b ? b.judul : kode, tanggal: ini(), data: { kode, n } }], `${b ? b.judul : 'Kebiasaan'}: ${catatLog(kode, ini()) + n}${b ? ' dari ' + b.data.target + ' ' + b.data.satuan : ''}`); };
const ukuran = p => p.data.ukuran[p.data.kecil || 0];
const sudahProgram = p => kirim([{ a: 'ubah', id: p.id, set: { data: { hari: { ...p.data.hari, [ini()]: 1 } } } }, ...(p.data.kode ? [{ a: 'buat', jenis: 'log', judul: p.judul, tanggal: ini(), data: { kode: p.data.kode, n: 1 } }] : [])], `Hari ke-${hariProgram(p)} tercatat`);
async function kecilkanOtomatis() {
  const p = program(); if (!p) return; const n = hariProgram(p), k = p.data.kecil || 0;
  if (n > 2 && n <= 14 && k < p.data.ukuran.length - 1 && !p.data.hari[tambah(ini(), -1)] && !p.data.hari[tambah(ini(), -2)] && (!p.data.dikecilkan || beda(ini(), p.data.dikecilkan) > 2)) await kirim([{ a: 'ubah', id: p.id, set: { data: { kecil: k + 1, dikecilkan: ini() } } }], `Dua hari bolong, targetnya kukecilkan: ${p.data.ukuran[k + 1].toLowerCase()}`);
}
const longgar = d => { const t = xs('tugas', i => aktif(i) && i.tanggal && i.tanggal <= d && !i.data.untuk && !i.data.penting && !/klien/i.test(i.judul)); return t.length ? kirim(t.map(i => ({ a: 'ubah', id: i.id, set: { tanggal: d < senin() ? senin() : tambah(d, 1), data: { tunda: (i.data.tunda || 0) + 1 } } })), `${t.length} tugas dipindah. Janji ke orang lain tetap`) : pesan('Tidak ada yang perlu dipindah. Yang tersisa janji ke orang lain.'); };

// ---------- potongan tampilan
const F = []; const fn = f => F.push(f) - 1; // tombol dinamis
const tb = (b, k = '') => h`<button class="tb ${b.u ? 'u' : ''} ${k}" data-n="${fn(b.f)}">${b.n}</button>`;
const jamBesar = () => { const m = menit(), a = acara(ini()).filter(i => i.jam).map(i => [dJam(i.jam), i.data.selesai ? dJam(i.data.selesai) : dJam(i.jam) + 60]); let g = ''; for (let i = 0; i < 24; i++) { const x = r => { const t = (i * 15 + r - 90) * Math.PI / 180; return `${(50 + 44 * Math.cos(t)).toFixed(2)} ${(50 + 44 * Math.sin(t)).toFixed(2)}`; }; const w = a.some(([p, q]) => p < (i + 1) * 60 && q > i * 60) ? '#1897B5' : Math.floor(m / 60) === i ? '#F0B44C' : '#C6D5DF'; g += `<path d="M${x(3)}A44 44 0 0 1 ${x(12)}" stroke="${w}" stroke-width="3" stroke-linecap="round" fill="none"/>`; } return h`<div class="jam"><svg viewBox="0 0 100 100" aria-hidden="true">${new Aman(g)}</svg><div><b data-jam>${jamM(m)}</b><span>${HARI[dow(ini())]}, ${+ini().slice(8)} ${BLN[+ini().slice(5, 7) - 1]}</span></div></div>`; };
const barisT = t => h`<div class="baris"><button class="cek" data-f="selesai" data-a="${t.id}" aria-label="Tandai selesai: ${t.judul}">${ga('cek', 18)}</button><button class="tumbuh baris" data-f="edit" data-a="${t.id}"><span class="tumbuh"><span class="n">${t.judul}</span><span class="ket ${t.tanggal && t.tanggal < ini() ? 'telat' : ''}">${[t.tanggal ? (t.tanggal < ini() ? 'Lewat ' + -beda(t.tanggal, ini()) + ' hari' : namaT(t.tanggal)) : 'Tanpa tenggat', t.data.untuk, t.data.durasi && t.data.durasi + ' menit'].filter(Boolean).join(', ')}</span></span></button></div>`;
const barisI = (i, ikon, ket, kanan) => h`<button class="baris" data-f="edit" data-a="${i.id}">${ikon}<span class="tumbuh"><span class="n">${i.judul}</span><span class="ket">${ket}</span></span>${kanan ? h`<b>${kanan}</b>` : ''}</button>`;
const daftar = (j, isi, kosong, ka) => h`<section class="kartu"><div class="br"><h2 class="tumbuh">${j}</h2>${ka || ''}</div>${isi.length ? h`<div class="daftar">${isi}</div>` : h`<p class="ket" style="padding-top:8px">${kosong}</p>`}</section>`;
const tambahB = (j, d = '') => h`<button class="tb s" data-f="baru" data-a="${j}" data-d="${d}">${ga('tambah', 18)}Tambah</button>`;

// ---------- halaman
const V = {
  rumah() {
    const k = kartu(), mt = S.st.metode, lanjut = !k && [...acara(ini()).filter(a => a.jam && dJam(a.jam) > menit()), ...acara(tambah(ini(), 1))][0];
    const q = [...cepat().map((c, i) => [c.i, c.n + (c.j ? ' ' + (c.j / 1000).toLocaleString('id-ID') + 'rb' : ''), 'cepat', i]), ['air', 'Minum', 'minum', ''], ['koin', 'Uang lain', 'uangLain', ''], ['malas', 'Lagi malas', 'malas', '']];
    return h`<div class="beranda"><div class="atas kol">${jamBesar()}<div class="sisi kol r"><b class="tglk">${HARI[dow(ini())]}, ${+ini().slice(8)} ${BLN[+ini().slice(5, 7) - 1]}</b>${mt?.t ? h`<button class="ingat" data-f="ke" data-a="metode"><b>${mt.n}:</b> ${mt.t}</button>` : ''}${S.ai ? '' : h`<button class="tb s" data-f="ke" data-a="ai">${ga('ide', 18)}Sambungkan AI</button>`}</div></div>
${k ? h`<section class="gelap" aria-live="polite"><div class="kol r"><h2>${k.j}</h2><p>${k.t}</p></div><div class="br">${k.b.map(b => tb(b))}</div></section>` : h`<section class="kartu tengah" style="padding:22px">${ilus('kosong')}<h2>Tidak ada yang mendesak</h2><p class="ket">${lanjut ? `Berikutnya: ${lanjut.judul}, ${namaT(lanjut.tanggal).toLowerCase()}${lanjut.jam ? ' jam ' + lanjut.jam : ''}.` : 'Boleh istirahat, atau omong apa saja di atas.'}</p></section>`}
<div class="cepat">${q.map(([i, n, f, a]) => h`<button data-f="${f}" data-a="${a}">${ik(i)}${n}</button>`)}</div></div>`;
  },
  agenda() {
    const b = S.bulan ||= ini().slice(0, 7), d = S.hari ||= ini(), a = b + '-01', mulai = (dow(a) + 6) % 7, n = new Date(Date.UTC(+b.slice(0, 4), +b.slice(5), 0)).getUTCDate();
    const ada = new Set([...xs('agenda', aktif), ...xs('tugas', aktif)].map(i => i.tanggal)), T = tugas().filter(t => t.tanggal === d), A = acara(d);
    const nanti = xs('agenda', i => aktif(i) && i.tanggal > d).sort((p, q) => (p.tanggal + (p.jam || '')).localeCompare(q.tanggal + (q.jam || ''))).slice(0, 5);
    return h`<div class="grid2"><section class="kartu k"><div class="br"><h2 class="tumbuh">${BLN[+b.slice(5) - 1]} ${b.slice(0, 4)}</h2><button class="tb i s" data-f="bulan" data-a="-1" aria-label="Bulan sebelumnya">${ga('kiri')}</button><button class="tb i s" data-f="bulan" data-a="1" aria-label="Bulan berikutnya">${ga('kanan')}</button></div><div class="kal">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => h`<span>${x}</span>`)}${Array(mulai).fill(h`<span></span>`)}${Array.from({ length: n }, (_, i) => { const t = b + '-' + String(i + 1).padStart(2, '0'); return h`<button data-f="hari" data-a="${t}" aria-pressed="${t === d}" aria-label="${i + 1} ${BLN[+b.slice(5) - 1]}${ada.has(t) ? ', ada acara' : ''}" class="${ada.has(t) ? 'ada' : ''} ${t === ini() ? 'ini' : ''}">${i + 1}</button>`; })}</div></section>
<div class="kol" style="gap:18px">${daftar(namaT(d), [...A.map(i => barisI(i, ikAcara(i), [i.data.tempat, i.data.siapkan?.length && 'Siapkan ' + i.data.siapkan.map(x => x.n).join(', ')].filter(Boolean).join('. ') || 'Agenda', i.jam)), ...T.map(barisT)], 'Kosong. Hari yang bagus untuk istirahat.', tambahB('agenda', d))}${nanti.length ? daftar('Setelah itu', nanti.map(i => barisI(i, ikAcara(i), namaT(i.tanggal), i.jam)), '') : ''}</div></div>`;
  },
  kerja() {
    const t = tugas(), a = t.filter(x => x.tanggal || x.data.penting).slice(0, 3), s = t.filter(x => !a.includes(x)), w = xs('tunggu', aktif).sort((p, q) => (p.tanggal || '').localeCompare(q.tanggal || '')), m = tambah(ini(), -7), b = xs('tugas', x => x.status === 'selesai' && x.data.selesaiPada >= m);
    return h`<div class="lebar">${daftar('Kerjakan dulu', a.map(barisT), 'Belum ada tugas bertenggat.', tambahB('tugas'))}${daftar('Menunggu orang lain', w.map(i => barisI(i, ik('tunggu'), [i.data.dari, i.tanggal && 'Tanya lagi ' + namaT(i.tanggal, 1).toLowerCase()].filter(Boolean).join(', '))), 'Tidak ada yang ditunggu.', tambahB('tunggu'))}${s.length ? daftar('Sisanya', s.map(barisT), '') : ''}${b.length ? h`<section class="kartu"><div class="br"><h2 class="tumbuh">Selesai 7 hari ini</h2><b>${b.length}</b></div></section>` : ''}</div>`;
  },
  ide() {
    const c = S.cari.toLowerCase(), id = xs('ide', i => aktif(i) && (i.judul + ' ' + (i.data.isi || '')).toLowerCase().includes(c)).sort((a, b) => b.dibuat.localeCompare(a.dibuat));
    return h`<form data-form="ide" class="kartu k kertas"><textarea name="t" id="ide" aria-label="Tulis ide" maxlength="6000" placeholder="Tulis idemu sebebasnya. Tidak perlu rapi.">${S.ide}</textarea><div class="br"><span class="ket tumbuh">Disimpan apa adanya, tidak dikirim ke AI.</span><button type="button" class="tb i mik" data-f="bicara" data-a="#ide" aria-label="Bicara untuk ide">${ga('bicara')}</button><button class="tb u">Simpan ide</button></div></form>
${id.length > 5 || c ? h`<label class="l sempit">Cari ide<input class="isi" type="search" data-cari value="${S.cari}"></label>` : ''}${id.length ? h`<div class="lebar">${id.slice(0, 100).map(i => h`<button class="kartu baris" data-f="edit" data-a="${i.id}" style="align-items:flex-start">${ik('ide')}<span class="tumbuh"><span class="n">${i.judul}</span>${i.data.isi ? h`<span class="cuplik">${i.data.isi.startsWith(i.judul) ? i.data.isi.slice(i.judul.length).trim() : i.data.isi}</span>` : ''}<span class="ket">${namaT(i.dibuat.slice(0, 10), 1)}</span></span></button>`)}</div>` : h`<p class="ket">${c ? 'Tidak ketemu.' : 'Belum ada ide. Yang setengah jadi pun boleh.'}</p>`}`;
  },
  ai: () => h`<div class="sempit kol" style="gap:18px"><section class="${S.ai ? 'gelap' : 'kartu k'}"><h2>${S.ai ? 'AI sudah terpasang' : 'AI belum tersambung'}</h2><p>${S.ai ? 'Omongan dan tulisan di beranda dipahami AI, lalu dipilah.' : 'Catatan tetap dipilah dengan aturan sederhana. Supaya paham omongan bebas, pasang kuncinya sekali saja.'}</p>${S.ai ? h`<div class="br"><button class="tb u" data-f="tesAI">Tes sambungan</button></div>` : ''}${S.tes ? h`<p role="status"><b>${S.tes}</b></p>` : ''}</section>
${S.ai ? '' : h`<section class="kartu k"><h2>Cara memasang</h2><ol class="langkah"><li>Buka <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">halaman kunci Google AI Studio</a>, masuk dengan akun Google.</li><li>Klik <b>Create API key</b>, lalu salin kuncinya.</li><li>Di Cloudflare, buka <b>manager-ayek</b>, lalu <b>Settings</b>.</li><li>Di Variables and secrets klik <b>Add variable</b>, pilih tipe <b>Secret</b>.</li><li>Nama: <b>GEMINI_API_KEY</b>. Nilai: tempel kuncinya. Klik <b>Deploy</b>.</li><li>Muat ulang aplikasi ini, lalu klik <b>Tes sambungan</b>.</li></ol></section>`}
<section class="kartu k"><h2>Yang dikirim ke Google</h2><p>Tulisan atau omonganmu, daftar agenda dan tugas yang masih aktif, serta data yang kamu tanyakan. Di paket gratis, Google boleh memakainya untuk memperbaiki produknya.</p><p>Tulisan yang menyebut kata sandi, PIN, atau OTP tidak dikirim. Nama klien disamarkan kalau sudah diisi di Setelan. Kolom Ide disimpan tanpa AI, tapi ide dan catatan yang cocok ikut dikirim saat kamu menanyakannya.</p><button class="tb s" style="align-self:flex-start" data-f="ke" data-a="setelan">Isi nama yang disamarkan</button></section></div>`,
  ubah() {
    const p = program();
    if (!p) return h`<div class="sempit kol" style="gap:18px"><p>Pilih satu saja, dijalankan 14 hari. Yang berikutnya baru dibuka setelah ini.</p><div class="kol">${PROGRAM.map((x, i) => h`<button class="kartu baris" data-f="program" data-a="${i}">${ik(x.i)}<span class="tumbuh"><span class="n">${x.u[0]}</span><span class="ket">Kalau berat: ${x.u[1].toLowerCase()}</span></span></button>`)}</div><form data-form="program" class="kartu k"><label class="l">Atau tulis sendiri<input class="isi" name="n" maxlength="100" placeholder="Baca 5 halaman sebelum tidur" required></label><button class="tb u b">Mulai 14 hari</button></form></div>`;
    const n = hariProgram(p), H = p.data.hari, jumlah = Object.keys(H).length;
    if (n > 14) return h`<div class="sempit kol" style="gap:18px"><section class="gelap tengah">${ilus('puncak')}<h2>14 hari selesai</h2><p>${jumlah} dari 14 hari dijalankan. ${jumlah >= 10 ? 'Ini sudah mulai jadi kebiasaan.' : 'Belum mulus, dan itu biasa. Ulangi dengan ukuran yang lebih kecil.'}</p><div class="br" style="width:100%">${jumlah >= 10 ? h`<button class="tb u" data-f="programSelesai">Pilih perubahan berikutnya</button>` : h`<button class="tb u" data-f="programUlang">Ulangi lebih kecil</button><button class="tb" data-f="programSelesai">Ganti yang lain</button>`}</div></section></div>`;
    const ok = H[ini()];
    return h`<div class="grid2"><section class="gelap"><div class="kol r"><h2>${ukuran(p)}</h2><p>${ok ? `Hari ke-${n} selesai.` : `Hari ke-${n} dari 14.`} Bolong tidak menghapus apa pun.</p></div><div class="h14">${Array.from({ length: 14 }, (_, i) => { const t = tambah(p.data.mulai, i), y = H[t]; return h`<span role="img" class="${y ? 'ya' : t === ini() ? 'kini' : ''}" aria-label="Hari ${i + 1}${y ? ', selesai' : t < ini() ? ', bolong' : t === ini() ? ', hari ini' : ', belum'}">${!y && t < ini() ? '–' : i + 1}</span>`; })}</div><button class="tb u b" data-f="sudahP" ${ok ? h`disabled` : ''}>${ok ? 'Sudah untuk hari ini' : 'Sudah kulakukan'}</button></section>
<div class="kol" style="gap:18px"><section class="kartu k"><h2>Kalau terasa berat, kecilkan</h2><div class="br">${p.data.ukuran.map((u, i) => h`<button class="pil" data-f="kecil" data-a="${i}" aria-pressed="${i === (p.data.kecil || 0)}">${u}</button>`)}</div></section>${bukti()}<button class="tb s" style="align-self:flex-start" data-f="programSelesai">Ganti perubahan</button></div></div>`;
  },
  uang() {
    const b = ini().slice(0, 7), K = uangKeluar(i => i.tanggal?.startsWith(b)), M = xs('uang', i => i.data.arah === 'masuk' && i.tanggal?.startsWith(b)), hk = jml(K.filter(i => i.tanggal === ini())), batas = S.st.batasBulan, akhir = new Date(Date.UTC(+b.slice(0, 4), +b.slice(5), 0)).getUTCDate(), sisa = akhir - +ini().slice(8) + 1, aman = batas ? Math.floor((batas - jml(K) + hk) / sisa) - hk : 0;
    const kat = {}; K.forEach(i => kat[i.data.kategori || 'Lainnya'] = (kat[i.data.kategori || 'Lainnya'] || 0) + i.data.jumlah); const ks = Object.entries(kat).sort((p, q) => q[1] - p[1]), mx = ks[0]?.[1] || 1;
    const semua = [...K, ...M].sort((p, q) => (q.tanggal + q.dibuat).localeCompare(p.tanggal + p.dibuat)).slice(0, 25);
    return h`${batas ? h`<button class="gelap" data-f="batas" style="text-align:left;gap:4px"><span class="ket">${aman >= 0 ? 'Aman dipakai hari ini' : 'Sudah lewat dari jatah hari ini'}</span><b style="font-size:40px;letter-spacing:-1px;line-height:1.15">${rp(Math.abs(aman))}</b><span class="ket">Sisa bulan ini ${rp(batas - jml(K))} untuk ${sisa} hari. Ketuk untuk mengubah batas.</span></button>` : h`<form data-form="batas" class="kartu k"><h2>Berapa batas pengeluaran sebulan?</h2><p class="ket">Dari sini kuhitung angka yang aman dipakai tiap hari.</p><div class="br"><input class="isi tumbuh" name="n" inputmode="numeric" placeholder="3.000.000" aria-label="Batas sebulan" required style="width:auto"><button class="tb u">Simpan</button></div></form>`}
<div class="grid2">${daftar('Terakhir', semua.map(i => barisI(i, ikUang(i), `${namaT(i.tanggal, 1)}, ${i.data.kategori || 'Lainnya'}`, (i.data.arah === 'masuk' ? '+' : '') + rp(i.data.jumlah))), 'Belum ada catatan bulan ini.', tambahB('uang'))}<section class="kartu k"><h2>Bulan ini</h2><div class="br"><span class="tumbuh">Keluar</span><b>${rp(jml(K))}</b></div><div class="br"><span class="tumbuh">Masuk</span><b>${rp(jml(M))}</b></div>${ks.slice(0, 6).map(([n, v]) => h`<div class="kol r"><div class="br"><span class="tumbuh ket">${n}</span><span class="ket">${rp(v)}</span></div><div class="rel"><i style="width:${Math.round(v / mx * 100)}%"></i></div></div>`)}</section></div>`;
  },
  semua: () => h`<div class="lebar">${[['Sedang berjalan', [['kerja', 'kerja', 'Kerjaan', 'Tugas dan yang ditunggu'], ['ide', 'ide', 'Ide', 'Tulis bebas, simpan dulu'], ['uang', 'uang', 'Uang', 'Batas harian dan catatan'], ['biasa', 'air', 'Kebiasaan', 'Minum, jeda mata, gerak, shalat'], ['catatan', 'catatan', 'Catatan dan tautan', 'Semua yang pernah ditulis']]], ['Evaluasi', [['malam', 'malam', 'Cek malam', 'Empat pertanyaan, tinggal ketuk'], ['berkas', 'berkas', 'Unduh dan unggah', 'Bahas di Claude, masukkan hasilnya']]], ['Alat', [['pengingat', 'mata', 'Pengingat berulang', 'Mata, minum, dan buatan sendiri'], ['metode', 'ide', 'Metode', '20:80, Atomic Habits, Kaizen, Ikigai']]], ['Pengaturan', [['ai', 'rapat', 'AI asisten', S.ai ? 'Sudah terpasang' : 'Belum tersambung'], ['gambar', 'semua', 'Gambar dan watermark', 'Ganti ikon, ilustrasi, dan latar'], ['setelan', 'klien', 'Setelan', 'Nama klien, huruf, tombol cepat, keluar']]]].map(([g, x]) => daftar(g, x.map(([k, i, n, t]) => h`<button class="baris" data-f="${k === 'malam' ? 'cekMalam' : 'ke'}" data-a="${k}">${ik(i)}<span class="tumbuh"><span class="n">${n}</span><span class="ket">${t}</span></span></button>`), ''))}</div>`,
  biasa: () => h`<div class="lebar">${xs('kebiasaan', aktif).map(b => { const n = catatLog(b.data.kode, ini()); return h`<section class="kartu k"><div class="baris">${ik({ air: 'air', mata: 'mata', gerak: 'gerak', shalat: 'shalat' }[b.data.kode] || 'ubah')}<button class="tumbuh" style="text-align:left" data-f="edit" data-a="${b.id}"><span class="n" style="font-weight:700">${b.judul}</span><span class="ket">${n} dari ${b.data.target} ${b.data.satuan}</span></button><button class="tb i u" data-f="minum" data-a="${b.data.kode}" aria-label="Tambah ${b.judul}">${ga('tambah')}</button></div><div class="rel"><i style="width:${Math.min(100, n / b.data.target * 100)}%"></i></div><div class="br" style="gap:6px;flex-wrap:nowrap">${Array.from({ length: 7 }, (_, i) => { const d = tambah(ini(), i - 6), v = catatLog(b.data.kode, d), y = v >= b.data.target; return h`<span role="img" aria-label="${HARI[dow(d)]}: ${v}" style="flex:1;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;${y ? 'background:var(--teal);color:#fff' : v ? 'background:#BDE7EE' : 'background:#E3EBF0'}">${HARI[dow(d)][0]}</span>`; })}</div></section>`; })}</div><div>${tambahB('kebiasaan')}</div>`,
  catatan() {
    const c = S.cari.toLowerCase(), cocok = i => (i.judul + ' ' + (i.data.url || '')).toLowerCase().includes(c), u = (a, b) => b.dibuat.localeCompare(a.dibuat), T = xs('tautan', cocok).sort(u), N = xs('catatan', cocok).sort(u), M = xs('masuk', cocok).sort(u).slice(0, 30);
    return h`<label class="l sempit">Cari<input class="isi" type="search" data-cari value="${S.cari}" placeholder="misalnya: filter air"></label><div class="lebar">${daftar('Catatan', N.slice(0, 60).map(i => barisI(i, ik(i.data.badan ? 'tidur' : 'catatan'), namaT(i.dibuat.slice(0, 10), 1))), c ? 'Tidak ketemu.' : 'Belum ada.')}${daftar('Tautan', T.slice(0, 60).map(i => h`<div class="baris"><a class="tumbuh baris" style="color:inherit;text-decoration:none" href="${i.data.url}" target="_blank" rel="noopener noreferrer">${ik('tautan')}<span class="tumbuh"><span class="n">${i.judul}</span><span class="ket" style="overflow-wrap:anywhere">${i.data.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)}</span></span></a><button class="tb s" data-f="edit" data-a="${i.id}">Ubah</button></div>`), c ? 'Tidak ketemu.' : 'Tempel tautan di kolom tulis, nanti masuk ke sini.')}${daftar('Tulisan asli', M.map(i => h`<div class="kol r"><span style="font-family:var(--huruf);font-size:18px;overflow-wrap:anywhere">${i.judul}</span><span class="ket">${namaT(i.dibuat.slice(0, 10), 1)}, ${i.dibuat.slice(11, 16).replace(':', '.')}</span></div>`), 'Belum ada.')}</div>`;
  },
  obrol: () => h`<div class="sempit kol" style="gap:24px">${S.obrol.length ? S.obrol.map((o, n) => { const X = o.id.map(id => S.I.get(id)).filter(Boolean); return h`<div class="kol"><p class="balon">${o.teks}</p>${o.tunggu ? h`<p role="status" class="ket">Sebentar, kupahami dulu…</p>` : h`<p class="jawab">${o.balas || (X.length > 1 ? `Beres. Kupisahkan jadi ${X.length}:` : X.length ? 'Beres, sudah kucatat:' : 'Sudah dibatalkan.')}</p>${SEBAB[o.ai] ? h`<p class="ket">${SEBAB[o.ai]}</p>` : ''}${X.map(i => h`<button class="kartu baris" data-f="edit" data-a="${i.id}" style="padding:12px 14px"><span class="tumbuh"><span class="n">${i.judul}</span><span class="ket">${o.ubah?.includes(i.id) ? (i.status === 'selesai' ? 'Ditandai selesai' : 'Diubah. ' + ketI(i)) : ketI(i)}</span></span><span class="tag ${i.jenis}">${NJ[i.jenis]}</span></button>`)}${X.length && o.balik?.length ? h`<button class="tb s" style="align-self:flex-start" data-f="urungObrol" data-a="${n}">Salah, batalkan ${X.length > 1 ? 'semuanya' : ''}</button>` : ''}${o.tanya && aktif(S.I.get(o.tanya.id) || {}) ? h`<p>${o.tanya.teks}</p><div class="br">${tenggat(o.tanya.id).map(b => tb({ ...b, u: 0 }))}</div>` : ''}`}</div>`; }) : h`<p class="ket">Omong atau tulis apa saja di bawah, nanti kupilah.</p>`}</div>`,
  malas() {
    const T = tugas(), m = S.malas ||= {}, R = m.ringan ? [...T].sort((a, b) => (a.data.durasi || 30) - (b.data.durasi || 30) || skor(b) - skor(a)) : T, t = S.I.get(m.id) || R[(m.i || 0) % (R.length || 1)];
    if (!t) return h`<section class="kartu tengah sempit">${ilus('malas') || ilus('kosong')}<h2>Tidak ada tugas yang menunggu</h2><p class="ket">Istirahat saja dulu.</p></section>`;
    m.kini = t.id;
    const j = m.sampai, hb = m.habis;
    return h`<div class="sempit kol" style="gap:18px">${ilus('malas')}<div class="kol r"><h2 style="font-size:24px">${hb ? 'Sudah mulai, itu bagian tersulitnya' : 'Tidak apa-apa. Mulai dari yang kecil.'}</h2><p>${hb ? 'Mau lanjut sebentar atau cukup dulu?' : 'Setelah dua menit, boleh berhenti.'}</p></div><section class="gelap"><p>Dari: ${t.judul}</p><h2>${t.data.langkah || 'Buka berkas atau alatnya, lihat satu bagian saja'}</h2><b data-malas style="font-size:68px;line-height:1;letter-spacing:-2px;font-variant-numeric:tabular-nums">${detik(j ? Math.max(0, (j - Date.now()) / 1000) : 120)}</b><div class="br"><button class="tb u" data-f="malasJalan">${j ? 'Berhenti' : hb ? 'Lanjut 10 menit' : 'Mulai 2 menit'}</button>${hb || j ? h`<button class="tb" data-f="malasSelesai" data-a="${t.id}">Tugasnya selesai</button>` : ''}</div></section>${j ? '' : h`<button class="tb b" data-f="malasGanti">Cari yang lebih ringan</button><section class="kartu k"><h2>Hari ini benar-benar capek?</h2><p>Yang bisa ditunda kupindah ke Senin. Janji ke orang lain tetap di tempatnya.</p><button class="tb" data-f="longgar">Longgarkan hari ini</button></section>`}</div>`;
  },
  malam() {
    const q = S.malam ||= { n: 0 }, B = tambah(ini(), 1), gr = h`<div class="garis" role="img" aria-label="Pertanyaan ${Math.min(q.n + 1, 4)} dari 4">${[0, 1, 2, 3].map(i => h`<i class="${i < q.n || i === q.n ? 'ya' : ''}"></i>`)}</div>`, lj = () => { q.n++; gambar(1); };
    const hal = (j, t, b, x = '') => h`<div class="sempit kol" style="flex:1 0 auto;gap:20px">${gr}<div class="kol r" style="margin:auto 0"><h2 style="font-size:27px">${j}</h2><p style="font-size:17px">${t}</p></div>${x}<div class="kol">${b.map(y => tb({ ...y, u: 0 }, 'b'))}</div></div>`;
    if (q.n === 0) { const hk = uangKeluar(i => i.tanggal === ini()), nm = {}; uangKeluar(i => i.tanggal < ini()).forEach(i => { const k = i.judul + '|' + i.data.jumlah; nm[k] = nm[k] || { n: 0, i }; nm[k].n++; }); const sr = Object.values(nm).filter(x => x.n > 1 && !hk.some(y => y.judul === x.i.judul)).sort((a, b) => b.n - a.n).slice(0, 2);
      return hal(hk.length ? 'Hari ini keluar uang lagi?' : 'Hari ini keluar uang?', `Yang sudah tercatat: ${rp(jml(hk))}.`, [...sr.map(x => ({ n: `${x.i.judul} ${rp(x.i.data.jumlah)}`, f: () => uang(x.i.judul, x.i.data.kategori, x.i.data.jumlah) })), { n: 'Ada, pilih jumlah', f: () => bukaJumlah({ judul: 'Pengeluaran', k: 'Lainnya' }) }, { n: 'Tidak ada lagi', f: lj }]); }
    if (q.n === 1) return hal('Ada janji baru hari ini?', 'Dari rapat, pelatihan, atau obrolan tadi.', [{ n: 'Tidak ada', f: lj }], h`<form data-form="janji" class="kol"><textarea class="isi" name="t" aria-label="Janji baru" style="font-family:var(--huruf);font-size:19px" maxlength="2000" placeholder="Kirim penawaran ke Klien C hari Rabu" required></textarea><button class="tb u b">Catat janjinya</button></form>`);
    if (q.n === 2) return hal('Badannya gimana?', 'Supaya besok tidak kupadatkan.', [['Segar', 0], ['Biasa saja', 0], ['Capek', 1]].map(([n, c]) => ({ n, f: async () => { q.capek = c; if (await kirim([{ a: 'buat', jenis: 'catatan', judul: 'Badan: ' + n.toLowerCase(), data: { badan: true } }])) lj(); } })));
    if (q.n === 3) { const T = tugas().slice(0, 3), pilih = t => async () => { if (await kirim([{ a: 'ubah', id: t.id, set: { data: { utama: B } } }])) { q.pilih = t.id; await tutupMalam(); } }; return hal('Besok mulai dari mana?', T.length ? 'Kerjakan sebelum membuka pesan.' : 'Belum ada tugas yang menunggu.', T.length ? [...T.map(t => ({ n: t.judul, f: pilih(t) })), { n: 'Terserah manager', f: pilih(T[0]) }] : [{ n: 'Selesai', f: tutupMalam }]); }
    const A = acara(B), p = S.I.get(q.pilih), berat = xs('tugas', i => aktif(i) && i.tanggal === B && !i.data.untuk && !i.data.penting && i.id !== q.pilih).length;
    return h`<div class="sempit kol" style="gap:18px">${ilus('malam')}<div class="kol r"><h2 style="font-size:27px">Selesai. Besok sudah kuatur.</h2><p>${q.capek && berat ? 'Badan capek, jadi sebagian tugas besok bisa dilonggarkan.' : 'Sisanya tidak perlu diingat malam ini.'}</p></div>${daftar('Besok', [...(p ? [barisI(p, ik('tugas'), 'Dikerjakan pertama')] : []), ...A.map(i => barisI(i, ikAcara(i), i.data.siapkan?.length ? 'Siapkan ' + i.data.siapkan.map(x => x.n).join(', ') : 'Agenda', i.jam))], 'Tidak ada jadwal.')}${q.capek && berat ? h`<button class="tb b" data-f="longgarBesok">Longgarkan ${berat} tugas besok</button>` : ''}<button class="tb u b" data-f="ke" data-a="rumah">Tutup, selamat istirahat</button></div>`;
  },
  berkas() {
    const B = [['agenda', 'Agenda'], ['tugas', 'Tugas'], ['tunggu', 'Menunggu'], ['uang', 'Uang'], ['kebiasaan', 'Kebiasaan'], ['ide', 'Ide'], ['catatan', 'Catatan']], u = S.impor;
    return h`<div class="grid2"><section class="kartu k"><h2>Unduh untuk dibahas di Claude</h2><div class="br">${B.map(([k, n]) => h`<button class="pil" data-f="bagian" data-a="${k}" aria-pressed="${S.bag.includes(k)}">${n}</button>`)}</div><div class="br">${[[7, '7 hari'], [30, '30 hari'], [0, 'Semua']].map(([k, n]) => h`<button class="pil" data-f="rentang" data-a="${k}" aria-pressed="${S.rentang === k}">${n}</button>`)}</div>${S.bag.length ? h`<a class="tb u" href="/api/unduh?bagian=${S.bag.join(',')}&hari=${S.rentang}" download>${ga('unduh', 20)}Unduh ${S.bag.length} bagian (.md)</a>` : h`<p class="ket">Pilih minimal satu bagian.</p>`}</section>
<section class="kartu k"><h2>Unggah ringkasan dari Claude</h2>${u ? h`<b>${u.judul || 'Ringkasan'}</b>${u.baris.length ? h`<div class="daftar">${u.baris.map(b => h`<div class="br"><span class="tumbuh"><span style="font-weight:600">${b.nama}</span><br><span class="ket">${b.ket}</span></span><span class="tag">${b.bag[0] + b.bag.slice(1).toLowerCase()}</span></div>`)}</div>` : ''}${u.metode ? h`<p>Metode: ${u.metode.n}, ${u.metode.t}</p>` : ''}${u.masalah.map(m => h`<p class="telat" style="font-size:14px">${m}</p>`)}${u.belumJelas.length ? h`<div class="kol r"><b>Belum jelas</b>${u.belumJelas.map(b => h`<p class="ket">${b}</p>`)}</div>` : ''}${u.lewat ? h`<p class="ket">${u.lewat} baris tidak berubah, jadi dilewati.</p>` : ''}<div class="br">${u.jumlah || u.metode ? h`<button class="tb u" data-f="imporYa">Masukkan semua</button>` : ''}<button class="tb" data-f="imporBatal">${u.jumlah ? 'Batal' : 'Tutup'}</button></div>` : h`<p class="ket">Berkas .md yang dibuat dengan guidebook. Isinya diperlihatkan dulu sebelum disimpan.</p><button class="tb" data-f="pilih" data-a="md">${ga('unggah', 20)}Pilih berkas</button>`}</section>
<section class="kartu k"><h2>Cadangan lengkap</h2><p class="ket">Simpan di Google Drive seminggu sekali. Gambar tidak ikut.</p><div class="br"><a class="tb" href="/api/cadangan" download>${ga('unduh', 20)}Unduh cadangan</a><button class="tb" data-f="pilih" data-a="json">Pulihkan</button></div></section></div>`;
  },
  gambar: () => h`<section class="kartu k"><h2>Watermark</h2>${WM.map(([k, n]) => h`<div class="kol r"><b>${n}</b><div class="br">${S.gb['wm-' + k] ? h`<span class="ket">Memakai gambarmu.</span>` : LATAR.map(([a, t]) => h`<button class="pil" data-f="latar" data-a="${k}-${a}" aria-pressed="${latar(k) === a}">${t}</button>`)}<button class="tb s" data-f="pilih" data-a="wm-${k}" aria-label="Unggah ${n}">${ga('gambar', 18)}Unggah</button>${S.gb['wm-' + k] ? h`<button class="tb i s m" data-f="gambarHapus" data-a="wm-${k}" aria-label="Hapus ${n}">${ga('hapus', 20)}</button>` : ''}</div></div>`)}<label class="l"><span>Ketebalan: <span data-wmn>${S.st.watermark ?? 10}%</span></span><input type="range" min="2" max="40" value="${S.st.watermark ?? 10}" data-wm></label></section>
${LEMBAR.map((L, n) => h`<section class="kartu k"><div class="br"><h2 class="tumbuh">${L.n}</h2><button class="tb u" data-f="pilih" data-a="lembar-${n}">${ga('gambar', 20)}Unggah lembar</button></div><div class="slot">${L.s.map(([k, t]) => h`<button data-f="pilih" data-a="ikon-${k}" aria-label="Ganti ikon ${t}">${ik(k)}${t}</button>`)}</div></section>`)}
<section class="kartu k"><h2>Ilustrasi</h2><div class="daftar">${ILUS.map(([k, n]) => h`<div class="br">${ada('ilus-' + k) ? h`<img src="${src('ilus-' + k)}" alt="" style="width:64px;height:64px;object-fit:contain">` : ''}<b class="tumbuh">${n}</b><button class="tb s" data-f="pilih" data-a="ilus-${k}">Ganti</button>${S.gb['ilus-' + k] ? h`<button class="tb i s m" data-f="gambarHapus" data-a="ilus-${k}" aria-label="Hapus ${n}">${ga('hapus', 20)}</button>` : ''}</div>`)}</div></section><p class="ket">Ketuk satu ikon untuk mengganti ikon itu saja. Latar merah muda dihapus otomatis di perangkat ini.</p>`,
  metode() {
    const M = METODE[S.met], isi = S.st.metode?.n === S.met ? S.st.metode.isi || [] : [];
    return h`<div class="sempit kol" style="gap:18px"><p>Pilih satu metode, isi, lalu pasang di beranda. Cukup satu yang aktif supaya benar-benar dijalankan.</p><div class="br">${Object.keys(METODE).map(n => h`<button class="pil" data-f="met" data-a="${n}" aria-pressed="${n === S.met}">${n}</button>`)}</div><form data-form="metode" class="kartu k"><p>${M.arti}</p>${M.q.map(([t, c], i) => h`<label class="l">${t}<input class="isi" name="q${i}" maxlength="150" value="${isi[i] || ''}"></label><div class="br">${c.map(x => h`<button type="button" class="pil" data-f="contoh" data-a="q${i}">${x}</button>`)}</div>`)}<button class="tb u b">Pasang di beranda</button></form></div>`;
  },
  pengingat() {
    const T = timer(), J = lokal.ambil('timer', {});
    return h`<div class="sempit kol" style="gap:18px">${T.map(t => { const j = J[t.id]; return h`<section class="${j ? 'gelap' : 'kartu k'}"><div class="br"><h2 class="tumbuh" style="font-size:18px">${t.n}</h2>${j ? h`<b data-t="${t.id}" style="font-size:34px;line-height:1;font-variant-numeric:tabular-nums">${detik(Math.max(0, (j - Date.now()) / 1000))}</b>` : ''}</div><div class="br"><button class="tb i" data-f="tMenit" data-a="${t.id}" data-d="-5" aria-label="Kurangi 5 menit">−</button><span class="tumbuh ${j ? '' : 'ket'}" style="text-align:center">Tiap ${t.m} menit</span><button class="tb i" data-f="tMenit" data-a="${t.id}" data-d="5" aria-label="Tambah 5 menit">+</button><button class="tb u" data-f="tGanti" data-a="${t.id}">${j ? 'Hentikan' : 'Mulai'}</button>${t.id > 3 ? h`<button class="tb i m" data-f="tHapus" data-a="${t.id}" aria-label="Hapus ${t.n}">${ga('hapus', 20)}</button>` : ''}</div></section>`; })}<form data-form="timer" class="kartu k"><h2>Buat pengingat lain</h2><label class="l">Untuk apa<input class="isi" name="n" maxlength="60" placeholder="Rapikan postur" required></label><label class="l">Tiap berapa menit<input class="isi" name="m" type="number" min="5" max="480" value="45" required></label><button class="tb">Tambah pengingat</button></form><p class="ket">Berbunyi selama aplikasi terbuka. Pengingat saat aplikasi ditutup menyusul di tahap 2.</p></div>`;
  },
  setelan: () => h`<div class="lebar"><form data-form="klien" class="kartu k"><h2>Nama yang disamarkan</h2><p class="ket">Nama di sini diganti kode sebelum catatan dikirim ke AI Google.</p><textarea class="isi" name="t" aria-label="Nama klien, satu nama per baris" placeholder="Satu nama per baris">${(S.st.klien || []).join('\n')}</textarea><button class="tb u">Simpan nama</button></form>
<form data-form="cepat" class="kartu k"><h2>Tombol cepat</h2>${cepat().map((c, i) => h`<div class="br" style="flex-wrap:nowrap">${ik(c.i)}<input class="isi" name="n${i}" value="${c.n}" maxlength="14" aria-label="Nama tombol ${i + 1}"><input class="isi" name="j${i}" value="${c.j ? c.j.toLocaleString('id-ID') : ''}" inputmode="numeric" placeholder="18.000" aria-label="Harga biasa tombol ${i + 1}"></div>`)}<button class="tb u">Simpan tombol</button></form>
<section class="kartu k"><h2>Huruf catatan</h2>${Object.entries(HURUF).map(([n, f]) => h`<button class="pil" style="min-height:56px;font:19px ${f}" data-f="huruf" data-a="${n}" aria-pressed="${(S.st.huruf || 'Tulisan tangan') === n}">${n}: besok jam 9 pelatihan</button>`)}</section>
<section class="kartu k"><h2>Akun</h2><button class="tb" data-f="ulangAwal">Pilih lagi yang paling merepotkan</button><button class="tb m" data-f="keluar">Keluar</button></section></div>`,
  awal: () => h`<div class="sempit kol" style="flex:1 0 auto;gap:20px">${S.awalJadi ? ilus('masuk') : ''}<div class="kol r"><h2 style="font-size:28px">${S.awalJadi ? 'Beres. Ini yang kujalankan.' : 'Apa yang paling merepotkan sekarang?'}</h2><p style="font-size:17px">${S.awalJadi ? 'Yang lain menyusul kalau sudah terbiasa.' : 'Pilih satu atau dua, sisanya kuatur.'}</p></div>${S.awalJadi ? h`<section class="kartu daftar">${S.awal.map(i => h`<div><b>${MASALAH[i][1]}</b><br><span class="ket">${MASALAH[i][2]}</span></div>`)}</section>` : h`<div class="kol">${MASALAH.map((m, i) => h`<button class="pil" style="min-height:58px;font-size:16px;text-align:left;padding:8px 18px" data-f="pilihAwal" data-a="${i}" aria-pressed="${S.awal.includes(i)}">${m[0]}</button>`)}</div>`}<button class="tb u b" style="margin-top:auto" data-f="awalLanjut">${S.awalJadi ? 'Mulai pakai' : 'Atur untukku'}</button></div>`
};
const SEBAB = { kunci: 'AI menolak kuncinya, jadi kupilah dengan aturan sederhana. Cek di Semua, AI asisten.', kuota: 'Jatah gratis AI sedang habis, jadi kupilah dengan aturan sederhana.', lain: 'AI sedang tidak menjawab, jadi kupilah dengan aturan sederhana.', rahasia: 'Ada kata sandi atau PIN di sini, jadi tidak kukirim ke AI.' };
const NJ = { uang: 'Uang', agenda: 'Agenda', tugas: 'Tugas', log: 'Kebiasaan', catatan: 'Catatan', tautan: 'Tautan', ide: 'Ide', tunggu: 'Menunggu', kebiasaan: 'Kebiasaan' };
const ketI = i => i.jenis === 'uang' ? `${i.data.arah === 'masuk' ? 'Masuk ' : ''}${rp(i.data.jumlah)}, ${i.data.kategori}` : i.jenis === 'log' ? `Ditambah ${i.data.n}` : i.jenis === 'agenda' ? `${namaT(i.tanggal)}${i.jam ? ', ' + i.jam : ''}` : i.jenis === 'tugas' ? (i.tanggal ? 'Tenggat ' + namaT(i.tanggal).toLowerCase() : 'Belum ada tenggat') : i.jenis === 'tunggu' ? `${i.data.dari ? 'Dari ' + i.data.dari + ', ' : ''}kutanyakan ${namaT(i.tanggal).toLowerCase()}` : i.jenis === 'tautan' ? 'Tautan disimpan' : i.jenis === 'ide' ? 'Masuk kolom Ide' : 'Bisa dicari kapan saja';
function bukti() {
  const u = xs('masuk').concat(xs('uang')).map(i => i.dibuat.slice(0, 10)).sort()[0];
  if (!u || beda(ini(), u) < 13) return h`<section class="kartu k"><h2>Yang sudah berubah</h2><p class="ket">Buktinya muncul setelah dua minggu dipakai, supaya angkanya tidak menipu.</p></section>`;
  const hr = (a, b) => new Set(xs('uang', i => i.tanggal >= a && i.tanggal <= b).map(i => i.tanggal)).size;
  return daftar('Yang sudah berubah', [h`<div><b>Pengeluaran tercatat</b><br><span class="ket">Minggu pertama ${hr(u, tambah(u, 6))} dari 7 hari, minggu ini ${hr(tambah(ini(), -6), ini())} dari 7 hari</span></div>`], '');
}
const HURUF = { 'Tulisan tangan': 'Kalam,cursive', 'Bulat': 'Nunito,sans-serif', 'Buku': 'Lora,serif' };
const MASALAH = [['Uang keluar tidak tercatat', 'Pengeluaran kutanyakan di jam makan dan malam hari', 'Tinggal ketuk jumlahnya'], ['Kerjaan menumpuk', 'Tiga pekerjaan saja di Kerjakan dulu', 'Sisanya kusimpan di bawahnya'], ['Lupa janji dan acara', 'Kartu persiapan muncul 3 jam sebelum acara', 'Lengkap dengan barang yang dibawa'], ['Kelamaan menatap layar', 'Jeda mata tiap 30 menit', 'Langsung kunyalakan sekarang'], ['Badan kurang terurus', 'Segelas air setelah shalat', 'Satu kebiasaan dulu selama 14 hari']];
const PROGRAM = [{ i: 'air', k: 'air', u: ['Minum segelas setelah shalat', 'Minum tiga teguk setelah shalat', 'Taruh gelas berisi air di meja'] }, { i: 'mata', k: 'mata', u: ['Jeda layar tiap 30 menit', 'Jeda layar dua kali sehari', 'Lihat jauh 20 detik sekali sehari'] }, { i: 'gerak', k: 'gerak', u: ['Jalan kaki 10 menit', 'Jalan kaki 3 menit', 'Pakai sepatu, keluar pintu'] }, { i: 'tidur', u: ['Tidur sebelum jam 23.00', 'Taruh HP jam 22.30', 'Matikan lampu kamar jam 23.00'] }, { i: 'koin', u: ['Catat semua uang keluar', 'Catat satu pengeluaran', 'Buka aplikasi sekali'] }];
const METODE = { '20:80': { arti: 'Sebagian kecil pekerjaan biasanya memberi sebagian besar hasil. Kerjakan itu dulu, saat tenaga masih penuh.', q: [['Satu pekerjaan yang paling berpengaruh minggu ini?', ['Selesaikan revisi klien', 'Rekam satu materi pelatihan']], ['Apa yang bisa dikurangi?', ['Rapat tanpa keputusan', 'Cek pesan tiap 5 menit']]], t: v => v[0] || 'Kurangi ' + v[1].toLowerCase() }, 'Atomic Habits': { arti: 'Kebiasaan kecil yang mudah dimulai, ditempelkan ke rutinitas yang sudah ada.', q: [['Setelah melakukan apa?', ['Setelah shalat', 'Setelah duduk di meja kerja']], ['Aku akan melakukan hal kecil apa?', ['Minum segelas air', 'Menulis tiga catatan']]], t: v => v.filter(Boolean).map((x, i) => i ? x.toLowerCase() : x).join(', ') }, 'Kaizen': { arti: 'Satu perbaikan kecil terus-menerus, lalu ditinjau tiap minggu.', q: [['Apa yang paling sering menghambat minggu ini?', ['Mencari berkas klien', 'Materi disiapkan mendadak']], ['Satu perbaikan kecilnya?', ['Satu folder untuk tiap klien', 'Siapkan materi tiap Kamis malam']]], t: v => v[1] || v[0] }, 'Ikigai': { arti: 'Titik temu antara yang disukai, dikuasai, dibutuhkan orang, dan dibayar.', q: [['Pekerjaan apa yang memenuhi keempatnya?', ['Mengajar membuat aplikasi', 'Membuat aplikasi untuk UMKM']], ['Langkah kecil ke arah itu bulan ini?', ['Tawarkan satu kelas berbayar', 'Tanya tiga peserta lama']]], t: v => v[1] || v[0] } };

// ---------- panel dari bawah
const bukaPanel = p => { S.fokus = document.activeElement; S.panel = p; panelG(); };
const tutupPanel = () => { S.panel = null; $('#panel').innerHTML = ''; S.fokus?.isConnected && S.fokus.focus(); };
const bukaJumlah = o => bukaPanel({ t: 'jumlah', ...o });
function panelG() {
  const p = S.panel; let j, isi;
  if (p.t === 'jumlah') {
    j = p.judul === 'Pengeluaran' ? 'Berapa jumlahnya?' : p.judul + ' berapa?';
    isi = h`${p.judul === 'Pengeluaran' ? h`<label class="l">Untuk apa (boleh kosong)<input class="isi" id="untuk" maxlength="80"></label>` : ''}<div class="angka">${[5, 10, 15, 20, 25, 35, 50, 75, 100].map(n => h`<button data-f="jumlah" data-a="${n * 1000}">${n} rb</button>`)}</div><form data-form="jumlah" class="br" style="flex-wrap:nowrap"><input class="isi" name="n" inputmode="numeric" placeholder="Jumlah lain, misalnya 42.000" aria-label="Jumlah lain" required><button class="tb u">Catat</button></form>`;
  } else {
    const i = p.id ? S.I.get(p.id) : { jenis: p.j, judul: '', tanggal: p.d || (p.j === 'uang' || p.j === 'agenda' ? ini() : ''), jam: '', data: {} }, d = i.data, J = i.jenis, f = (n, l, v, t = 'text', x = '') => h`<label class="l tumbuh">${l}<input class="isi" name="${n}" type="${t}" value="${v ?? ''}" ${new Aman(x)}></label>`;
    j = (p.id ? 'Ubah ' : 'Tambah ') + NJ[J].toLowerCase();
    const tg = l => f('tanggal', l, i.tanggal, 'date', J === 'agenda' || J === 'uang' ? 'required' : '');
    isi = h`<form data-form="item" class="kol" style="gap:14px"><label class="l">${J === 'uang' ? 'Untuk apa' : J === 'catatan' ? 'Isi' : 'Nama'}${J === 'catatan' ? h`<textarea class="isi" name="judul" maxlength="1000" required>${i.judul}</textarea>` : h`<input class="isi" name="judul" maxlength="200" value="${i.judul}" required>`}</label>
${J === 'agenda' ? h`<div class="br" style="flex-wrap:nowrap">${tg('Tanggal')}${f('jam', 'Jam', i.jam?.replace('.', ':'), 'time')}</div>${f('tempat', 'Tempat', d.tempat)}${f('siapkan', 'Yang disiapkan, pisahkan dengan koma', (d.siapkan || []).map(x => x.n).join(', '))}` : ''}
${J === 'tugas' ? h`<div class="br" style="flex-wrap:nowrap">${tg('Tenggat')}${f('durasi', 'Perkiraan (menit)', d.durasi, 'number', 'min="1" max="6000"')}</div>${f('untuk', 'Untuk siapa', d.untuk)}${f('langkah', 'Langkah pertama 2 menit', d.langkah)}<label class="br" style="min-height:44px"><input type="checkbox" name="penting" ${d.penting ? h`checked` : ''} style="width:24px;height:24px;accent-color:var(--teal)"> Penting</label>` : ''}
${J === 'uang' ? h`<div class="br" style="flex-wrap:nowrap">${f('jumlah', 'Jumlah', d.jumlah ? d.jumlah.toLocaleString('id-ID') : '', 'text', 'inputmode="numeric" required')}${tg('Tanggal')}</div><div class="br" style="flex-wrap:nowrap"><label class="l tumbuh">Jenis<select class="isi" name="arah"><option value="keluar">Keluar</option><option value="masuk" ${d.arah === 'masuk' ? h`selected` : ''}>Masuk</option></select></label><label class="l tumbuh">Kategori<select class="isi" name="kategori">${[...new Set(['Makan', 'Transport', 'Rumah', 'Keluarga', 'Kerja', 'Kesehatan', 'Jajan dan game', 'Pemasukan', 'Lainnya', d.kategori].filter(Boolean))].map(k => h`<option ${k === (d.kategori || 'Lainnya') ? h`selected` : ''}>${k}</option>`)}</select></label></div>` : ''}
${J === 'tunggu' ? h`${f('dari', 'Dari siapa', d.dari)}${tg('Tanyakan lagi')}` : ''}${J === 'ide' ? h`<label class="l">Isi<textarea class="isi" name="isi" maxlength="6000" style="min-height:150px">${d.isi}</textarea></label><label class="l">Jangka<select class="isi" name="jangka">${['pendek', 'menengah', 'panjang'].map(k => h`<option ${k === d.jangka ? h`selected` : ''}>${k}</option>`)}</select></label>${f('langkah', 'Langkah pertama', d.langkah)}${tg('Ditinjau lagi')}` : ''}${J === 'kebiasaan' ? h`<div class="br" style="flex-wrap:nowrap">${f('target', 'Target sehari', d.target || 1, 'number', 'min="1" max="100" required')}${f('satuan', 'Satuan', d.satuan || 'kali')}</div>` : ''}
<button class="tb u b">Simpan</button></form>${p.id ? h`<div class="br">${J === 'tugas' ? h`<button class="tb" data-f="mundur" data-a="${i.id}">Pindah ke besok</button>` : ''}${J === 'ide' ? h`<button class="tb" data-f="ideTugas" data-a="${i.id}">Jadikan tugas</button>` : ''}${J === 'tunggu' ? h`<button class="tb" data-f="selesai" data-a="${i.id}">Sudah diterima</button>` : ''}${J === 'tugas' ? h`<button class="tb" data-f="malasIni" data-a="${i.id}">Mulai 2 menit</button>` : ''}<button class="tb m" data-f="hapus" data-a="${i.id}">Hapus</button></div>` : ''}`;
  }
  $('#panel').innerHTML = h`<div class="tirai"><section class="panel" role="dialog" aria-modal="true" aria-label="${j}"><header><h2>${j}</h2><button class="tb i" data-f="tutup" aria-label="Tutup">${ga('tutup')}</button></header>${isi}</section></div>`.s;
  ($('#panel form input') || $('#panel button')).focus({ preventScroll: true });
}

// ---------- menggambar
const MENU = [['rumah', 'hari', 'Hari ini'], ['agenda', 'agenda', 'Agenda'], ['kerja', 'kerja', 'Kerjaan', 'lp'], ['ide', 'ide', 'Ide'], ['ubah', 'ubah', 'Berubah'], ['uang', 'uang', 'Uang', 'lp'], ['semua', 'semua', 'Semua']];
const JUDUL = { agenda: 'Agenda', kerja: 'Kerjaan', ide: 'Ide', ai: 'AI asisten', ubah: 'Satu perubahan dulu', uang: 'Uang', semua: 'Semua', biasa: 'Kebiasaan', catatan: 'Catatan dan tautan', obrol: 'Asisten', malas: 'Lagi malas', malam: 'Cek malam', berkas: 'Unduh dan unggah', gambar: 'Gambar dan watermark', metode: 'Metode', pengingat: 'Pengingat berulang', setelan: 'Setelan', awal: 'Selamat datang' };
const lebar = matchMedia('(min-width:900px)');
function kerangka() { $('#app').innerHTML = `<div class="bingkai"><div class="wm" hidden></div><header class="kepala"></header><main tabindex="-1"></main><div id="pesan"></div><form class="tulis" data-form="tulis"><textarea aria-label="Tulis catatan" rows="1" maxlength="4000" ></textarea><div class="tmb"><button type="button" class="tb mik" data-f="bicara" data-a=".tulis textarea" aria-label="Bicara">${garis('bicara')}<span>Bicara</span></button><button class="tb u" aria-label="Kirim">${garis('kirim')}<span>Kirim</span></button></div></form><nav class="menu" aria-label="Menu utama"></nav></div><div id="panel"></div>`; $('.tulis textarea').value = lokal.ambil('draf', ''); }
function gambar(keAtas) {
  const m = $('main'); if (!m) return;
  F.length = 0;
  const f = document.activeElement, kunci = f && m.contains(f) && f.dataset.f ? `[data-f="${f.dataset.f}"][data-a="${CSS.escape(f.dataset.a || '')}"]` : null, L = S.L, utama = MENU.some(x => x[0] === L && !(x[3] && !lebar.matches)), mt = jedaUtama();
  $('.kepala').innerHTML = h`${utama || L === 'awal' ? '' : h`<button class="tb i" data-f="kembali" aria-label="Kembali">${ga('kembali')}</button>`}<h1>${L === 'rumah' ? `${menit() < 660 ? 'Pagi' : menit() < 900 ? 'Siang' : menit() < 1110 ? 'Sore' : 'Malam'}, ${NAMA()}` : JUDUL[L]}</h1>${L === 'rumah' ? h`<button class="tb" data-f="jeda" aria-label="Pengingat jeda mata">${ga('mata', 20)}<span data-jeda style="font-variant-numeric:tabular-nums">${mt ? detik((mt - Date.now()) / 1000) : 'Mulai'}</span></button>` : ''}`.s;
  const y = m.scrollTop; m.innerHTML = V[L]().s; m.scrollTop = keAtas ? 0 : y;
  if (kunci && !keAtas) m.querySelector(kunci)?.focus({ preventScroll: true }); else if (keAtas) m.focus({ preventScroll: true });
  $('.tulis').hidden = !['rumah', 'obrol', 'agenda', 'kerja', 'uang', 'catatan'].includes(L) || (!lebar.matches && !['rumah', 'obrol'].includes(L));
  $('.bingkai').classList.toggle('besar', L === 'rumah'); $('.tulis textarea').placeholder = L === 'rumah' ? 'Omong atau tulis apa saja. Tugas, janji, belanja, pertanyaan, nanti kupilah.' : 'Omong atau tulis lagi'; ukur();
  const menu = $('.menu'), ak = utama ? L : L === 'obrol' ? 'rumah' : 'semua'; menu.hidden = ['awal', 'malam', 'malas'].includes(L) && !lebar.matches;
  menu.innerHTML = MENU.map(([k, i, n, c]) => h`<button class="${c || ''}" data-f="ke" data-a="${k}" ${k === ak ? h`aria-current="page"` : ''}><i>${ada('ikon-' + i) ? h`<img src="${src('ikon-' + i)}" alt="">` : ga(i)}</i>${n}</button>`.s).join('');
  const kw = lebar.matches ? 'laptop' : 'hp', w = S.gb['wm-' + kw] ? src('wm-' + kw) : latar(kw) === 'tanpa' ? null : `/gambar/bawaan/wm-${latar(kw)}.webp`, e = $('.wm');
  e.hidden = !w; if (w) { e.style.setProperty('--wm', `url("${w}")`); e.style.setProperty('--wmo', (S.st.watermark ?? 10) / 100); }
  document.documentElement.style.setProperty('--huruf', HURUF[S.st.huruf] || HURUF['Tulisan tangan']);
}
function pergi(k, tanpa) { if (!V[k]) k = 'rumah'; if (k !== S.L) { berhentiDengar(); S.cari = ''; } if (k !== S.L && !tanpa) history.pushState({ L: k }, '', '#' + k); S.L = k; tutupPanel(); gambar(1); }
addEventListener('popstate', () => { if (!$('main')) return; if (S.panel) return tutupPanel(); pergi(location.hash.slice(1) || 'rumah', 1); });
lebar.addEventListener('change', () => gambar());

// ---------- pengingat berulang
const timer = () => S.st.pengingat || [{ id: 1, n: 'Lihat jauh atau jalan sebentar', m: 30 }, { id: 2, n: 'Minum air', m: 60 }, { id: 3, n: 'Regangkan badan', m: 90 }];
const jedaUtama = () => lokal.ambil('timer', {})[1];
function timerGanti(id, nyala) { const J = lokal.ambil('timer', {}), t = timer().find(x => x.id === id); if (J[id] && !nyala) delete J[id]; else { J[id] = Date.now() + t.m * 60000; if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } lokal.simpan('timer', J); pesan(J[id] ? `${t.n}: kuingatkan tiap ${t.m} menit` : 'Pengingat dihentikan'); }
let suara;
function bunyi() { try { suara ||= new AudioContext(); [0, .22].forEach(d => { const o = suara.createOscillator(), g = suara.createGain(), t = suara.currentTime + d; o.frequency.value = d ? 880 : 660; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(suara.destination); o.start(t); o.stop(t + .32); }); } catch {} navigator.vibrate?.([120, 80, 120]); }
async function beri(t, isi) { bunyi(); pesan(isi); if (document.hidden && 'Notification' in window && Notification.permission === 'granted') { const r = await navigator.serviceWorker?.getRegistration(); r ? r.showNotification(t, { body: isi, icon: '/gambar/ikon-192.png', tag: t }) : new Notification(t, { body: isi }); } }
let mLalu;
function detak() {
  if (!$('main')) return;
  const J = lokal.ambil('timer', {}), T = timer(); let ubah;
  for (const id in J) { const t = T.find(x => x.id === +id); if (!t) { delete J[id]; ubah = 1; } else if (J[id] <= Date.now()) { J[id] = Date.now() + t.m * 60000; ubah = 1; beri(t.n, `Waktunya, ${NAMA()}: ${t.n.toLowerCase()}.`); } const e = $(`[data-t="${id}"]`); if (e) e.textContent = detik(Math.max(0, (J[id] - Date.now()) / 1000)); }
  if (ubah) lokal.simpan('timer', J);
  const j = $('[data-jeda]'); if (j) j.textContent = J[1] ? detik((J[1] - Date.now()) / 1000) : 'Mulai';
  if (S.malas?.sampai) { const s = (S.malas.sampai - Date.now()) / 1000, e = $('[data-malas]'); if (e) e.textContent = detik(Math.max(0, s)); if (s <= 0) { S.malas.sampai = null; S.malas.habis = true; beri('Dua menit selesai', 'Waktunya habis. Mau lanjut atau cukup?'); if (S.L === 'malas') gambar(); } }
  const m = menit(); if (m !== mLalu) { mLalu = m; const e = $('[data-jam]'); if (e) e.textContent = jamM(m); if (S.L === 'rumah' && !S.panel) gambar(); }
}

// ---------- tindakan
const angka = s => parseInt(String(s).replace(/\D/g, ''), 10) || 0;
async function tulis(t) {
  if (S.sibuk) return; S.sibuk = true;
  const o = { teks: t, id: [], tunggu: true }, lalu = S.obrol.filter(x => x.balas).slice(0, 3).reverse().map(x => ({ teks: x.teks, balas: x.balas }));
  S.obrol.unshift(o); S.obrol.length = Math.min(S.obrol.length, 10); if (S.L === 'obrol') gambar(1);
  try {
    const punya = new Set(S.I.keys()), r = await api('POST', 'catat', { teks: t, lalu }); serap(r);
    const X = r.item.filter(i => i.jenis !== 'masuk'), asli = r.item.find(i => i.jenis === 'masuk');
    Object.assign(o, { tunggu: false, id: X.map(i => i.id), ubah: X.filter(i => punya.has(i.id)).map(i => i.id), balik: r.balik.filter(b => b.id !== asli?.id), balas: r.balas, ai: r.ai, tanya: r.tanya }); return r;
  } catch (e) { S.obrol = S.obrol.filter(x => x !== o); pesan(e.message); } finally { S.sibuk = false; }
}
async function tutupMalam() { S.malam.n = 4; await setel('malam', { tgl: ini() }); gambar(1); }
const mulaiMalam = () => { S.malam = { n: 0 }; pergi('malam'); };
async function mulaiProgram(u, k) { const p = xs('perubahan', aktif); await kirim([...p.map(x => ({ a: 'ubah', id: x.id, set: { status: 'selesai' } })), { a: 'buat', jenis: 'perubahan', judul: u[0], data: { ukuran: u, kecil: 0, mulai: ini(), hari: {}, ...(k ? { kode: k } : {}) } }], 'Hari pertama dimulai'); }
// Mendengar terus sampai tombolnya diketuk lagi. Browser sering berhenti sendiri saat jeda, jadi disambung.
let dengar = null;
const tandaMik = () => document.querySelectorAll('.mik').forEach(b => { const y = dengar?.sel === b.dataset.a; b.classList.toggle('dengar', y); b.setAttribute('aria-pressed', y); const s = b.querySelector('span'); if (s) s.textContent = y ? 'Selesai' : 'Bicara'; });
function berhentiDengar() { const d = dengar; if (!d) return; dengar = null; try { d.r.abort(); } catch {} tandaMik(); }
function bicara(sel = '.tulis textarea') {
  if (dengar) { const sama = dengar.sel === sel; berhentiDengar(); if (sama) { pesan('Cek dulu, lalu simpan atau kirim.'); return; } }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition, cadang = () => { berhentiDengar(); $(sel)?.focus(); pesan('Suara tidak bisa dipakai di sini. Pakai tombol mikrofon di papan ketik HP.'); };
  if (!R) return cadang();
  const d = dengar = { sel, sepi: 0, r: null };
  const mulai = () => {
    const dasar = ($(sel)?.value || '').trim(), r = d.r = new R(); let dapat = false; r.lang = 'id-ID'; r.interimResults = true;
    r.onresult = e => { const t = $(sel); if (dengar !== d || d.r !== r || !t) return; dapat = true; t.value = [dasar, [...e.results].map(x => x[0].transcript.trim()).join(' ')].filter(Boolean).join(' '); t.dispatchEvent(new Event('input', { bubbles: true })); t.scrollTop = t.scrollHeight; };
    r.onerror = e => { if (dengar === d && !['no-speech', 'aborted'].includes(e.error)) { if (e.error === 'not-allowed') { berhentiDengar(); pesan('Izinkan mikrofon dulu: ketuk ikon di kiri alamat situs, lalu nyalakan Mikrofon.'); } else cadang(); } };
    r.onend = () => { if (dengar !== d) return; d.sepi = dapat ? 0 : d.sepi + 1; if (d.sepi >= 2) { berhentiDengar(); pesan($(sel)?.value ? 'Cek dulu, lalu simpan atau kirim.' : 'Tidak terdengar. Coba sekali lagi.'); } else try { mulai(); } catch { berhentiDengar(); } };
    r.start();
  };
  try { mulai(); tandaMik(); pesan('Kudengarkan. Ketuk Selesai kalau sudah.'); } catch { cadang(); }
}
function ukur() { const t = $('.tulis textarea'), B = $('.bingkai').classList.contains('besar'), lo = B ? 104 : 54, hi = B ? 240 : 166; $('.tulis').classList.toggle('isi-ada', !!t.value.trim()); t.style.height = lo + 'px'; if (t.scrollHeight > lo + 4) t.style.height = Math.min(t.scrollHeight + 2, hi) + 'px'; }
async function pilihBerkas(a) {
  const i = Object.assign(document.createElement('input'), { type: 'file', accept: a === 'md' ? '.md,.txt,text/markdown,text/plain' : a === 'json' ? '.json,application/json' : 'image/png,image/jpeg,image/webp' });
  i.onchange = () => i.files[0] && terima(a, i.files[0]); i.click();
}
async function terima(a, f) {
  try {
    if (a === 'md') { if (f.size > 180000) throw new Error('Berkasnya terlalu besar.'); S.md = await f.text(); S.impor = await api('POST', 'unggah', { teks: S.md }); return gambar(); }
    if (a === 'json') { let d; try { d = JSON.parse(await f.text()); } catch { throw new Error('Ini bukan berkas cadangan aplikasi.'); } if (!confirm('Pulihkan cadangan ini? Catatan dengan nomor yang sama akan diganti isinya.')) return; const r = await api('POST', 'pulihkan', d); await muat(); return pesan(`${r.jumlah} catatan dipulihkan`); }
    pesan('Menyiapkan gambar…');
    const P = await import('./potong.js');
    const simpan = async (slot, b) => { S.gb[slot] = (await api('PUT', 'gambar/' + slot, b)).versi; };
    if (a.startsWith('lembar-')) { const L = LEMBAR[+a.slice(7)], g = await P.lembar(f); let n = 0; const luput = []; for (let i = 0; i < 9; i++) if (g[i]) { await simpan('ikon-' + L.s[i][0], g[i]); n++; } else luput.push(L.s[i][1]); pesan(luput.length ? `${n} ikon terpasang. Tidak terbaca: ${luput.join(', ')}.` : '9 ikon terpasang'); }
    else { await simpan(a, await P.satu(f, a.split('-')[0])); pesan('Gambar terpasang'); }
    gambar();
  } catch (e) { pesan(e.message); }
}
const A = {
  ke: a => { if (a === 'agenda') { S.hari = ini(); S.bulan = null; } pergi(a); }, kembali: () => pergi(['obrol', 'malas', 'malam'].includes(S.L) ? 'rumah' : 'semua'), tutup: tutupPanel,
  urung: async () => { const b = S.balik; pesan(''); if (b) await kirim(b, null) && pesan('Dibatalkan'); },
  bicara: a => bicara(a),
  urungObrol: async a => { const o = S.obrol[a]; if (o?.balik && await kirim(o.balik, null)) { o.balik = null; o.id = []; o.tanya = null; o.balas = ''; o.ai = ''; gambar(); pesan('Dibatalkan'); } },
  tesAI: async () => { S.tes = 'Menghubungi Google…'; gambar(); try { S.tes = `Tersambung, memakai ${(await api('POST', 'ai-tes', {})).model}.`; } catch (e) { S.tes = e.message; } gambar(); },
  selesai: async a => { tutupPanel(); await selesai(S.I.get(a)); }, mundur: async a => { tutupPanel(); await mundur(S.I.get(a)); }, hapus: async a => { const i = S.I.get(a); tutupPanel(); await kirim([{ a: 'hapus', id: a }], `${i.judul.slice(0, 40)} dihapus`); },
  edit: a => { const i = S.I.get(a); if (i && i.jenis !== 'log') bukaPanel({ t: 'item', id: a }); }, baru: (a, d) => bukaPanel({ t: 'item', j: a, d }),
  ideTugas: async a => { const i = S.I.get(a); tutupPanel(); await kirim([{ a: 'buat', jenis: 'tugas', judul: i.data.langkah || i.judul, data: {} }, { a: 'ubah', id: a, set: { status: 'selesai' } }], 'Sudah jadi tugas'); },
  cepat: a => { const c = cepat()[a]; c.j ? uang(c.n, c.k, c.j) : bukaJumlah({ judul: c.n, k: c.k, cepat: +a }); }, minum: a => minum(a || 'air'), uangLain: () => bukaJumlah({ judul: 'Pengeluaran', k: 'Lainnya' }),
  jumlah: async a => { const p = S.panel, u = $('#untuk')?.value.trim(); tutupPanel(); const j = u || p.judul; if (!await uang(j[0].toUpperCase() + j.slice(1), p.k, +a)) return; if (p.cepat !== undefined) { const c = cepat().map(x => ({ ...x })); c[p.cepat].j = +a; setel('cepat', c); } if (p.kartu) lewati(p.kartu); },
  malas: () => { S.malas = {}; pergi('malas'); }, malasIni: a => { S.malas = { id: a }; pergi('malas'); }, malasJalan: () => { const m = S.malas; if (m.sampai) m.sampai = null; else { m.id = m.kini; m.sampai = Date.now() + (m.habis ? 600 : 120) * 1000; } gambar(); }, malasGanti: () => { const m = S.malas; S.malas = { ringan: true, i: m.ringan ? (m.i || 0) + 1 : 0 }; gambar(); }, malasSelesai: async a => { S.malas = {}; await selesai(S.I.get(a)); pergi('rumah'); }, longgar: () => longgar(ini()), longgarBesok: () => longgar(tambah(ini(), 1)),
  cekMalam: mulaiMalam, bulan: a => { const d = new Date(Date.UTC(+S.bulan.slice(0, 4), +S.bulan.slice(5) - 1 + +a, 1)); S.bulan = d.toISOString().slice(0, 7); gambar(); }, hari: a => { S.hari = a; gambar(); },
  program: a => mulaiProgram(PROGRAM[a].u, PROGRAM[a].k), sudahP: () => sudahProgram(program()), kecil: a => kirim([{ a: 'ubah', id: program().id, set: { data: { kecil: +a } } }], 'Ukurannya diganti'), programSelesai: () => kirim([{ a: 'ubah', id: program().id, set: { status: 'selesai' } }], 'Pilih yang berikutnya'), programUlang: () => { const p = program(); mulaiProgram(p.data.ukuran.slice((p.data.kecil || 0) < p.data.ukuran.length - 1 ? (p.data.kecil || 0) + 1 : -1), p.data.kode); },
  batas: () => setel('batasBulan', 0), bagian: a => { S.bag = S.bag.includes(a) ? S.bag.filter(x => x !== a) : [...S.bag, a]; gambar(); }, rentang: a => { S.rentang = +a; gambar(); }, pilih: pilihBerkas, imporBatal: () => { S.impor = null; gambar(); },
  imporYa: async () => { try { const r = await api('POST', 'unggah', { teks: S.md, masukkan: true }); serap(r); if (r.metode) S.st.metode = r.metode; S.impor = null; gambar(); pesan(`${r.item.length + r.hapus.length} hal masuk${r.tidakAda ? `, ${r.tidakAda} sudah tidak ada` : ''}`, r.balik); } catch (e) { pesan(e.message); } },
  gambarHapus: async a => { try { await api('DELETE', 'gambar/' + a); delete S.gb[a]; gambar(); pesan('Kembali ke gambar bawaan'); } catch (e) { pesan(e.message); } }, met: a => { S.met = a; gambar(); }, contoh: (a, d, e) => { $(`[name="${a}"]`).value = e.textContent; },
  latar: a => { const [k, v] = a.split('-'); return setel('latar', { hp: latar('hp'), laptop: latar('laptop'), [k]: v }); },
  jeda: () => jedaUtama() ? pergi('pengingat') : (timerGanti(1), gambar()), tGanti: a => { timerGanti(+a); gambar(); }, tMenit: async (a, d) => { const T = timer().map(t => t.id === +a ? { ...t, m: Math.min(480, Math.max(5, t.m + +d)) } : t); await setel('pengingat', T); if (lokal.ambil('timer', {})[a]) { timerGanti(+a, 1); gambar(); } }, tHapus: a => { const J = lokal.ambil('timer', {}); delete J[a]; lokal.simpan('timer', J); setel('pengingat', timer().filter(t => t.id !== +a), 'Pengingat dihapus'); },
  huruf: a => setel('huruf', a), keluar: async () => { try { await api('POST', 'keluar', {}); } catch {} try { ['draf', 'ide'].forEach(k => localStorage.removeItem(k)); } catch {} location.reload(); }, ulangAwal: () => { S.awal = []; S.awalJadi = false; pergi('awal'); },
  pilihAwal: a => { a = +a; S.awal = S.awal.includes(a) ? S.awal.filter(x => x !== a) : [...S.awal, a].slice(-2); gambar(); },
  awalLanjut: async () => { if (S.awalJadi) return pergi('rumah'); if (!S.awal.length) return pesan('Pilih satu dulu, ' + NAMA() + '.'); await setel('awal', { pilih: S.awal, tgl: ini() }); if (S.awal.includes(4) && !program()) await mulaiProgram(PROGRAM[0].u, 'air'); if (S.awal.includes(3) && !jedaUtama()) timerGanti(1); S.awalJadi = true; gambar(1); }
};
const FORM = {
  tulis: async f => {
    const t = f.querySelector('textarea'), v = t.value.trim(); if (!v) return bicara(); if (S.sibuk) return; berhentiDengar(); pesan('');
    const dari = S.L, p = tulis(v); t.value = ''; pergi('obrol');
    if (await p) { lokal.simpan('draf', t.value); if (S.L === 'obrol') gambar(1); } else { t.value = [v, t.value].filter(Boolean).join(' '); lokal.simpan('draf', t.value); if (S.L === 'obrol') pergi(dari); ukur(); }
  },
  ide: async (f, d) => {
    const v = d.t.trim(); if (!v) return bicara('#ide'); berhentiDengar();
    const satu = v.split('\n')[0].trim(), judul = satu.length > 90 ? satu.slice(0, 90).replace(/\s+\S*$/, '') + '…' : satu, lama = S.ide; S.ide = '';
    if (await kirim([{ a: 'buat', jenis: 'ide', judul, tanggal: tambah(ini(), 7), data: { jangka: 'pendek', ...(judul === v ? {} : { isi: v }) } }], 'Ide tersimpan')) lokal.simpan('ide', ''); else { S.ide = lama; gambar(); }
  },
  janji: async (f, d) => { const r = await tulis(d.t.trim()); if (r) { S.malam.n++; gambar(1); pesan('Janjinya tercatat', r.balik); } },
  jumlah: (f, d) => { const n = angka(d.n); if (n < 1) return pesan('Jumlahnya belum terbaca.'); return A.jumlah(n); }, batas: (f, d) => angka(d.n) ? setel('batasBulan', angka(d.n), 'Batas disimpan') : pesan('Isi angkanya dulu.'),
  program: (f, d) => { const n = d.n.trim(); if (n) return mulaiProgram([n, 'Setengahnya saja', 'Siapkan tempatnya saja']); },
  metode: (f, d) => { const v = [d.q0.trim(), d.q1.trim()]; if (!v[0] && !v[1]) return pesan('Isi salah satu dulu, atau pilih contohnya.'); return setel('metode', { n: S.met, t: METODE[S.met].t(v).slice(0, 200), isi: v }, 'Terpasang di beranda'); },
  timer: (f, d) => { const T = timer(); if (T.length >= 12) return pesan('Sudah cukup banyak. Hapus satu dulu.'); return setel('pengingat', [...T, { id: Math.max(3, ...T.map(t => t.id)) + 1, n: d.n.trim(), m: Math.min(480, Math.max(5, +d.m || 45)) }], 'Pengingat ditambah'); },
  klien: (f, d) => setel('klien', d.t.split(/[\n,]/).map(x => x.trim()).filter(Boolean).slice(0, 100), 'Nama disimpan'), cepat: (f, d) => setel('cepat', cepat().map((c, i) => ({ ...c, n: d['n' + i].trim() || c.n, j: angka(d['j' + i]) || undefined })), 'Tombol disimpan'),
  item: async (f, d) => {
    const p = S.panel, L = p.id ? S.I.get(p.id) : null, J = L ? L.jenis : p.j, s = { judul: d.judul.trim() }, x = {};
    if ('tanggal' in d) s.tanggal = d.tanggal || null; if ('jam' in d) s.jam = d.jam ? d.jam.slice(0, 5).replace(':', '.') : null;
    ['isi', 'tempat', 'untuk', 'langkah', 'dari', 'satuan', 'jangka', 'arah', 'kategori'].forEach(k => { if (k in d) x[k] = d[k].trim(); });
    if ('siapkan' in d) { const l = L?.data.siapkan || []; x.siapkan = d.siapkan.split(/[,;]/).map(n => n.trim()).filter(Boolean).map(n => ({ n, ok: !!l.find(y => y.n === n)?.ok })); }
    if (J === 'tugas') { x.penting = 'penting' in d; x.durasi = angka(d.durasi) || 0; } if (J === 'kebiasaan') { x.target = angka(d.target) || 1; x.satuan ||= 'kali'; }
    if (J === 'uang') { x.jumlah = angka(d.jumlah); if (!x.jumlah) return pesan('Jumlahnya belum diisi.'); }
    if (await kirim([L ? { a: 'ubah', id: L.id, set: { ...s, data: x } } : { a: 'buat', jenis: J, ...s, data: x }], 'Tersimpan')) tutupPanel();
  }
};
document.addEventListener('click', e => {
  if (e.target.classList?.contains('tirai')) return tutupPanel();
  const b = e.target.closest('[data-f],[data-n]'); if (!b || b.disabled) return;
  if (b.dataset.n) return F[b.dataset.n]?.(); A[b.dataset.f]?.(b.dataset.a, b.dataset.d, b);
});
document.addEventListener('submit', async e => { const f = e.target, n = f.dataset.form; if (!FORM[n]) return; e.preventDefault(); const b = f.querySelector('button.u,button:not([type=button])'); if (b?.disabled) return; if (b) b.disabled = true; try { await FORM[n](f, Object.fromEntries(new FormData(f))); } finally { if (b) b.disabled = false; } });
document.addEventListener('input', e => { const t = e.target; if (t.matches('.tulis textarea')) { ukur(); lokal.simpan('draf', t.value); } else if (t.id === 'ide') { S.ide = t.value; lokal.simpan('ide', t.value); } else if (t.matches('[data-cari]')) { S.cari = t.value; const p = t.selectionStart; gambar(); const c = $('[data-cari]'); c.focus(); c.setSelectionRange(p, p); } else if (t.matches('[data-wm]')) { $('[data-wmn]').textContent = t.value + '%'; $('.wm').style.setProperty('--wmo', t.value / 100); } });
document.addEventListener('change', e => { if (e.target.matches('[data-wm]')) setel('watermark', +e.target.value); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.panel) tutupPanel();
  if (e.key === 'Tab' && S.panel) { const x = [...$('#panel').querySelectorAll('button,input,select,textarea,a')].filter(n => !n.disabled), a = x[0], z = x[x.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches('.tulis textarea') && lebar.matches) { e.preventDefault(); e.target.form.requestSubmit(); }
});

// ---------- masuk dan mulai
async function halamanMasuk() {
  const s = await fetch('/api/saya').then(r => r.json()).catch(() => null);
  $('#app').innerHTML = h`<div class="masuk"><img class="ilus" src="/gambar/bawaan/ilus-masuk.webp" alt="" style="width:min(320px,86%)"><div class="kol r"><h1>Manager pribadimu</h1><p>Tinggal ketuk atau tulis sekali, sisanya kuatur.</p></div>${!s ? h`<p>Tidak ada sambungan internet.</p><button class="tb" data-f="ulang">Coba lagi</button>` : s.coba ? h`<button class="tb u b" data-f="coba">Masuk mode coba</button>` : s.kurang.length ? h`<section class="kartu k" style="width:100%;text-align:left"><h2>Tinggal sedikit lagi</h2>${s.kurang.map(x => h`<p>${x}</p>`)}<p class="ket">Isi di Cloudflare, lalu klik Deploy dan muat ulang halaman ini.</p></section>` : h`${s.sandi ? h`<form data-form="sandi" class="kol" style="width:100%"><input type="text" name="username" autocomplete="username" value="manager" hidden><input class="isi" type="password" name="sandi" autocomplete="current-password" aria-label="Kata sandi" placeholder="Kata sandi" required><button class="tb u b">Masuk</button></form>` : ''}${s.google ? h`<div id="google" style="min-height:44px"></div>` : ''}`}<p class="telat" id="salah" role="alert"></p></div>`.s;
  const masuk = async b => { try { await api('POST', 'masuk', b); mulai(); } catch (e) { $('#salah').textContent = e.message; } };
  FORM.sandi = (f, d) => masuk({ sandi: d.sandi }); A.coba = () => masuk({ coba: 'coba-farid' }); A.ulang = () => location.reload();
  if (s?.google && !s.coba) { const k = document.createElement('script'); k.src = 'https://accounts.google.com/gsi/client'; k.onload = () => { google.accounts.id.initialize({ client_id: s.clientId, callback: r => masuk({ credential: r.credential }) }); google.accounts.id.renderButton($('#google'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'id' }); }; k.onerror = () => { $('#salah').textContent = 'Tombol Google tidak bisa dimuat. Cek internet atau pemblokir iklan.'; }; document.head.append(k); }
}
async function muat() { const d = await api('GET', 'data'); geser = Date.parse(d.kini) - (Date.now() + 7 * 3600e3); S.I = new Map(d.item.map(i => [i.id, i])); S.st = d.setelan; S.gb = d.gambar; S.ai = d.ai; }
async function mulai() {
  try { await muat(); } catch (e) { if (!$('.masuk')) { $('#app').innerHTML = h`<div class="masuk"><h1>Belum tersambung</h1><p>${e.message}</p><button class="tb u" data-f="ulang">Coba lagi</button></div>`.s; A.ulang = () => location.reload(); } return; }
  kerangka(); const k = location.hash.slice(1); S.L = !S.st.awal ? 'awal' : V[k] ? k : 'rumah'; history.replaceState({ L: S.L }, '', '#' + S.L); gambar(1); kecilkanOtomatis();
}
setInterval(detak, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('main') && !S.panel && !$('main').contains(document.activeElement?.closest?.('form'))) muat().then(() => gambar()).catch(() => {}); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js');
fetch('/api/saya').then(r => r.json()).then(s => s.masuk ? mulai() : halamanMasuk()).catch(halamanMasuk);
