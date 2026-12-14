/* =========================================================
   NỘI DUNG ÔN TẬP CUỐI HỌC KÌ I – LỚP 4: TOÁN & TIẾNG VIỆT
   (chép từ bộ ảnh đề ôn tập; đáp án được giải lại cẩn thận)
   ---------------------------------------------------------
   KN  = "Kiến thức nền": thẻ nhớ dùng chung, nhắc lại nhiều lần.
         lines : 2–4 câu ngắn · nho : câu "thần chú" · quick : [hỏi, đúng, sai]
         read  : (tuỳ chọn) câu đọc to thay cho chữ hiển thị
   Câu hỏi:
     mcq   : khoanh tròn (opts, ans = vị trí đáp án đúng; ans có thể là mảng nếu nhiều đáp án cùng đúng)
     tf    : Đúng/Sai (items: [câu, true/false])
     cls   : Phân loại (items: [từ, vị trí nhóm], cats: tên các nhóm)
     fill  : điền từ ([[đáp án]])
     match : nối cột (left, right, pairs)
     open  : tự luận (ideas: [ý, đúng?], mo = cách mở đầu, mau = bài mẫu)
     read  : (tuỳ chọn) câu đọc to thay cho chữ hiển thị
     fig   : (tuỳ chọn) hình vẽ SVG
   ========================================================= */

/* ---------- hàm tạo câu nhanh ---------- */
const M = (n, kn, q, opts, ans, why, hint, x) => Object.assign({ n, type: 'mcq', kn: [].concat(kn), q, opts, ans, why, hint }, x || {});
const O = (n, kn, q, ideas, mo, mau, x) => Object.assign({ n, type: 'open', kn: [].concat(kn), q, ideas, mo, mau }, x || {});
const TF = (n, kn, q, items, why, hint, x) => Object.assign({ n, type: 'tf', kn: [].concat(kn), q, items, why, hint }, x || {});
const CL = (n, kn, q, cats, items, why, hint, x) => Object.assign({ n, type: 'cls', kn: [].concat(kn), q, cats, items, why, hint }, x || {});
const MT = (n, kn, q, left, right, pairs, hint, x) => Object.assign({ n, type: 'match', kn: [].concat(kn), q, left, right, pairs, hint }, x || {});
const FL = (n, kn, q, text, bank, hint, x) => Object.assign({ n, type: 'fill', kn: [].concat(kn), q, text, bank, hint }, x || {});

/* Viết số có dấu cách giữa các lớp: 1040510 → "1 040 510" (số có 4 chữ số giữ nguyên: 4990) */
const FMT = n => { const s = String(n); return s.length <= 4 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };

/* ---------- "Đặt tính rồi tính": tự tính đáp án + tạo đáp án nhiễu + lời giải từng bước ---------- */
function CALC(n, expr, lbl) {
  const m = expr.replace(/\s/g, '').match(/^(\d+)([+\-−x×:])(\d+)$/);
  const a = +m[1], op = m[2], b = +m[3];
  const W = String.fromCharCode(10);
  let right, opts = [], kn, steps = [], q, layout = '';
  const pad = (s, w) => ' '.repeat(Math.max(0, w - s.length)) + s;
  const col = (x, y, sym, r) => {
    const w = Math.max(FMT(x).length, FMT(y).length + 2, FMT(r).length) + 1;
    return `<pre class="col">${pad(FMT(x), w)}${W}${sym}${pad(FMT(y), w - 1)}${W}${'─'.repeat(w)}${W}${pad(FMT(r), w)}</pre>`;
  };
  const uniq = (arr, r) => { const out = []; arr.forEach(v => { if (v !== r && v > 0 && !out.includes(v)) out.push(v); }); return out; };
  if (op === '+') {
    const r = a + b; right = FMT(r); kn = ['dat_cong'];
    let carry = 0, firstCarry = -1; const da = String(a).split('').reverse(), db = String(b).split('').reverse();
    for (let i = 0; i < Math.max(da.length, db.length); i++) {
      const x = +(da[i] || 0), y = +(db[i] || 0), s = x + y + carry;
      const hn = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu'][i];
      steps.push(`Hàng ${hn}: ${x} + ${y}${carry ? ' + 1 (nhớ)' : ''} = ${s}, viết ${s % 10}${s >= 10 ? ', nhớ 1' : ''}.`);
      if (s >= 10 && firstCarry < 0) firstCarry = i;
      carry = s >= 10 ? 1 : 0;
    }
    if (carry) steps.push('Viết 1 (nhớ) ở hàng cao nhất.');
    const wrong = uniq([firstCarry >= 0 ? r - Math.pow(10, firstCarry + 1) : r + 10, r + 100, r - 1000, r + 10, r - 10], r);
    opts = [r, ...wrong.slice(0, 3)];
    layout = col(a, b, '+', r);
    q = `Đặt tính rồi tính: ${FMT(a)} + ${FMT(b)}`;
    steps.push(`Thử lại: ${FMT(r)} − ${FMT(b)} = ${FMT(a)}.`);
  } else if (op === '-' || op === '−') {
    const r = a - b; right = FMT(r); kn = ['dat_tru'];
    let borrow = 0; const da = String(a).split('').reverse(), db = String(b).split('').reverse();
    let naive = '';
    for (let i = 0; i < da.length; i++) {
      const x = +da[i], y = +(db[i] || 0) + borrow;
      const hn = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu'][i];
      naive = Math.abs(x - (+(db[i] || 0))) + naive;
      if (i >= db.length && !borrow) { steps.push(`Hàng ${hn}: hạ ${x} xuống.`); continue; }
      const pre = borrow ? `${+(db[i] || 0)} thêm 1 (nhớ) là ${y}; ` : '';
      if (x >= y) { steps.push(`Hàng ${hn}: ${pre}${x} − ${y} = ${x - y}, viết ${x - y}.`); borrow = 0; }
      else { steps.push(`Hàng ${hn}: ${pre}${x} không trừ được ${y}, lấy ${x + 10} − ${y} = ${x + 10 - y}, viết ${x + 10 - y}, nhớ 1.`); borrow = 1; }
    }
    const wrong = uniq([+naive, r + 100, r - 1000, r + 10, r - 10], r);
    opts = [r, ...wrong.slice(0, 3)];
    layout = col(a, b, '−', r);
    q = `Đặt tính rồi tính: ${FMT(a)} − ${FMT(b)}`;
    steps.push(`Thử lại: ${FMT(r)} + ${FMT(b)} = ${FMT(a)}.`);
  } else if (op === 'x' || op === '×') {
    const r = a * b; right = FMT(r); kn = ['dat_nhan'];
    let carry = 0, noCarry = ''; const da = String(a).split('').reverse();
    da.forEach((d, i) => {
      const s = +d * b + carry;
      const hn = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn'][i];
      steps.push(`Hàng ${hn}: ${b} × ${d} = ${+d * b}${carry ? `, thêm ${carry} là ${s}` : ''}, viết ${s % 10}${s >= 10 ? `, nhớ ${Math.floor(s / 10)}` : ''}.`);
      noCarry = (+d * b % 10) + noCarry;
      carry = Math.floor(s / 10);
    });
    if (carry) steps.push(`Viết ${carry} (nhớ) ở hàng cao nhất.`);
    const wrong = uniq([+noCarry, r + 100, r - 10, r + 1000, r - 100], r);
    opts = [r, ...wrong.slice(0, 3)];
    layout = col(a, b, '×', r);
    q = `Đặt tính rồi tính: ${FMT(a)} × ${b}`;
    steps.push(`Thử lại: ${FMT(r)} : ${b} = ${FMT(a)}.`);
  } else {
    const qq = Math.floor(a / b), rem = a % b; kn = ['dat_chia'];
    const show = (x, y) => y ? `${FMT(x)} (dư ${y})` : `${FMT(x)}`;
    right = show(qq, rem);
    // chia lần lượt từ trái sang phải
    const ds = String(a).split(''); let cur = 0, started = false;
    ds.forEach((d, i) => {
      cur = cur * 10 + +d;
      if (!started && cur < b && i < ds.length - 1) return;
      const t = Math.floor(cur / b), r = cur - t * b;
      steps.push(`${started ? `Hạ ${d}, được ${cur}. ` : ''}${cur} chia ${b} được ${t}, viết ${t}; ${t} nhân ${b} bằng ${t * b}; ${cur} trừ ${t * b} bằng ${r}.`);
      started = true; cur = r;
    });
    const s = String(qq);
    const dropZero = s.includes('0') && s.length > 1 ? +s.replace('0', '') : qq * 10;
    opts = [right, show(dropZero, rem), show(qq - 1, rem + b), show(qq + 10, rem)].filter((v, i, arr) => arr.indexOf(v) === i);
    q = `Đặt tính rồi tính: ${FMT(a)} : ${b}`;
    steps.push(`Thử lại: ${FMT(qq)} × ${b}${rem ? ` + ${rem}` : ''} = ${FMT(a)}.`);
    if (rem) steps.push(`Nhớ: số dư (${rem}) phải bé hơn số chia (${b}).`);
  }
  opts = opts.map(v => typeof v === 'number' ? FMT(v) : v);
  // đặt đáp án đúng vào vị trí "ngẫu nhiên" nhưng cố định
  const pos = (a + b) % opts.length;
  const r0 = opts.shift(); opts.splice(pos, 0, r0);
  return {
    n, lbl, type: 'calc', kn, q, a, b, op: { '+': '+', '-': '−', '−': '−', x: '×', '×': '×', ':': ':' }[op], res: right, opts, ans: pos,
    hint: { dat_cong: 'Viết các số thẳng cột: hàng đơn vị thẳng hàng đơn vị. Cộng từ phải sang trái, nhớ đừng quên "nhớ 1".', dat_tru: 'Trừ từ phải sang trái. Số trên bé hơn số dưới thì mượn 10, rồi nhớ 1 sang hàng bên trái.', dat_nhan: 'Nhân từ phải sang trái, mỗi lần nhớ phải cộng thêm vào kết quả hàng tiếp theo.', dat_chia: 'Chia từ trái sang phải. Mỗi lần hạ 1 chữ số. Lần nào không đủ chia thì viết 0 vào thương.' }[kn[0]],
    why: `${layout}<ol class="steps">${steps.map(x => `<li>${x}</li>`).join('')}</ol>`,
  };
}

