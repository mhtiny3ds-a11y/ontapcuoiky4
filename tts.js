/* =========================================================
   CHUẨN HOÁ CHỮ TRƯỚC KHI ĐỌC TO (tiếng Việt)
   ---------------------------------------------------------
   Máy đọc (giọng có sẵn hoặc giọng trực tuyến) hay đọc sai:
   số có dấu cách (1 040 510), phép tính (×, :, −), đơn vị (m², dm²),
   chữ số La Mã (XIX), tên điểm (AB, MN), chữ viết tắt (THCS)…
   File này đổi TẤT CẢ thành chữ tiếng Việt có dấu, rồi mới đưa cho máy đọc.
   Dùng chung cho app (trình duyệt) và cho công cụ soát lỗi (Node).
   ========================================================= */
(function (root) {
  'use strict';

  const DIG = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

  /* Đọc 1 nhóm 3 chữ số. full = nhóm không đứng đầu (phải đọc "không trăm", "linh") */
  function read3(n, full) {
    const h = Math.floor(n / 100), t = Math.floor(n % 100 / 10), u = n % 10;
    const out = [];
    if (h || full) out.push(DIG[h], 'trăm');
    if (t === 0) {
      if (u && (h || full)) out.push('linh', DIG[u]);
      else if (u) out.push(DIG[u]);
    } else if (t === 1) {
      out.push('mười');
      if (u === 5) out.push('lăm'); else if (u) out.push(DIG[u]);
    } else {
      out.push(DIG[t], 'mươi');
      if (u === 1) out.push('mốt');
      else if (u === 4) out.push('tư');
      else if (u === 5) out.push('lăm');
      else if (u) out.push(DIG[u]);
    }
    return out.join(' ');
  }

  /* Số tự nhiên → chữ. 1 040 510 → "một triệu không trăm bốn mươi nghìn năm trăm mười" */
  function numWords(str) {
    str = String(str).replace(/\D/g, '');
    if (!str) return '';
    if (str.length > 1 && str[0] === '0') return str.split('').map(d => DIG[+d]).join(' '); // "02" → "không hai"
    if (str.length > 12) return str.split('').map(d => DIG[+d]).join(' ');
    const n = Number(str);
    if (n === 0) return 'không';
    const units = ['', 'nghìn', 'triệu', 'tỉ'];
    const groups = [];
    let x = n;
    while (x > 0) { groups.push(x % 1000); x = Math.floor(x / 1000); }
    const out = [];
    for (let i = groups.length - 1; i >= 0; i--) {
      const g = groups[i];
      const isFirst = i === groups.length - 1;
      if (g === 0) {
        // lớp ở giữa toàn số 0 mà phía sau còn số: 5 000 915 → "năm triệu không trăm nghìn chín trăm mười lăm"
        if (i > 0 && groups.slice(0, i).some(x => x > 0)) out.push('không trăm', units[i]);
        continue;
      }
      out.push(read3(g, !isFirst));
      if (units[i]) out.push(units[i]);
    }
    return out.join(' ');
  }

  /* Số La Mã (chỉ I, V, X – đủ cho thế kỉ ở lớp 4) */
  function romanVal(s) {
    if (!/^(X{0,3})(IX|IV|V?I{0,3})$/.test(s) || !s) return null;
    const v = { I: 1, V: 5, X: 10 };
    let t = 0;
    for (let i = 0; i < s.length; i++) {
      const a = v[s[i]], b = v[s[i + 1]] || 0;
      t += a < b ? -a : a;
    }
    return t;
  }

  /* Tên chữ cái khi đọc tên điểm, đoạn thẳng trong hình học (AB → a bê) */
  const LETTER = {
    A: 'a', B: 'bê', C: 'xê', D: 'đê', E: 'e', G: 'giê', H: 'hát', I: 'i', K: 'ca', L: 'e lờ',
    M: 'mờ', N: 'nờ', O: 'o', P: 'pê', Q: 'quy', R: 'e rờ', S: 'ét', T: 'tê', U: 'u', V: 'vê', X: 'ích', Y: 'i dài',
  };
  const spell = w => w.split('').map(c => LETTER[c] || c).join(' ');

  /* Chữ viết tắt hay gặp */
  const ABBR = {
    THCS: 'trung học cơ sở', THPT: 'trung học phổ thông', SGK: 'sách giáo khoa', HS: 'học sinh',
    DT: 'danh từ', 'ĐT': 'động từ', TT: 'tính từ', TP: 'thành phố', VD: 'ví dụ',
  };

  /* Đơn vị đo – chỉ đổi khi đứng sau một con số hoặc trong ngoặc "(m)" */
  const UNITS = [
    ['km²', 'ki lô mét vuông'], ['dm²', 'đề xi mét vuông'], ['cm²', 'xăng ti mét vuông'], ['mm²', 'mi li mét vuông'], ['m²', 'mét vuông'],
    ['km', 'ki lô mét'], ['dm', 'đề xi mét'], ['cm', 'xăng ti mét'], ['mm', 'mi li mét'], ['m', 'mét'],
    ['kg', 'ki lô gam'], ['g', 'gam'], ['°', ' độ'],
  ];

  /* Tên riêng nước ngoài, trang web: ghi cách đọc rõ từng âm tiết tiếng Việt */
  const SAYAS = [
    [/Play-ơ/g, 'Pờ lây ơ'], [/Xti-vơ/g, 'Xờ ti vơ'],
    [/truyenviet\.vn/g, 'truyện Việt chấm vê en'], [/\.vn\b/g, ' chấm vê en'], [/\.com\b/g, ' chấm com'],
  ];

  const LET = '[A-Za-zÀ-ỹĐđ]';
  const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');

  /* Chuẩn hoá 1 đoạn văn để đọc. */
  function norm(text) {
    let s = decode(String(text)).replace(/[\u00A0\u202F\u2007]/g, ' ');
    for (const [re, w] of SAYAS) s = s.replace(re, w);
    s = s.replace(/<br\s*\/?>/gi, '. ').replace(/<\/(li|p|div)>/gi, '. ').replace(/<[^>]+>/g, ' ');
    // bỏ biểu tượng cảm xúc (máy có thể đọc tên emoji)
    s = s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, ' ');
    // chỗ trống để điền: [[...]], "……", "....." , "___"
    s = s.replace(/\[\[[^\]]*\]\]/g, ' chỗ trống ');
    s = s.replace(/(…\s*){2,}|\.{4,}|_{3,}/g, ' chỗ trống ');
    s = s.replace(/…|\.\.\./g, ', ');
    // ngoặc kép, dấu sao
    s = s.replace(/[“”"«»„]/g, ' ').replace(/[‘’]/g, ' ').replace(/\*/g, ' ');
    // gạch đầu dòng lời thoại / liệt kê
    s = s.replace(/(^|[.!?:]\s*|\n\s*)[-–—•]\s+/g, '$1 ');
    // chuỗi chữ IN HOA tiếng Việt (CỘNG HOÀ XÃ HỘI…, ĐƠN XIN NGHỈ HỌC) → chữ thường để không bị đánh vần
    s = s.replace(/\p{Lu}{2,}(?:[ ,]+\p{Lu}+)+/gu, m => /[^\x00-\x7F]/.test(m) ? m.toLowerCase() : m);
    // dấu chia cột trong thơ, dấu chấm giữa → ngắt nghỉ
    s = s.replace(/\s\/\s/g, ', ').replace(/\|/g, ', ').replace(/·/g, '. ');
    // ngày tháng năm 31/12/2000
    s = s.replace(/(ngày\s+)?\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, (m, n, d, mo, y) => ` ngày ${+d} tháng ${+mo} năm ${y} `);
    // phân số 1/2 → một phần hai
    s = s.replace(/\b(\d+)\s*\/\s*(\d+)\b/g, (m, a, b) => ` ${a} phần ${b} `);
    // khoảng năm 2016-2017
    s = s.replace(/\b(\d{4})\s*[-–]\s*(\d{4})\b/g, '$1 đến $2');
    // ghép số viết tách nhóm: 1 040 510 / 56.000.000 → 1040510
    s = s.replace(/\b\d{1,3}(?:[  .]\d{3})+\b/g, m => m.replace(/[  .]/g, ''));
    // số thập phân 0,5 → không phẩy năm
    s = s.replace(/\b(\d+),(\d+)\b/g, (m, a, b) => ` ${a} phẩy ${b} `);
    // thứ tự
    s = s.replace(/\bthứ\s+1\b/g, 'thứ nhất').replace(/\bthứ\s+4\b/g, 'thứ tư');
    s = s.replace(/\b(quý|Quý|cấp|Cấp)\s+(IV|III|II|I)\b/g, (m, w, r) => `${w} ${numWords(romanVal(r))}`);
    // thế kỉ + số La Mã (kể cả 1 chữ: thế kỉ X)
    s = s.replace(/\b([Tt]hế\s+k[ỉỷ])(\s+thứ)?\s+([IVX]+)\b/g, (m, a, b, r) => {
      const v = romanVal(r); return v ? `${a}${b || ''} ${numWords(v)}` : m;
    });
    // ngoặc có phép tính → "mở ngoặc … đóng ngoặc"
    s = s.replace(/\(([^()]*(?:[+−×=]|\d\s*[:xX–-]\s*\d)[^()]*)\)/g, ' mở ngoặc $1 đóng ngoặc ');
    // phép tính
    s = s.replace(/×/g, ' nhân ').replace(/(\d|\)|đóng ngoặc)\s*[xX]\s*(?=\d|\(|[a-z](?![A-Za-zÀ-ỹĐđ])|mở ngoặc)/g, '$1 nhân ');
    s = s.replace(/(\d|\)|đóng ngoặc|chỗ trống)(?:\s+:\s+|:)(?=\d|\(|mở ngoặc)/g, '$1 chia ').replace(/(^|[\s(])([a-z])\s*:\s*(?=\d|\(|mở ngoặc)/g, '$1$2 chia ');
    s = s.replace(/[−]/g, ' trừ ').replace(/(\d|\)|đóng ngoặc)\s+[-–]\s+(?=\d|\(|[a-z](?![A-Za-zÀ-ỹĐđ])|mở ngoặc)/g, '$1 trừ ').replace(/(^|[\s(])([a-z])\s+[-–]\s+(?=\d|\(|[a-z](?![A-Za-zÀ-ỹĐđ])|mở ngoặc)/g, '$1$2 trừ ');
    s = s.replace(/\+/g, ' cộng ').replace(/=/g, ' bằng ').replace(/≠/g, ' khác ');
    s = s.replace(/\s<\s/g, ' bé hơn ').replace(/\s>\s/g, ' lớn hơn ').replace(/^<|\s<$/g, ' bé hơn ').replace(/^>|\s>$/g, ' lớn hơn ');
    s = s.replace(/⊥/g, ' vuông góc với ').replace(/\/\//g, ' song song với ').replace(/∥/g, ' song song với ');
    s = s.replace(/→|⇒|➜/g, ', ');
    // đơn vị đo sau số hoặc trong ngoặc
    for (const [u, w] of UNITS) {
      const esc = u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      s = s.replace(new RegExp(`(\\d|\\(|chỗ trống)\\s*${esc}(?![A-Za-zÀ-ỹĐđ²])`, 'g'), `$1 ${w}`);
    }
    // đơn vị đứng riêng không thể nhầm với chữ cái (ra kg, bao nhiêu dm²…)
    for (const [u, w] of UNITS) {
      if (!/²|^(km|dm|cm|mm|kg)$/.test(u)) continue;
      const esc = u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      s = s.replace(new RegExp(`(^|[^A-Za-zÀ-ỹĐđ])${esc}(?![A-Za-zÀ-ỹĐđ²])`, 'g'), `$1${w}`);
    }
    // ngoặc đơn → ngắt nghỉ
    s = s.replace(/[()]/g, ', ');
    // gạch nối trong tên nước ngoài, từ phiên âm: Ga-ri, ô-xi → Ga ri, ô xi
    s = s.replace(new RegExp(`(${LET})-(?=${LET})`, 'g'), '$1 ');
    // dấu gạch ngang còn lại → ngắt nghỉ
    s = s.replace(/\s[-–—]\s/g, ', ');
    // chữ viết tắt
    s = s.replace(/(^|[^A-Za-zÀ-ỹĐđ])(THCS|THPT|SGK|HS|DT|ĐT|TT|TP|VD)(?![A-Za-zÀ-ỹĐđ])/g, (m, a, w) => a + ABBR[w]);
    // số La Mã đứng riêng (từ 2 chữ: XIX, XX, IV…)
    s = s.replace(/(^|[^A-Za-zÀ-ỹĐđ])([IVX]{2,})(?![A-Za-zÀ-ỹĐđ])/g, (m, a, r) => {
      const v = romanVal(r); return v ? `${a}${numWords(v)}` : m;
    });
    // tên điểm, đoạn thẳng: AB, MN, GIKM, góc đỉnh C
    s = s.replace(/(^|[^A-Za-zÀ-ỹĐđ])([A-Z]{1,5})(?![A-Za-zÀ-ỹĐđ])/g, (m, a, w) => a + spell(w));
    // biến số viết thường đứng riêng: m, n, b, p…
    s = s.replace(/(^|[^A-Za-zÀ-ỹĐđ])([bcdgkmnpx])(?![A-Za-zÀ-ỹĐđ])/g, (m, a, w) => a + (w === 'x' ? 'ích xì' : spell(w.toUpperCase())));
    // các con số còn lại
    s = s.replace(/\d+/g, m => ' ' + numWords(m) + ' ');
    // dấu câu & khoảng trắng
    s = s.replace(/\s*([,.;:!?])\s*/g, '$1 ').replace(/([,;:])(\s*[,;:])+/g, '$1').replace(/,\s*\./g, '.').replace(/([:;])\s*\.(?!\.)/g, '$1').replace(/\.\s*,/g, '.');
    s = s.replace(/([.!?])\s*\.(?!\.)/g, '$1').replace(/\s+/g, ' ').replace(/^[\s,.;:]+/, '').trim();
    return s;
  }

  /* Câu hỏi → các đoạn đọc (mỗi đoạn là 1 lượt đọc, giữa các đoạn có nghỉ) */
  const LNAME = ['a', 'bê', 'xê', 'đê', 'e', 'ép', 'giê', 'hát', 'i', 'ca', 'e lờ', 'em mờ', 'en nờ', 'o', 'pê'];
  function questionParts(q) {
    if (q.read) return [].concat(q.read).map(norm);
    const R = i => q.ro && q.ro[i];
    const parts = [norm(q.qr || q.q)];
    if (q.type === 'mcq') q.opts.forEach((o, i) => parts.push(`Đáp án ${LNAME[i]}: ${norm(R(i) || o)}`));
    if (q.type === 'tf') q.items.forEach((it, i) => parts.push(`Ý ${LNAME[i]}: ${norm(R(i) || it[0])}`));
    if (q.type === 'cls') q.items.forEach((it, i) => parts.push(`Từ ${numWords(i + 1)}: ${norm(R(i) || it[0])}`));
    if (q.type === 'match') {
      parts.push('Cột a.'); q.left.forEach((t, i) => parts.push(`${numWords(i + 1)}: ${norm(t.replace(/^\s*\d+[.)]\s*/, ''))}`));
      parts.push('Cột bê.'); q.right.forEach((t, i) => parts.push(`${LNAME[i]}: ${norm(t.replace(/^\s*[a-zA-Z][.)]\s*/, ''))}`));
    }
    if (q.type === 'fill') parts.push(norm(q.tr || q.text));
    return parts.filter(Boolean);
  }

  const api = { norm, numWords, romanVal, questionParts };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.VNTTS = api;
})(typeof window !== 'undefined' ? window : globalThis);
