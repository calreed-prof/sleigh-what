// Tiny QR encoder: version 3, error level L, byte mode (up to 53 characters).
module.exports = function qr(text) {
  const bytes = [...Buffer.from(text)]; if (bytes.length > 53) throw Error('URL too long for QR');
  const bits = []; const push = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  push(4, 4); push(bytes.length, 8); bytes.forEach(b => push(b, 8)); push(0, Math.min(4, 440 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; data.length < 55; p++) data.push(p % 2 ? 0x11 : 0xEC);
  const exp = [], log = []; for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  const mul = (a, b) => a && b ? exp[(log[a] + log[b]) % 255] : 0;
  let gen = [1]; for (let i = 0; i < 15; i++) { const nx = Array(gen.length + 1).fill(0); gen.forEach((c, j) => { nx[j] ^= c; nx[j + 1] ^= mul(c, exp[i]); }); gen = nx; }
  const rem = [...data, ...Array(15).fill(0)]; for (let i = 0; i < 55; i++) { const f = rem[i]; if (f) gen.forEach((c, j) => { rem[i + j] ^= mul(c, f); }); }
  const all = [...data, ...rem.slice(55)], S = 29, m = Array.from({ length: S }, () => Array(S).fill(null));
  const set = (r, c, v) => { if (r >= 0 && c >= 0 && r < S && c < S) m[r][c] = v ? 1 : 0; };
  for (const [r0, c0] of [[0, 0], [0, S - 7], [S - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const d = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(r0 + r, c0 + c, d !== 2 && d < 4); }
  for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(22 + r, 22 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let i = 8; i < S - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const F = [...'111011111000100'].map(Number); // level L, mask 0
  const A = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  F.forEach((b, i) => { set(...A[i], b); i < 7 ? set(S - 1 - i, 8, b) : set(8, S - 15 + i, b); }); set(S - 8, 8, 1);
  const out = []; all.forEach(b => { for (let i = 7; i >= 0; i--) out.push((b >> i) & 1); });
  let k = 0, up = true;
  for (let c = S - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < S; i++) { const r = up ? S - 1 - i : i; for (const cc of [c, c - 1]) if (m[r][cc] === null) m[r][cc] = (out[k++] || 0) ^ ((r + cc) % 2 === 0 ? 1 : 0); } up = !up; }
  return m.map(r => r.join(''));
};