/* ---------- Hình vẽ ---------- */
const SV = (w, h, body) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="Hình vẽ"><g fill="none" stroke="#2B1D14" stroke-width="2.5" stroke-linecap="round">${body}</g></svg>`;
const T_ = (x, y, s) => `<text x="${x}" y="${y}" fill="#2B1D14" stroke="none" font-size="18" font-weight="800" font-family="Nunito,sans-serif" text-anchor="middle">${s}</text>`;
const RA = (x, y, dx, dy) => `<path d="M${x + dx} ${y} L${x + dx} ${y + dy} L${x} ${y + dy}" stroke-width="1.6"/>`; // dấu góc vuông
const FIG = {
  // Đề 2 – hình ABCDE có đường chéo AD (AE ⊥ AB, AE ⊥ ED, góc ADC và góc BCD vuông)
  t2c6: SV(340, 220, `<path d="M50 30 L230 30 L290 90 L200 180 L50 180 Z"/><path d="M50 30 L200 180"/>${RA(50, 30, 14, 14)}${RA(50, 180, 14, -14)}<path d="M190.1 170.1 L200 160.2 L209.9 170.1" stroke-width="1.6"/><path d="M280.1 80.1 L270.2 90 L280.1 99.9" stroke-width="1.6"/>${T_(38, 26, 'A')}${T_(236, 22, 'B')}${T_(304, 96, 'C')}${T_(204, 206, 'D')}${T_(36, 198, 'E')}`),
  // Đề 7 – 4 hình: A hình bình hành, B hình chữ nhật, C hình thang, D hình thang vuông (vẽ lại)
  t7c6: SV(400, 130, `<path d="M28 25 L92 25 L72 85 L8 85 Z"/><rect x="115" y="25" width="70" height="60"/>${RA(115, 25, 10, 10)}${RA(185, 25, -10, 10)}${RA(115, 85, 10, -10)}${RA(185, 85, -10, -10)}<path d="M232 25 L268 25 L292 85 L208 85 Z"/><path d="M312 25 L350 25 L390 85 L312 85 Z"/>${RA(312, 25, 10, 10)}${RA(312, 85, 10, -10)}${T_(50, 116, 'A')}${T_(150, 116, 'B')}${T_(250, 116, 'C')}${T_(350, 116, 'D')}`),
  // Đề 1 – hình thang vuông ABCD, đường chéo BD
  t1c8: SV(300, 170, `<path d="M50 30 L150 30 L250 130 L50 130 Z"/><path d="M150 30 L50 130"/>${RA(50, 30, 14, 14)}${RA(50, 130, 14, -14)}${T_(40, 26, 'A')}${T_(160, 26, 'B')}${T_(262, 150, 'C')}${T_(40, 150, 'D')}`),
  // Đề 4 – hình chữ nhật có 2 đường chéo
  t4c4: SV(300, 170, `<rect x="40" y="30" width="220" height="110"/><path d="M40 30 L260 140 M260 30 L40 140"/>${RA(40, 30, 14, 14)}${RA(260, 30, -14, 14)}${RA(40, 140, 14, -14)}${RA(260, 140, -14, -14)}`),
  // Đề 6 – tam giác vuông ABC, MN // AC, NP // AB
  t6c8: SV(300, 220, `<path d="M50 20 L50 190 L270 190 Z"/><path d="M50 100 L153 100 L153 190"/><path d="M50 20 L153 190" stroke-dasharray="5 5" stroke-width="1.8"/>${RA(50, 190, 14, -14)}${T_(40, 20, 'B')}${T_(36, 206, 'A')}${T_(282, 206, 'C')}${T_(36, 106, 'M')}${T_(166, 94, 'N')}${T_(153, 210, 'P')}`),
  // Đề 8 – hình chữ nhật GIKM, phía trên có tam giác GHI
  t8c6: SV(300, 230, `<path d="M60 90 L150 20 L240 90"/><rect x="60" y="90" width="180" height="110"/>${RA(60, 90, 14, 14)}${RA(240, 90, -14, 14)}${RA(60, 200, 14, -14)}${RA(240, 200, -14, -14)}${T_(48, 90, 'G')}${T_(150, 14, 'H')}${T_(254, 90, 'I')}${T_(254, 220, 'K')}${T_(48, 220, 'M')}`),
  // Đề 9 – IK cắt AB, CD
  t9c6: SV(300, 220, `<path d="M30 70 L270 70 M30 160 L270 160 M150 20 L150 205"/>${RA(150, 70, 14, -14)}${RA(150, 160, 14, -14)}${T_(20, 76, 'A')}${T_(282, 76, 'B')}${T_(20, 166, 'C')}${T_(282, 166, 'D')}${T_(164, 18, 'I')}${T_(164, 215, 'K')}${T_(136, 90, 'O')}${T_(136, 180, 'P')}`),
  // Đề 10 – tam giác ABC có góc C tù
  t10c6: SV(300, 170, `<path d="M30 140 L270 140 L130 70 Z"/>${T_(20, 158, 'A')}${T_(282, 158, 'B')}${T_(130, 60, 'C')}`),
};

const KN = {
  /* ================= TOÁN ================= */
  doc_so: { ic: '🔢', t: 'Đọc, viết số có nhiều chữ số',
    lines: ['Tách số thành từng <b>lớp 3 chữ số</b> từ phải sang trái: lớp đơn vị, lớp nghìn, lớp triệu.', 'Đọc từ <b>trái sang phải</b>, đọc xong mỗi lớp thì đọc tên lớp: <b>triệu, nghìn</b>.', 'Lớp ở giữa toàn số 0 mà phía sau còn số: đọc <b>"không trăm nghìn"</b>. Ví dụ: 5 000 915 đọc là năm triệu không trăm nghìn chín trăm mười lăm.', 'Hàng chục là 0: đọc <b>"linh"</b>. Ví dụ: 105 đọc là một trăm linh năm. Số 5 ở hàng đơn vị sau mươi đọc là <b>"lăm"</b>.'],
    nho: 'Chia lớp 3 chữ số. Đọc từ trái sang phải, đọc tên lớp.',
    quick: ['Số 105 đọc là gì?', 'Một trăm linh năm', 'Một trăm mười lăm'] },
  hang_lop: { ic: '🏠', t: 'Hàng và lớp',
    lines: ['<b>Lớp đơn vị</b>: hàng đơn vị, hàng chục, hàng trăm.', '<b>Lớp nghìn</b>: hàng nghìn, hàng chục nghìn, hàng trăm nghìn.', '<b>Lớp triệu</b>: hàng triệu, hàng chục triệu, hàng trăm triệu.', 'Đếm từ <b>phải sang trái</b> để tìm hàng của một chữ số.'],
    nho: 'Mỗi lớp có 3 hàng: đơn vị, chục, trăm.',
    quick: ['Hàng chục nghìn thuộc lớp nào?', 'Lớp nghìn', 'Lớp triệu'] },
  gia_tri: { ic: '💎', t: 'Giá trị của chữ số',
    lines: ['Giá trị của một chữ số phụ thuộc vào <b>hàng</b> của nó.', 'Trong số 2 815 794: chữ số 8 ở hàng trăm nghìn → giá trị là <b>800 000</b>.', 'Viết chữ số đó rồi thêm các chữ số 0 thay cho các hàng bên phải nó.'],
    nho: 'Chữ số đứng ở hàng nào thì có giá trị của hàng đó.',
    quick: ['Trong số 95 427 002, chữ số 5 có giá trị là bao nhiêu?', '5 000 000', '5'] },
  lam_tron: { ic: '🎯', t: 'Làm tròn số',
    lines: ['Làm tròn đến hàng nào thì nhìn <b>chữ số ngay bên phải</b> hàng đó.', 'Chữ số đó <b>bé hơn 5</b> (0, 1, 2, 3, 4) → giữ nguyên hàng cần làm tròn.', 'Chữ số đó <b>từ 5 trở lên</b> (5, 6, 7, 8, 9) → cộng thêm 1 vào hàng cần làm tròn.', 'Các chữ số bên phải đều thay bằng <b>0</b>.'],
    nho: 'Bé hơn 5 thì giữ. Từ 5 trở lên thì thêm 1.',
    quick: ['Làm tròn 571 839 đến hàng trăm nghìn được số nào?', '600 000', '500 000'] },
  so_sanh: { ic: '⚖️', t: 'So sánh các số',
    lines: ['Số nào có <b>nhiều chữ số hơn</b> thì lớn hơn.', 'Hai số có cùng số chữ số: so sánh <b>từng cặp chữ số từ trái sang phải</b>.', 'Sắp xếp <b>tăng dần</b>: từ bé đến lớn. <b>Giảm dần</b>: từ lớn đến bé.'],
    nho: 'Nhiều chữ số hơn thì lớn hơn. Bằng nhau thì so từ trái sang.',
    quick: ['Số nào lớn hơn: 684 750 hay 684 725?', '684 750', '684 725'] },
  chan_le: { ic: '🔀', t: 'Số chẵn, số lẻ – dãy số',
    lines: ['<b>Số chẵn</b>: tận cùng là 0, 2, 4, 6, 8 và chia hết cho 2.', '<b>Số lẻ</b>: tận cùng là 1, 3, 5, 7, 9.', 'Dãy số cách đều: tìm xem mỗi số hơn số trước bao nhiêu, rồi đếm tiếp.'],
    nho: 'Tận cùng 0, 2, 4, 6, 8 là số chẵn.',
    quick: ['Số 33 055 là số chẵn hay số lẻ?', 'Số lẻ', 'Số chẵn'] },
  the_ki: { ic: '📅', t: 'Thế kỉ',
    lines: ['<b>1 thế kỉ = 100 năm</b>.', 'Từ năm 1 đến năm 100 là thế kỉ một. Năm 1901 đến năm <b>2000</b> là thế kỉ hai mươi. Năm 2001 đến năm 2100 là thế kỉ hai mươi mốt.', 'Mẹo: bỏ 2 chữ số cuối rồi <b>cộng thêm 1</b>. Năm 1890 → 18 + 1 = 19, là thế kỉ mười chín. Riêng năm tròn trăm (1000, 2000) thì <b>không cộng</b>.'],
    nho: 'Bỏ 2 số cuối, cộng thêm 1. Năm tròn trăm thì không cộng.',
    quick: ['Năm 2000 thuộc thế kỉ nào?', 'Thế kỉ XX', 'Thế kỉ XXI'] },
  la_ma: { ic: '🏛️', t: 'Chữ số La Mã',
    lines: ['I là 1, V là 5, X là 10.', 'Chữ nhỏ đứng <b>bên phải</b> thì <b>cộng</b>: VI là 6, XI là 11, XX là 20.', 'Chữ nhỏ đứng <b>bên trái</b> thì <b>trừ</b>: IV là 4, IX là 9, XIX là 19.'],
    read: 'Chữ số La Mã. Chữ i là một, chữ vê là năm, chữ ích là mười. Chữ nhỏ đứng bên phải thì cộng: vê i là sáu, ích i là mười một, ích ích là hai mươi. Chữ nhỏ đứng bên trái thì trừ: i vê là bốn, i ích là chín, ích i ích là mười chín. Ghi nhớ: Nhỏ bên phải thì cộng. Nhỏ bên trái thì trừ.',
    nho: 'Nhỏ bên phải thì cộng. Nhỏ bên trái thì trừ.',
    quick: ['XIX là số nào?', '19', '21'], qread: 'Chữ số La Mã ích i ích là số nào?' },
  kl: { ic: '⚖️', t: 'Đơn vị đo khối lượng',
    lines: ['<b>1 tấn = 10 tạ = 1000 kg</b>.', '<b>1 tạ = 10 yến = 100 kg</b>. <b>1 yến = 10 kg</b>.', 'Đổi "3 tấn 50 kg" ra kg: 3000 + 50 = <b>3050 kg</b>. Nhớ điền số 0 cho đủ chỗ.'],
    nho: 'Tấn, tạ, yến, ki-lô-gam: hơn kém nhau 10 lần.',
    quick: ['1 tấn bằng bao nhiêu ki-lô-gam?', '1000 kg', '100 kg'] },
  dien_tich_dv: { ic: '🟩', t: 'Đơn vị đo diện tích',
    lines: ['<b>1 m² = 100 dm²</b>. <b>1 dm² = 100 cm²</b>.', '<b>1 m² = 10 000 cm²</b>.', 'Đổi "4 m² 7 dm²" ra dm²: 400 + 7 = <b>407 dm²</b>.', 'Đổi "436 dm²" ra m² và dm²: <b>4 m² 36 dm²</b>.'],
    nho: 'Mét vuông, đề-xi-mét vuông, xăng-ti-mét vuông: hơn kém nhau 100 lần.',
    quick: ['1 m² bằng bao nhiêu dm²?', '100 dm²', '10 dm²'] },
  thoi_gian: { ic: '⏰', t: 'Đơn vị đo thời gian',
    lines: ['<b>1 giờ = 60 phút</b>. <b>1 phút = 60 giây</b>.', 'Nửa phút là 30 giây. Một phần tư phút là 15 giây.', '3 giờ 15 phút = 180 + 15 = <b>195 phút</b>.'],
    nho: '1 giờ có 60 phút. 1 phút có 60 giây.',
    quick: ['1 phút bằng bao nhiêu giây?', '60 giây', '100 giây'] },
  dat_cong: { ic: '➕', t: 'Đặt tính rồi tính phép cộng',
    lines: ['Viết số này dưới số kia, các chữ số <b>cùng hàng thẳng cột</b>.', 'Cộng từ <b>phải sang trái</b> (bắt đầu từ hàng đơn vị).', 'Tổng một hàng từ 10 trở lên: viết chữ số hàng đơn vị, <b>nhớ 1</b> sang hàng bên trái.'],
    nho: 'Thẳng cột. Từ phải sang trái. Đừng quên nhớ.',
    quick: ['Cộng các số bắt đầu từ hàng nào?', 'Hàng đơn vị (bên phải)', 'Hàng cao nhất (bên trái)'] },
  dat_tru: { ic: '➖', t: 'Đặt tính rồi tính phép trừ',
    lines: ['Số bị trừ viết trên, số trừ viết dưới, <b>thẳng cột</b>.', 'Trừ từ <b>phải sang trái</b>.', 'Chữ số trên bé hơn chữ số dưới: <b>thêm 10</b> rồi trừ, sau đó <b>nhớ 1</b> cộng vào số trừ ở hàng bên trái.'],
    nho: 'Không trừ được thì mượn 10, rồi nhớ 1.',
    quick: ['4 không trừ được 7 thì làm thế nào?', 'Lấy 14 trừ 7, nhớ 1', 'Lấy 7 trừ 4'] },
  dat_nhan: { ic: '✖️', t: 'Đặt tính rồi tính phép nhân',
    lines: ['Viết thừa số có một chữ số <b>thẳng cột</b> với hàng đơn vị.', 'Nhân từ <b>phải sang trái</b>.', 'Kết quả mỗi lần nhân phải <b>cộng thêm số nhớ</b> của lần trước.'],
    nho: 'Nhân từ phải sang trái, cộng thêm số nhớ.',
    quick: ['Khi nhân, số nhớ được dùng thế nào?', 'Cộng vào kết quả hàng tiếp theo', 'Bỏ đi'] },
  dat_chia: { ic: '➗', t: 'Đặt tính rồi tính phép chia',
    lines: ['Chia từ <b>trái sang phải</b>.', 'Mỗi lượt: <b>chia – nhân – trừ – hạ</b>.', 'Hạ xuống mà <b>không đủ chia</b> thì viết <b>0</b> vào thương.', '<b>Số dư luôn bé hơn số chia.</b>'],
    nho: 'Chia, nhân, trừ, hạ. Số dư bé hơn số chia.',
    quick: ['Số dư so với số chia thế nào?', 'Số dư bé hơn số chia', 'Số dư lớn hơn số chia'] },
  thu_tu: { ic: '🧮', t: 'Thứ tự thực hiện phép tính',
    lines: ['Có ngoặc: làm <b>trong ngoặc trước</b>.', 'Không có ngoặc: <b>nhân, chia trước</b>; cộng, trừ sau.', 'Chỉ có cộng, trừ (hoặc chỉ có nhân, chia): làm từ <b>trái sang phải</b>.'],
    nho: 'Trong ngoặc trước. Nhân chia trước, cộng trừ sau.',
    quick: ['5125 − 575 : 5: làm phép tính nào trước?', 'Phép chia', 'Phép trừ'] },
  bt_chu: { ic: '🔤', t: 'Biểu thức có chứa chữ',
    lines: ['<b>Thay chữ bằng số</b> đã cho, rồi tính.', 'Ví dụ: 3285 + 625 × m với m = 4 → 3285 + 625 × 4 = 3285 + 2500 = 5785.', 'Nhớ thứ tự: nhân, chia trước; cộng, trừ sau.'],
    nho: 'Thay chữ bằng số rồi tính.',
    quick: ['Với a = 8264 và b = 1459 thì a + b bằng bao nhiêu?', '9723', '9713'] },
  thuan_tien: { ic: '🧩', t: 'Tính bằng cách thuận tiện',
    lines: ['Đổi chỗ, nhóm các số cộng lại được <b>số tròn chục, tròn trăm, tròn nghìn</b>.', 'Ví dụ: 2024 + 1118 + 2026 = (2024 + 2026) + 1118 = 4050 + 1118 = 5168.', 'Phép cộng có <b>tính chất giao hoán</b> (đổi chỗ), <b>kết hợp</b> (nhóm), cộng với 0.'],
    nho: 'Tìm cặp số cộng lại tròn trăm, tròn nghìn.',
    quick: ['128 + 472 bằng bao nhiêu?', '600', '590'] },
  nhan_chung: { ic: '🤝', t: 'Nhân một số với một tổng, một hiệu',
    lines: ['a × b + a × c = a × (b + c).', 'a × b − a × c = a × (b − c).', 'Tìm <b>thừa số chung</b>, đưa ra ngoài ngoặc. Nhớ: 2024 chính là 2024 × 1.'],
    nho: 'Tìm thừa số chung, đưa ra ngoài ngoặc.',
    quick: ['285 × 69 − 285 × 57 − 285 × 11 = 285 × ?', '1', '137'] },
  tong_hieu: { ic: '⚖️', t: 'Tìm hai số khi biết tổng và hiệu',
    lines: ['<b>Số lớn = (Tổng + Hiệu) : 2</b>.', '<b>Số bé = (Tổng − Hiệu) : 2</b>.', 'Tìm được một số thì lấy tổng trừ đi số đó để được số kia.', 'Bài giải nên có <b>sơ đồ</b>, lời giải, phép tính và <b>đáp số</b>.'],
    nho: 'Lớn bằng tổng cộng hiệu chia hai. Bé bằng tổng trừ hiệu chia hai.',
    quick: ['Tổng 45, hiệu 5. Số lớn là bao nhiêu?', '25', '20'] },
  tuoi: { ic: '👨‍👦', t: 'Bài toán về tuổi',
    lines: ['Hiệu số tuổi của hai người <b>không thay đổi</b> theo thời gian.', 'Mỗi năm, mỗi người thêm 1 tuổi → <b>tổng</b> tuổi hai người tăng 2.', 'Đưa về bài toán <b>tổng – hiệu</b>.'],
    nho: 'Hiệu số tuổi không bao giờ thay đổi.',
    quick: ['Mẹ hơn con 25 tuổi. 2 năm sau mẹ hơn con mấy tuổi?', '25 tuổi', '27 tuổi'] },
  hcn: { ic: '🟧', t: 'Chu vi, diện tích hình chữ nhật',
    lines: ['<b>Chu vi = (dài + rộng) × 2</b>. Vậy <b>nửa chu vi = dài + rộng</b>.', '<b>Diện tích = dài × rộng</b> (cùng đơn vị đo).', 'Biết chu vi và "dài hơn rộng": tìm nửa chu vi trước, rồi dùng tổng – hiệu.'],
    nho: 'Nửa chu vi là tổng của dài và rộng. Diện tích bằng dài nhân rộng.',
    quick: ['Chu vi 36 dm thì nửa chu vi là bao nhiêu?', '18 dm', '72 dm'] },
  goc: { ic: '📐', t: 'Góc nhọn, góc vuông, góc tù, góc bẹt',
    lines: ['<b>Góc nhọn</b> bé hơn góc vuông.', '<b>Góc tù</b> lớn hơn góc vuông nhưng bé hơn góc bẹt.', '<b>Góc bẹt</b> bằng hai góc vuông. Góc vuông là 90 độ.', 'Kim đồng hồ lúc 3 giờ tạo thành góc vuông.'],
    nho: 'Nhọn bé hơn vuông. Tù lớn hơn vuông. Bẹt bằng hai vuông.',
    quick: ['Góc bẹt bằng mấy góc vuông?', '2 góc vuông', '3 góc vuông'] },
  vuong_goc: { ic: '➕', t: 'Hai đường thẳng vuông góc',
    lines: ['Hai đường thẳng vuông góc tạo thành <b>4 góc vuông</b>.', 'Dùng <b>ê-ke</b> để kiểm tra góc vuông.', 'Hai cạnh kề nhau của hình chữ nhật thì vuông góc với nhau.'],
    nho: 'Vuông góc là tạo thành góc vuông.',
    quick: ['Dùng dụng cụ gì để kiểm tra góc vuông?', 'Ê-ke', 'Com-pa'] },
  song_song: { ic: '🛤️', t: 'Hai đường thẳng song song',
    lines: ['Hai đường thẳng song song <b>không bao giờ cắt nhau</b>.', 'Hình chữ nhật có 2 cặp cạnh đối diện song song.', 'Hai đường thẳng cùng vuông góc với một đường thẳng thứ ba thì song song với nhau.'],
    nho: 'Song song là không bao giờ gặp nhau.',
    quick: ['Hai đường thẳng song song có cắt nhau không?', 'Không bao giờ cắt nhau', 'Có cắt nhau'] },
  tim_x: { ic: '🔍', t: 'Tìm thành phần chưa biết',
    lines: ['Số bị trừ − <b>số trừ</b> = hiệu → <b>số trừ = số bị trừ − hiệu</b>.', 'Muốn tìm <b>số bị chia</b>: lấy thương nhân với số chia.', 'Làm xong, <b>thử lại</b> bằng cách thay số vào.'],
    nho: 'Tìm số trừ: lấy số bị trừ trừ đi hiệu.',
    quick: ['900 000 − x = 746 803. Tìm x bằng phép tính nào?', '900 000 − 746 803', '900 000 + 746 803'] },
  gap_lan: { ic: '✨', t: 'Gấp một số lên nhiều lần',
    lines: ['Gấp lên 3 lần: <b>nhân với 3</b>.', 'Gấp thừa số thứ nhất lên 3 lần, thừa số thứ hai lên 2 lần thì <b>tích gấp lên 3 × 2 = 6 lần</b>.', 'Viết thêm chữ số 3 vào bên trái số có 6 chữ số: số mới hơn số cũ <b>3 000 000</b>.'],
    nho: 'Gấp lên mấy lần thì nhân với số đó.',
    quick: ['Gấp 9706 lên 6 lần thì nhân với mấy?', 'Nhân với 6', 'Cộng thêm 6'] },

  /* ================= TIẾNG VIỆT ================= */
  doc_hieu: { ic: '📖', t: 'Cách trả lời câu hỏi đọc hiểu',
    lines: ['Đọc câu hỏi, tìm <b>từ khóa</b> (ai, làm gì, vì sao, ở đâu…).', 'Quay lại bài đọc, tìm <b>câu có từ khóa đó</b>, đọc kĩ câu đó.', 'Chọn đáp án <b>giống ý trong bài</b>. Cẩn thận đáp án chỉ đúng một nửa.'],
    nho: 'Tìm từ khóa, quay lại bài, đọc kĩ câu có từ khóa.',
    quick: ['Muốn trả lời câu hỏi đọc hiểu, con cần làm gì?', 'Quay lại bài đọc tìm câu có từ khóa', 'Đoán theo ý thích'] },
  bai_hoc: { ic: '💡', t: 'Rút ra bài học, ý nghĩa câu chuyện',
    lines: ['Nghĩ xem nhân vật <b>đã làm gì</b> và <b>kết quả</b> ra sao.', 'Việc làm tốt → bài học: <b>nên học theo</b>. Việc làm chưa tốt → bài học: <b>không nên làm</b>.', 'Bài học thường nói về: chăm chỉ, kiên trì, nhân hậu, khiêm tốn, dũng cảm…'],
    nho: 'Nhân vật làm gì, kết quả ra sao, em học được gì.',
    quick: ['Kiên trì luyện tập thì sẽ thế nào?', 'Đạt được mục tiêu', 'Không cần cố gắng'] },
  danh_tu: { ic: '🏷️', t: 'Danh từ',
    lines: ['Danh từ là từ chỉ <b>sự vật</b>: người, con vật, đồ vật, cây cối…', 'Danh từ còn chỉ <b>hiện tượng</b> (mưa, sấm chớp, bão lũ), <b>thời gian</b> (ngày, mùa xuân), khái niệm (niềm tin, tình người).', 'Danh từ riêng là tên riêng, phải <b>viết hoa</b>: Hà Nội, Đom Đóm.'],
    nho: 'Danh từ là tên gọi của sự vật, hiện tượng.',
    quick: ['"Sấm chớp" là danh từ chỉ gì?', 'Hiện tượng', 'Hoạt động'] },
  dong_tu: { ic: '🏃', t: 'Động từ',
    lines: ['Động từ là từ chỉ <b>hoạt động</b>: chạy, đi, viết, chèo, phơi…', 'Động từ còn chỉ <b>trạng thái</b>: lo lắng, yêu, nhớ, ngủ…', 'Thử đặt "đang" phía trước: <b>đang chạy, đang nhớ</b> nghe hợp thì thường là động từ.'],
    nho: 'Động từ chỉ hoạt động, trạng thái.',
    quick: ['Từ nào là động từ?', 'chèo', 'thuyền'] },
  tinh_tu: { ic: '🎨', t: 'Tính từ',
    lines: ['Tính từ là từ chỉ <b>đặc điểm, tính chất</b> của sự vật.', 'Chỉ <b>màu sắc</b>: xanh non, tím biếc. Chỉ <b>hình dáng, kích thước</b>: tròn trịa, cao ráo, to, nhỏ xíu.', 'Chỉ <b>phẩm chất</b>: hiền lành, chăm chỉ. Chỉ <b>âm thanh</b>: róc rách, líu lo. Chỉ <b>mùi vị</b>: ngọt, thơm.'],
    nho: 'Tính từ chỉ đặc điểm: màu sắc, hình dáng, tính chất.',
    quick: ['Từ nào là tính từ?', 'rậm rạp', 'cây cối'] },
  tt_muc_do: { ic: '📶', t: 'Mức độ của tính từ',
    lines: ['Mức độ <b>giảm đi</b> (nhẹ hơn): từ láy như <b>mằn mặn, vàng nhạt, nằng nặng</b>.', 'Mức độ <b>tăng lên</b> (mạnh hơn): <b>mặn chát, vàng rực, nặng trịch</b>.', 'Thêm "hơn, nhất": đẹp → đẹp hơn → đẹp nhất.'],
    nho: 'Mằn mặn là nhẹ đi. Mặn chát là mạnh lên.',
    quick: ['"Vàng rực" chỉ mức độ thế nào?', 'Tăng lên', 'Giảm đi'] },
  nhan_hoa: { ic: '🧸', t: 'Biện pháp nhân hóa',
    lines: ['Nhân hóa là làm cho con vật, đồ vật, cây cối… <b>giống như con người</b>.', 'Cách 1: <b>gọi vật bằng từ gọi người</b>: chị gió, ông mặt trời, cô đồng tiền.', 'Cách 2: <b>tả vật bằng từ tả người</b>: hoa mỉm cười, đồng hồ đứng, mặt đất âu yếm.', 'Cách 3: <b>nói với vật như nói với người</b>: "Chào bạn táo!"'],
    nho: 'Nhân hóa: gọi, tả, nói với vật như với người.',
    quick: ['Câu nào có nhân hóa?', 'Ông mặt trời mỉm cười.', 'Mặt trời rất sáng.'] },
  so_sanh_tv: { ic: '🪞', t: 'Biện pháp so sánh',
    lines: ['So sánh là đặt hai sự vật có nét giống nhau cạnh nhau.', 'Thường có từ: <b>như, tựa, giống như, là</b>.', 'Ví dụ: Hoa bưởi <b>như</b> một đám mây trắng. Mắt mèo tròn <b>như</b> hai hòn bi ve.'],
    nho: 'So sánh thường có chữ "như".',
    quick: ['Câu "Đôi cánh như hai mảnh lụa" dùng biện pháp gì?', 'So sánh', 'Nhân hóa'] },
  gach_ngang: { ic: '➖', t: 'Dấu gạch ngang',
    lines: ['Đánh dấu <b>lời nói của nhân vật</b> (lời đối thoại), đặt ở đầu dòng.', 'Đánh dấu <b>các ý liệt kê</b>, mỗi ý một dòng.', '<b>Nối các từ ngữ trong một liên danh</b>: tàu Hà Nội – Vinh, miền Bắc – Trung – Nam, Văn Miếu – Quốc Tử Giám.'],
    read: 'Dấu gạch ngang. Một: đánh dấu lời nói của nhân vật, lời đối thoại, đặt ở đầu dòng. Hai: đánh dấu các ý liệt kê, mỗi ý một dòng. Ba: nối các từ ngữ trong một liên danh, ví dụ: tàu Hà Nội gạch ngang Vinh; miền Bắc gạch ngang Trung gạch ngang Nam; Văn Miếu gạch ngang Quốc Tử Giám. Ghi nhớ: Gạch ngang: lời nói, liệt kê, nối liên danh.',
    nho: 'Gạch ngang: lời nói, liệt kê, nối liên danh.',
    quick: ['"Tàu Hà Nội – Vinh": dấu gạch ngang dùng để làm gì?', 'Nối các từ trong liên danh', 'Đánh dấu lời nói'], qread: 'Tàu Hà Nội gạch ngang Vinh: dấu gạch ngang dùng để làm gì?' },
  hai_cham: { ic: '❗', t: 'Dấu hai chấm',
    lines: ['Báo hiệu sau nó là <b>lời nói của nhân vật</b> (thường có ngoặc kép hoặc gạch đầu dòng).', 'Báo hiệu sau nó là <b>phần liệt kê</b> hoặc <b>phần giải thích</b>.'],
    nho: 'Hai chấm báo hiệu lời nói, liệt kê hoặc giải thích.',
    quick: ['Cô bé reo: "Chào bạn táo!". Dấu hai chấm báo hiệu gì?', 'Lời nói của nhân vật', 'Kết thúc câu'] },
  viet_hoa: { ic: '🔠', t: 'Viết hoa tên cơ quan, tổ chức',
    lines: ['Viết hoa <b>chữ cái đầu của bộ phận tạo thành tên riêng</b>.', 'Ví dụ: <b>Bộ Giáo dục và Đào tạo</b>, <b>Bệnh viện Đa khoa Hà Đông</b>.', 'Tên địa danh luôn viết hoa: Hà Giang, Thác Bà, Yên Bái.'],
    nho: 'Viết hoa chữ đầu mỗi bộ phận của tên.',
    quick: ['Cách viết nào đúng?', 'Bộ Giáo dục và Đào tạo', 'Bộ giáo dục và đào tạo'] },
  tuc_ngu: { ic: '📜', t: 'Thành ngữ, tục ngữ',
    lines: ['<b>Có chí thì nên</b>: có ý chí, quyết tâm thì sẽ thành công.', '<b>Ở hiền gặp lành</b>: sống hiền lành, nhân hậu sẽ gặp điều tốt.', '<b>Trâu buộc ghét trâu ăn</b>: chê người hay ghen tị.', '<b>Lửa thử vàng, gian nan thử sức</b>: khó khăn giúp thử thách con người.'],
    nho: 'Có chí thì nên.',
    quick: ['"Có chí thì nên" khuyên em điều gì?', 'Quyết tâm thì sẽ thành công', 'Không cần cố gắng'] },
  dat_cau: { ic: '✍️', t: 'Đặt câu cho đúng',
    lines: ['Câu phải <b>đủ ý</b>: ai (cái gì) – làm gì / thế nào.', '<b>Viết hoa</b> chữ cái đầu câu, cuối câu có <b>dấu chấm</b>.', 'Đọc lại câu, xem đã có đúng yêu cầu chưa (có danh từ? có nhân hóa?).'],
    nho: 'Đủ ý, viết hoa đầu câu, có dấu chấm cuối câu.',
    quick: ['Cuối câu kể cần có dấu gì?', 'Dấu chấm', 'Không cần dấu'] },
  ta_con_vat: { ic: '🐱', t: 'Bài văn tả con vật',
    lines: ['<b>Mở bài</b>: giới thiệu con vật (con gì, ở đâu, có từ khi nào).', '<b>Thân bài</b>: tả <b>ngoại hình</b> (bộ lông, đầu, mắt, tai, chân, đuôi) và <b>hoạt động, thói quen</b> (ăn, ngủ, bắt mồi, kêu…).', '<b>Kết bài</b>: nêu <b>tình cảm</b> của em, ích lợi và cách chăm sóc con vật.', 'Dùng <b>so sánh, nhân hóa</b> cho bài văn sinh động.'],
    nho: 'Mở bài giới thiệu. Thân bài tả hình dáng, hoạt động. Kết bài nêu tình cảm.',
    quick: ['Thân bài tả con vật gồm những gì?', 'Ngoại hình và hoạt động', 'Chỉ tên con vật'] },
  viet_thu: { ic: '✉️', t: 'Viết thư',
    lines: ['<b>Đầu thư</b>: địa điểm, ngày tháng năm; lời xưng hô (Ông bà kính yêu!).', '<b>Phần chính</b>: lí do viết thư; hỏi thăm sức khỏe; kể tin tức của mình; lời chúc.', '<b>Cuối thư</b>: lời chúc, hứa hẹn; chữ kí và tên.'],
    nho: 'Đầu thư, phần chính, cuối thư.',
    quick: ['Đầu bức thư cần viết gì?', 'Địa điểm, ngày tháng, lời xưng hô', 'Chữ kí'] },
  viet_don: { ic: '📝', t: 'Viết đơn',
    lines: ['Quốc hiệu, tiêu ngữ: <b>CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM – Độc lập – Tự do – Hạnh phúc</b>.', 'Địa điểm, ngày tháng; <b>tên đơn</b> (ĐƠN XIN…); <b>Kính gửi</b>…', 'Giới thiệu bản thân; <b>lí do</b> viết đơn; lời hứa, cảm ơn; chữ kí và tên.'],
    read: 'Viết đơn. Quốc hiệu, tiêu ngữ: Cộng hoà xã hội chủ nghĩa Việt Nam. Độc lập, Tự do, Hạnh phúc. Địa điểm, ngày tháng; tên đơn; kính gửi. Giới thiệu bản thân; lí do viết đơn; lời hứa, cảm ơn; chữ kí và tên. Ghi nhớ: Quốc hiệu, tên đơn, kính gửi, lí do, chữ kí.',
    nho: 'Quốc hiệu, tên đơn, kính gửi, lí do, chữ kí.',
    quick: ['Đơn xin nghỉ học cần nêu điều gì quan trọng?', 'Lí do xin nghỉ', 'Món ăn yêu thích'] },
  tuong_tuong: { ic: '🌈', t: 'Đoạn văn tưởng tượng',
    lines: ['Chọn câu chuyện đã đọc, đã nghe; tưởng tượng thêm <b>một đoạn mới</b> (kết thúc khác, nhân vật gặp chuyện mới…).', 'Giữ đúng <b>tính cách nhân vật</b>. Kể theo trình tự: mở đầu – diễn biến – kết thúc.', 'Câu cuối nêu cảm nghĩ hoặc bài học.'],
    nho: 'Tưởng tượng thêm, giữ đúng tính cách nhân vật.',
    quick: ['Viết đoạn văn tưởng tượng cần giữ điều gì?', 'Tính cách nhân vật', 'Tên tác giả'] },
};

/* Mẹo làm bài theo dạng câu */
const MEO = {
  calc: ['Viết các số <b>thẳng cột</b>: hàng đơn vị thẳng hàng đơn vị.', 'Cộng, trừ, nhân: tính <b>từ phải sang trái</b>, viết từng chữ số một. Có nhớ thì ghi <b>số nhớ nhỏ</b> để không quên.', 'Chia: tính <b>từ trái sang phải</b>: chia, nhân, trừ, rồi <b>hạ</b> chữ số tiếp theo.'],
  mcq: ['Đọc câu hỏi <b>2 lần</b>, chậm thôi.', 'Tìm <b>từ khóa</b> trong câu hỏi. Chú ý chữ <b>"không"</b>.', 'Gạch bỏ đáp án <b>sai rõ</b> trước, rồi chọn.'],
  tf: ['Đọc <b>từng ý một</b>.', 'Đúng như điều con biết → <b>Đ</b>. Không đúng → <b>S</b>.', 'Tính lại bằng nháp nếu có số.'],
  cls: ['Đọc từng từ, nghĩ xem nó chỉ <b>sự vật</b>, <b>hoạt động</b> hay <b>đặc điểm</b>.', 'Đặt thử từ vào câu: <b>"đang …"</b> hợp thì là động từ.', 'Chọn nhóm, nếu sai thì đọc lại thẻ nhớ.'],
  fill: ['Đọc <b>cả đoạn</b> một lần trước.', 'Điền <b>từ con chắc chắn</b> trước.', 'Điền xong, <b>đọc lại cả câu</b> xem có xuôi không.'],
  match: ['Đọc ý bên trái, <b>tìm ý hợp nghĩa</b> bên phải.', 'Nối <b>ý dễ nhất</b> trước.', 'Ý còn lại cuối cùng thường nối với nhau.'],
  open: ['Đọc kĩ đề, gạch chân <b>điều đề hỏi</b>.', 'Chọn những <b>ý đúng</b> trước.', 'Đọc bài mẫu, rồi <b>chép vào vở</b> 1 lần.'],
};
const TYPE_NAME = { calc: 'Đặt tính', mcq: 'Khoanh tròn', tf: 'Đúng – Sai', cls: 'Phân loại', fill: 'Điền từ', match: 'Nối cột', open: 'Tự luận' };

/* ===================================================================
   TOÁN
   =================================================================== */
const OPT_KI = ['Thế kỉ XVIII', 'Thế kỉ XIX', 'Thế kỉ XX', 'Thế kỉ XXI'];
const TOAN = [
  /* ---------------- ĐỀ 1 ---------------- */
  { id: 't1', name: 'Đề 1', qs: [
    M(1, ['gia_tri', 'hang_lop'], 'Trong các số dưới đây, số nào có chữ số 5 biểu thị 5000?', ['550 000', '23 025 356', '527 885', '2 556 505'], 1,
      'Số 23 025 356: chữ số 5 đứng ở <b>hàng nghìn</b> nên biểu thị 5000.', 'Tìm số có chữ số 5 đứng ở <b>hàng nghìn</b> (chữ số thứ 4 tính từ phải sang).'),
    M(2, 'chan_le', 'Dấu hiệu nhận biết một số là số chẵn là:', ['Số đó chia hết cho 2.', 'Số có tận cùng là 0; 2; 4; 6; 8.', 'Cả A và B đều sai.', 'Cả A và B đều đúng.'], 3,
      'Số chẵn vừa chia hết cho 2, vừa có tận cùng là 0, 2, 4, 6, 8. Vậy cả A và B đều đúng.', 'Thử với số 14: có chia hết cho 2 không? Tận cùng là mấy?'),
    M(3, 'bt_chu', 'Kết quả của biểu thức 5 × 134 × n với n = 2 là:', ['134', '13 400', '1304', '1340'], 3,
      '5 × 134 × 2 = 134 × (5 × 2) = 134 × 10 = 1340.', 'Thay n bằng 2. Nhân 5 với 2 trước cho dễ: được 10.'),
    M(4, 'hang_lop', 'Số nào có chữ số hàng chục triệu là 9 trong các số sau?', ['489 679 058', '976 308 000', '729 614 308', '396 703 888'], 3,
      'Số 396 703 888: lớp triệu là 396, chữ số 9 ở <b>hàng chục triệu</b>.', 'Lớp triệu là nhóm 3 chữ số đầu tiên bên trái. Hàng chục triệu là chữ số ở <b>giữa</b> nhóm đó.'),
    M(5, 'lam_tron', 'Số dân của một huyện là 571 839 người. Trong bài báo, cô phóng viên đã làm tròn số dân của huyện đó đến hàng trăm nghìn. Hỏi số dân đã làm tròn là số nào?', ['700 000', '500 000', '600 000', '800 000'], 2,
      'Hàng trăm nghìn là 5, chữ số bên phải là 7 (từ 5 trở lên) nên thêm 1: được <b>600 000</b>.', 'Nhìn chữ số ngay bên phải hàng trăm nghìn. Đó là chữ số 7: lớn hơn hay bé hơn 5?'),
    M(6, ['the_ki', 'la_ma'], 'Câu nào sau đây <b>không</b> đúng?', ['Thế kỉ XX là thế kỉ thứ 10.', 'XIX là 19.', 'Thế kỉ thứ 8 được viết là thế kỉ VIII.', '100 năm là 1 thế kỉ.'], 0,
      'Thế kỉ XX là thế kỉ thứ <b>20</b>, không phải thứ 10. Câu A sai.', 'Thế kỉ XX viết bằng hai chữ X, mỗi chữ X là 10. Vậy đó là thế kỉ thứ mấy?',
      { ro: [0, 'Chữ số La Mã ích i ích là 19.'] }),
    M(7, 'dien_tich_dv', '4 m² 7 dm² = …… dm². Số cần điền vào chỗ trống là:', ['47', '407', '4007', '40 007'], 1,
      '4 m² = 400 dm². 400 + 7 = <b>407 dm²</b>.', '1 m² = 100 dm². Vậy 4 m² bằng bao nhiêu dm²?'),
    M(8, 'vuong_goc', 'Cho hình vẽ bên. Cạnh AB vuông góc với cạnh:', ['BD', 'AD', 'DC', 'BC'], 1,
      'Ở đỉnh A có dấu góc vuông, hai cạnh tạo nên góc đó là AB và <b>AD</b>.', 'Tìm dấu góc vuông ở đỉnh A. Cạnh nào cùng với AB tạo nên góc vuông đó?', { fig: FIG.t1c8 }),
    CALC(9, '257696+782814', 'Bài 1'), CALC(10, '635901-543638', 'Bài 1'), CALC(11, '14756x3', 'Bài 1'), CALC(12, '147625:5', 'Bài 1'),
    M(13, ['hcn', 'tong_hieu'], 'Một tấm gỗ hình chữ nhật có chu vi là 36 dm. Chiều dài của tấm gỗ hơn chiều rộng 6 dm. Tính diện tích tấm gỗ hình chữ nhật.', ['72 dm²', '108 dm²', '36 dm²', '180 dm²'], 0,
      'Nửa chu vi: 36 : 2 = 18 (dm).<br>Chiều dài: (18 + 6) : 2 = 12 (dm).<br>Chiều rộng: 18 − 12 = 6 (dm).<br>Diện tích: 12 × 6 = <b>72 dm²</b>.', 'Bước 1: tìm nửa chu vi, chính là dài cộng rộng. Bước 2: dùng tổng – hiệu tìm dài và rộng.', { lbl: 'Bài 2' }),
    M(14, 'thuan_tien', 'Tính bằng cách thuận tiện: 2024 + 1118 + 2026', ['5168', '5068', '5268', '4168'], 0,
      '2024 + 1118 + 2026 = (2024 + 2026) + 1118 = 4050 + 1118 = <b>5168</b>.', '2024 và 2026 cộng lại được số tròn chục.', { lbl: 'Bài 3' }),
    M(15, 'thuan_tien', 'Tính bằng cách thuận tiện: 1282 + 2005 − 3546 + 4218 − 454 + 995', ['4500', '5500', '3500', '4400'], 0,
      '= (1282 + 4218) + (2005 + 995) − (3546 + 454)<br>= 5500 + 3000 − 4000 = <b>4500</b>.', 'Ghép cặp: 1282 với 4218; 2005 với 995; 3546 với 454.', { lbl: 'Bài 3' }),
    M(16, 'dat_cong', 'Điền chữ số thích hợp vào vị trí dấu *: 2*7*4 + 14*57 = *844*. Phép tính đúng là:', ['22 784 + 14 657 = 38 441', '23 784 + 14 657 = 38 441', '23 784 + 14 557 = 38 441', '23 774 + 14 657 = 38 441'], 1,
      'Thử lại: 23 784 + 14 657 = <b>38 441</b>. Đúng!', 'Cộng thử từng đáp án từ hàng đơn vị: 4 + 7 = 11, viết 1. Vậy dấu * cuối cùng là 1.',
      { lbl: 'Bài 4', qr: 'Điền chữ số thích hợp vào vị trí dấu sao. Số thứ nhất: hai, sao, bảy, sao, bốn. Cộng số thứ hai: một, bốn, sao, năm, bảy. Bằng: sao, tám, bốn, bốn, sao. Phép tính đúng là:' }),
  ] },

  /* ---------------- ĐỀ 2 ---------------- */
  { id: 't2', name: 'Đề 2', qs: [
    M(1, 'doc_so', 'Số 62 570 300 được đọc là:', ['Sáu trăm hai mươi lăm triệu bảy mươi nghìn ba trăm.', 'Sáu hai triệu năm bảy nghìn ba trăm.', 'Sáu mươi hai triệu năm trăm bảy mươi nghìn ba trăm.', 'Sáu hai triệu năm trăm bảy mươi nghìn ba trăm.'], 2,
      '62 | 570 | 300: sáu mươi hai <b>triệu</b>, năm trăm bảy mươi <b>nghìn</b>, ba trăm.', 'Tách lớp: 62 triệu, 570 nghìn, 300.'),
    M(2, 'hang_lop', 'Trong số 34 652 471, chữ số 3 thuộc hàng nào? Lớp nào?', ['Hàng trăm, lớp đơn vị.', 'Hàng nghìn, lớp nghìn.', 'Hàng trăm nghìn, lớp nghìn.', 'Hàng chục triệu, lớp triệu.'], 3,
      '34 | 652 | 471: chữ số 3 ở lớp triệu, hàng <b>chục triệu</b>.', 'Chữ số 3 đứng đầu, nằm trong nhóm 34. Nhóm đó là lớp gì?'),
    M(3, 'doc_so', 'Viết số sau: "Tám trăm hai mươi ba nghìn không trăm mười tám".', ['812 308', '823 108', '832 008', '823 018'], 3,
      'Tám trăm hai mươi ba nghìn → 823. Không trăm mười tám → 018. Ghép lại: <b>823 018</b>.', '"Không trăm mười tám" là 018.'),
    M(4, 'kl', '3 tấn 50 kg = …… kg.', ['3050', '300 050', '350', '30 050'], 0,
      '3 tấn = 3000 kg. 3000 + 50 = <b>3050 kg</b>.', '1 tấn = 1000 kg.'),
    M(5, ['hcn', 'tong_hieu'], 'Một khu vườn hình chữ nhật có tổng độ dài 2 cạnh liên tiếp bằng 48 m, chiều dài hơn chiều rộng 8 m. Diện tích khu vườn là:', ['96 m²', '560 m²', '42 m²', '960 m²'], 1,
      'Dài + rộng = 48 m.<br>Chiều dài: (48 + 8) : 2 = 28 (m). Chiều rộng: 48 − 28 = 20 (m).<br>Diện tích: 28 × 20 = <b>560 m²</b>.', '2 cạnh liên tiếp là chiều dài và chiều rộng. Dùng tổng – hiệu.'),
    FL(0, ['goc', 'vuong_goc'], 'Quan sát hình ABCDE (có đường chéo AD) rồi điền vào chỗ trống:',
      'Hình bên có [[4]] góc vuông, [[2]] góc tù và [[3]] góc nhọn.<br>Cạnh AE vuông góc với cạnh [[ED|AB#v]] và cạnh [[ED|AB#v]].',
      ['2', '3', '4', '5', 'ED', 'AB', 'BC', 'CD'], 'Tìm các dấu góc vuông trước. Góc rộng hơn góc vuông là góc tù, góc hẹp hơn góc vuông là góc nhọn.',
      { fig: FIG.t2c6, why: '<b>4 góc vuông:</b><br>– Góc đỉnh A, cạnh AB và AE.<br>– Góc đỉnh E, cạnh EA và ED.<br>– Góc đỉnh D, cạnh DA và DC.<br>– Góc đỉnh C, cạnh CB và CD.<br><b>2 góc tù:</b><br>– Góc đỉnh D, cạnh DC và DE.<br>– Góc đỉnh B, cạnh BA và BC.<br><b>3 góc nhọn:</b><br>– Góc đỉnh A, cạnh AE và AD.<br>– Góc đỉnh D, cạnh DA và DE.<br>– Góc đỉnh A, cạnh AB và AD.<br>Cạnh AE vuông góc với cạnh <b>ED</b> và cạnh <b>AB</b>.' }),
    M(6, 'thuan_tien', 'Phép tính (25 + a) + 75 có thể được viết thành phép tính nào dưới đây?', ['25 + (a + 75)', 'a + 100', 'a + 25', 'a + 75'], [0, 1],
      'Theo tính chất kết hợp: (25 + a) + 75 = 25 + (a + 75). Đổi chỗ rồi nhóm 25 với 75: = a + 100. Cả A và B đều đúng.', 'Nhóm lại 25 với 75 thì được bao nhiêu?'),
    M(7, 'thu_tu', 'Giá trị của biểu thức 5125 − 575 : 5 là:', ['4950', '5001', '5010', '5100'], 2,
      'Chia trước: 575 : 5 = 115. Rồi trừ: 5125 − 115 = <b>5010</b>.', 'Nhân chia trước, cộng trừ sau.'),
    FL(8, ['kl', 'thoi_gian', 'dien_tich_dv'], 'Điền số thích hợp vào chỗ chấm:',
      'a) 4 tạ 5 kg = [[405]] kg<br>b) 3 giờ 15 phút = [[195]] phút<br>c) 580 dm² = [[5]] m² [[80]] dm²<br>d) 4 tấn 8 yến = [[408]] yến',
      ['405', '45', '195', '315', '5', '80', '408', '48'], '1 tạ = 100 kg. 1 giờ = 60 phút. 1 m² = 100 dm². 1 tấn = 100 yến.', { lbl: 'Bài 1' }),
    CALC(9, '236105+82993', 'Bài 2'), CALC(10, '935807-52453', 'Bài 2'), CALC(11, '23365x8', 'Bài 2'), CALC(12, '34935:7', 'Bài 2'),
    M(13, ['tuoi', 'tong_hieu'], 'Hiện nay tổng số tuổi của hai bố con là 50 tuổi. Tuổi bố hơn tuổi con là 28 tuổi. Tính số tuổi của bố và con hiện nay.', ['Bố 39 tuổi, con 11 tuổi.', 'Bố 28 tuổi, con 22 tuổi.', 'Bố 39 tuổi, con 22 tuổi.', 'Bố 50 tuổi, con 22 tuổi.'], 0,
      'Tuổi con: (50 − 28) : 2 = 11 (tuổi).<br>Tuổi bố: 11 + 28 = 39 (tuổi).<br>Đáp số: bố 39 tuổi, con 11 tuổi. Nhớ vẽ sơ đồ khi làm bài nhé.', 'Số bé = (Tổng − Hiệu) : 2. Thử lại: hai tuổi cộng lại có bằng 50 không?', { lbl: 'Bài 3' }),
    M(14, 'thuan_tien', 'Tính bằng cách thuận tiện: 128 + 255 + 145 + 472', ['1000', '900', '1100', '990'], 0,
      '= (128 + 472) + (255 + 145) = 600 + 400 = <b>1000</b>.', '128 + 472 tròn trăm. 255 + 145 cũng tròn trăm.', { lbl: 'Bài 4' }),
    M(15, 'thuan_tien', 'Tính bằng cách thuận tiện: 3850 + (2680 + 1150) + 2320', ['10 000', '9000', '11 000', '10 100'], 0,
      '= (3850 + 1150) + (2680 + 2320) = 5000 + 5000 = <b>10 000</b>.', 'Tìm cặp cộng lại được 5000.', { lbl: 'Bài 4' }),
  ] },

  /* ---------------- ĐỀ 3 ---------------- */
  { id: 't3', name: 'Đề 3', qs: [
    M(1, 'doc_so', 'Số 134 095 314 đọc là:', ['Một trăm ba mươi tư triệu không trăm chín mươi lăm nghìn ba trăm mười bốn.', 'Một trăm ba tư triệu chín mươi lăm nghìn ba trăm mười bốn.', 'Một trăm ba mươi tư triệu không trăm chín mươi năm nghìn ba trăm mười bốn.', 'Một trăm ba tư triệu không trăm chín mươi lăm nghìn ba trăm mười bốn.'], 0,
      '134 | 095 | 314: một trăm ba mươi tư triệu, <b>không trăm</b> chín mươi <b>lăm</b> nghìn, ba trăm mười bốn.', 'Lớp nghìn là 095: phải đọc "không trăm". Số 5 sau "mươi" đọc là "lăm".'),
    M(2, 'hang_lop', 'Trong số 5 148 627, chữ số 6 thuộc:', ['Hàng chục nghìn, lớp nghìn.', 'Hàng nghìn, lớp nghìn.', 'Hàng trăm, lớp đơn vị.', 'Hàng triệu, lớp triệu.'], 2,
      '5 | 148 | 627: chữ số 6 ở lớp đơn vị, <b>hàng trăm</b>.', 'Chữ số 6 nằm trong nhóm cuối cùng 627.'),
    M(3, 'the_ki', 'Bác Hồ sinh năm 1890, năm đó thuộc thế kỉ:', ['Thế kỉ XVII', 'Thế kỉ XVIII', 'Thế kỉ XIX', 'Thế kỉ XX'], 2,
      'Năm 1890: bỏ 2 số cuối được 18, cộng 1 là <b>19</b>. Thế kỉ XIX.', 'Bỏ 2 chữ số cuối, cộng thêm 1.'),
    M(4, 'gia_tri', 'Trong số 2 815 794, giá trị của chữ số 8 hơn giá trị của chữ số 1 số đơn vị là:', ['7 đơn vị', '790 000 đơn vị', '79 000 đơn vị', '7900 đơn vị'], 1,
      'Chữ số 8 có giá trị 800 000. Chữ số 1 có giá trị 10 000.<br>800 000 − 10 000 = <b>790 000</b>.', 'Tìm giá trị của chữ số 8 và chữ số 1 trước, rồi trừ.'),
    M(5, 'hcn', 'Cô Hà có một mảnh đất hình chữ nhật dài 32 m, chiều dài mảnh đất gấp 4 lần chiều rộng. Cô chia mảnh đất đó thành 4 lô bằng nhau. Vậy diện tích của mỗi lô đất là:', ['80 m²', '32 m²', '60 m²', '64 m²'], 3,
      'Chiều rộng: 32 : 4 = 8 (m).<br>Diện tích: 32 × 8 = 256 (m²).<br>Mỗi lô: 256 : 4 = <b>64 m²</b>.', 'Tìm chiều rộng trước: dài gấp 4 lần rộng.'),
    M(6, 'the_ki', 'Anh Hưng sinh vào ngày cuối cùng của tháng cuối cùng trong năm cuối cùng của thế kỉ XX. Vậy anh sinh vào ngày, tháng, năm nào?', ['Ngày 31 tháng 12 năm 2000.', 'Ngày 30 tháng 12 năm 2000.', 'Ngày 30 tháng 12 năm 1999.', 'Ngày 31 tháng 12 năm 2001.'], 0,
      'Thế kỉ XX kéo dài từ năm 1901 đến năm <b>2000</b>. Tháng cuối là tháng 12, ngày cuối là ngày 31.', 'Năm cuối cùng của thế kỉ XX là năm 2000 (không phải 1999).'),
    M(7, 'the_ki', 'Năm 2010 kỉ niệm 1000 năm Thăng Long Hà Nội. 1000 năm trước, vua Lý Công Uẩn dời đô về Thăng Long. Năm đó thuộc thế kỉ:', ['Thế kỉ XX', 'Thế kỉ XXI', 'Thế kỉ X', 'Thế kỉ XI'], 3,
      'Năm dời đô: 2010 − 1000 = 1010. Bỏ 2 số cuối được 10, cộng 1 là <b>11</b>: thế kỉ XI.', 'Tìm năm dời đô trước: 2010 − 1000.'),
    M(8, 'bt_chu', 'Với a = 5, b = 105 thì biểu thức 256 + b − 3 × a có giá trị là:', ['364', '1790', '562', '346'], 3,
      '256 + 105 − 3 × 5 = 256 + 105 − 15 = 361 − 15 = <b>346</b>.', 'Thay số rồi làm phép nhân trước.'),
    CALC(9, '182555+74829', 'Bài 1'), CALC(10, '85579:5', 'Bài 1'), CALC(11, '17219x4', 'Bài 1'),
    M(12, 'thu_tu', 'Tính giá trị của biểu thức: 281 250 + 7015 × 4', ['309 310', '1 153 060', '308 310', '288 265'], 0,
      'Nhân trước: 7015 × 4 = 28 060.<br>281 250 + 28 060 = <b>309 310</b>.', 'Nhân trước, cộng sau.', { lbl: 'Bài 2' }),
    M(13, 'thu_tu', 'Tính giá trị của biểu thức: 250 000 + 12 860 : 4 − 53 215', ['200 000', '210 000', '52 411', '199 000'], 0,
      'Chia trước: 12 860 : 4 = 3215.<br>250 000 + 3215 = 253 215.<br>253 215 − 53 215 = <b>200 000</b>.', 'Chia trước, rồi cộng trừ từ trái sang phải.', { lbl: 'Bài 2' }),
    M(14, ['hcn', 'tong_hieu'], 'Một thửa ruộng hình chữ nhật có chu vi 98 m. Chiều dài hơn chiều rộng 9 m. Tính diện tích thửa ruộng đó.', ['580 m²', '490 m²', '980 m²', '600 m²'], 0,
      'Nửa chu vi: 98 : 2 = 49 (m).<br>Chiều dài: (49 + 9) : 2 = 29 (m). Chiều rộng: 49 − 29 = 20 (m).<br>Diện tích: 29 × 20 = <b>580 m²</b>.', 'Tìm nửa chu vi trước.', { lbl: 'Bài 3a' }),
    M(15, 'hcn', 'Thửa ruộng ở câu trước có diện tích 580 m². Nếu 1 mét vuông thu hoạch được 5 kg thóc thì thửa ruộng thu hoạch được bao nhiêu ki-lô-gam thóc?', ['2900 kg', '585 kg', '116 kg', '2500 kg'], 0,
      '580 × 5 = <b>2900 kg</b> thóc.', 'Mỗi mét vuông được 5 kg. Có 580 mét vuông.', { lbl: 'Bài 3b' }),
    M(16, ['tong_hieu', 'kl'], 'Lừa và ngựa cùng chở hàng, tất cả là 1 tạ 70 kg. Lừa bảo ngựa: "Nếu tớ chuyển 10 kg hàng sang lưng cậu thì chúng ta mới chở hàng nặng như nhau." Hỏi mỗi con chở bao nhiêu ki-lô-gam hàng?', ['Lừa 95 kg, ngựa 75 kg.', 'Lừa 90 kg, ngựa 80 kg.', 'Lừa 75 kg, ngựa 95 kg.', 'Lừa 85 kg, ngựa 85 kg.'], 0,
      'Tổng: 1 tạ 70 kg = 170 kg.<br>Lừa chuyển 10 kg thì bằng nhau, vậy lừa hơn ngựa: 10 × 2 = 20 (kg).<br>Lừa: (170 + 20) : 2 = 95 (kg). Ngựa: 170 − 95 = 75 (kg).', 'Bẫy: hiệu không phải là 10 kg! Lừa bớt 10 kg, ngựa thêm 10 kg mới bằng nhau, nên hiệu là 20 kg.', { lbl: 'Bài 4' }),
  ] },

  /* ---------------- ĐỀ 4 ---------------- */
  { id: 't4', name: 'Đề 4', qs: [
    M(1, ['doc_so', 'hang_lop'], 'Số gồm: 15 triệu, 8 nghìn, 5 trăm và 6 chục được viết là:', ['15 008 506', '15 008 560', '15 800 560', '15 800 506'], 1,
      '15 triệu → 15. Lớp nghìn: 8 nghìn → 008. Lớp đơn vị: 5 trăm 6 chục → 560. Số là <b>15 008 560</b>.', '6 chục là 60, không phải 6.'),
    M(2, 'gia_tri', 'Trong số 954 384 671, giá trị của chữ số 8 gấp bao nhiêu lần giá trị của chữ số 1?', ['8', '800', '8000', '80 000'], 3,
      'Chữ số 8 ở hàng chục nghìn: giá trị 80 000. Chữ số 1 ở hàng đơn vị: giá trị 1.<br>80 000 : 1 = <b>80 000</b> lần.', 'Tìm giá trị của chữ số 8: nó ở hàng nào?'),
    M(3, 'so_sanh', 'Số liệu điều tra dân số ngày 23/3/2023: Việt Nam có 99 494 656 người. Liên bang Nga có 145 677 146 người. Hàn Quốc có 51 340 124 người. Tên các nước theo thứ tự số dân <b>tăng dần</b> là:', ['Việt Nam, Liên bang Nga, Hàn Quốc.', 'Liên bang Nga, Việt Nam, Hàn Quốc.', 'Liên bang Nga, Hàn Quốc, Việt Nam.', 'Hàn Quốc, Việt Nam, Liên bang Nga.'], 3,
      'Hàn Quốc (51 triệu) < Việt Nam (99 triệu) < Nga (145 triệu).', 'Tăng dần là từ bé đến lớn. Số nào ít chữ số nhất?'),
    M(4, 'vuong_goc', 'Trong hình chữ nhật bên có tất cả bao nhiêu cặp cạnh vuông góc với nhau?', ['2 cặp', '3 cặp', '1 cặp', '4 cặp'], 3,
      'Hình chữ nhật có 4 góc vuông, mỗi góc vuông là 1 cặp cạnh vuông góc. Vậy có <b>4 cặp</b>. Hai đường chéo không vuông góc với cạnh nào.', 'Đếm số góc vuông của hình chữ nhật.', { fig: FIG.t4c4 }),
    M(5, 'the_ki', 'Năm 981, Lê Đại Hành chiến thắng quân Tống. Năm đó thuộc thế kỉ:', ['Thế kỉ IX', 'Thế kỉ X', 'Thế kỉ XI', 'Thế kỉ VIII'], 1,
      'Năm 981: bỏ 2 số cuối được 9, cộng 1 là <b>10</b>: thế kỉ X.', 'Năm 981 có 3 chữ số. Bỏ 2 chữ số cuối còn 9.'),
    M(6, 'dien_tich_dv', 'Số thích hợp điền vào chỗ chấm để 18 m² 25 cm² = …… cm² là:', ['180 025', '1825', '18 025', '180 250'], 0,
      '1 m² = 10 000 cm². 18 m² = 180 000 cm². 180 000 + 25 = <b>180 025 cm²</b>.', '1 m² = 10 000 cm² (thêm 4 chữ số 0).'),
    M(7, ['tuoi', 'tong_hieu'], 'Tổng số tuổi của bố và mẹ là 69 tuổi. Bố hơn mẹ 5 tuổi. Hỏi bố bao nhiêu tuổi?', ['32 tuổi', '64 tuổi', '37 tuổi', '74 tuổi'], 2,
      'Tuổi bố: (69 + 5) : 2 = <b>37</b> (tuổi).', 'Bố là số lớn. Số lớn = (Tổng + Hiệu) : 2.'),
    M(8, 'kl', '3 tấn 18 kg = …… kg', ['30 018', '30 180', '3018', '318 000'], 2,
      '3 tấn = 3000 kg. 3000 + 18 = <b>3018 kg</b>.', '1 tấn = 1000 kg.'),
    CALC(9, '859276+97035', 'Bài 1'), CALC(10, '954162-126080', 'Bài 1'), CALC(11, '57250x3', 'Bài 1'), CALC(12, '68768:4', 'Bài 1'),
    M(13, ['tim_x', 'dat_chia'], 'Điền số thích hợp vào chỗ trống: …… : 9 = 21 623 : 7', ['27 801', '3089', '194 607', '27 081'], 0,
      '21 623 : 7 = 3089.<br>Số cần tìm: 3089 × 9 = <b>27 801</b>.', 'Tính vế phải trước. Muốn tìm số bị chia, lấy thương nhân với số chia.', { lbl: 'Bài 2a' }),
    M(14, 'bt_chu', 'Tính giá trị biểu thức 45 890 − m × n với m = 1280; n = 4', ['40 770', '178 440', '44 610', '41 770'], 0,
      '45 890 − 1280 × 4 = 45 890 − 5120 = <b>40 770</b>.', 'Thay số, nhân trước rồi trừ.', { lbl: 'Bài 2b' }),
    M(15, ['hcn', 'tong_hieu'], 'Một thửa ruộng hình chữ nhật có chu vi là 36 m, chiều rộng kém chiều dài 12 m. Tính diện tích thửa ruộng đó.', ['45 m²', '81 m²', '135 m²', '72 m²'], 0,
      'Nửa chu vi: 36 : 2 = 18 (m).<br>Chiều dài: (18 + 12) : 2 = 15 (m). Chiều rộng: 18 − 15 = 3 (m).<br>Diện tích: 15 × 3 = <b>45 m²</b>.', 'Tìm nửa chu vi trước rồi dùng tổng – hiệu.', { lbl: 'Bài 3a' }),
    M(16, 'hcn', 'Thửa ruộng ở câu trước rộng 45 m². Người ta trồng rau, cứ 9 m² thu hoạch được 27 kg rau. Hỏi thu hoạch được tất cả bao nhiêu ki-lô-gam rau?', ['135 kg', '243 kg', '1215 kg', '5 kg'], 0,
      '45 m² gấp 9 m² số lần: 45 : 9 = 5 (lần).<br>Số rau: 27 × 5 = <b>135 kg</b>.', '45 m² gồm mấy phần 9 m²?', { lbl: 'Bài 3b' }),
    M(17, 'nhan_chung', 'Tính bằng cách thuận tiện nhất: 54 × 47 − 47 × 53 − 20 − 2', ['25', '47', '69', '2'], 0,
      '= 47 × (54 − 53) − (20 + 2) = 47 × 1 − 22 = 47 − 22 = <b>25</b>.', 'Thừa số chung là 47.', { lbl: 'Bài 4' }),
  ] },

  /* ---------------- ĐỀ 5 ---------------- */
  { id: 't5', name: 'Đề 5', qs: [
    M(1, 'dien_tich_dv', '436 dm² = …… m² …… dm², kết quả là:', ['4 m² 36 dm²', '43 m² 6 dm²', '40 m² 36 dm²', '436 m²'], 0,
      '436 dm² = 400 dm² + 36 dm² = <b>4 m² 36 dm²</b>.', '100 dm² = 1 m².'),
    M(2, 'the_ki', 'Bác Hồ ra đi tìm đường cứu nước vào năm 1911. Năm đó thuộc thế kỉ nào?', OPT_KI, 2,
      'Năm 1911: 19 + 1 = <b>20</b>. Thế kỉ XX.', 'Bỏ 2 chữ số cuối, cộng thêm 1.'),
    M(3, 'doc_so', 'Số 42 570 300 được đọc là:', ['Bốn trăm hai mươi lăm triệu bảy mươi nghìn ba trăm.', 'Bốn hai triệu năm bảy nghìn ba trăm.', 'Bốn mươi hai triệu năm trăm bảy mươi nghìn ba trăm.', 'Bốn triệu hai trăm năm bảy nghìn ba trăm.'], 2,
      '42 | 570 | 300: bốn mươi hai triệu, năm trăm bảy mươi nghìn, ba trăm.', 'Tách lớp: 42 triệu, 570 nghìn, 300.'),
    M(4, 'hang_lop', 'Trong số 9 352 471, chữ số 3 thuộc hàng nào? Lớp nào?', ['Hàng trăm, lớp đơn vị.', 'Hàng nghìn, lớp nghìn.', 'Hàng trăm nghìn, lớp nghìn.', 'Hàng chục nghìn, lớp nghìn.'], 2,
      '9 | 352 | 471: chữ số 3 đứng đầu lớp nghìn, là <b>hàng trăm nghìn</b>.', 'Chữ số 3 đứng đầu nhóm 352.'),
    M(5, 'kl', '3 tấn 50 kg = …… kg', ['3050', '30 050', '350', '3500'], 0,
      '3000 + 50 = <b>3050 kg</b>.', '1 tấn = 1000 kg.'),
    M(6, 'bt_chu', 'Cho a = 8264; b = 1459. Giá trị biểu thức a + b là:', ['9723', '9713', '9623', '6805'], 0,
      '8264 + 1459 = <b>9723</b>.', 'Thay số rồi cộng, nhớ đừng quên "nhớ 1".'),
    M(7, 'hang_lop', 'Số 9 760 345 gồm:', ['9 triệu, 7 trăm nghìn, 6 chục nghìn, 3 trăm, 4 chục và 5 đơn vị.', '9 triệu, 7 trăm nghìn, 6 nghìn, 3 trăm, 4 chục và 5 đơn vị.', '9 triệu, 7 triệu, 6 trăm nghìn, 3 trăm, 4 chục và 5 đơn vị.', '97 triệu, 6 trăm nghìn, 3 trăm, 4 chục và 5 đơn vị.'], 0,
      '9 | 760 | 345: lớp nghìn 760 gồm 7 trăm nghìn, 6 chục nghìn, 0 nghìn.', 'Lớp nghìn là 760: số 6 ở hàng chục nghìn.'),
    M(8, 'thu_tu', 'Bác Ba mua một chiếc ti vi giá 9 triệu đồng, một chiếc máy giặt giá 7 triệu đồng. Cửa hàng giảm cho bác 500 000 đồng mỗi mặt hàng. Vậy bác Ba cần phải trả số tiền là:', ['16 000 000 đồng', '15 000 000 đồng', '15 500 000 đồng', '14 500 000 đồng'], 1,
      'Tổng giá: 9 000 000 + 7 000 000 = 16 000 000 (đồng).<br>Được giảm: 500 000 × 2 = 1 000 000 (đồng).<br>Phải trả: 16 000 000 − 1 000 000 = <b>15 000 000 đồng</b>.', '"Mỗi mặt hàng" giảm 500 000 đồng, bác mua 2 mặt hàng.'),
    CL(9, 'so_sanh', 'Chọn dấu thích hợp (lớn hơn, bé hơn, bằng) để điền vào chỗ chấm:', ['&gt; lớn hơn', '&lt; bé hơn', '= bằng'],
      [['18 575 361 …… 18 575 320', 0], ['24 790 000 …… 611 999', 0], ['32 000 …… 30 000 + 2000 + 7', 1], ['2 000 004 …… 200 000 + 4', 0], ['9 800 320 …… 9 000 000 + 800 000 + 300 + 20', 2]],
      'a) lớn hơn · b) lớn hơn (nhiều chữ số hơn) · c) 32 000 bé hơn 32 007 · d) 2 000 004 lớn hơn 200 004 · e) bằng 9 800 320.', 'Vế nào có phép cộng thì tính ra số trước, rồi mới so sánh.', { lbl: 'Bài 1' }),
    CALC(10, '610281+191909', 'Bài 2'), CALC(11, '195075-51628', 'Bài 2'), CALC(12, '114079x7', 'Bài 2'), CALC(13, '58679:6', 'Bài 2'),
    M(14, 'tong_hieu', 'Một nông trại nuôi được 22 500 con gà và vịt. Số gà nhiều hơn số vịt là 1022 con. Hỏi nông trại nuôi được bao nhiêu con gà, bao nhiêu con vịt?', ['11 761 con gà, 10 739 con vịt.', '10 739 con gà, 11 761 con vịt.', '11 750 con gà, 10 750 con vịt.', '12 761 con gà, 9739 con vịt.'], 0,
      'Số gà: (22 500 + 1022) : 2 = 11 761 (con).<br>Số vịt: 22 500 − 11 761 = 10 739 (con).', 'Gà nhiều hơn: gà là số lớn.', { lbl: 'Bài 3' }),
    M(15, 'thuan_tien', 'Tính bằng cách thuận tiện: 2654 + 1273 + 3346', ['7273', '7173', '6273', '7283'], 0,
      '= (2654 + 3346) + 1273 = 6000 + 1273 = <b>7273</b>.', '2654 + 3346 tròn nghìn.', { lbl: 'Bài 4' }),
    M(16, 'thuan_tien', 'Tính bằng cách thuận tiện: 4963 + 1034 + 1037 + 966', ['8000', '7000', '8100', '9000'], 0,
      '= (4963 + 1037) + (1034 + 966) = 6000 + 2000 = <b>8000</b>.', 'Ghép 4963 với 1037; 1034 với 966.', { lbl: 'Bài 4' }),
  ] },

  /* ---------------- ĐỀ 6 ---------------- */
  { id: 't6', name: 'Đề 6', qs: [
    M(1, 'doc_so', 'Số "Bảy trăm hai mươi ba nghìn không trăm mười tám" được viết là:', ['723 018', '723 180', '732 018', '723 108'], 0,
      'Bảy trăm hai mươi ba nghìn → 723. Không trăm mười tám → 018. Số <b>723 018</b>.', '"Không trăm mười tám" là 018.'),
    M(2, 'gia_tri', 'Trong số 95 427 002, giá trị của chữ số 5 là:', ['5 000 000', '500 000', '50 000 000', '5'], 0,
      '95 | 427 | 002: chữ số 5 ở hàng triệu, giá trị <b>5 000 000</b>.', 'Chữ số 5 nằm trong lớp triệu (nhóm 95).'),
    M(3, 'kl', '7 tấn 45 yến = …… kg', ['7450', '7045', '745', '11 500'], 0,
      '7 tấn = 7000 kg. 45 yến = 450 kg. 7000 + 450 = <b>7450 kg</b>.', '1 yến = 10 kg.'),
    M(4, 'dien_tich_dv', 'Điền dấu thích hợp: 657 dm² …… 6 m² 57 dm²', ['&gt;', '&lt;', '='], 2,
      '6 m² 57 dm² = 600 + 57 = 657 dm². Hai bên <b>bằng nhau</b>.', 'Đổi 6 m² 57 dm² ra dm² rồi so sánh.', { ro: ['dấu lớn hơn', 'dấu bé hơn', 'dấu bằng'] }),
    M(5, 'lam_tron', 'Làm tròn số 73 428 589 đến hàng trăm nghìn được số:', ['73 400 000', '73 500 000', '73 000 000', '73 430 000'], 0,
      'Hàng trăm nghìn là 4, chữ số bên phải là 2 (bé hơn 5) nên giữ nguyên: <b>73 400 000</b>.', 'Chữ số ngay bên phải hàng trăm nghìn là 2.'),
    M(6, 'the_ki', 'Năm 1887, một nhà phát minh người Đức đã phát minh ra kính áp tròng. Năm đó thuộc thế kỉ:', OPT_KI, 1,
      'Năm 1887: 18 + 1 = <b>19</b>. Thế kỉ XIX.', 'Bỏ 2 chữ số cuối, cộng thêm 1.'),
    M(7, 'tong_hieu', 'Tổng hai số là 45, hiệu hai số là 5. Vậy hai số đó là:', ['25 và 20', '40 và 5', '30 và 15', '25 và 15'], 0,
      'Số lớn: (45 + 5) : 2 = 25. Số bé: 45 − 25 = 20.', 'Thử lại: tổng có bằng 45 và hiệu có bằng 5 không?'),
    M(8, 'song_song', 'Trong hình vẽ, những cặp cạnh song song với nhau là:', ['MN // AC và NP // AB', 'MN // AB và NP // AC', 'MN // NP và AB // AC', 'BP // MN và AC // NP'], 0,
      'MN nằm ngang giống AC → MN song song với AC. NP đứng thẳng giống AB → NP song song với AB.', 'Tìm đoạn nằm ngang giống AC và đoạn đứng thẳng giống AB.', { fig: FIG.t6c8 }),
    CALC(9, '291909+10281', 'Bài 1'), CALC(10, '395075-51628', 'Bài 1'), CALC(11, '24105x3', 'Bài 1'), CALC(12, '65624:7', 'Bài 1'),
    FL(13, ['kl', 'thoi_gian', 'dien_tich_dv', 'the_ki'], 'Điền số thích hợp vào chỗ chấm:',
      'a) 6 tấn 350 kg = [[6350]] kg<br>b) 450 giây = [[7]] phút [[30]] giây<br>c) 730 dm² = [[7]] m² [[30]] dm²<br>d) 1/5 thế kỉ = [[20]] năm',
      ['6350', '6035', '7', '30', '20', '45', '50'], '1 phút = 60 giây: 450 giây = 420 giây + 30 giây. 1 thế kỉ = 100 năm: 100 : 5 = 20.', { lbl: 'Bài 2' }),
    M(14, ['tong_hieu', 'kl'], 'Hai thửa ruộng thu hoạch được tất cả 5 tấn 2 tạ thóc. Thửa thứ nhất thu được nhiều hơn thửa thứ hai 8 tạ thóc. Hỏi mỗi thửa thu hoạch được bao nhiêu ki-lô-gam thóc?', ['Thửa 1: 3000 kg, thửa 2: 2200 kg.', 'Thửa 1: 2200 kg, thửa 2: 3000 kg.', 'Thửa 1: 3400 kg, thửa 2: 1800 kg.', 'Thửa 1: 2600 kg, thửa 2: 2600 kg.'], 0,
      'Đổi: 5 tấn 2 tạ = 5200 kg; 8 tạ = 800 kg.<br>Thửa 1: (5200 + 800) : 2 = 3000 (kg).<br>Thửa 2: 5200 − 3000 = 2200 (kg).', 'Đổi hết ra ki-lô-gam trước khi tính.', { lbl: 'Bài 3' }),
    O(0, ['tong_hieu', 'chan_le'], 'Hai số lẻ liên tiếp có tổng là 250. Tìm hai số đó?', [
      ['Hai số lẻ liên tiếp hơn kém nhau 2 đơn vị (ví dụ 7 và 9).', true],
      ['Làm theo tổng – hiệu: số bé là (250 − 2) : 2 = 124, số lớn là 124 + 2 = 126.', true],
      ['Nhưng 124 và 126 là số chẵn, không phải số lẻ.', true],
      ['Vậy đề bị in sai: không có hai số lẻ liên tiếp nào có tổng là 250.', true],
      ['Hai số lẻ liên tiếp hơn kém nhau 1 đơn vị.', false],
      ['Hai số đó là 125 và 125.', false],
    ], 'Hai số lẻ liên tiếp hơn kém nhau 2 đơn vị…',
      '<b>Vì sao đề sai?</b><br>Hai số lẻ liên tiếp hơn kém nhau 2 đơn vị. Làm theo cách tìm hai số khi biết tổng và hiệu.<br>Số bé là: (250 − 2) : 2 = 124.<br>Số lớn là: 124 + 2 = 126.<br>Nhưng 124 và 126 đều là <b>số chẵn</b>. Vậy không có hai số lẻ liên tiếp nào có tổng là 250: đề bị in sai.<br><b>Đề đúng nên là:</b> Hai số <b>chẵn</b> liên tiếp có tổng là 250. Tìm hai số đó?<br><b>Bài giải</b><br>Hai số chẵn liên tiếp hơn kém nhau 2 đơn vị.<br>Số bé là: (250 − 2) : 2 = 124.<br>Số lớn là: 124 + 2 = 126.<br>Đáp số: 124 và 126.',
      { lbl: 'Bài 4', note: '⚠️ Đề gốc bị in sai. Con làm bài để hiểu vì sao sai và cách làm đúng nhé.' }),
  ] },

  /* ---------------- ĐỀ 7 ---------------- */
  { id: 't7', name: 'Đề 7', qs: [
    M(1, 'hang_lop', 'Trong số 9 352 471, chữ số 3 thuộc hàng nào? Lớp nào?', ['Hàng trăm, lớp đơn vị.', 'Hàng nghìn, lớp nghìn.', 'Hàng trăm nghìn, lớp nghìn.', 'Hàng trăm nghìn, lớp trăm nghìn.'], 2,
      'Chữ số 3 ở hàng trăm nghìn, thuộc <b>lớp nghìn</b>. Không có "lớp trăm nghìn".', 'Chỉ có 3 lớp: đơn vị, nghìn, triệu.'),
    M(2, 'so_sanh', 'Số lớn nhất trong các số 2 384 257; 384 275 000; 25 384 752; 9 384 725 là:', ['9 384 725', '25 384 752', '384 275 000', '2 384 275'], 2,
      '384 275 000 có <b>9 chữ số</b>, nhiều nhất nên lớn nhất.', 'Đếm số chữ số của mỗi số.'),
    M(3, 'thuan_tien', 'Phép cộng các số tự nhiên có những tính chất nào dưới đây?', ['Tính chất giao hoán.', 'Tính chất kết hợp.', 'Tính chất cộng với số 0.', 'Tất cả các đáp án trên đều đúng.'], 3,
      'Phép cộng có cả 3 tính chất: giao hoán, kết hợp, cộng với 0.', 'Nhớ lại: a + b = b + a; (a + b) + c = a + (b + c); a + 0 = a.'),
    M(4, 'goc', 'Trong các phát biểu sau, phát biểu nào đúng?', ['Góc tù bé hơn góc vuông, góc nhọn lớn hơn góc vuông, góc bẹt bằng hai góc vuông.', 'Góc nhọn bé hơn góc vuông, góc tù bằng hai góc vuông, góc bẹt lớn hơn góc vuông.', 'Góc nhọn bằng góc vuông, góc tù lớn hơn góc vuông, góc bẹt nhỏ hơn góc vuông.', 'Góc tù lớn hơn góc vuông nhưng bé hơn góc bẹt, góc nhọn bé hơn góc vuông, góc bẹt bằng hai góc vuông.'], 3,
      'Nhọn bé hơn vuông. Tù lớn hơn vuông nhưng bé hơn bẹt. Bẹt bằng hai góc vuông.', 'Góc nhọn bé hay lớn hơn góc vuông?'),
    M(5, 'lam_tron', 'Sau 5 năm, một xã thu hoạch được 1 797 418 tạ thóc. Nếu làm tròn số đến hàng trăm nghìn thì ta nói xã đó thu hoạch được bao nhiêu tạ thóc?', ['1 700 000 tạ', '2 800 000 tạ', '1 800 000 tạ', '2 000 000 tạ'], 2,
      'Hàng trăm nghìn là 7, chữ số bên phải là 9 (từ 5 trở lên) nên thêm 1: <b>1 800 000</b>.', 'Chữ số ngay bên phải hàng trăm nghìn là 9.'),
    M(0, ['goc', 'song_song'], 'Hình có 2 góc nhọn, 2 góc tù và 2 cặp cạnh song song là:', ['Hình A', 'Hình B', 'Hình C', 'Hình D'], 0,
      'Hình A là <b>hình bình hành</b>: có 2 góc nhọn, 2 góc tù và 2 cặp cạnh song song. Hình B (hình chữ nhật) có 4 góc vuông. Hình C và hình D (hình thang) chỉ có 1 cặp cạnh song song.',
      'Tìm hình không có góc vuông nào, mà cạnh đối diện song song từng đôi một.', { fig: FIG.t7c6, note: 'Hình được vẽ lại theo đề gốc.' }),
    M(6, 'dien_tich_dv', 'Số thích hợp để điền vào chỗ chấm: 6 m² 9 dm² = …… dm²', ['69', '690', '6090', '609'], 3,
      '6 m² = 600 dm². 600 + 9 = <b>609 dm²</b>.', '1 m² = 100 dm².'),
    M(7, 'gap_lan', 'Cho một số có sáu chữ số. Nếu viết thêm chữ số 3 vào bên trái số đó thì được số mới hơn số đã cho bao nhiêu đơn vị?', ['3 000 000', '300 000', '3000', '300'], 0,
      'Số có 6 chữ số, viết thêm 3 vào bên trái thì chữ số 3 đứng ở hàng triệu: thêm <b>3 000 000</b>.', 'Thử với số 100 000: thêm 3 bên trái được 3 100 000.'),
    FL(8, 'dien_tich_dv', 'Điền số thích hợp vào chỗ chấm:',
      'a) 93 100 cm² = [[931]] dm²<br>b) 9 m² 53 dm² = [[953]] dm²<br>c) 120 dm² = [[12 000]] cm²<br>d) 430 dm² = [[4]] m² [[30]] dm²',
      ['931', '9310', '953', '12 000', '1200', '4', '30', '43'], '1 m² = 100 dm². 1 dm² = 100 cm².', { lbl: 'Bài 1' }),
    M(9, 'thu_tu', 'Tính giá trị của biểu thức: 37 000 : (10 − 5) + 2600', ['10 000', '9800', '6000', '7400'], 0,
      'Trong ngoặc trước: 10 − 5 = 5.<br>37 000 : 5 = 7400.<br>7400 + 2600 = <b>10 000</b>.', 'Làm trong ngoặc trước.', { lbl: 'Bài 2a' }),
    M(10, 'bt_chu', 'Tính giá trị của biểu thức (p + m) × 5 với p = 34; m = 12', ['230', '94', '200', '96'], 0,
      '(34 + 12) × 5 = 46 × 5 = <b>230</b>.', 'Cộng trong ngoặc trước, rồi nhân với 5.', { lbl: 'Bài 2b' }),
    M(11, 'tong_hieu', 'Một công ty xuất khẩu được 118 600 tấn gạo trong hai quý. Quý I xuất khẩu ít hơn quý II là 550 tấn. Hỏi mỗi quý xuất khẩu được bao nhiêu tấn gạo?', ['Quý I: 59 025 tấn, quý II: 59 575 tấn.', 'Quý I: 59 575 tấn, quý II: 59 025 tấn.', 'Quý I: 59 300 tấn, quý II: 59 300 tấn.', 'Quý I: 59 025 tấn, quý II: 60 125 tấn.'], 0,
      'Quý I (số bé): (118 600 − 550) : 2 = 59 025 (tấn).<br>Quý II: 59 025 + 550 = 59 575 (tấn).', 'Quý I ít hơn: quý I là số bé.', { lbl: 'Bài 3' }),
    M(12, 'thuan_tien', 'Tính nhanh: 264 − 86 + 386 − 64', ['500', '400', '600', '450'], 0,
      '= (264 − 64) + (386 − 86) = 200 + 300 = <b>500</b>.', '264 − 64 tròn trăm. 386 − 86 cũng tròn trăm.', { lbl: 'Bài 4' }),
  ] },

  /* ---------------- ĐỀ 8 ---------------- */
  { id: 't8', name: 'Đề 8', qs: [
    M(1, 'chan_le', 'Số thứ sáu trong dãy số 212, 232, 252, 272, … là:', ['292', '302', '312', '322'], 2,
      'Mỗi số hơn số trước 20: 212, 232, 252, 272, 292, <b>312</b>.', 'Mỗi số hơn số trước bao nhiêu? Đếm tiếp đến số thứ sáu.'),
    M(2, 'lam_tron', 'Làm tròn số 125 736 804 đến hàng trăm nghìn được:', ['125 000 000', '125 700 000', '125 800 000', '125 600 000'], 1,
      'Hàng trăm nghìn là 7, chữ số bên phải là 3 (bé hơn 5) nên giữ nguyên: <b>125 700 000</b>.', 'Chữ số ngay bên phải hàng trăm nghìn là 3.'),
    M(3, 'the_ki', 'Năm 2000 là năm Canh Thìn. Hỏi năm đó thuộc thế kỉ nào?', ['Thế kỉ XIX', 'Thế kỉ XVIII', 'Thế kỉ XXI', 'Thế kỉ XX'], 3,
      'Năm 2000 là năm tròn trăm, năm cuối của thế kỉ XX (từ 1901 đến 2000).', 'Năm tròn trăm thì không cộng thêm 1.'),
    M(4, 'kl', '4 tấn 60 kg = …… kg', ['4060', '400 060', '460', '40 060'], 0,
      '4000 + 60 = <b>4060 kg</b>.', '1 tấn = 1000 kg.'),
    M(5, ['tong_hieu', 'kl'], 'Hai xe tải chở 7 tấn cà phê về kho. Xe thứ nhất chở nhiều hơn xe thứ hai 6 tạ cà phê. Vậy số cà phê xe thứ nhất chở là:', ['3 tấn 80 kg', '3 tấn 2 tạ', '4 tấn 3 yến', '3 tấn 8 tạ'], 3,
      'Đổi: 7 tấn = 70 tạ.<br>Xe thứ nhất: (70 + 6) : 2 = 38 (tạ) = <b>3 tấn 8 tạ</b>.', 'Đổi 7 tấn ra tạ trước (1 tấn = 10 tạ).'),
    M(6, ['song_song', 'goc'], 'Hình dưới đây có:', ['1 cặp cạnh song song, 4 góc vuông.', '2 cặp cạnh song song, 4 góc vuông.', '2 cặp cạnh song song, 5 góc vuông.', '1 cặp cạnh song song, 5 góc vuông.'], 1,
      'Hình chữ nhật GIKM có 2 cặp cạnh song song (GI với MK; GM với IK) và 4 góc vuông. Tam giác GHI không có thêm góc vuông nào.', 'Đếm các dấu góc vuông. Góc ở đỉnh H có vuông không?', { fig: FIG.t8c6 }),
    M(7, 'bt_chu', 'Với m = 4 thì giá trị của biểu thức 3285 + 625 × m là:', ['2500', '15 640', '5785', '5775'], 2,
      '625 × 4 = 2500. 3285 + 2500 = <b>5785</b>.', 'Nhân trước, cộng sau.'),
    M(8, 'tong_hieu', 'Biết a + b = 42; a − b = 6. Vậy a là:', ['24', '18', '36', '21'], 0,
      'a là số lớn: (42 + 6) : 2 = <b>24</b>.', 'a + b là tổng, a − b là hiệu. a lớn hơn b.'),
    CALC(9, '756183+215278', 'Bài 1'), CALC(10, '439200-215308', 'Bài 1'), CALC(11, '67109x8', 'Bài 1'), CALC(12, '680127:4', 'Bài 1'),
    M(13, 'thu_tu', 'Tính giá trị của biểu thức: 208 150 − 60 928 : 4', ['192 918', '36 805', '193 918', '147 222'], 0,
      '60 928 : 4 = 15 232.<br>208 150 − 15 232 = <b>192 918</b>.', 'Chia trước, trừ sau.', { lbl: 'Bài 2a' }),
    M(14, 'thuan_tien', 'Tính bằng cách thuận tiện: 6615 + 3052 + 285 + 48', ['10 000', '9000', '10 100', '9900'], 0,
      '= (6615 + 285) + (3052 + 48) = 6900 + 3100 = <b>10 000</b>.', '6615 + 285 tròn trăm. 3052 + 48 cũng tròn trăm.', { lbl: 'Bài 2b' }),
    M(15, 'tong_hieu', 'Hùng và em Hải tiết kiệm được tất cả 95 000 đồng. Hùng tiết kiệm nhiều hơn Hải 25 000 đồng. Hỏi mỗi người tiết kiệm được bao nhiêu tiền?', ['Hùng 60 000 đồng, Hải 35 000 đồng.', 'Hùng 35 000 đồng, Hải 60 000 đồng.', 'Hùng 70 000 đồng, Hải 25 000 đồng.', 'Hùng 55 000 đồng, Hải 40 000 đồng.'], 0,
      'Hùng: (95 000 + 25 000) : 2 = 60 000 (đồng).<br>Hải: 95 000 − 60 000 = 35 000 (đồng).', 'Hùng nhiều hơn: Hùng là số lớn.', { lbl: 'Bài 3' }),
    M(16, 'gap_lan', 'Tích hai số bằng 9706. Nếu gấp thừa số thứ nhất lên 3 lần và gấp thừa số thứ hai lên 2 lần thì tích mới bằng bao nhiêu?', ['58 236', '48 530', '29 118', '19 412'], 0,
      'Tích mới gấp tích cũ: 3 × 2 = 6 (lần).<br>Tích mới: 9706 × 6 = <b>58 236</b>.', 'Gấp 3 lần rồi gấp tiếp 2 lần thì tất cả gấp mấy lần?', { lbl: 'Bài 4' }),
  ] },

  /* ---------------- ĐỀ 9 ---------------- */
  { id: 't9', name: 'Đề 9', qs: [
    M(1, 'doc_so', 'Số 5 000 915 đọc là:', ['Năm triệu không trăm nghìn chín trăm mười năm.', 'Năm triệu không trăm linh không nghìn chín trăm mười năm.', 'Năm triệu không nghìn chín trăm mười lăm.', 'Năm triệu không trăm nghìn chín trăm mười lăm.'], 3,
      '5 | 000 | 915: năm triệu, <b>không trăm nghìn</b>, chín trăm mười <b>lăm</b>.', 'Số 15 đọc là "mười lăm", không phải "mười năm".'),
    M(2, 'bt_chu', 'Cho biểu thức m − n : 5 với m = 41 820 và n = 820. Giá trị của biểu thức là:', ['164', '41 656', '41 000', '501'], 1,
      'Chia trước: 820 : 5 = 164.<br>41 820 − 164 = <b>41 656</b>.', 'Chia trước, trừ sau. Không được trừ trước!'),
    M(3, 'so_sanh', 'Trong các số sau, số lớn nhất là:', ['684 257', '684 750', '684 275', '684 725'], 1,
      'Các số giống nhau 684. So hàng trăm: 7 lớn nhất ở 684 750 và 684 725. So hàng chục: 5 lớn hơn 2. Vậy <b>684 750</b>.', 'Các số đều bắt đầu bằng 684. So từ chữ số thứ tư.'),
    M(4, 'the_ki', 'Lý Thái Tổ dời đô ra Thăng Long vào năm 1010, năm đó thuộc thế kỉ mấy?', ['Thế kỉ IX', 'Thế kỉ X', 'Thế kỉ XI', 'Thế kỉ XII'], 2,
      'Năm 1010: 10 + 1 = <b>11</b>. Thế kỉ XI.', 'Bỏ 2 chữ số cuối, cộng thêm 1.'),
    M(5, 'tong_hieu', 'Tổng hai số là 45 và hiệu hai số đó là 9 thì số lớn là:', ['27', '54', '34', '36'], 0,
      'Số lớn: (45 + 9) : 2 = <b>27</b>.', 'Số lớn = (Tổng + Hiệu) : 2.'),
    M(6, 'vuong_goc', 'Quan sát hình. Đường thẳng IK vuông góc với đường thẳng nào?', ['AB và CD', 'Chỉ AB', 'Chỉ CD', 'Không vuông góc với đường nào'], 0,
      'IK cắt AB tại O và cắt CD tại P, cả hai chỗ đều có góc vuông. Vậy IK vuông góc với cả <b>AB và CD</b>.', 'Có mấy dấu góc vuông trên đường IK?', { fig: FIG.t9c6 }),
    M(7, 'song_song', 'Quan sát hình. Đường thẳng AB song song với đường thẳng nào?', ['CD', 'IK', 'IO', 'Không có'], 0,
      'AB và CD cùng vuông góc với IK, nên AB <b>song song</b> với CD.', 'Hai đường thẳng cùng vuông góc với một đường thứ ba thì song song.', { fig: FIG.t9c6 }),
    FL(8, ['dien_tich_dv', 'thoi_gian', 'kl'], 'Điền số thích hợp vào chỗ chấm:',
      'a) 34 m² 70 dm² = [[3470]] dm²<br>b) 7 giờ 25 phút = [[445]] phút<br>c) 1/4 phút = [[15]] giây<br>d) 6 tấn 34 tạ = [[940]] yến',
      ['3470', '34 070', '445', '725', '15', '25', '940', '634'], '7 giờ = 420 phút. 1 phút = 60 giây: 60 : 4 = 15. 6 tấn = 600 yến, 34 tạ = 340 yến.'),
    CALC(9, '321639+74406', 'Bài 1'), CALC(10, '685273-64069', 'Bài 1'), CALC(11, '26386x8', 'Bài 1'), CALC(12, '186853:8', 'Bài 1'),
    M(13, 'nhan_chung', 'Tính bằng cách thuận tiện: 2024 × 89 + 12 × 2024 − 2024', ['202 400', '204 424', '200 376', '2024'], 0,
      '= 2024 × 89 + 2024 × 12 − 2024 × 1<br>= 2024 × (89 + 12 − 1) = 2024 × 100 = <b>202 400</b>.', '2024 chính là 2024 × 1.', { lbl: 'Bài 2a' }),
    M(14, 'bt_chu', 'Tính giá trị của biểu thức 10 000 + (a + b + c + d) × 9 với b + c = 7891; d + a = 2109', ['100 000', '90 000', '190 000', '10 009'], 0,
      'a + b + c + d = (b + c) + (d + a) = 7891 + 2109 = 10 000.<br>10 000 + 10 000 × 9 = 10 000 + 90 000 = <b>100 000</b>.', 'Ghép (b + c) và (d + a) lại.', { lbl: 'Bài 2b' }),
    M(15, 'tong_hieu', 'Tổng của hai số là số chẵn lớn nhất có bốn chữ số. Hiệu của hai số là số tròn chục lớn nhất có ba chữ số. Tìm hai số đó.', ['5494 và 4504', '5499 và 4500', '5004 và 4994', '9998 và 990'], 0,
      'Tổng: 9998. Hiệu: 990.<br>Số lớn: (9998 + 990) : 2 = 5494.<br>Số bé: 9998 − 5494 = 4504.', 'Số chẵn lớn nhất có bốn chữ số là 9998. Số tròn chục lớn nhất có ba chữ số là 990.', { lbl: 'Bài 3' }),
    M(16, ['tim_x', 'gap_lan'], 'Tìm một số tự nhiên, biết rằng nếu lấy số đó trừ đi 30 017 thì được một số gấp 4 lần số 30 017.', ['150 085', '120 068', '90 051', '30 021'], 0,
      'Số đó − 30 017 = 30 017 × 4.<br>Vậy số đó gấp 30 017 số lần là: 4 + 1 = 5.<br>Số đó: 30 017 × 5 = <b>150 085</b>.', 'Số cần tìm = 30 017 × 4 + 30 017.', { lbl: 'Bài 4' }),
  ] },

  /* ---------------- ĐỀ 10 ---------------- */
  { id: 't10', name: 'Đề 10', qs: [
    M(1, 'doc_so', '"Một trăm linh năm triệu hai trăm mười bảy nghìn không trăm linh năm" được viết là:', ['150 217 005', '105 217 005', '105 271 005', '105 217 050'], 1,
      'Một trăm linh năm triệu → 105. Hai trăm mười bảy nghìn → 217. Không trăm linh năm → 005. Số <b>105 217 005</b>.', '"Linh năm" là 05.'),
    M(2, 'dien_tich_dv', '546 dm² = …… m² …… dm², kết quả là:', ['43 m² 6 dm²', '5 m² 46 dm²', '40 m² 36 dm²', '46 m² 5 dm²'], 1,
      '546 dm² = 500 dm² + 46 dm² = <b>5 m² 46 dm²</b>.', '100 dm² = 1 m².'),
    TF(3, ['thoi_gian', 'the_ki'], 'Đúng ghi Đ, sai ghi S:', [['120 phút = 2 giờ', true], ['1/2 phút = 36 giây', false], ['Năm 2000 thuộc thế kỉ 21', false], ['Năm 2008 thuộc thế kỉ 21', true]],
      'a) Đúng: 60 × 2 = 120. b) Sai: nửa phút là 30 giây. c) Sai: năm 2000 thuộc thế kỉ 20. d) Đúng.', '1 phút = 60 giây. Thế kỉ 21 bắt đầu từ năm 2001.', { qr: 'Ý nào đúng, ý nào sai?' }),
    M(0, 'dat_cong', 'Trong phong trào trồng cây xanh, tỉnh A trồng được 360 475 cây, tỉnh B trồng được 287 849 cây. Hỏi cả hai tỉnh trồng được tất cả bao nhiêu cây?', ['589 191 cây', '598 194 cây', '648 324 cây', '598 199 cây'], 2,
      '<pre class="col">  360 475\n+ 287 849\n─────────\n  648 324</pre><ol class="steps"><li>Hàng đơn vị: 5 + 9 = 14, viết 4, nhớ 1.</li><li>Hàng chục: 7 + 4 = 11, thêm 1 là 12, viết 2, nhớ 1.</li><li>Hàng trăm: 4 + 8 = 12, thêm 1 là 13, viết 3, nhớ 1.</li><li>Hàng nghìn: 0 + 7 = 7, thêm 1 là 8, viết 8.</li><li>Hàng chục nghìn: 6 + 8 = 14, viết 4, nhớ 1.</li><li>Hàng trăm nghìn: 3 + 2 = 5, thêm 1 là 6, viết 6.</li></ol>Cả hai tỉnh trồng được <b>648 324 cây</b>.',
      'Cộng hai số. Đặt tính thẳng cột rồi cộng từ phải sang trái.',
      { note: '⚠️ Đáp án in trong đề gốc bị sai: đáp án C in là 648 306, không có đáp án nào đúng. Kết quả đúng là 360 475 + 287 849 = 648 324, app đã sửa lại đáp án C.' }),
    M(4, 'goc', 'Góc tạo bởi 2 kim đồng hồ khi đồng hồ chỉ 3 giờ có số đo là:', ['45°', '90°', '120°', '180°'], 1,
      'Lúc 3 giờ, kim phút chỉ số 12, kim giờ chỉ số 3: tạo thành <b>góc vuông</b> (90 độ).', 'Hình dung đồng hồ lúc 3 giờ: hai kim tạo thành góc gì?'),
    M(5, 'goc', 'Cho hình vẽ. Góc tù trong hình là góc nào?', ['Góc đỉnh C; cạnh CB, CA.', 'Góc đỉnh A; cạnh AB, AC.', 'Góc đỉnh B; cạnh BA, BC.', 'Không có góc nào.'], 0,
      'Góc ở đỉnh C "mở rộng" hơn góc vuông, nên là <b>góc tù</b>.', 'Góc nào trông "mở rộng" hơn góc vuông?', { fig: FIG.t10c6 }),
    M(6, ['tong_hieu', 'gap_lan'], 'Hai số có tổng bằng 1152. Khi gấp số bé lên 3 lần và giữ nguyên số lớn thì được tổng mới bằng 2064. Số bé là:', ['456', '576', '688', '696'], 0,
      'Gấp số bé lên 3 lần thì tổng tăng thêm 2 lần số bé.<br>2 lần số bé: 2064 − 1152 = 912.<br>Số bé: 912 : 2 = <b>456</b>.', 'Tổng mới hơn tổng cũ bao nhiêu? Phần hơn đó là mấy lần số bé?'),
    M(7, ['tuoi', 'tong_hieu'], 'Tổng số tuổi của hai mẹ con là 48 tuổi. Mẹ hơn con 30 tuổi. Tính tuổi của mỗi người.', ['Con 8 tuổi, mẹ 40 tuổi.', 'Con 30 tuổi, mẹ 48 tuổi.', 'Con 18 tuổi, mẹ 30 tuổi.', 'Con 9 tuổi, mẹ 39 tuổi.'], 3,
      'Tuổi con: (48 − 30) : 2 = 9 (tuổi).<br>Tuổi mẹ: 9 + 30 = 39 (tuổi).', 'Thử lại từng đáp án: tổng có bằng 48 và hiệu có bằng 30 không?'),
    CALC(8, '72356+9345', 'Bài 1'), CALC(9, '33821-18902', 'Bài 1'),
    M(10, 'thuan_tien', 'Tính bằng cách thuận tiện: 6615 + 3052 + 285 + 48', ['10 000', '9000', '10 100', '9900'], 0,
      '= (6615 + 285) + (3052 + 48) = 6900 + 3100 = <b>10 000</b>.', 'Ghép 6615 với 285; 3052 với 48.', { lbl: 'Bài 2' }),
    M(11, 'nhan_chung', 'Tính bằng cách thuận tiện: 285 × 69 − 285 × 57 − 285 × 11', ['285', '2850', '0', '570'], 0,
      '= 285 × (69 − 57 − 11) = 285 × 1 = <b>285</b>.', 'Thừa số chung là 285.', { lbl: 'Bài 2' }),
    FL(12, ['dien_tich_dv', 'kl'], 'Điền số thích hợp vào chỗ chấm:', 'a) 8 m² 4 cm² = [[80 004]] cm²<br>b) 6 tấn 35 kg = [[6035]] kg',
      ['80 004', '8004', '6035', '6350'], '1 m² = 10 000 cm². 1 tấn = 1000 kg.', { lbl: 'Bài 2' }),
    M(13, ['hcn', 'tong_hieu'], 'Một sân trường hình chữ nhật có chu vi là 470 m, chiều dài hơn chiều rộng 35 m. Tính diện tích sân trường.', ['13 500 m²', '23 500 m²', '10 000 m²', '16 450 m²'], 0,
      'Nửa chu vi: 470 : 2 = 235 (m).<br>Chiều dài: (235 + 35) : 2 = 135 (m). Chiều rộng: 235 − 135 = 100 (m).<br>Diện tích: 135 × 100 = <b>13 500 m²</b>.', 'Tìm nửa chu vi trước.', { lbl: 'Bài 3' }),
    M(14, 'tong_hieu', 'Tổng của hai số là số lớn nhất có bốn chữ số, hiệu là số lẻ bé nhất có ba chữ số. Tìm hai số đó.', ['5050 và 4949', '5000 và 4999', '5049 và 4950', '9999 và 101'], 0,
      'Tổng: 9999. Hiệu: 101.<br>Số lớn: (9999 + 101) : 2 = 5050.<br>Số bé: 9999 − 5050 = 4949.', 'Số lớn nhất có bốn chữ số là 9999. Số lẻ bé nhất có ba chữ số là 101.', { lbl: 'Bài 4' }),
  ] },

  /* ---------------- ĐỀ 11 ---------------- */
  { id: 't11', name: 'Đề 11', qs: [
    M(1, 'hang_lop', 'Chữ số 4 trong số 14 021 983 thuộc lớp nào?', ['Lớp triệu', 'Lớp nghìn', 'Lớp đơn vị', 'Lớp chục triệu'], 0,
      '14 | 021 | 983: chữ số 4 nằm trong nhóm 14, đó là <b>lớp triệu</b>.', 'Tách số thành từng lớp 3 chữ số từ phải sang trái.'),
    M(2, 'lam_tron', 'Làm tròn số 73 523 625 đến hàng trăm nghìn ta được số nào?', ['73 500 000', '73 600 000', '74 000 000', '73 520 000'], 0,
      'Hàng trăm nghìn là 5, chữ số bên phải là 2 (bé hơn 5) nên giữ nguyên: <b>73 500 000</b>.', 'Chữ số ngay bên phải hàng trăm nghìn là 2.'),
    M(3, 'the_ki', 'Nhà toán học Lê Văn Thiêm là tiến sĩ toán học đầu tiên của Việt Nam, ông sinh năm 1917. Hỏi ông sinh vào thế kỉ thứ mấy?', OPT_KI, 2,
      'Năm 1917: 19 + 1 = <b>20</b>. Thế kỉ XX.', 'Bỏ 2 chữ số cuối, cộng thêm 1.'),
    M(4, 'dien_tich_dv', '2 m² 5 dm² = …… dm²', ['205', '25', '250', '2005'], 0,
      '200 + 5 = <b>205 dm²</b>.', '1 m² = 100 dm².'),
    M(5, 'tim_x', 'Biết giá trị của biểu thức 900 000 − <i>x</i> là 746 803. Hỏi <i>x</i> bằng bao nhiêu?', ['153 197', '1 646 803', '153 297', '253 197'], 0,
      '<i>x</i> là số trừ: <i>x</i> = 900 000 − 746 803 = <b>153 197</b>.', 'Muốn tìm số trừ, lấy số bị trừ trừ đi hiệu.',
      { qr: 'Biết giá trị của biểu thức chín trăm nghìn trừ ích xì là bảy trăm bốn mươi sáu nghìn tám trăm linh ba. Hỏi ích xì bằng bao nhiêu?' }),
    M(6, 'chan_le', 'Số thứ sáu trong dãy số 212, 232, 252, 272, … là:', ['292', '302', '312', '322'], 2,
      'Mỗi số hơn số trước 20: 212, 232, 252, 272, 292, <b>312</b>.', 'Đếm thêm 20 mỗi lần.'),
    M(7, 'chan_le', 'Trong các dãy số sau, đâu là dãy số lẻ?', ['15 376; 15 377; 15 378', '33 053; 33 055; 33 057', '2168; 2170; 2172; 2174', '2340; 2345; 2350; 2355'], 1,
      'Dãy B có các số tận cùng là 3, 5, 7: đều là <b>số lẻ</b>.', 'Dãy số lẻ: mọi số đều tận cùng là 1, 3, 5, 7, 9.'),
    CALC(8, '137435+245356', 'Bài 1'), CALC(9, '876542-23567', 'Bài 1'), CALC(10, '8152x3', 'Bài 1'), CALC(11, '45308:5', 'Bài 1'),
    M(12, 'bt_chu', 'Tính giá trị của biểu thức 2514 × a + 2458 với a = 3', ['10 000', '14 916', '9000', '7542'], 0,
      '2514 × 3 = 7542. 7542 + 2458 = <b>10 000</b>.', 'Thay a bằng 3, nhân trước rồi cộng.', { lbl: 'Bài 2a' }),
    M(13, 'nhan_chung', 'Tính nhanh: 1091 × 7 − 7 × 91', ['7000', '1000', '7637', '6370'], 0,
      '= 7 × (1091 − 91) = 7 × 1000 = <b>7000</b>.', 'Thừa số chung là 7.', { lbl: 'Bài 2b' }),
    M(14, ['hcn', 'tong_hieu'], 'Một mảnh đất hình chữ nhật có chu vi 40 m. Chiều dài hơn chiều rộng 8 m. Tính diện tích mảnh đất đó.', ['84 m²', '96 m²', '160 m²', '64 m²'], 0,
      'Nửa chu vi: 40 : 2 = 20 (m).<br>Chiều dài: (20 + 8) : 2 = 14 (m). Chiều rộng: 20 − 14 = 6 (m).<br>Diện tích: 14 × 6 = <b>84 m²</b>.', 'Tìm nửa chu vi trước.', { lbl: 'Bài 3' }),
    M(15, ['tuoi', 'tong_hieu'], 'Hiện nay mẹ hơn con 25 tuổi. Hỏi 2 năm sau tuổi mẹ là bao nhiêu, tuổi con là bao nhiêu? Biết khi đó tổng số tuổi của hai mẹ con là 39 tuổi.', ['Mẹ 32 tuổi, con 7 tuổi.', 'Mẹ 30 tuổi, con 5 tuổi.', 'Mẹ 34 tuổi, con 5 tuổi.', 'Mẹ 32 tuổi, con 9 tuổi.'], 0,
      '2 năm sau mẹ vẫn hơn con 25 tuổi.<br>Tuổi con khi đó: (39 − 25) : 2 = 7 (tuổi).<br>Tuổi mẹ khi đó: 7 + 25 = 32 (tuổi).', 'Hiệu số tuổi không thay đổi. Tổng 39 là tổng tuổi của 2 năm sau.', { lbl: 'Bài 4' }),
  ] },
];

/* ===================================================================
   TIẾNG VIỆT
   =================================================================== */
const DTTT = ['Danh từ', 'Động từ', 'Tính từ'];
const NHO_IDEAS = [['Gọi vật bằng từ ngữ gọi người (ông, bà, chị, cô, chú…)', true], ['Tả vật bằng từ ngữ tả người (cười, hát, chào, vẫy tay…)', true], ['Câu có chủ ngữ, có vị ngữ, viết hoa đầu câu, có dấu chấm cuối câu', true], ['Chỉ cần kể tên con vật', false]];
const VHO = ['Nhìn kĩ cách viết thứ nhất.', 'Nhìn kĩ cách viết thứ hai.', 'Nhìn kĩ cách viết thứ ba.', 'Nhìn kĩ cách viết thứ tư.'];
const TV = [
  /* ---------------- ĐỀ 1 ---------------- */
  { id: 'v1', name: 'Đề 1', passage: { t: 'Kiến con đi ô tô', by: 'Sưu tầm', ps: [
    'Kiến con leo lên xe buýt. Kiến muốn vào rừng xanh thăm bà ngoại. Trên xe đã có dê con, chó con, khỉ con, lợn con ngồi. Có bạn trong bọn họ vào rừng hái nấm, có bạn vào rừng chơi trốn tìm, có bạn đến dạo chơi bên hồ ở trong rừng. "Bim bim", xe dừng ở bến đón khách, một bác gấu lên xe. Bác đến rừng xanh để thăm cháu. "Ngồi vào đâu bây giờ?", bác nhìn khắp xe, chỗ ngồi đã chật kín.',
    'Dê con bảo: "Bác gấu ơi, đến ngồi chỗ của cháu đi bác!".',
    'Chó con bảo: "Bác gấu ơi, đến ngồi chỗ của cháu đi bác!".',
    'Bác gấu nói: "Cảm ơn các bạn, cảm ơn các bạn nhỏ tốt bụng. Bác ngồi chỗ của các cháu, các cháu lại phải đứng."',
    'Lúc đó kiến mới leo đến bên bác gấu, cố nhoi lên và cất giọng nói: "Không, không, mời bác lại ngồi chỗ của cháu".',
    'Bác gấu hỏi lại: "Thế cháu ngồi ở đâu?". Kiến con lấp láy mắt một cách hóm hỉnh. Bác gấu ngồi vào chỗ của kiến con: "Ồ, kiến con đi đâu rồi nhỉ?".',
    '"Bác gấu ơi! Cháu ở đây!". Bên tai bác gấu vang lên tiếng của kiến. Ủa, té ra kiến con đã leo lên vai bác gấu ngồi chễm chệ trên đó.',
    'Trên đường đi, kiến con hát cho bác gấu nghe nhiều bài hát, những bài hát du dương quá, hay quá khiến bác gấu lim dim đôi mắt, nghẹo đầu lắng nghe.'] },
    qs: [
    M(1, 'doc_hieu', 'Kiến con vào rừng để làm gì?', ['Để hái nấm.', 'Để chơi trốn tìm.', 'Để thăm bà ngoại.', 'Để dạo chơi bên hồ.'], 2,
      'Bài đọc: "Kiến muốn vào rừng xanh <b>thăm bà ngoại</b>."', 'Đọc lại câu thứ hai của bài.'),
    M(2, 'doc_hieu', 'Kiến con đã làm gì để nhường chỗ cho bác gấu?', ['Kiến con đã xuống xe và đi bộ.', 'Kiến con leo lên vai chó con.', 'Kiến con leo lên vai dê con.', 'Kiến con đã leo lên vai bác gấu.'], 3,
      '"Té ra kiến con đã <b>leo lên vai bác gấu</b> ngồi chễm chệ trên đó."', 'Bác gấu nghe tiếng kiến ở ngay bên tai. Vậy kiến ngồi ở đâu?'),
    M(3, 'doc_hieu', 'Vì sao khi ngồi trên xe ô tô bác gấu lại cảm thấy buồn ngủ?', ['Vì bác gấu bị say xe ô tô.', 'Vì kiến con hát những bài hát du dương.', 'Vì kiến con đấm lưng cho bác gấu.', 'Vì bác gấu cảm thấy mệt.'], 1,
      'Kiến con hát những bài hát <b>du dương</b>, hay quá khiến bác gấu lim dim đôi mắt.', 'Đọc đoạn cuối: kiến con làm gì trên đường đi?'),
    M(4, 'bai_hoc', 'Qua câu chuyện trên, em thấy kiến con là người như thế nào?', ['Là một bạn nhỏ tốt bụng, biết quan tâm và chia sẻ.', 'Là một bạn nhỏ hiền lành, luôn đoàn kết với các bạn.', 'Là một bạn nhỏ kiêu căng, sống ích kỉ.', 'Là một bạn nhỏ tốt bụng, luôn đoàn kết với các bạn.'], 0,
      'Kiến con nhường chỗ cho bác gấu và hát cho bác nghe: kiến <b>tốt bụng, biết quan tâm và chia sẻ</b>.', 'Kiến con đã làm những việc tốt gì cho bác gấu?'),
    M(5, 'danh_tu', 'Từ nào sau đây <b>không</b> phải là danh từ?', ['xe buýt', 'rừng', 'tươi tắn', 'nắng'], 2,
      '"Tươi tắn" là từ chỉ đặc điểm, đó là <b>tính từ</b>.', 'Danh từ là tên gọi sự vật. Từ nào chỉ đặc điểm?'),
    M(6, 'gach_ngang', 'Dấu gạch ngang có tác dụng gì trong câu văn: "Tàu Hà Nội – Vinh khởi hành lúc 21 giờ."?', ['Đánh dấu lời nói trực tiếp của nhân vật.', 'Đánh dấu các ý trong một đoạn liệt kê.', 'Nối các từ ngữ trong một liên danh.', 'Không có tác dụng gì.'], 2,
      'Dấu gạch ngang nối tên hai địa danh Hà Nội và Vinh: <b>nối các từ ngữ trong một liên danh</b>.', 'Dấu gạch ngang nằm giữa hai tên địa danh.',
      { qr: 'Dấu gạch ngang có tác dụng gì trong câu văn: Tàu Hà Nội, gạch ngang, Vinh khởi hành lúc hai mươi mốt giờ?' }),
    M(7, 'dong_tu', 'Dòng nào dưới đây chỉ gồm các động từ?', ['Lo lắng, đứng, nhảy nhót.', 'Khỏe mạnh, khinh khỉnh, ngậm ngùi.', 'Bay, bé nhỏ, đo đỏ.', 'Tươi tốt, trong trẻo, luôn luôn.'], 0,
      '"Lo lắng" chỉ trạng thái, "đứng, nhảy nhót" chỉ hoạt động. Cả ba đều là <b>động từ</b>.', 'Thử thêm chữ "đang" ở trước mỗi từ.'),
    CL(8, ['dong_tu', 'tinh_tu'], 'Xếp các từ trong khổ thơ sau vào nhóm động từ hoặc tính từ:<br><i>Rừng xanh hoa chuối đỏ tươi<br>Đèo cao nắng ánh dao gài thắt lưng<br>Ngày xuân mơ nở trắng rừng<br>Nhớ người đan nón chuốt từng sợi giang.</i><br>(Tố Hữu)', ['Động từ', 'Tính từ'],
      [['xanh', 1], ['đỏ tươi', 1], ['cao', 1], ['gài', 0], ['nở', 0], ['trắng', 1], ['nhớ', 0], ['đan', 0], ['chuốt', 0]],
      'Động từ: gài, nở, nhớ, đan, chuốt (và "ánh"). Tính từ: xanh, đỏ tươi, cao, trắng.', 'Từ chỉ màu sắc, độ cao là tính từ. Từ chỉ hoạt động là động từ.'),
    O(9, 'nhan_hoa', 'Đặt 1 câu văn có hình ảnh nhân hóa.', NHO_IDEAS, 'Ví dụ:',
      '<b>Ông mặt trời</b> thức dậy, <b>mỉm cười</b> chào các bạn nhỏ đến trường.'),
    FL(10, 'tinh_tu', 'Điền tính từ thích hợp vào chỗ trống:', 'a) Những ngôi sao [[lấp lánh]] trên bầu trời đêm.<br>b) Những tia nắng [[vàng óng]] đang đùa nghịch trên mặt hồ.',
      ['lấp lánh', 'vàng óng', 'chạy nhảy', 'ngôi nhà'], 'Ngôi sao thì thế nào? Tia nắng có màu gì? Chọn từ chỉ đặc điểm.'),
  ] },

  /* ---------------- ĐỀ 2 ---------------- */
  { id: 'v2', name: 'Đề 2', passage: { t: 'Đom Đóm và Giọt Sương', by: 'Theo truyenviet.vn', ps: [
    'Tối hôm đó không có trăng nhưng bầu trời đầy sao sáng. Đom Đóm bay từ bụi tre ngà ra ruộng lúa. Cây đèn của Đom Đóm cứ chớp lên trong đêm, trông đẹp như ngôi Sao Hôm đang nhấp nháy. Đom Đóm sà xuống chân ruộng bắt mấy con Rầy Nâu hại lúa để ăn lót dạ. Sau đó, cậu ta bay lên một gò cao, đậu lên một bông cỏ may, vừa hóng gió thu về đêm, vừa làm cho cây đèn của mình sáng thêm.',
    'Bỗng Đom Đóm nhìn sang bên cạnh và thấy cô bạn Giọt Sương đang đung đưa trên lá cỏ. Đom Đóm thầm nghĩ: "Ôi! Bạn Giọt Sương thật là xinh đẹp!". Rồi Đom Đóm cất cánh bay quanh Giọt Sương. Lạ thật! Càng đến gần, Đom Đóm lại càng thấy Giọt Sương đẹp hơn. Đom Đóm cất tiếng:',
    '– Chào bạn Giọt Sương, trông bạn lung linh tỏa sáng như một viên ngọc vậy!',
    'Giọt Sương dịu dàng nói:',
    '– Bạn Đom Đóm ơi! Mình sáng đẹp thế này là vì mình phản chiếu ánh sáng từ các ngôi sao trên bầu trời, có khi còn mờ hơn ánh sáng cái đèn của bạn. Mình nghĩ bạn mới là người đẹp nhất, sáng nhất vì bạn sáng lên được từ chính bản thân mình. Bạn thật đáng tự hào!',
    'Đom Đóm nói:',
    '– Bạn Giọt Sương khiêm tốn quá! Nhưng mình xin cảm ơn bạn về những lời tốt đẹp dành cho mình. Thôi, chào bạn! Mình đi bắt bọn Rầy Nâu hại lúa đây!',
    'Đom Đóm bay đi, Giọt Sương nói với theo, giọng đầy khích lệ:',
    '– Xin chúc bạn làm tốt nhiệm vụ của mình để đồng ruộng thêm tươi tốt nhé!'] },
    qs: [
    M(1, 'doc_hieu', 'Nhân vật nào <b>không</b> xuất hiện trong câu chuyện trên?', ['Đom Đóm.', 'Giọt Sương.', 'Rầy Nâu.', 'Kiến Nâu.'], 3,
      'Trong bài có Đom Đóm, Giọt Sương, Rầy Nâu. <b>Không có Kiến Nâu</b>.', 'Đọc lướt bài, tìm tên từng nhân vật.'),
    M(2, 'doc_hieu', 'Vì sao Đom Đóm bay đến gần Giọt Sương?', ['Vì muốn soi bóng mình qua giọt sương.', 'Vì khát nước nên muốn uống sương.', 'Vì nhận thấy vẻ đẹp của Giọt Sương.', 'Vì Giọt Sương ở gần đường bay của Đom Đóm.'], 2,
      'Đom Đóm nghĩ: "Bạn Giọt Sương thật là xinh đẹp!" rồi bay quanh Giọt Sương.', 'Đom Đóm thầm nghĩ gì khi nhìn thấy Giọt Sương?'),
    M(3, 'doc_hieu', 'Đom Đóm bắt bọn Rầy Nâu để làm gì?', ['Để đồng ruộng thêm tươi tốt.', 'Để trở nên xinh đẹp hơn.', 'Để phát sáng trong đêm tối.', 'Để nhận được lời chúc tốt đẹp từ Giọt Sương.'], 0,
      'Rầy Nâu hại lúa. Bắt Rầy Nâu giúp <b>đồng ruộng thêm tươi tốt</b>.', 'Đọc lời chúc cuối bài của Giọt Sương.'),
    M(4, 'doc_hieu', 'Giọt Sương có phẩm chất gì nổi bật?', ['Chăm chỉ.', 'Kiên trì.', 'Lạc quan.', 'Khiêm tốn.'], 3,
      'Đom Đóm nói: "Bạn Giọt Sương <b>khiêm tốn</b> quá!"', 'Đom Đóm đã khen Giọt Sương thế nào?'),
    M(5, 'bai_hoc', 'Khi đọc câu chuyện, em rút ra bài học gì khi khen ngợi người khác?', ['Khen ngợi người khác là điều bắt buộc trong cuộc nói chuyện.', 'Lời khen phải có cơ sở, xuất phát từ sự chân thành.', 'Cần khen ngợi người khác sau khi người đó khen ngợi mình.', 'Lời khen không cần thiết phải chính xác so với thực tế.'], 1,
      'Đom Đóm và Giọt Sương khen nhau bằng những điều có thật, rất chân thành.', 'Lời khen tốt là lời khen thật lòng và đúng sự thật.'),
    M(0, 'tt_muc_do', 'Dòng nào dưới đây sắp xếp các tính từ theo mức độ tăng dần?', ['Đẹp, xinh xắn, đẹp hơn, đẹp nhất.', 'Xinh xắn, đẹp, đẹp hơn, đẹp nhất.', 'Đẹp nhất, đẹp hơn, xinh xắn, đẹp.', 'Đẹp nhất, đẹp hơn, đẹp, xinh xắn.'], 1,
      '"Xinh xắn" chỉ mức độ đẹp nhẹ hơn "đẹp". Tiếp theo là "đẹp hơn", cao nhất là "đẹp nhất". Thứ tự tăng dần: <b>xinh xắn, đẹp, đẹp hơn, đẹp nhất</b>.',
      'Tăng dần là từ ít đến nhiều. Từ chỉ mức cao nhất ("đẹp nhất") đứng cuối cùng.'),
    M(6, 'nhan_hoa', 'Trong câu: "Càng đến gần, Đom Đóm lại càng thấy Giọt Sương đẹp hơn.", tác giả đã nhân hóa bằng những cách nào?', ['Dùng từ ngữ gọi người, từ ngữ tả người để gọi và tả vật.', 'Dùng từ ngữ gọi người để gọi vật và nói với vật như nói với người.', 'Dùng từ ngữ tả người để tả cho vật và nói với vật như nói với người.', 'Cả A và B đều đúng.'], 0,
      'Đom Đóm, Giọt Sương được viết hoa như tên người (gọi vật như người), "thấy" là hoạt động của người (tả vật như người).', 'Trong câu có ai đang nói với ai không?'),
    M(7, 'gach_ngang', 'Dấu gạch ngang trong đoạn sau có tác dụng gì?<br><i>Đom Đóm cất tiếng:<br>– Chào bạn Giọt Sương, trông bạn lung linh tỏa sáng như một viên ngọc vậy!</i>', ['Đánh dấu lời nói trực tiếp (lời đối thoại) của nhân vật.', 'Nối các từ ngữ trong một liên danh.', 'Đánh dấu các ý liệt kê.', 'Không có tác dụng gì.'], 0,
      'Dấu gạch ngang đầu dòng đánh dấu <b>lời nói của nhân vật</b> Đom Đóm.', 'Sau dấu gạch ngang là lời của ai?'),
    CL(8, ['danh_tu', 'dong_tu', 'tinh_tu'], 'Xếp các từ trong câu "Càng đến gần, Đom Đóm lại càng thấy Giọt Sương đẹp hơn." vào đúng nhóm:', DTTT,
      [['Đom Đóm', 0], ['đến', 1], ['gần', 2], ['thấy', 1], ['Giọt Sương', 0], ['đẹp', 2]],
      'Danh từ: Đom Đóm, Giọt Sương. Động từ: đến, thấy. Tính từ: gần, đẹp.', 'Tên nhân vật là danh từ. Hoạt động là động từ. Đặc điểm là tính từ.'),
    O(9, 'nhan_hoa', 'Viết lại câu văn sau có sử dụng biện pháp nhân hóa: "Đom Đóm bay từ bụi tre ngà ra ruộng lúa."', [['Thêm từ gọi người: chú, anh, cậu Đom Đóm', true], ['Thêm hoạt động của người: xách đèn, đi tuần, vui vẻ', true], ['Bỏ bớt từ "ruộng lúa"', false]], 'Ví dụ:',
      '<b>Chú</b> Đom Đóm <b>vui vẻ xách đèn</b> bay từ bụi tre ngà ra ruộng lúa <b>đi tuần</b>.'),
  ] },

  /* ---------------- ĐỀ 3 ---------------- */
  { id: 'v3', name: 'Đề 3', passage: { t: 'Ngày mưa lũ vừa qua', by: '', ps: [
    'Những ngày mưa bão vừa rồi, quê em chìm trong màn nước trắng xoá. Con đường đến trường ngập sâu, nước tràn qua cả những bậc thềm vốn cao. Nhiều mái nhà bị tốc ngói, cây cối bị quật ngã la liệt. Dù khó khăn, người dân vẫn không nản lòng. Các chú bộ đội mang áo phao, chèo thuyền giúp dân sơ tán, phát lương thực, nước uống. Những thầy cô giáo dọn lại lớp học, lau bàn ghế, phơi sách vở để học sinh sớm được trở lại trường. Nhìn hình ảnh ấy, em hiểu rằng bão lũ dù dữ dội nhưng tình người quê hương vẫn ấm áp, sẻ chia và mạnh mẽ như ánh mặt trời sau mưa.'] },
    qs: [
    M(1, 'doc_hieu', 'Đoạn văn trên nói về điều gì?', ['Quang cảnh đêm trung thu.', 'Quê hương sau trận bão lũ.', 'Ngày hội đến trường.', 'Thành phố trong mùa đông.'], 1,
      'Bài kể về <b>quê hương sau trận mưa bão</b> và tình người.', 'Đọc tên bài và câu đầu tiên.'),
    O(2, 'doc_hieu', 'Kể hai thiệt hại do bão lũ gây ra.', [['Con đường đến trường ngập sâu', true], ['Nhiều mái nhà bị tốc ngói', true], ['Cây cối bị quật ngã la liệt', true], ['Trường học được xây mới', false]], 'Bão lũ đã gây ra những thiệt hại:',
      '- Con đường đến trường <b>ngập sâu</b>.<br>- Nhiều mái nhà bị <b>tốc ngói</b>.<br>- Cây cối bị <b>quật ngã</b> la liệt.'),
    O(3, 'doc_hieu', 'Những ai tham gia giúp đỡ người dân trong bão lũ?', [['Các chú bộ đội', true], ['Các thầy cô giáo', true], ['Các bác sĩ nước ngoài', false]], 'Những người tham gia giúp đỡ là:',
      '- <b>Các chú bộ đội</b>: mang áo phao, chèo thuyền giúp dân sơ tán, phát lương thực, nước uống.<br>- <b>Các thầy cô giáo</b>: dọn lớp học, lau bàn ghế, phơi sách vở.'),
    CL(4, ['danh_tu', 'dong_tu'], 'Tìm danh từ và động từ trong đoạn văn: xếp các từ sau vào đúng nhóm.', ['Danh từ', 'Động từ'],
      [['con đường', 0], ['chèo', 1], ['mái nhà', 0], ['phát', 1], ['bộ đội', 0], ['dọn', 1], ['áo phao', 0], ['lau', 1], ['sách vở', 0], ['phơi', 1]],
      'Danh từ: con đường, mái nhà, bộ đội, áo phao, sách vở. Động từ: chèo, phát, dọn, lau, phơi.', 'Từ chỉ người, đồ vật là danh từ. Từ chỉ việc làm là động từ.'),
    O(5, ['danh_tu', 'dong_tu', 'dat_cau'], 'Đặt câu về bài đọc trên: a) Câu có ít nhất 2 danh từ. b) Câu có ít nhất 2 động từ.', [['Câu a có 2 danh từ (bộ đội, thuyền…)', true], ['Câu b có 2 động từ (dọn, lau…)', true], ['Viết hoa đầu câu, có dấu chấm cuối câu', true], ['Chỉ viết một từ', false]], 'Ví dụ:',
      'a) Các chú <b>bộ đội</b> chèo <b>thuyền</b> đưa <b>người dân</b> đi sơ tán.<br>b) Cô giáo <b>dọn</b> lớp học và <b>lau</b> bàn ghế.'),
    CL(6, ['danh_tu', 'dong_tu'], 'Hãy phân các từ dưới đây vào nhóm thích hợp:', ['Danh từ', 'Động từ'],
      [['mưa', 0], ['chìm', 1], ['bão lũ', 0], ['chèo', 1], ['sách vở', 0], ['thiên tai', 0], ['phơi', 1], ['ngập', 1], ['tàu thuyền', 0], ['tình người', 0]],
      'Danh từ: mưa, bão lũ, sách vở, thiên tai, tàu thuyền, tình người. Động từ: chìm, chèo, phơi, ngập. (Hai từ "hành động", "hi vọng" có thể là danh từ hoặc động từ tùy câu, nên không đưa vào đây.)', 'Mưa, bão lũ, thiên tai là hiện tượng: danh từ.'),
    O(7, 'bai_hoc', 'Em học được điều gì qua câu chuyện trên?', [['Biết đoàn kết, sẻ chia khi gặp khó khăn', true], ['Biết giúp đỡ mọi người', true], ['Không nản lòng trước khó khăn', true], ['Chỉ lo cho bản thân mình', false]], 'Qua câu chuyện, em học được:',
      'Em học được rằng khi gặp khó khăn, mọi người cần <b>đoàn kết, sẻ chia và giúp đỡ</b> nhau, <b>không nản lòng</b>.'),
    M(8, 'so_sanh_tv', 'Câu cuối bài viết: "tình người quê hương vẫn ấm áp, sẻ chia và mạnh mẽ như ánh mặt trời sau mưa". Tác dụng của biện pháp so sánh trong câu này là gì?', ['Làm câu văn hay hơn, sinh động hơn.', 'Giúp người đọc hình dung rõ ràng hình ảnh mưa bão.', 'Gợi cảm xúc thương người dân vùng lũ.', 'Cả A, B và C.'], 3,
      'Biện pháp nghệ thuật giúp câu văn sinh động, gợi hình ảnh rõ ràng và gợi cảm xúc: <b>cả A, B và C</b>.', 'Cả ba ý đều nói đúng về tác dụng.'),
  ] },

  /* ---------------- ĐỀ 4 ---------------- */
  { id: 'v4', name: 'Đề 4', passage: { t: 'Câu chuyện của hai hạt mầm', by: 'Hạt giống tâm hồn', ps: [
    'Có hai hạt mầm nằm cạnh nhau trên một mảnh đất màu mỡ. Hạt mầm thứ nhất nói: "Tôi muốn lớn lên thật nhanh. Tôi muốn bén rễ sâu xuống lòng đất và đâm chồi nảy lộc xuyên qua lớp đất cứng phía trên. Tôi muốn nở ra những cánh hoa dịu dàng như dấu hiệu chào đón mùa xuân. Tôi muốn cảm nhận sự ấm áp của ánh mặt trời và thưởng thức những giọt sương mai đọng trên cành lá.". Và rồi hạt mầm mọc lên.',
    'Hạt mầm thứ hai bảo: "Tôi sợ lắm. Nếu bén những nhánh rễ vào lòng đất sâu bên dưới, tôi không biết sẽ gặp phải điều gì ở nơi tối tăm đó. Và giả như những chồi non của tôi có mọc ra, đám côn trùng sẽ kéo đến và nuốt ngay lấy chúng. Một ngày nào đó, nếu những bông hoa của tôi có thể nở ra được thì bọn trẻ con cũng sẽ vặt lấy mà đùa nghịch thôi. Không, tốt hơn hết là tôi nên nằm ở đây cho đến khi cảm thấy thật an toàn đã.". Và rồi hạt mầm nằm im và chờ đợi.',
    'Một ngày nọ, một chú gà đi loanh quanh trong vườn tìm thức ăn, thấy hạt mầm nằm lạc lõng trên mặt đất bèn mổ ngay lập tức.'] },
    qs: [
    M(1, 'doc_hieu', 'Hai hạt mầm nằm ở đâu?', ['Nằm trên một cánh đồng bỏ hoang.', 'Nằm trên một mảnh đất màu mỡ.', 'Nằm trong một chậu cây.', 'Nằm lạc lõng trên mặt đất.'], 1,
      'Câu đầu: "Có hai hạt mầm nằm cạnh nhau trên một <b>mảnh đất màu mỡ</b>."', 'Đọc câu đầu tiên của bài.'),
    M(2, 'doc_hieu', 'Ước mơ của hạt mầm đầu tiên là gì?', ['Muốn được lớn lên và trở thành một bông hoa đẹp.', 'Muốn được nảy mầm và lớn lên trên mảnh đất màu mỡ.', 'Muốn được cảm nhận những tia nắng ấm áp của mặt trời.', 'Muốn được cảm nhận những giọt sương trên cánh hoa.'], 0,
      'Hạt mầm thứ nhất muốn lớn lên, đâm chồi và <b>nở ra những cánh hoa</b> dịu dàng.', 'Đáp án nào nói được điều chung nhất của hạt mầm thứ nhất?'),
    M(3, 'doc_hieu', 'Vì sao hạt mầm thứ hai lại chọn cách nằm im và chờ đợi?', ['Vì sợ những bông hoa đẹp sẽ bị các bạn nhỏ lấy đi mất.', 'Vì lo sợ đàn chim bay đến sẽ nuốt lấy những chồi non mới mọc ra.', 'Vì sợ ở sâu trong lòng đất tăm tối hạt mầm không nở hoa được.', 'Vì sợ côn trùng nuốt mất chồi non mới nở và sợ bọn trẻ vặt hoa đùa nghịch.'], 3,
      'Hạt mầm thứ hai sợ <b>côn trùng</b> nuốt chồi non và sợ <b>bọn trẻ</b> vặt hoa.', 'Bài nói "đám côn trùng" chứ không phải "đàn chim".'),
    M(4, 'bai_hoc', 'Em có suy nghĩ gì về hạt mầm thứ hai?', ['Dám vượt qua những khó khăn và sợ hãi để nở ra những bông hoa đẹp.', 'Luôn lo sợ và không dám đối mặt với những khó khăn trước mắt.', 'Dám vượt qua nỗi sợ hãi để đâm chồi non và nở ra những bông hoa đẹp.', 'Ban đầu cảm thấy lo sợ nhưng sau đó đã mạnh mẽ vượt qua.'], 1,
      'Hạt mầm thứ hai chỉ nằm im vì sợ, <b>không dám đối mặt</b> với khó khăn.', 'Hạt mầm thứ hai có mọc lên không?'),
    M(5, 'bai_hoc', 'Qua câu chuyện trên, em rút ra được bài học gì?', ['Hãy cứ chờ đợi rồi có một ngày ước mơ sẽ trở thành hiện thực.', 'Muốn ước mơ trở thành hiện thực thì phải nỗ lực và rèn luyện không ngừng.', 'Làm việc gì cũng cần suy nghĩ cẩn thận trước khi thực hiện.', 'Để biến ước mơ trở thành hiện thực cần phải có ý chí, nghị lực và vượt qua được nỗi sợ hãi của bản thân.'], 3,
      'Hạt mầm thứ nhất dám vượt qua nỗi sợ nên mọc lên. Bài học: cần <b>ý chí, nghị lực, vượt qua nỗi sợ hãi</b>.', 'Hai hạt mầm khác nhau ở chỗ: một hạt dám, một hạt sợ.'),
    FL(6, ['gach_ngang', 'hai_cham'], 'Hãy điền dấu câu thích hợp vào chỗ trống trong các câu văn sau:',
      'a) Thừa Thiên [[–]] Huế là một tỉnh giàu tiềm năng du lịch.<br>b) Chưa bao giờ lại có cuộc họp mặt đông đủ đến thế [[:]] đại diện học sinh ở khắp cả ba miền Bắc [[–]] Trung [[–]] Nam đều về dự họp.<br>c) Thấy cô giáo bước vào, cả lớp đứng dậy và hô to [[:]]<br>[[–]] Chúng em chào cô ạ!<br>[[–]] Tất cả các em ngồi xuống, nhanh chóng mở sách ra để bắt đầu tiết học.',
      ['–', ':', ',', '.'], 'Gạch ngang nối tên địa danh (Thừa Thiên – Huế) và đánh dấu lời nói. Hai chấm báo hiệu lời nói hoặc giải thích.',
      { tr: 'a) Thừa Thiên, chỗ trống, Huế là một tỉnh giàu tiềm năng du lịch. b) Chưa bao giờ lại có cuộc họp mặt đông đủ đến thế, chỗ trống, đại diện học sinh ở khắp cả ba miền Bắc, chỗ trống, Trung, chỗ trống, Nam đều về dự họp. c) Thấy cô giáo bước vào, cả lớp đứng dậy và hô to, chỗ trống. Chỗ trống: Chúng em chào cô ạ! Chỗ trống: Tất cả các em ngồi xuống, nhanh chóng mở sách ra để bắt đầu tiết học.', bankRead: ['gạch ngang', 'hai chấm', 'dấu phẩy', 'dấu chấm'] }),
    M(7, 'danh_tu', 'Trong các từ sau, từ nào là danh từ chỉ hiện tượng?', ['hoa hồng', 'sấm chớp', 'sách vở', 'cô giáo'], 1,
      '<b>Sấm chớp</b> là hiện tượng tự nhiên.', 'Hiện tượng là những thứ xảy ra trong tự nhiên như mưa, gió, sấm.'),
    M(8, 'tinh_tu', 'Trong các từ sau, từ nào là tính từ?', ['cây cối', 'sông suối', 'núi non', 'rậm rạp'], 3,
      '<b>Rậm rạp</b> chỉ đặc điểm (cây mọc dày): tính từ.', 'Ba từ kia đều là tên sự vật.'),
    M(9, 'nhan_hoa', 'Câu "Mặt đất đã kiệt sức bừng tỉnh dậy, âu yếm đón lấy những giọt mưa ấm áp, trong lành." sử dụng biện pháp nghệ thuật gì?', ['Nhân hóa.', 'So sánh.', 'So sánh và nhân hóa.'], 0,
      'Mặt đất "kiệt sức, tỉnh dậy, âu yếm" như con người: <b>nhân hóa</b>. Câu không có từ "như" nên không có so sánh.', 'Câu có từ "như" không?'),
    O(10, ['dong_tu', 'dat_cau'], 'Đặt 1 câu có dùng động từ và gạch chân dưới động từ đó.', [['Câu có từ chỉ hoạt động (chạy, đọc, quét…)', true], ['Viết hoa đầu câu, có dấu chấm cuối câu', true], ['Câu chỉ có tính từ', false]], 'Ví dụ:',
      'Em <u><b>quét</b></u> nhà giúp mẹ.<br>Các bạn <u><b>chơi</b></u> nhảy dây trên sân trường.'),
  ] },
];
TV.push(
  /* ---------------- ĐỀ 5 ---------------- */
  { id: 'v5', name: 'Đề 5', passage: { t: 'Cây táo đã nảy mầm', by: 'Trương Huỳnh Như Trân', ps: [
    'Cô bé đem hạt táo đẹp nhất gieo vào chiếc chậu đất ngoài ban công, thầm ước ao từ đó sẽ mọc lên một cây táo. Cô yêu màu hoa táo trắng và chùm quả lúc lỉu xanh biết mấy.',
    'Cô bé tưới nước cho chậu đất mỗi ngày với niềm tin chắc chắn rằng ở đó sẽ mọc lên một cây táo.',
    'Một tuần rồi một tháng trôi qua, chậu đất vẫn im lìm, không có cây nào mọc lên cả. Có lẽ hạt táo chỉ nảy mầm được ở cánh đồng nhiều nắng gió. Nhưng cô bé vẫn không thôi mơ mộng về một cây táo có hoa trắng và chùm quả xanh xuất hiện ở ban công nhà mình.',
    'Mỗi sáng cô bé thì thầm trước chậu đất: "Hạt táo đang ngủ, mình sẽ tưới nước mỗi ngày để hạt táo thức dậy.". Rồi một buổi sáng, có tiếng reo vui ngoài ban công của cô bé: "Chào bạn táo!"',
    'Vậy là cây táo đã nảy mầm với hai chiếc lá bé xíu non xanh. Rồi cây táo sẽ lớn lên, sẽ cho những chùm hoa táo trắng muốt, những trái táo căng mọng trĩu cành. Mầm cây bé nhỏ ấy là bằng chứng rõ ràng cho một niềm tin: gieo hạt lành, ắt sẽ được quả thơm.',
    'Chào mầm cây bé nhỏ đã đến nơi này, đợi ngày nở hoa để đáp lại niềm tin hồn nhiên của cô bé.'] },
    qs: [
    M(1, 'doc_hieu', 'Cô bé ước ao điều gì khi gieo hạt táo vào chiếc chậu đất ngoài ban công?', ['Cô bé ao ước sẽ mọc lên một cây táo.', 'Cô bé ao ước cây táo sẽ làm ban công trở nên xanh hơn.', 'Cô bé ao ước cây táo sẽ ra nhiều trái ngọt.', 'Cô bé ao ước cây táo sẽ ra nhiều hoa táo trắng.'], 0,
      'Câu đầu: "thầm ước ao từ đó sẽ <b>mọc lên một cây táo</b>."', 'Đọc câu đầu tiên của bài.'),
    M(2, 'doc_hieu', 'Những chi tiết nào cho thấy cô bé rất hi vọng hạt táo sẽ nảy mầm?', ['Chuyển hạt táo đến cánh đồng nhiều nắng gió.', 'Tưới nước cho chậu đất mỗi ngày, không thôi mơ mộng, thì thầm với chậu đất.', 'Chuyển hạt táo đến cánh đồng nhiều nắng gió, reo vui mỗi ngày khi thấy cây táo.', 'Thì thầm với chậu đất, reo vui mỗi ngày khi thấy cây táo.'], 1,
      'Cô bé <b>tưới nước mỗi ngày</b>, <b>không thôi mơ mộng</b>, <b>thì thầm</b> với chậu đất.', 'Cô bé có chuyển hạt táo đi đâu không?'),
    M(3, 'doc_hieu', 'Lời chào của cô bé khi thấy hạt táo nảy mầm nói lên điều gì?', ['Cô bé rất vui mừng khi hạt táo nảy mầm.', 'Cô bé coi cây táo như một người bạn.', 'Cô bé rất ngạc nhiên khi hạt táo nảy mầm.', 'Cả A và B là đáp án đúng.'], 3,
      'Tiếng "reo vui" cho thấy cô bé vui mừng; gọi "bạn táo" cho thấy cô coi cây như bạn. Vậy <b>cả A và B</b>.', 'Cô bé "reo vui" và gọi cây táo là gì?'),
    M(4, 'doc_hieu', 'Hình ảnh cây táo trong tưởng tượng của cô bé có gì đẹp?', ['Cây táo đã nảy mầm với hai chiếc lá bé xíu non xanh.', 'Cây táo sẽ lớn lên, sẽ cho những chùm hoa táo trắng muốt, những trái táo căng mọng trĩu cành.', 'Cây táo sẽ lớn lên, sẽ cho những chùm hoa táo trắng muốt.', 'Cây táo nằm im lìm trong chậu đất.'], 1,
      '"Tưởng tượng" là điều chưa xảy ra: cây <b>sẽ</b> lớn lên, cho hoa trắng muốt, trái căng mọng. Đáp án B đầy đủ nhất.', 'Tìm câu có chữ "sẽ" và đầy đủ nhất.'),
    O(5, 'doc_hieu', 'Em hãy đặt một tên khác cho câu chuyện.', [['Tên nói về niềm tin của cô bé', true], ['Tên nói về hạt táo, mầm cây', true], ['Tên không liên quan, ví dụ "Chuyến đi biển"', false]], 'Em đặt tên khác cho câu chuyện là:',
      '<b>Gieo hạt lành</b>.<br>Hoặc: <b>Niềm tin của cô bé</b>.<br>Hoặc: <b>Chào bạn táo</b>.'),
    M(6, 'tinh_tu', 'Câu văn sau có mấy tính từ: "Cây táo sẽ cho những chùm hoa táo trắng muốt, những trái táo căng mọng trĩu cành."', ['Một tính từ: trắng muốt.', 'Hai tính từ: trắng muốt, căng mọng.', 'Ba tính từ: trắng muốt, căng mọng, trĩu.', 'Bốn tính từ: trắng muốt, căng mọng, trĩu, chùm.'], 2,
      'Tính từ: <b>trắng muốt</b> (màu sắc), <b>căng mọng</b>, <b>trĩu</b> (trĩu cành). "Chùm" là danh từ.', 'Tìm các từ chỉ đặc điểm của hoa và quả.'),
    M(7, 'hai_cham', 'Mỗi sáng cô bé thì thầm trước chậu đất: "Hạt táo đang ngủ…". Rồi một buổi sáng, có tiếng reo vui ngoài ban công của cô bé: "Chào bạn táo!". Dấu hai chấm trong đoạn văn trên có công dụng gì?', ['Báo hiệu lời nói trực tiếp của nhân vật.', 'Báo hiệu phần liệt kê.', 'Kết thúc câu.', 'Nối các từ ngữ trong một liên danh.'], 0,
      'Sau dấu hai chấm là <b>lời nói của cô bé</b>, đặt trong ngoặc kép.', 'Sau dấu hai chấm là lời của ai?'),
    CL(8, ['danh_tu', 'dong_tu'], 'Xếp các từ trong câu "Chào mầm cây bé nhỏ đã đến nơi này, đợi ngày nở hoa để đáp lại niềm tin hồn nhiên của cô bé." vào đúng nhóm:', ['Danh từ', 'Động từ'],
      [['chào', 1], ['mầm cây', 0], ['đến', 1], ['nơi', 0], ['đợi', 1], ['ngày', 0], ['nở', 1], ['hoa', 0], ['đáp lại', 1], ['niềm tin', 0], ['cô bé', 0]],
      'Động từ: chào, đến, đợi, nở, đáp lại. Danh từ: mầm cây, nơi, ngày, hoa, niềm tin, cô bé.', 'Thử thêm "đang" phía trước: "đang đợi" hợp, vậy "đợi" là động từ.'),
    M(9, 'nhan_hoa', 'Thay từ in đậm bằng một từ ngữ dùng để gọi người: "Hè đến, muôn loài hoa đua nhau nở. Những <b>bông</b> đồng tiền khoe váy áo rực rỡ. Mấy <b>bông</b> hồng nhung ngào ngạt tỏa hương. Vài <b>bông</b> tóc tiên rụt rè mở mắt." Từ thích hợp là:', ['cô', 'chiếc', 'quả', 'cây'], 0,
      '"Cô" là từ gọi người. Có thể dùng: <b>cô</b> đồng tiền, <b>chị</b> hồng nhung, <b>nàng</b> tóc tiên.', 'Tìm từ mình dùng để gọi người.'),
    O(10, 'nhan_hoa', 'Đặt một câu có sử dụng biện pháp nhân hóa để nói về cây bàng.', NHO_IDEAS, 'Ví dụ:',
      '<b>Bác</b> bàng già <b>dang tay</b> che mát cho chúng em vui chơi.'),
  ] },

  /* ---------------- ĐỀ 6 ---------------- */
  { id: 'v6', name: 'Đề 6', passage: { t: 'Chiếc áo mới ngày xuân', by: 'Theo Vũ Thị Huyền Trang', ps: [
    'Tôi nhớ mãi lần mẹ mua cho tôi chiếc áo mới vào ngày Tết, chiếc áo vải dầy nhưng sờ vào rất mát. Những bông hoa vàng nhụy đỏ làm niềm vui của tôi trong năm mới râm ran.',
    'Cả đêm đó, dù không phải thức canh nồi bánh chưng nhưng tôi vẫn cố canh cho mình đừng ngủ. Tôi chỉ sợ nếu nhắm mắt vào thì chiếc áo mới đó sẽ bị ai đó lấy mất, hoặc rất có thể nó sẽ không cánh mà bay.',
    'Tết năm ấy với tôi cái gì cũng đẹp hơn, vui hơn gấp trăm lần. Từ 27 Tết, tôi cứ chạy khắp căn nhà nhỏ bé của mình hát véo von đủ các bài, làm đủ mọi việc linh tinh mà không phụng phịu, dỗi hờn như mọi năm. Thi thoảng lại liếc mắt nhìn chiếc áo mới được mẹ móc gọn gàng phơi trên dây. Vui như thể cái áo cũng đang mỉm cười với mình, đang hát với mình.',
    'Đêm Giao thừa mẹ bảo mặc áo mới trước giờ bố thắp hương. Tôi cầm cái áo trên tay hít hà mùi vải mới, vừa muốn mặc lên người mà vừa không nỡ. Cứ tần ngần, bố phải nhắc đến lần thứ ba. Dù chiều đã đun nước hương bưởi để tắm gội tất niên nhưng từ khi mặc áo mới tôi chỉ ngửi thấy trên cơ thể mình một mùi thơm rất lạ. Có lẽ đó là mùi của niềm vui trong trẻo thuở lên mười.',
    'Sau này khi cuộc sống đã bớt khó khăn, Tết nào mẹ cũng sắm cho ba anh em tôi quần áo mới. Tuy nhiên, dù giá những bộ quần áo đó có cao hơn, chất vải tốt hơn tôi vẫn yêu chiếc áo mới thời khó, năm nào.'] },
    qs: [
    M(1, 'doc_hieu', 'Câu văn nào sau đây vừa tả chiếc áo vừa nói lên niềm vui của bạn nhỏ?', ['Chiếc áo có những bông hoa vàng nhụy đỏ làm lòng tôi cứ rộn lên.', 'Tết năm ấy với tôi cái gì cũng đẹp hơn, vui hơn gấp trăm lần.', 'Sau này khi cuộc sống đã bớt khó khăn, Tết nào mẹ cũng sắm cho ba anh em tôi quần áo mới.'], 0,
      'Câu A vừa tả áo (<b>hoa vàng nhụy đỏ</b>) vừa nói niềm vui (<b>lòng tôi cứ rộn lên</b>).', 'Tìm câu có cả hình ảnh chiếc áo lẫn cảm xúc.'),
    M(2, 'doc_hieu', 'Đêm hôm có chiếc áo mới ấy, nhân vật "tôi" đã thế nào?', ['Phải thức để canh nồi bánh chưng.', 'Chạy khắp căn nhà nhỏ bé của mình, hát véo von đủ các bài.', 'Canh cho mình đừng ngủ.'], 2,
      '"Dù không phải thức canh nồi bánh chưng nhưng tôi vẫn <b>cố canh cho mình đừng ngủ</b>."', 'Đọc đoạn thứ hai.'),
    M(3, 'doc_hieu', 'Cụm từ "mùi thơm rất lạ" trong bài chỉ ý gì?', ['Mùi vải mới từ cái áo.', 'Mùi vải mới quyện với hương bưởi từ nước tắm gội.', 'Mùi của niềm vui trong trẻo thuở lên mười.'], 2,
      '"Có lẽ đó là <b>mùi của niềm vui trong trẻo thuở lên mười</b>."', 'Đọc câu ngay sau cụm từ "mùi thơm rất lạ".'),
    M(4, 'doc_hieu', 'Vì sao bạn nhỏ thấy Tết năm ấy đẹp hơn, vui hơn những năm trước?', ['Vì bạn có chiếc áo mới rất đẹp.', 'Vì bạn làm được nhiều việc giúp bố mẹ.', 'Vì mọi người đều thấy vui trong ngày Tết.'], 0,
      'Cả bài nói về niềm vui khi có <b>chiếc áo mới</b>.', 'Cả bài nói về vật gì?'),
    O(5, 'doc_hieu', 'Vì sao sau này, khi đã có những bộ quần áo đẹp hơn, giá trị hơn mà nhân vật "tôi" vẫn yêu chiếc áo thời khó khăn năm xưa?', [['Chiếc áo gắn với niềm vui trong trẻo thời thơ ấu', true], ['Chiếc áo là tình yêu thương của mẹ lúc nhà còn khó khăn', true], ['Vì chiếc áo đắt tiền nhất', false]], 'Nhân vật "tôi" vẫn yêu chiếc áo năm xưa vì',
      'Vì chiếc áo ấy gắn với <b>niềm vui trong trẻo thuở lên mười</b> và <b>tình yêu thương của mẹ</b> lúc gia đình còn khó khăn.'),
    M(6, 'tinh_tu', 'Từ in đậm trong câu sau thuộc nhóm tính từ chỉ gì? "Trong rừng, suối chảy <b>róc rách</b>, chim hót <b>líu lo</b>."', ['Tính từ chỉ màu sắc.', 'Tính từ chỉ mùi vị.', 'Tính từ chỉ âm thanh.', 'Tính từ chỉ hình dáng.'], 2,
      '"Róc rách" là tiếng suối, "líu lo" là tiếng chim: tính từ chỉ <b>âm thanh</b>.', 'Đó là những tiếng mình nghe được bằng tai.'),
    MT(7, 'gach_ngang', 'Nối công dụng của dấu gạch ngang ở cột A với ví dụ tương ứng ở cột B:',
      ['1. Đánh dấu chỗ bắt đầu lời đối thoại', '2. Nối các từ ngữ trong một liên danh', '3. Đánh dấu các ý liệt kê'],
      ['a) Hội hữu nghị và hợp tác Việt – Pháp được thành lập ngày 2/7/1955.', 'b) Để trồng cây trong chậu, em cần làm theo các bước sau:<br>– Chuẩn bị đất.<br>– Dùng xẻng nhỏ xới đất cho tơi xốp.<br>– Đặt cây vào chậu.<br>– Tưới nước cho cây.', 'c) Ông Giô-dép dắt con trai đến gặp thầy để xin học. Thầy hỏi:<br>– Con tên là gì?'],
      [2, 0, 1], 'Việt – Pháp là liên danh. Các bước trồng cây là liệt kê. "Con tên là gì?" là lời thầy nói.'),
    M(8, 'viet_hoa', 'Tên cơ quan, tổ chức nào viết đúng?', ['Đài truyền hình hà Nội.', 'Bộ Giáo dục và đào tạo.', 'Công ty thuốc lá Thăng long.', 'Bệnh viện Đa khoa Hà Đông.'], 3,
      'Đúng: <b>Bệnh viện Đa khoa Hà Đông</b>. Các tên khác sai: "hà Nội", "đào tạo", "Thăng long" phải viết hoa.', 'Nhìn kĩ: tên địa danh có viết hoa đủ không? Mỗi bộ phận của tên có viết hoa chữ đầu không?',
      { qr: 'Tên cơ quan, tổ chức nào viết hoa đúng? Con hãy nhìn kĩ chữ viết hoa trên màn hình.', ro: VHO }),
    O(9, ['nhan_hoa', 'dat_cau'], 'Đặt 1 câu có hình ảnh nhân hóa về hiện tượng tự nhiên.', NHO_IDEAS, 'Ví dụ:',
      '<b>Chị</b> mưa <b>nhảy múa</b> tung tăng trên mái nhà.<br><b>Ông</b> sấm <b>gầm gừ</b> trên bầu trời.'),
    O(10, ['tinh_tu', 'dat_cau'], 'Đặt 1 câu có sử dụng tính từ chỉ kích thước.', [['Có từ chỉ kích thước: to, nhỏ, cao, thấp, dài, ngắn…', true], ['Viết hoa đầu câu, có dấu chấm cuối câu', true], ['Chỉ dùng từ chỉ màu sắc', false]], 'Ví dụ:',
      'Cây đa đầu làng rất <b>to</b> và <b>cao</b>.'),
  ] },

  /* ---------------- ĐỀ 7 ---------------- */
  { id: 'v7', name: 'Đề 7', passage: { t: 'Hà Nội mùa "hương thầm"', by: 'Theo Thu Hằng', ps: [
    'Hà Nội những ngày đầu xuân, bước chân ra phố đã thấy vấn vít hương hoa bưởi. Trên những gánh hàng đi rong, những chùm hoa như ngọc trắng chúm chím tỏa hương thơm e ấp, dịu dàng.',
    'Hoa bưởi nở theo chùm, bông nhỏ, trắng tinh không quá nổi bật nhưng cái mùi hương tao nhã của nó thì khó ai có thể chê. Có lẽ, hương hoa bưởi là lời mời gọi khó cưỡng lại nhất, làm chậm bước chân người đi đường khỏi nhịp độ hối hả của cuộc sống mà níu giữ lại chút dịu dàng Hà Nội.',
    'Tôi nhớ nhất cái cảm giác ngỡ ngàng, ngẩn ngơ khi lần đầu tiên nhìn thấy hoa bung nở trắng xóa từ trên cành đến dưới mặt đất. Lúc này nhìn hoa bưởi như một đám mây trắng tỏa hương xuân nồng nàn đang sà xuống khu vườn. Giữa vườn cây yên tĩnh, thỉnh thoảng những làn gió nhẹ đưa cánh hoa rơi vương dưới chân hay đậu khẽ khàng trên mái tóc buông dài. Hương thơm ấy cứ quấn quýt, ngập tràn cả không gian, ôm ấp mơn man. Những hạt sương nhỏ li ti đọng trên những cánh hoa tinh khôi, trong trẻo, thương mến vô cùng.',
    'Hoa bưởi đúng là món quà mùa xuân mà trời đất ban tặng để ai cũng có thể được tận hưởng tùy theo cách của mình. Hoa bưởi cài trên mái tóc óng ả, giấu trong khăn tay của những cô gái chớm nở yêu đương. Hoa bưởi ướp thơm tấm mía ngọt ngào, ướp thơm mẻ bột sắn dây đầu mùa trắng mịn. Hoa bưởi theo tay cha vào ấm trà xanh dìu dịu, đậm đà, theo tay bà nằm trên đĩa hoa, đặt trên ban thờ ngày tuần quyện với mùi trầm hương ngan ngát.'] },
    qs: [
    M(1, 'doc_hieu', 'Bài văn tả vẻ đẹp của hoa nào?', ['Hoa lan.', 'Hoa bằng lăng.', 'Hoa bưởi.', 'Hoa nhài.'], 2,
      'Cả bài nói về <b>hoa bưởi</b>.', 'Tìm tên loài hoa được nhắc nhiều nhất.'),
    M(2, 'doc_hieu', 'Dòng nào dưới đây nêu đầy đủ nhất những đặc điểm về hương thơm của hoa bưởi được miêu tả trong bài?', ['Hương bưởi nồng nàn, là lời mời khó cưỡng, quấn quýt, ngập tràn cả không gian.', 'Hương bưởi ngào ngạt, tao nhã, dễ chịu vô cùng, quấn quýt, ngập tràn cả không gian.', 'Hương thơm e ấp, dịu dàng, tao nhã, là lời mời gọi khó cưỡng lại nhất, quấn quýt, ngập tràn cả không gian.', 'Hương thơm ngào ngạt, dịu dàng, tao nhã, quấn quýt, ngập tràn cả không gian, hương bay xa len lỏi vào từng ngõ xóm.'], 2,
      'Bài có đủ các từ: <b>e ấp, dịu dàng, tao nhã, lời mời gọi khó cưỡng lại nhất, quấn quýt, ngập tràn</b>.', 'Các từ "ngào ngạt", "len lỏi vào từng ngõ xóm" có trong bài không?'),
    M(3, 'so_sanh_tv', 'Ở đoạn 3, những bông hoa bưởi được so sánh với sự vật nào?', ['Lời mời khó cưỡng.', 'Đám mây trắng tỏa hương xuân nồng nàn.', 'Ngọc trắng chúm chím tỏa hương.', 'Khăn tay của những cô gái chớm nở yêu đương.'], 1,
      'Đoạn 3: "nhìn hoa bưởi <b>như một đám mây trắng</b> tỏa hương xuân nồng nàn".', 'Tìm chữ "như" trong đoạn 3.'),
    MT(4, 'doc_hieu', 'Nối cột A với cột B để hoàn thiện những câu văn thể hiện sự gắn bó của hoa bưởi với con người Hà Nội:',
      ['1. Hoa bưởi cài trên', '2. Hoa bưởi ướp thơm', '3. Hoa bưởi theo tay cha vào'],
      ['a) tấm mía ngọt ngào, ướp thơm mẻ bột sắn dây đầu mùa trắng mịn.', 'b) ấm trà xanh dìu dịu, đậm đà.', 'c) mái tóc óng ả, giấu trong khăn tay của những cô gái.'],
      [2, 0, 1], 'Cài trên mái tóc. Ướp thơm tấm mía. Theo tay cha vào ấm trà.'),
    O(5, 'doc_hieu', 'Theo em, vì sao tác giả đặt tên bài là Hà Nội mùa "hương thầm"? Em hãy đặt một tên khác cho bài đọc.', [['Hương hoa bưởi nhẹ nhàng, e ấp, lặng lẽ lan tỏa', true], ['Hoa bưởi nở vào đầu xuân ở Hà Nội', true], ['Vì hoa bưởi có màu đỏ rực', false]], 'Tác giả đặt tên như vậy vì',
      'Vì hương hoa bưởi <b>nhẹ nhàng, e ấp, lặng lẽ</b> ("thầm") lan tỏa khắp Hà Nội mỗi độ xuân về.<br>Tên khác: <b>Hương hoa bưởi Hà Nội</b>.'),
    M(6, 'gach_ngang', 'Đoạn văn nào dùng <b>sai</b> dấu gạch ngang?', ['Tôi mở to mắt ngạc nhiên – trước mặt tôi là bé Nga ở thành phố Hồ Chí Minh về chơi.', 'Hưng phát biểu khi được cô cho phép:<br>– Thưa cô, chúng em sẽ góp tiền tiết kiệm để giúp bạn Lan vượt qua khó khăn ạ!', 'Nhiệm vụ của chúng ta là:<br>– Học tập tốt.<br>– Lao động tốt.', 'Văn Miếu – Quốc Tử Giám là trường đại học đầu tiên của Việt Nam.'], 0,
      'Câu A dùng sai: chỗ đó phải dùng <b>dấu hai chấm</b> để giải thích. B: lời nói. C: liệt kê. D: liên danh.', 'Kiểm tra từng đáp án: dấu gạch ngang đang đánh dấu lời nói, liệt kê, hay nối liên danh?',
      { ro: ['Tôi mở to mắt ngạc nhiên, gạch ngang, trước mặt tôi là bé Nga ở thành phố Hồ Chí Minh về chơi.', 'Hưng phát biểu khi được cô cho phép, hai chấm. Gạch ngang: Thưa cô, chúng em sẽ góp tiền tiết kiệm để giúp bạn Lan vượt qua khó khăn ạ!', 'Nhiệm vụ của chúng ta là, hai chấm. Gạch ngang: Học tập tốt. Gạch ngang: Lao động tốt.', 'Văn Miếu gạch ngang Quốc Tử Giám là trường đại học đầu tiên của Việt Nam.'] }),
    M(7, 'tinh_tu', 'Các tính từ có trong câu "Hoa bưởi theo tay cha vào ấm trà xanh dìu dịu, đậm đà, theo tay bà nằm trên đĩa hoa, đặt trên ban thờ ngày tuần quyện với mùi trầm hương ngan ngát." là:', ['xanh, dìu dịu, đậm đà, ngan ngát', 'tay, cha, ấm, trà', 'nằm, đặt, quyện', 'hoa bưởi, ban thờ, trầm hương'], 0,
      'Tính từ chỉ đặc điểm: <b>xanh, dìu dịu, đậm đà, ngan ngát</b>.', 'Tìm từ chỉ màu sắc, mùi vị.'),
    M(8, 'dong_tu', 'Mỗi dòng sau có một từ <b>không phải</b> là động từ:<br>A. sông, nói, cười, bay, đậu<br>B. hót, đi, đứng, hoa, múa<br>C. vẫy, nói, yêu, lo, bút<br>D. cầm, đá, hét, bóng, bơi<br>Đó là các từ:', ['sông, hoa, bút, bóng', 'nói, đi, yêu, cầm', 'cười, múa, lo, bơi', 'bay, đứng, vẫy, hét'], 0,
      '<b>Sông, hoa, bút, bóng</b> là danh từ (tên sự vật). Các từ còn lại chỉ hoạt động.', 'Tìm ở mỗi dòng một từ chỉ sự vật.',
      { qr: 'Mỗi dòng sau có một từ không phải là động từ. Dòng a: sông, nói, cười, bay, đậu. Dòng bê: hót, đi, đứng, hoa, múa. Dòng xê: vẫy, nói, yêu, lo, bút. Dòng đê: cầm, đá, hét, bóng, bơi. Đó là các từ:' }),
    O(9, ['nhan_hoa', 'dat_cau'], 'Đặt 1 câu có hình ảnh nhân hoá nói về 1 loài hoa.', NHO_IDEAS, 'Ví dụ:',
      '<b>Cô</b> hoa hồng <b>khoe</b> chiếc váy đỏ thắm, <b>mỉm cười</b> đón nắng mai.'),
  ] },

  /* ---------------- ĐỀ 8 ---------------- */
  { id: 'v8', name: 'Đề 8', passage: { t: 'Không ngừng nỗ lực', by: 'Theo Xti-vơ Gu-đi-ơ', ps: [
    'Ga-ri Play-ơ đã từng là một đấu thủ lừng danh trong các giải thi đánh gôn quốc gia và quốc tế trong nhiều năm trời. Mọi người thường nói với anh là: "Tôi sẽ đánh đổi bất cứ thứ gì để có thể đập được một cú gôn như anh".',
    'Một ngày kia, khi nghe câu nói kiểu ấy, Play-ơ nhẫn nại đáp rằng: "Không phải, bạn sẽ không làm được đâu. Bạn sẽ chỉ chơi gôn được như tôi nếu bạn thấy những việc cần làm là dễ dàng! Bạn có biết phải làm gì để có được những cú đánh như tôi không? Hằng ngày, bạn phải thức dậy lúc 5 giờ sáng để tới sân tập và phải đập một ngàn cú. Khi đôi tay bạn bắt đầu rớm máu, bạn vào căng tin rửa tay rồi dán băng cá nhân lên đó, xong lại ra sân và đập một ngàn cú khác. Đó là bí quyết để có được những cú đánh gôn như tôi đấy bạn ạ!"',
    'Đích nhắm của anh ấy là trở thành một cầu thủ đỉnh cao. Giấc mơ thượng thừa đó buộc anh phải thực hành mỗi ngày, luyện tập, luyện tập và không ngừng luyện tập. Nếu niềm khát khao của bạn trở nên cháy bỏng trong cuộc sống – muốn được nếm trải thật nhiều niềm vui thì bạn sẽ đặt bao nhiêu nỗ lực của mình vào những giấc mơ đó? Hãy thực hành đi, rồi những điều này sẽ trở nên khả thi hơn.'] },
    qs: [
    M(1, 'doc_hieu', 'Ga-ri Play-ơ là cầu thủ thi đấu môn thể thao gì?', ['Ten-nít.', 'Bóng đá.', 'Khúc côn cầu.', 'Gôn.'], 3,
      'Anh là đấu thủ lừng danh trong các giải thi <b>đánh gôn</b>.', 'Đọc câu đầu tiên.'),
    M(2, 'doc_hieu', 'Mọi người thường ao ước giống anh ở điểm nào?', ['Giàu có như anh.', 'Đập được một cú gôn như anh.', 'Đạt được nhiều giải thưởng như anh.', 'Khoẻ mạnh như anh.'], 1,
      '"Tôi sẽ đánh đổi bất cứ thứ gì để có thể <b>đập được một cú gôn như anh</b>."', 'Mọi người thường nói gì với anh?'),
    M(3, 'doc_hieu', 'Để thực hiện được giấc mơ trở thành một gôn thủ đỉnh cao, Ga-ri Play-ơ đã phải làm gì?', ['Khổ công rèn luyện.', 'Tập thể lực.', 'Có huấn luyện viên giỏi.'], 0,
      'Mỗi ngày dậy lúc 5 giờ sáng, đập một ngàn cú, tay rớm máu vẫn tập: <b>khổ công rèn luyện</b>.', 'Anh tập luyện như thế nào mỗi ngày?'),
    M(4, 'bai_hoc', 'Câu chuyện muốn nói với em điều gì?', ['Hãy phấn đấu đánh gôn giỏi như anh Ga-ri.', 'Khổ công rèn luyện, nỗ lực cố gắng thì mới đạt được mục tiêu.', 'Trong cuộc sống, cần biết xác định đúng mục tiêu.'], 1,
      'Tên bài là "Không ngừng nỗ lực": <b>rèn luyện, nỗ lực</b> mới đạt được mục tiêu.', 'Đọc lại tên bài.'),
    O(5, 'bai_hoc', 'Ước mơ của em là gì? Em đã và sẽ nỗ lực như thế nào để ước mơ của mình trở thành hiện thực?', [['Nêu rõ ước mơ (bác sĩ, cô giáo, kĩ sư…)', true], ['Nêu việc làm cụ thể: chăm học, rèn luyện sức khỏe…', true], ['Chỉ ngồi chờ ước mơ đến', false]], 'Ước mơ của em là',
      'Ước mơ của em là trở thành <b>bác sĩ</b>. Em sẽ <b>chăm chỉ học tập</b>, nhất là môn Khoa học, <b>rèn luyện sức khỏe</b> và luôn <b>kiên trì</b> không nản lòng.'),
    M(6, 'tuc_ngu', 'Theo em, nội dung câu chuyện trên phù hợp với câu tục ngữ nào?', ['Lửa thử vàng, gian nan thử sức.', 'Nước lã mà vã nên hồ.', 'Có chí thì nên.', 'Tay không mà nổi cơ đồ mới ngoan.'], 2,
      'Anh Ga-ri có ý chí, kiên trì luyện tập nên thành công: <b>Có chí thì nên</b>.', 'Câu nào nói: có ý chí sẽ thành công?'),
    M(7, 'nhan_hoa', 'Câu văn nào sau đây sử dụng biện pháp nhân hóa?', ['Không gì đẹp bằng lá cây vừa tắm mưa xong, đang được mặt trời lau ráo, lúc ấy trông nó vừa tươi mát, vừa ấm áp.', 'Hoa cẩm chướng có mùi thơm nồng nồng.', 'Quanh các luống kim hương, vô số bướm chập chờn trông như những tia sáng lập lòe của các đóa đèn hoa ấy.'], 0,
      'Lá cây "<b>tắm</b> mưa", mặt trời "<b>lau</b> ráo": tả vật bằng hoạt động của người.', 'Câu C có chữ "như": đó là so sánh.'),
    FL(8, ['tinh_tu', 'dong_tu'], 'Chọn từ ngữ phù hợp trong ngoặc đơn để điền vào chỗ trống: (khẳng khiu, khoẻ mạnh); (nhú, nở); (êm dịu, êm ả); (sáng bừng, sáng rực); (nhen, nhóm).',
      'Hơi lạnh vẫn còn vương khắp đất trời nhưng cậu nhận ra mùa xuân đến gần lắm. Những cành cây [[khẳng khiu]] chống lại cái lạnh của mùa đông đã [[nhú]] những lộc biếc đầu tiên. Màu xanh [[êm dịu]] làm đất trời [[sáng bừng]] lên sức sống. Và sắc màu mùa xuân cũng bắt đầu [[nhen]] lên trên những cánh hoa nở sớm.',
      ['khẳng khiu', 'khoẻ mạnh', 'nhú', 'nở', 'êm dịu', 'êm ả', 'sáng bừng', 'sáng rực', 'nhen', 'nhóm'], 'Cành cây mùa đông gầy guộc: khẳng khiu. Lộc mới bắt đầu ló ra: nhú. Ngọn lửa mới bắt đầu cháy: nhen.'),
    CL(9, ['dong_tu', 'tinh_tu'], 'Xếp các từ vừa điền vào nhóm động từ hoặc tính từ:', ['Động từ', 'Tính từ'],
      [['khẳng khiu', 1], ['nhú', 0], ['êm dịu', 1], ['sáng bừng', 1], ['nhen', 0]],
      'Động từ: nhú, nhen. Tính từ: khẳng khiu, êm dịu, sáng bừng.', 'Lộc "nhú" ra là hoạt động. Cành cây "khẳng khiu" là đặc điểm.'),
    O(10, 'bai_hoc', 'Qua câu chuyện "Không ngừng nỗ lực", em rút ra được bài học gì cho bản thân mình?', [['Muốn thành công phải chăm chỉ, kiên trì luyện tập', true], ['Không ngại khó, ngại khổ', true], ['Thành công đến rất dễ dàng', false]], 'Qua câu chuyện, em rút ra bài học:',
      'Muốn đạt được ước mơ, em phải <b>chăm chỉ, kiên trì luyện tập mỗi ngày</b>, <b>không ngại khó khăn</b>.'),
  ] },

  /* ---------------- ĐỀ 9 ---------------- */
  { id: 'v9', name: 'Đề 9', passage: { t: 'Người chạy cuối cùng', by: 'Sưu tầm', ps: [
    'Cuộc đua ma-ra-tông hàng năm ở thành phố tôi thường diễn ra vào mùa hè. Nhiệm vụ của tôi là ngồi trong xe cứu thương, theo sau các vận động viên, phòng khi có ai đó cần được chăm sóc y tế. Anh tài xế và tôi ngồi trong xe, phía sau hàng trăm con người, chờ tiếng súng lệnh vang lên.',
    'Khi đoàn người tăng tốc, nhóm chạy đầu tiên vượt lên trước. Chính lúc đó hình ảnh một người phụ nữ đập vào mắt tôi. Tôi biết mình vừa nhận diện được "người chạy cuối cùng". Bàn chân chị ấy cứ chụm vào mà đầu gối cứ đưa ra. Đôi chân tật nguyền của chị tưởng chừng như không thể nào bước đi được, chứ đừng nói là chạy.',
    'Nhìn chị chật vật đặt bàn chân này lên trước bàn chân kia mà lòng tôi tự dưng thở dùm cho chị, rồi reo hò cổ động cho chị tiến lên. Tôi nửa muốn cho chị dừng lại nửa cầu mong chị tiếp tục. Người phụ nữ vẫn kiên trì tiến tới, quả quyết vượt qua những mét đường cuối cùng.',
    'Vạch đích hiện ra, tiếng người la ó ầm ĩ hai bên đường. Chị chầm chậm tiến tới, băng qua, giật đứt hai đầu sợi dây cho nó bay phấp phới sau lưng tựa như đôi cánh.',
    'Kể từ hôm đó, mỗi khi gặp phải tình huống quá khó khăn tưởng như không thể làm được, tôi lại nghĩ đến "người chạy cuối cùng". Liền sau đó mọi việc trở nên nhẹ nhàng đối với tôi.'] },
    qs: [
    M(1, 'doc_hieu', 'Nhiệm vụ của nhân vật "tôi" trong bài là:', ['Lái xe cứu thương.', 'Chăm sóc y tế cho vận động viên.', 'Bắn tiếng súng lệnh cho cuộc đua.', 'Hò reo cổ vũ cho cuộc đua.'], 1,
      '"Nhiệm vụ của tôi là ngồi trong xe cứu thương… phòng khi có ai đó cần được <b>chăm sóc y tế</b>."', 'Người lái xe là anh tài xế, không phải "tôi".'),
    M(2, 'doc_hieu', 'Không khí của cuộc thi ma-ra-tông như thế nào?', ['Sôi nổi.', 'Buồn tẻ.', 'Bình thường.', 'Yên lặng.'], 0,
      'Hàng trăm người chạy, tiếng súng lệnh, tiếng la ó ầm ĩ: không khí <b>sôi nổi</b>.', 'Có hàng trăm người và tiếng người la ó ầm ĩ.'),
    M(3, 'doc_hieu', 'Trong giải ma-ra-tông, tác giả chú ý đến nhân vật nào nhất?', ['Những người xuất phát đầu tiên.', 'Những người chạy theo để cổ vũ.', 'Người chạy cuối cùng.', 'Những người trên xe cứu thương.'], 2,
      'Tác giả chú ý đến "<b>người chạy cuối cùng</b>", đó cũng là tên bài.', 'Đọc tên bài.'),
    O(4, 'doc_hieu', '"Người chạy cuối cùng" trong cuộc đua là ai? Có đặc điểm gì?', [['Là một người phụ nữ', true], ['Có đôi chân tật nguyền: bàn chân chụm vào, đầu gối đưa ra', true], ['Rất kiên trì, quả quyết về đến đích', true], ['Là vận động viên chạy nhanh nhất', false]], '"Người chạy cuối cùng" là',
      'Là <b>một người phụ nữ có đôi chân tật nguyền</b> (bàn chân chụm vào, đầu gối đưa ra) nhưng rất <b>kiên trì, quả quyết</b> chạy đến đích.'),
    M(5, 'bai_hoc', 'Đoạn cuối bài "Kể từ hôm đó… mọi việc trở nên nhẹ nhàng đối với tôi." tác giả muốn khuyên em điều gì?', ['Gặp khó khăn đừng nản chí, hãy kiên trì, quyết tâm vượt qua.', 'Nên chạy thật nhanh để về nhất.', 'Không nên tham gia thi chạy.', 'Nên ngồi trên xe cứu thương.'], 0,
      'Nghĩ đến người phụ nữ kiên trì, tác giả thấy khó khăn trở nên nhẹ nhàng: <b>đừng nản chí, hãy kiên trì</b>.', 'Khi gặp khó khăn, tác giả nghĩ đến ai?'),
    CL(6, ['danh_tu', 'dong_tu'], 'Xếp các từ trong câu "Bác nông dân cầm cuốc đi cuốc đất để trồng khoai." vào đúng nhóm:', ['Danh từ', 'Động từ'],
      [['bác nông dân', 0], ['cầm', 1], ['cuốc (thứ nhất: cầm cuốc)', 0], ['cuốc (thứ hai: đi cuốc đất)', 1], ['đất', 0], ['trồng', 1], ['khoai', 0]],
      '"Cầm <b>cuốc</b>": cái cuốc là đồ vật → danh từ. "Đi <b>cuốc</b> đất": việc làm → động từ.', 'Cùng một từ "cuốc": cái cuốc là đồ vật; cuốc đất là việc làm.'),
    MT(7, ['gach_ngang'], 'Nối mỗi ví dụ với công dụng của dấu gạch ngang:',
      ['Ví dụ 1: Khi vào rạp chiếu phim cần chú ý:<br>– Tắt điện thoại di động.<br>– Không để chân lên ghế.<br>– Không nói chuyện, làm ồn.', 'Ví dụ 2:<br>– Hôm nay đi học có vui không con?<br>– Vui lắm mẹ ạ.'],
      ['a) Đánh dấu lời nói của nhân vật (lời đối thoại).', 'b) Đánh dấu các ý liệt kê.'],
      [1, 0], 'Ví dụ 1 kể ra các điều cần chú ý: liệt kê. Ví dụ 2 là mẹ và con nói chuyện: đối thoại.'),
    M(8, 'nhan_hoa', 'Đọc đoạn thơ: "Đồng hồ đứng trên bàn / Reo tích tắc tích tắc / Mải miết đếm thời gian / Ngày đêm không biết mệt." (Nguyễn Trọng Hoàn). Những từ ngữ nhân hóa chiếc đồng hồ là:', ['đứng, reo, mải miết đếm, không biết mệt', 'trên bàn, tích tắc', 'thời gian, ngày đêm', 'đồng hồ, bàn'], 0,
      'Đứng, reo, mải miết đếm, không biết mệt: đều là hoạt động, đặc điểm của <b>người</b>.', 'Tìm những từ thường dùng để nói về con người.'),
    M(9, 'nhan_hoa', 'Chiếc đồng hồ trong đoạn thơ được nhân hóa bằng cách nào?', ['Dùng từ ngữ chỉ hoạt động, đặc điểm của người để tả vật.', 'Gọi vật bằng từ ngữ gọi người.', 'Nói với vật như nói với người.', 'Không dùng cách nào.'], 0,
      'Đồng hồ "đứng, reo, đếm, không biết mệt" như người: <b>tả vật bằng từ ngữ tả người</b>.', 'Đồng hồ có được gọi là "ông, bà, chị" không?'),
    O(10, ['nhan_hoa', 'dat_cau'], 'Đặt 1 câu miêu tả hoạt động của một loài vật có sử dụng biện pháp nhân hóa.', NHO_IDEAS, 'Ví dụ:',
      '<b>Chị</b> gà mái <b>dắt</b> đàn con đi kiếm mồi, miệng <b>gọi</b> "cục, cục" thật dịu dàng.'),
    M(11, 'danh_tu', 'Từ nào không cùng loại (không phải danh từ) trong nhóm: kĩ sư, tàu thuỷ, kĩ thuật, cá, thuyền, gió, sông, đẩy, chân?', ['đẩy', 'kĩ sư', 'gió', 'chân'], 0,
      '<b>Đẩy</b> là hoạt động: động từ. Các từ còn lại là danh từ.', 'Tìm từ chỉ hoạt động.'),
    M(12, 'dong_tu', 'Từ nào không cùng loại (không phải động từ) trong nhóm: giải quyết, câu cá, chèo, suy nghĩ, trôi, nghiên cứu, động cơ, chế tạo?', ['động cơ', 'chèo', 'trôi', 'chế tạo'], 0,
      '<b>Động cơ</b> là đồ vật (máy móc): danh từ.', 'Tìm từ chỉ một đồ vật.'),
    M(13, 'tinh_tu', 'Từ nào không cùng loại (không phải tính từ) trong nhóm: vất vả, nhỏ, xa, kì lạ, thay thế, khó, nhanh?', ['thay thế', 'vất vả', 'kì lạ', 'nhanh'], 0,
      '<b>Thay thế</b> là hoạt động: động từ.', 'Thử nói "rất …": "rất nhanh" được, "rất thay thế" không được.'),
  ] },

  /* ---------------- ĐỀ 10 ---------------- */
  { id: 'v10', name: 'Đề 10', passage: { t: 'Cô giáo tương lai', by: 'Theo Báo Măng Non', ps: [
    'Sinh ra trong gia đình có hoàn cảnh vô cùng khó khăn nhưng chị Lý Thị Mai (người dân tộc Mông, học sinh lớp 8 trường Phổ thông dân tộc bán trú THCS Thần Sa, huyện Võ Nhai, tỉnh Thái Nguyên) luôn cố gắng vượt khó, học tập thật giỏi, để có thể trở thành cô giáo đưa cái chữ về bản quê hương mình.',
    'Gia đình chị Mai thuộc diện hộ nghèo, cuộc sống chủ yếu dựa vào nương rẫy, nhà lại đông anh chị em, nên việc lo cái ăn cái mặc hàng ngày đã khó khăn, chưa kể đến việc học hành. Các anh chị trong nhà chưa ai học hết Trung học phổ thông, có người mới học hết Tiểu học đã phải theo cha mẹ lên nương, phụ giúp gia đình.',
    'Chị Mai tâm sự từ nhỏ, chị đã rất thích đi học. Học cấp I, chị phải đi bộ 3 km đến trường vì bố mẹ không đưa đón được. Tuy vậy, dù trời mưa hay nắng, chị cũng không nghỉ buổi học nào. Rất nhiều bạn cùng lớp đã "bỏ cuộc" nhưng chị Mai vẫn quyết tâm đến trường bằng mọi giá.',
    'Nhờ có lòng ham học, cùng ý chí vươn lên, nên nhiều năm liền chị đều là học sinh giỏi. Ở lớp, chị còn là một lớp trưởng gương mẫu, tích cực tham gia các hoạt động tập thể. Năm học 2016 – 2017 chị đã đạt giải Nhì cuộc thi "Kể chuyện theo sách" cấp huyện. Chị là một tấm gương sáng về nghị lực vượt khó, về nỗ lực học giỏi, rèn luyện đạo đức tốt cho các bạn học sinh cùng noi theo và học tập.'] },
    qs: [
    M(1, 'doc_hieu', 'Chị Mai luôn cố gắng vượt khó, học tập thật giỏi để thực hiện ước mơ nào?', ['Trở thành bác sĩ.', 'Trở thành kĩ sư.', 'Trở thành giáo viên.', 'Trở thành nhà khoa học.'], 2,
      '"để có thể trở thành <b>cô giáo</b> đưa cái chữ về bản quê hương mình."', 'Đọc tên bài: "Cô giáo tương lai".'),
    M(2, 'doc_hieu', 'Trong bài đọc, tác giả đã chia sẻ đến người đọc tâm sự nào của chị Mai?', ['Từ bé, chị Mai rất thích đi học.', 'Chị rất thương bố mẹ, muốn nghỉ học để phụ giúp cha mẹ.', 'Đôi lúc vì hoàn cảnh khó khăn nên chị Mai nản chí, không muốn đến lớp.', 'Chị muốn anh chị mình được đến lớp.'], 0,
      '"Chị Mai tâm sự từ nhỏ, chị đã <b>rất thích đi học</b>."', 'Tìm chữ "tâm sự" trong bài.'),
    M(3, 'doc_hieu', 'Khi còn học tiểu học, trên con đường tới lớp, chị Mai gặp phải những khó khăn nào?', ['Nhà xa, đường tới trường gập ghềnh, Mai phải đạp xe tới lớp.', 'Từ nhà đến trường, chị Mai phải đi qua một con suối, nước chảy xiết vô cùng nguy hiểm.', 'Trường cách nhà 5 km, chị Mai phải đi bộ tới trường.', 'Nhà rất xa trường, Mai phải đi bộ tới lớp không kể ngày mưa hay nắng.'], 3,
      'Chị phải <b>đi bộ 3 km</b>, dù trời <b>mưa hay nắng</b> cũng không nghỉ buổi nào.', 'Bài nói 3 km, không phải 5 km. Chị đi bộ hay đạp xe?'),
    M(4, 'doc_hieu', 'Theo em, nhờ đâu chị Mai đạt được những thành tích đáng khen như vậy?', ['Nhờ bố mẹ quan tâm lo chu đáo cho Mai học hành.', 'Nhờ cô giáo và nhà trường giúp đỡ.', 'Nhờ các chị em Mai và bạn bè.', 'Nhờ có lòng ham học, cùng ý chí vươn lên của Mai.'], 3,
      '"<b>Nhờ có lòng ham học, cùng ý chí vươn lên</b>, nên nhiều năm liền chị đều là học sinh giỏi."', 'Tìm chữ "nhờ" trong bài.'),
    O(5, 'bai_hoc', 'Em học được ở chị Mai những phẩm chất đáng quý nào?', [['Ham học, chăm chỉ', true], ['Có nghị lực vượt khó', true], ['Quyết tâm, kiên trì', true], ['Hay nghỉ học khi trời mưa', false]], 'Em học được ở chị Mai',
      'Em học được ở chị Mai <b>lòng ham học</b>, <b>nghị lực vượt khó</b>, sự <b>quyết tâm, kiên trì</b> và tinh thần gương mẫu.'),
    M(6, 'gach_ngang', 'Nêu công dụng của dấu gạch ngang trong câu: "Tàu Hà Nội – Vinh khởi hành lúc 21 giờ."', ['Đánh dấu lời nói của nhân vật.', 'Đánh dấu các ý liệt kê.', 'Nối các từ ngữ trong một liên danh.', 'Báo hiệu phần giải thích.'], 2,
      'Dấu gạch ngang nối tên hai địa danh: <b>nối các từ ngữ trong một liên danh</b>.', 'Hà Nội và Vinh là hai địa danh.',
      { qr: 'Nêu công dụng của dấu gạch ngang trong câu: Tàu Hà Nội, gạch ngang, Vinh khởi hành lúc hai mươi mốt giờ.' }),
    M(7, 'dong_tu', 'Trong câu "Học cấp I, chị phải đi bộ 3 km đến trường vì bố mẹ không đưa đón được", có mấy động từ?', ['Hai động từ: đi bộ, đến.', 'Ba động từ: học, đi bộ, đến.', 'Bốn động từ: học, đi bộ, đến, đưa đón.', 'Năm động từ: học, đi bộ, đến, trường, đưa đón.'], 2,
      'Động từ: <b>học, đi bộ, đến, đưa đón</b>. "Trường" là danh từ.', 'Đừng quên từ "học" ở đầu câu và "đưa đón" ở cuối câu.'),
    CL(8, 'tinh_tu', 'Xếp các tính từ sau vào nhóm thích hợp:', ['Màu sắc', 'Hình dáng', 'Phẩm chất'],
      [['xanh non', 0], ['hiền lành', 2], ['hung dữ', 2], ['tím biếc', 0], ['thon thả', 1], ['tròn trịa', 1], ['trắng trẻo', 0], ['cao ráo', 1], ['chăm chỉ', 2]],
      'Màu sắc: xanh non, tím biếc, trắng trẻo. Hình dáng: thon thả, tròn trịa, cao ráo. Phẩm chất: hiền lành, hung dữ, chăm chỉ.', 'Phẩm chất là tính nết của người hay con vật.'),
    O(9, ['tinh_tu', 'dat_cau'], 'Đặt 1 câu có sử dụng tính từ chỉ hình dáng.', [['Có từ chỉ hình dáng: tròn, vuông, thon thả, cao ráo…', true], ['Viết hoa đầu câu, có dấu chấm cuối câu', true], ['Chỉ dùng từ chỉ âm thanh', false]], 'Ví dụ:',
      'Chú mèo nhà em có thân hình <b>tròn trịa</b>, bụ bẫm.'),
    M(10, 'nhan_hoa', 'Từ ngữ thể hiện nhân hóa trong câu thơ "Suối là tiếng hát của rừng / Từ cơn mưa bụi ngập ngừng trong mây" là:', ['tiếng hát (của rừng), ngập ngừng', 'suối, rừng', 'cơn mưa bụi, mây', 'từ, trong'], 0,
      'Rừng có "<b>tiếng hát</b>", mưa bụi "<b>ngập ngừng</b>": như con người. Đây là cách dùng từ ngữ chỉ hoạt động, đặc điểm của người để tả vật.', 'Ai mới biết hát và ngập ngừng?'),
  ] },

  /* ---------------- ĐỀ 11 ---------------- */
  { id: 'v11', name: 'Đề 11', passage: { t: 'Một ước mơ', by: 'Đặng Thị Hòa', ps: [
    'Hồi nhỏ, tôi rất thích đi học và tất cả những gì thuộc về nó: lớp học, bảng đen, sách vở, những người bạn, tiếng giảng bài của thầy cô. Và luôn ao ước sẽ có một ngày, tôi tự hào giương cao tấm bằng tốt nghiệp trong niềm vui sướng và ánh mắt mừng vui của mọi người. Nhưng tôi là con một gia đình nghèo, đông anh em. Tôi phải quyết định nghỉ học và xin làm việc trong một tiệm bánh. Từ đó ước mơ của tôi cũng lụi tàn dần.',
    'Lớn lên, như bao người phụ nữ khác, tôi lấy chồng, sinh con. Tôi quyết tâm không để các con mình thất học, phải sống khổ sở như tôi. Và hai vợ chồng tôi đã làm việc cật lực để nuôi dạy các con thành tài. Duy chỉ có cô con gái út Lin-đa là có vấn đề. Lin-đa từ nhỏ đã ốm yếu, khó nuôi, nên ít có trường nào nhận dạy bé lâu dài. Không đành lòng nhìn con đi theo vết xe đổ của mình, tôi bắt đầu hỏi thăm và tìm hiểu.',
    'Cuối cùng, tôi cũng kiếm được trường, đăng kí không chỉ cho Lin-đa mà còn cho cả tôi cùng học nữa. Tôi muốn ở bên cạnh con, giúp đỡ nó và sâu xa hơn là tiếp tục thực hiện giấc mơ của mình. Thật là thú vị khi lại được đến trường. Nhưng cũng không dễ dàng chút nào khi ở tuổi 58, tôi phải vừa làm công việc nhà, vừa đánh vật với những con số. Hai mẹ con tôi luôn động viên, an ủi và giúp đỡ nhau trong học tập. Cứ thế cho đến ngày chúng tôi tốt nghiệp.',
    'Thật không ngờ, đến cuối đời, tôi mới được sống cho mình, cho hạnh phúc và ước mơ của mình. Có lẽ hơi trễ một chút nhưng tôi nhận ra một điều: đừng bao giờ chôn vùi những ước mơ! Hãy vững tin rằng, một ngày mai ta sẽ biến chúng thành hiện thực.'] },
    qs: [
    M(1, 'doc_hieu', 'Tác giả của câu chuyện đã có ước mơ gì?', ['Được làm cô giáo.', 'Được khen học giỏi.', 'Được đi học (rất thích đi học).', 'Được làm bác sĩ.'], 2,
      'Tác giả "rất thích đi học", ao ước có ngày <b>giương cao tấm bằng tốt nghiệp</b>.', 'Đọc câu đầu tiên của bài.'),
    M(2, 'doc_hieu', 'Vì sao tác giả lại không được đến trường như bao bạn khác?', ['Vì tác giả học không bằng các bạn.', 'Vì nhà tác giả nghèo, đông anh em.', 'Vì nhà tác giả nhiều người không đi học.', 'Vì nhà tác giả đông anh em.'], 1,
      '"Tôi là con một gia đình <b>nghèo, đông anh em</b>." Đáp án B đầy đủ hơn D.', 'Chọn đáp án đầy đủ nhất.'),
    TF(3, 'doc_hieu', 'Vì sao tác giả lại đi học cùng con gái mình? Ý nào đúng, ý nào sai?', [['Vì tác giả muốn ở bên cạnh con, giúp đỡ con trong quá trình học tập.', true], ['Vì tác giả muốn tiếp tục thực hiện ước mơ được đi học của mình.', true], ['Vì tác giả là người nuông chiều con cái, và con gái hay ốm đau, bệnh tật.', false], ['Vì con gái hay ốm đau, bệnh tật.', false]],
      '"Tôi muốn <b>ở bên cạnh con, giúp đỡ nó</b> và sâu xa hơn là <b>tiếp tục thực hiện giấc mơ</b> của mình."', 'Tìm câu "Tôi muốn…" trong đoạn 3.'),
    M(4, 'bai_hoc', 'Câu chuyện muốn nói với em điều gì?', ['Chỉ cần quyết tâm và nỗ lực thì ta sẽ đạt được điều ta mơ ước.', 'Hãy mơ mộng một chút cho cuộc đời thêm tươi đẹp.', 'Luôn nghĩ về quá khứ khi còn đi học để cuộc đời tươi đẹp.', 'Hãy mơ ước về tương lai.'], 0,
      'Ở tuổi 58, tác giả vẫn quyết tâm học đến ngày tốt nghiệp: <b>quyết tâm và nỗ lực</b> sẽ đạt được ước mơ.', 'Đọc câu cuối bài.'),
    O(5, 'bai_hoc', 'Ước mơ của em là gì? Để thực hiện ước mơ đó, em cần phải làm gì?', [['Nêu rõ ước mơ của em', true], ['Nêu việc cần làm: chăm học, rèn luyện, kiên trì', true], ['Bỏ cuộc khi gặp khó khăn', false]], 'Ước mơ của em là',
      'Ước mơ của em là trở thành <b>cô giáo</b>. Để thực hiện ước mơ, em cần <b>chăm chỉ học tập</b>, <b>đọc nhiều sách</b>, <b>rèn luyện</b> chữ viết và luôn <b>kiên trì</b>.'),
    CL(6, 'tt_muc_do', 'Xếp các tính từ dưới đây vào nhóm phù hợp:', ['Tính chất tăng lên', 'Tính chất giảm đi'],
      [['mằn mặn', 1], ['mặn chát', 0], ['vàng rực', 0], ['vàng nhạt', 1], ['nằng nặng', 1], ['nặng trịch', 0]],
      'Tăng lên: mặn chát, vàng rực, nặng trịch. Giảm đi: mằn mặn, vàng nhạt, nằng nặng.', 'Từ láy kiểu "mằn mặn, nằng nặng" là nhẹ đi.'),
    MT(7, 'tuc_ngu', 'Nối câu tục ngữ ở cột A với lời khuyên, lời chê ở cột B:',
      ['1. Ở hiền gặp lành.', '2. Trâu buộc ghét trâu ăn.'],
      ['a) Chê những người xấu tính, hay ghen tị khi thấy người khác hạnh phúc, may mắn.', 'b) Khuyên con người sống nhân hậu, hiền lành thì sẽ gặp điều tốt đẹp.'],
      [1, 0], 'Trâu bị buộc lại ghét trâu được ăn: đó là ghen tị.'),
    M(8, 'viet_hoa', 'Cách viết hoa đúng tên cơ quan "Sở giáo dục và đào tạo tỉnh hà giang" là:', ['Sở Giáo dục và Đào tạo tỉnh Hà Giang', 'Sở Giáo Dục Và Đào Tạo Tỉnh Hà Giang', 'Sở giáo dục và đào tạo tỉnh Hà Giang', 'Sở Giáo dục và đào tạo tỉnh hà Giang'], 0,
      'Viết hoa chữ đầu mỗi bộ phận: <b>Sở / Giáo dục / và / Đào tạo</b>; tên địa danh <b>Hà Giang</b>.', 'Viết hoa chữ đầu của "Giáo dục" và "Đào tạo", và tên tỉnh.',
      { qr: 'Cách viết hoa đúng tên cơ quan Sở Giáo dục và Đào tạo tỉnh Hà Giang là cách nào? Con hãy nhìn kĩ chữ viết hoa trên màn hình.', ro: VHO }),
    M(9, 'viet_hoa', 'Cách viết hoa đúng tên "Nhà máy Thuỷ điện thác bà yên bái" là:', ['Nhà máy Thuỷ điện Thác Bà Yên Bái', 'Nhà máy thuỷ điện thác Bà yên Bái', 'Nhà Máy Thuỷ Điện Thác Bà Yên Bái', 'Nhà máy Thuỷ điện thác bà Yên Bái'], 0,
      'Tên riêng địa danh viết hoa: <b>Thác Bà</b>, <b>Yên Bái</b>.', 'Thác Bà và Yên Bái là tên địa danh.',
      { qr: 'Cách viết hoa đúng tên Nhà máy Thuỷ điện Thác Bà Yên Bái là cách nào? Con hãy nhìn kĩ chữ viết hoa trên màn hình.', ro: VHO }),
    O(10, ['danh_tu', 'dong_tu', 'dat_cau'], 'Viết 1 câu có danh từ, động từ nói về trường, lớp của em.', [['Có danh từ: trường, lớp, bàn, bảng, sân…', true], ['Có động từ: học, đọc, viết, quét…', true], ['Viết hoa đầu câu, có dấu chấm cuối câu', true]], 'Ví dụ:',
      'Các bạn <b>lớp</b> em đang chăm chú <b>đọc</b> bài trong <b>thư viện</b> của <b>trường</b>.'),
    O(11, ['nhan_hoa', 'dat_cau'], 'Đặt 1 câu có hình ảnh nhân hóa về con vật.', NHO_IDEAS, 'Ví dụ:',
      '<b>Anh</b> gà trống <b>dậy</b> thật sớm, <b>gọi</b> mọi người thức giấc.'),
  ] },

  /* ---------------- ÔN VIẾT ---------------- */
  { id: 'vw', name: 'Ôn tập Viết', qs: [
    M(1, 'ta_con_vat', 'Bài văn tả con vật gồm mấy phần?', ['Hai phần: mở bài, kết bài.', 'Ba phần: mở bài, thân bài, kết bài.', 'Bốn phần.', 'Chỉ cần thân bài.'], 1,
      'Bài văn có <b>3 phần</b>: mở bài, thân bài, kết bài.', 'Phần giữa gọi là gì?'),
    M(2, 'ta_con_vat', 'Thân bài của bài văn tả con vật cần tả những gì?', ['Ngoại hình (bộ lông, đầu, mắt, chân, đuôi…) và hoạt động, thói quen của con vật.', 'Chỉ tả tên con vật.', 'Kể về ngôi nhà của em.', 'Nêu tình cảm của em với con vật.'], 0,
      'Thân bài: tả <b>ngoại hình</b> rồi tả <b>hoạt động, thói quen</b>. Tình cảm của em để ở <b>kết bài</b>.', 'Tình cảm của em nằm ở phần nào?'),
    M(3, 'so_sanh_tv', 'Câu văn nào tả con mèo có dùng biện pháp so sánh?', ['Đôi mắt mèo tròn xoe như hai hòn bi ve.', 'Con mèo nhà em tên là Sữa.', 'Mèo thích ăn cá.', 'Em cho mèo ăn mỗi ngày.'], 0,
      'Câu A có từ "<b>như</b>": đôi mắt được so sánh với hai hòn bi ve.', 'Tìm câu có chữ "như".'),
    O(4, ['ta_con_vat', 'so_sanh_tv', 'nhan_hoa'], 'Đề 1: Viết bài văn miêu tả một con vật em đã từng nuôi hoặc từng nhìn thấy và có ấn tượng đặc biệt.',
      [['Mở bài: giới thiệu con vật (con gì, tên gì, có từ khi nào)', true], ['Thân bài: tả ngoại hình (lông, đầu, mắt, tai, chân, đuôi)', true], ['Thân bài: tả hoạt động, thói quen (ăn, ngủ, bắt chuột…)', true], ['Kết bài: tình cảm của em, cách chăm sóc', true], ['Dùng so sánh, nhân hóa cho sinh động', true], ['Kể chuyện đi chơi công viên', false]],
      'Nhà em có nuôi một chú mèo…',
      '<b>Mở bài:</b> Nhà em có nuôi một chú mèo tên là Sữa. Sữa về nhà em từ khi còn bé xíu.<br><b>Thân bài:</b> Sữa có bộ lông trắng muốt, mềm như bông. Cái đầu tròn, đôi tai nhỏ luôn vểnh lên như hai cái ra-đa. Đôi mắt tròn xoe như hai hòn bi ve, ban đêm sáng như đèn pha. Bộ ria trắng như cước. Chiếc đuôi dài, lúc ngồi cong lên như một dấu ngã. Ban ngày, Sữa thích nằm sưởi nắng ở hiên nhà. Ban đêm, chú rón rén đi tuần, bắt chuột rất giỏi. Mỗi khi em đi học về, Sữa chạy ra quấn quýt dưới chân, kêu "meo meo" như chào em.<br><b>Kết bài:</b> Em rất yêu Sữa. Em sẽ chăm sóc Sữa thật tốt để Sữa luôn khỏe mạnh.'),
    O(5, 'tuong_tuong', 'Đề 2: Viết đoạn văn tưởng tượng dựa vào một câu chuyện thú vị mà em đã đọc hoặc đã nghe.',
      [['Chọn một câu chuyện đã đọc, đã nghe', true], ['Tưởng tượng thêm: kết thúc khác hoặc chuyện mới', true], ['Giữ đúng tính cách nhân vật', true], ['Câu cuối nêu cảm nghĩ hoặc bài học', true], ['Chép lại y nguyên câu chuyện', false]],
      'Em đã đọc câu chuyện…',
      'Em tưởng tượng tiếp câu chuyện <b>Kiến con đi ô tô</b>. Xe đến bìa rừng, bác gấu xuống xe và mời kiến con về nhà chơi. Bác lấy mật ong thơm ngọt đãi kiến, rồi cõng kiến đến tận nhà bà ngoại. Bà ngoại kiến cảm ơn bác gấu rối rít. Từ hôm ấy, kiến con và bác gấu trở thành đôi bạn thân. Em nghĩ rằng: khi mình biết giúp đỡ người khác, mình sẽ nhận lại được tình bạn ấm áp.'),
    O(6, 'viet_thu', 'Đề 3: Viết một bức thư cho người thân hoặc bạn bè ở xa (ví dụ: thư chúc Tết ông bà).',
      [['Đầu thư: địa điểm, ngày tháng năm; lời xưng hô', true], ['Lí do viết thư, hỏi thăm sức khỏe', true], ['Kể tin tức của em (học tập, gia đình)', true], ['Cuối thư: lời chúc, hứa hẹn; chữ kí và tên', true], ['Không cần lời xưng hô', false]],
      'Hà Nội, ngày … tháng … năm …',
      'Hà Nội, ngày 20 tháng 1 năm 2026<br>Ông bà kính yêu!<br>Sắp đến Tết rồi, cháu viết thư này để hỏi thăm và chúc Tết ông bà. Dạo này ông bà có khỏe không ạ? Trời trở lạnh, ông bà nhớ mặc ấm nhé.<br>Cháu vẫn khỏe và học tốt. Học kì một vừa rồi cháu được cô khen vì đọc bài hay. Bố mẹ cháu cũng đều khỏe.<br>Nhân dịp năm mới, cháu kính chúc ông bà mạnh khỏe, sống lâu. Tết này cháu sẽ về quê thăm ông bà.<br>Cháu của ông bà<br>Minh An'),
    O(7, 'viet_don', 'Đề 4: Viết đơn xin nghỉ một buổi học hoặc xin tham gia một câu lạc bộ yêu thích.',
      [['Quốc hiệu, tiêu ngữ', true], ['Địa điểm, ngày tháng; tên đơn', true], ['Kính gửi …', true], ['Giới thiệu bản thân, nêu lí do', true], ['Lời hứa, cảm ơn; chữ kí và tên', true], ['Viết như kể chuyện, không cần lí do', false]],
      'CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM',
      '<b>CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>Độc lập – Tự do – Hạnh phúc</b><br>Hà Nội, ngày 15 tháng 12 năm 2026<br><b>ĐƠN XIN NGHỈ HỌC</b><br>Kính gửi: Cô giáo chủ nhiệm lớp 4A<br>Em tên là Nguyễn Minh An, học sinh lớp 4A.<br>Em viết đơn này xin phép cô cho em nghỉ học một buổi vào ngày 16 tháng 12 năm 2026. Lí do: em bị sốt, bác sĩ dặn cần nghỉ ngơi.<br>Em xin hứa sẽ chép bài và làm đủ bài tập. Em xin cảm ơn cô!<br>Người viết đơn<br>Nguyễn Minh An',
      { read: 'Đề bốn: Viết đơn xin nghỉ một buổi học hoặc xin tham gia một câu lạc bộ yêu thích.' }),
  ] },
);

/* Đánh số câu theo thứ tự trong mỗi đề (khớp số câu của đề gốc) */
[TOAN, TV].forEach(ds => ds.forEach(d => d.qs.forEach((q, i) => { q.n = i + 1; })));

const SUBJECTS = [
  { id: 'toan', name: 'Toán', ic: '🔢', c: '#E0663A', des: TOAN },
  { id: 'tv', name: 'Tiếng Việt', ic: '📖', c: '#2F7FC1', des: TV },
];
