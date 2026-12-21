/* 兒童認知練習測驗 — 題庫產生與計分引擎（原創題目，非 WISC 正式題本）
 * 可同時在瀏覽器（window.Engine）與 Node（module.exports）使用。 */
(function (root) {
  'use strict';

  // ---------- 小工具 ----------
  function rng(seed) { // mulberry32
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, r) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

  // ---------- 語文理解：類同（家長評分 0/1/2） ----------
  var SIMILARITIES = [
    { a: '蘋果', b: '香蕉', two: '都是水果', one: '都可以吃、都很甜、都長在樹上', zero: '都是黃色的、我喜歡吃' },
    { a: '貓', b: '狗', two: '都是動物／寵物／哺乳類', one: '都有毛、都有四隻腳、都會叫', zero: '都很可愛、牠們會打架' },
    { a: '襯衫', b: '褲子', two: '都是衣服／穿在身上的衣物', one: '都是布做的、都可以洗', zero: '都有口袋、顏色一樣' },
    { a: '鋼琴', b: '小提琴', two: '都是樂器', one: '都能發出聲音、都可以彈／演奏音樂', zero: '都很貴、都是木頭' },
    { a: '公車', b: '飛機', two: '都是交通工具', one: '都可以載人、都會動、都有座位', zero: '都很大、都有輪子' },
    { a: '鉛筆', b: '毛筆', two: '都是書寫（或繪畫）工具', one: '都可以寫字、都可以畫畫', zero: '都是長長的、都在鉛筆盒' },
    { a: '眼睛', b: '耳朵', two: '都是感覺器官／用來感知外界', one: '都在頭上、都是身體的一部分、都有兩個', zero: '都會痛、都很小' },
    { a: '河流', b: '湖泊', two: '都是（地表上的）水域／自然水體', one: '裡面都有水、都有魚、都可以划船', zero: '都很大、都很冷' },
    { a: '溫度計', b: '尺', two: '都是測量工具／用來量東西', one: '都有刻度或數字', zero: '都是長條形、都很細' },
    { a: '生氣', b: '開心', two: '都是情緒／心情／感受', one: '都會表現在臉上、都會笑或哭', zero: '一個好一個壞（只說差異）' },
    { a: '種子', b: '蛋', two: '都是新生命的開始／會發育成生物', one: '都會長出東西、裡面有東西會長大', zero: '都是圓的、都很小' },
    { a: '法律', b: '規則', two: '都是規範行為、要大家遵守的約定', one: '都要遵守、不遵守會被罰', zero: '都是寫在紙上的' },
    { a: '照片', b: '回憶', two: '都是保存或重現過去經驗的方式', one: '都和以前的事有關、可以想起過去', zero: '都可以看、都很漂亮' },
    { a: '自由', b: '責任', two: '都是與個人選擇及其後果相關的抽象概念／權利與義務', one: '都是大人說很重要的事、都和做決定有關', zero: '一個是想做什麼就做什麼（只說差異）' }
  ];

  // ---------- 語文理解：詞彙（家長評分 0/1/2） ----------
  var VOCABULARY = [
    { w: '雨傘', two: '下雨（或太陽大）時用來遮擋的用具', one: '下雨用的、撐開的東西', zero: '是藍色的、我家有' },
    { w: '牙刷', two: '用來刷牙、清潔牙齒的工具', one: '放在嘴巴裡的、在浴室', zero: '軟軟的' },
    { w: '鑰匙', two: '用來開鎖或鎖門的工具', one: '開門的、金屬做的', zero: '掛在包包上' },
    { w: '圖書館', two: '收藏書籍、讓人借閱或閱讀的地方', one: '有很多書的地方', zero: '很安靜' },
    { w: '島嶼', two: '四面被水包圍的陸地', one: '在海裡的地方、有沙灘', zero: '去玩的地方' },
    { w: '勇敢', two: '遇到危險或害怕的事仍然不退縮、敢去面對', one: '不怕、不哭、很厲害', zero: '超人' },
    { w: '收穫', two: '收成農作物，或努力後得到的成果', one: '拿到東西、採水果', zero: '很開心' },
    { w: '合作', two: '大家一起努力完成共同的目標', one: '一起玩、一起做', zero: '朋友' },
    { w: '猶豫', two: '拿不定主意、遲疑不決', one: '想很久、不知道', zero: '很慢' },
    { w: '預測', two: '根據現有資訊事先推估未來會發生的事', one: '猜猜看會怎樣', zero: '天氣' },
    { w: '謙虛', two: '不自滿、不誇耀自己，願意接受別人意見', one: '很有禮貌、不驕傲（只答一部分）', zero: '很安靜、很乖' },
    { w: '古蹟', two: '具有歷史或文化價值的古代建築或遺跡', one: '很舊的房子、以前的東西', zero: '很遠的地方' },
    { w: '堅持', two: '遇到困難也不放棄、持續做下去', one: '一直做、不停', zero: '很硬' },
    { w: '慷慨', two: '樂於把自己的財物或時間分給別人、很大方', one: '人很好、會請客', zero: '有錢' },
    { w: '矛盾', two: '兩件事互相衝突、無法同時成立（或內心互相衝突）', one: '不一樣、吵架', zero: '武器（字面猜測）' },
    { w: '抽象', two: '不具體、無法直接看見或摸到，只能用想的概念', one: '很難懂、看不懂的畫', zero: '很奇怪' }
  ];

  // ---------- 視覺空間：圖形拼構（點擊方塊配色） ----------
  // 方塊狀態：0 全白、1 全紅、2 紅在左上半、3 紅在右上半、4 紅在右下半、5 紅在左下半
  var BLOCKS = [
    { n: 2, p: [1, 1, 0, 0], limit: 60 },
    { n: 2, p: [1, 0, 0, 1], limit: 60 },
    { n: 2, p: [4, 5, 3, 2], limit: 75 },
    { n: 2, p: [3, 0, 1, 5], limit: 75 },
    { n: 3, p: [1, 0, 1, 0, 1, 0, 1, 0, 1], limit: 120 },
    { n: 3, p: [4, 0, 5, 0, 1, 0, 3, 0, 2], limit: 120 },
    { n: 3, p: [4, 1, 5, 1, 0, 1, 3, 1, 2], limit: 150 },
    { n: 3, p: [1, 5, 4, 3, 0, 2, 4, 2, 1], limit: 150 }
  ];
  function scoreBlock(item, solved, seconds) {
    if (!solved) return 0;
    return seconds <= item.limit * 0.3 ? 3 : 2;
  }

  // ---------- 視覺空間：視覺拼圖（心像旋轉） ----------
  var POLY = [
    [[0, 0], [1, 0], [2, 0], [2, 1]],                 // L4
    [[0, 0], [1, 0], [1, 1], [2, 1]],                 // S4
    [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]],         // S/Z5
    [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]],         // L5
    [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],         // F5
    [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1]],         // N5
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]],         // P5
    [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]], // 6 階梯
    [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [3, 2]], // 6
    [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [3, 2], [3, 1]] // 7
  ];
  function norm(cells) {
    var mx = Infinity, my = Infinity;
    cells.forEach(function (c) { mx = Math.min(mx, c[0]); my = Math.min(my, c[1]); });
    return cells.map(function (c) { return [c[0] - mx, c[1] - my]; })
      .sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  }
  function key(cells) { return norm(cells).map(function (c) { return c.join(','); }).join(';'); }
  function rot(cells, k) {
    var out = cells;
    for (var i = 0; i < k; i++) out = out.map(function (c) { return [-c[1], c[0]]; });
    return norm(out);
  }
  function mirror(cells) { return norm(cells.map(function (c) { return [-c[0], c[1]]; })); }
  function rotKeys(cells) { return [0, 1, 2, 3].map(function (k) { return key(rot(cells, k)); }); }
  function makeRotationItems() {
    var r = rng(20261125);
    return POLY.map(function (shape, idx) {
      var base = norm(shape);
      var rk = rotKeys(base);
      var ks = [1, 2, 3].filter(function (k) { return key(rot(base, k)) !== key(base); });
      var correct = rot(base, ks[Math.floor(r() * ks.length)]);
      var m = mirror(base);
      var opts = [correct];
      var mk = [], mrots = [0, 1, 2, 3].map(function (k) { return rot(m, k); }).filter(function (c) { var kk = key(c); if (mk.indexOf(kk) >= 0) return false; mk.push(kk); return true; });
      mrots = shuffle(mrots, r);
      opts.push(mrots[0], mrots[1 % mrots.length]);
      // 第四個選項：移動一格得到的不同形狀
      var tries = 0, alt = null;
      while (!alt && tries < 500) {
        tries++;
        var c = base.map(function (x) { return x.slice(); });
        var i = Math.floor(r() * c.length);
        var cand = c.filter(function (_, j) { return j !== i; });
        var anchor = cand[Math.floor(r() * cand.length)];
        var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        var d = dirs[Math.floor(r() * 4)];
        var nc = [anchor[0] + d[0], anchor[1] + d[1]];
        if (cand.some(function (x) { return x[0] === nc[0] && x[1] === nc[1]; })) continue;
        if (base[i][0] === nc[0] && base[i][1] === nc[1]) continue;
        cand.push(nc);
        var kk = key(cand);
        var ok = rk.indexOf(kk) < 0 && rotKeys(m).indexOf(kk) < 0 && connected(cand);
        if (ok) alt = rot(cand, Math.floor(r() * 4));
      }
      opts.push(alt);
      var order = shuffle([0, 1, 2, 3], r);
      return { target: base, options: order.map(function (o) { return opts[o]; }), answer: order.indexOf(0), limit: idx < 5 ? 30 : 45 };
    });
  }
  function connected(cells) {
    var set = {}; cells.forEach(function (c) { set[c.join(',')] = 1; });
    var seen = {}, stack = [cells[0]]; seen[cells[0].join(',')] = 1; var n = 1;
    while (stack.length) {
      var c = stack.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var k = (c[0] + d[0]) + ',' + (c[1] + d[1]);
        if (set[k] && !seen[k]) { seen[k] = 1; n++; stack.push([c[0] + d[0], c[1] + d[1]]); }
      });
    }
    return n === cells.length;
  }

  // ---------- 流體推理：矩陣推理 ----------
  var SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon'];
  var COLORS = ['#ef476f', '#118ab2', '#06d6a0', '#ffb703', '#8338ec', '#fb5607'];
  // 規則：const | row | col | latin (r+c) | latin2 (r-c) | prog (數量 = c+1 或 r+1)
  var MATRIX_PLAN = [
    { shape: 'row', color: 'const', count: 'const', fill: 'const' },
    { shape: 'const', color: 'col', count: 'const', fill: 'const' },
    { shape: 'col', color: 'const', count: 'const', fill: 'const' },
    { shape: 'row', color: 'col', count: 'const', fill: 'const' },
    { shape: 'const', color: 'row', count: 'progc', fill: 'const' },
    { shape: 'col', color: 'row', count: 'const', fill: 'row' },
    { shape: 'latin', color: 'const', count: 'const', fill: 'const' },
    { shape: 'latin', color: 'row', count: 'const', fill: 'const' },
    { shape: 'row', color: 'latin', count: 'progc', fill: 'const' },
    { shape: 'latin', color: 'latin2', count: 'const', fill: 'const' },
    { shape: 'latin', color: 'col', count: 'progr', fill: 'const' },
    { shape: 'latin2', color: 'latin', count: 'progc', fill: 'const' },
    { shape: 'latin', color: 'latin2', count: 'latin2', fill: 'col' },
    { shape: 'latin2', color: 'latin', count: 'latin', fill: 'latin2' }
  ];
  function attrVal(rule, vals, r, c) {
    switch (rule) {
      case 'const': return vals[0];
      case 'row': return vals[r];
      case 'col': return vals[c];
      case 'latin': return vals[(r + c) % 3];
      case 'latin2': return vals[(r - c + 3) % 3];
      case 'progc': return vals[c];
      case 'progr': return vals[r];
    }
  }
  function cellKey(x) { return [x.shape, x.color, x.count, x.fill].join('|'); }
  function makeMatrixItems() {
    var r = rng(777);
    return MATRIX_PLAN.map(function (plan, idx) {
      var vals = {
        shape: shuffle(SHAPES, r).slice(0, 3),
        color: shuffle(COLORS, r).slice(0, 3),
        count: (plan.count === 'progc' || plan.count === 'progr') ? [1, 2, 3] : (plan.count === 'const' ? [1 + Math.floor(r() * 2)] : shuffle([1, 2, 3], r)),
        fill: plan.fill === 'const' ? [r() < 0.7 ? 'solid' : 'outline'] : shuffle(['solid', 'outline', 'solid'], r)
      };
      // 規則若是 row/col/latin 而值相同會讓題目退化；fill 只有兩種值，允許重複但確保不是全部相同
      if (plan.fill !== 'const') vals.fill = ['solid', 'outline', idx % 2 ? 'solid' : 'outline'];
      var grid = [];
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
        grid.push({
          shape: attrVal(plan.shape, vals.shape, i, j),
          color: attrVal(plan.color, vals.color, i, j),
          count: attrVal(plan.count, vals.count, i, j),
          fill: attrVal(plan.fill, vals.fill, i, j)
        });
      }
      var answer = grid[8];
      var distract = [], seen = {}; seen[cellKey(answer)] = 1;
      var pools = {
        shape: SHAPES, color: COLORS, count: [1, 2, 3], fill: ['solid', 'outline']
      };
      var attrs = ['shape', 'color', 'count', 'fill'];
      var guard = 0;
      // 優先：從矩陣中出現過的「錯誤格」與「改一個屬性」的選項
      var nearMiss = [grid[7], grid[5], grid[4]].map(function (g) { return Object.assign({}, g); });
      nearMiss.forEach(function (g) { var k = cellKey(g); if (!seen[k] && distract.length < 2) { seen[k] = 1; distract.push(g); } });
      while (distract.length < 4 && guard++ < 500) {
        var a = attrs[Math.floor(r() * attrs.length)];
        var pool = (a === 'fill' || a === 'count') ? pools[a] : vals[a].concat(pools[a]).slice(0, 4);
        var v = pool[Math.floor(r() * pool.length)];
        var d = Object.assign({}, answer); d[a] = v;
        var k = cellKey(d);
        if (!seen[k]) { seen[k] = 1; distract.push(d); }
      }
      var opts = [answer].concat(distract);
      var order = shuffle([0, 1, 2, 3, 4], r);
      return { grid: grid.slice(0, 8), options: order.map(function (o) { return opts[o]; }), answer: order.indexOf(0), plan: plan };
    });
  }

  // ---------- 流體推理：圖形等重（天平） ----------
  // 圖形代號：R 紅圓、B 藍方、Y 黃三角、G 綠星
  var WEIGHTS = [
    { w: { R: 2, B: 1 }, eqs: [['R', 'BB']], q: 'R', opts: ['BB', 'B', 'BBB', 'BBBB'], limit: 30 },
    { w: { Y: 3, B: 1 }, eqs: [['Y', 'BBB']], q: 'Y', opts: ['BBB', 'BB', 'BBBB', 'B'], limit: 30 },
    { w: { R: 2, B: 1 }, eqs: [['R', 'BB']], q: 'RR', opts: ['BBBB', 'BB', 'BBB', 'BBBBBB'], limit: 30 },
    { w: { G: 2, Y: 1 }, eqs: [['G', 'YY']], q: 'GY', opts: ['YYY', 'YY', 'YYYY', 'Y'], limit: 30 },
    { w: { R: 3, B: 1 }, eqs: [['R', 'BBB']], q: 'RB', opts: ['BBBB', 'BBB', 'BBBBB', 'BB'], limit: 30 },
    { w: { Y: 2, B: 1, R: 4 }, eqs: [['Y', 'BB'], ['R', 'YY']], q: 'R', opts: ['BBBB', 'BB', 'BBB', 'BBBBBB'], limit: 30 },
    { w: { G: 3, R: 2 }, eqs: [['GG', 'RRR']], q: 'GGGG', opts: ['RRRRRR', 'RRRR', 'RRRRR', 'RRR'], limit: 45 },
    { w: { R: 2, B: 1, Y: 3 }, eqs: [['R', 'BB'], ['Y', 'RB']], q: 'Y', opts: ['BBB', 'BB', 'BBBB', 'RR'], limit: 45 },
    { w: { R: 2, B: 1, G: 4 }, eqs: [['R', 'BB'], ['G', 'RR']], q: 'GR', opts: ['RRR', 'BBBB', 'RRRR', 'GB'], limit: 45 },
    { w: { Y: 3, B: 1, R: 2 }, eqs: [['Y', 'BBB'], ['R', 'BB']], q: 'YR', opts: ['BBBBB', 'RR', 'YY', 'RB'], limit: 45 },
    { w: { G: 6, Y: 3, R: 2 }, eqs: [['G', 'YY'], ['YY', 'RRR']], q: 'G', opts: ['RRR', 'YYY', 'RR', 'RRRR'], limit: 45 },
    { w: { R: 2, B: 1, Y: 3, G: 5 }, eqs: [['Y', 'RB'], ['G', 'YR']], q: 'G', opts: ['YBB', 'RR', 'YY', 'BBBB'], limit: 45 }
  ];
  function weightOf(item, s) { return s.split('').reduce(function (t, ch) { return t + item.w[ch]; }, 0); }
  function makeWeightItems() {
    var r = rng(4242);
    return WEIGHTS.map(function (it) {
      var order = shuffle([0, 1, 2, 3], r);
      return { eqs: it.eqs, q: it.q, w: it.w, limit: it.limit, options: order.map(function (o) { return it.opts[o]; }), answer: order.indexOf(0) };
    });
  }

  // ---------- 工作記憶：數字記憶廣度 ----------
  function makeDigitSpan() {
    var r = rng(9001);
    function seq(n) {
      var s = [], last = -1;
      while (s.length < n) { var d = 1 + Math.floor(r() * 9); if (d !== last && s.indexOf(d) < 0 || (n > 9 && d !== last)) { s.push(d); last = d; } }
      return s;
    }
    var fwd = [], bwd = [];
    for (var n = 2; n <= 9; n++) fwd.push([seq(n), seq(n)]);
    for (var m = 2; m <= 8; m++) bwd.push([seq(m), seq(m)]);
    return { forward: fwd, backward: bwd };
  }
  function checkSpan(seq, answer, backward) {
    var target = backward ? seq.slice().reverse() : seq;
    return target.length === answer.length && target.every(function (d, i) { return d === answer[i]; });
  }

  // ---------- 工作記憶：圖畫記憶廣度 ----------
  var PICS = ['apple', 'dog', 'car', 'moon', 'star', 'balloon', 'fish', 'tree', 'house', 'ball', 'banana', 'cat', 'butterfly', 'music', 'umbrella', 'bike'];
  function makePictureSpan() {
    var r = rng(31337), trials = [];
    for (var n = 2; n <= 7; n++) {
      var pair = [];
      for (var t = 0; t < 2; t++) {
        var pool = shuffle(PICS, r);
        var seq = pool.slice(0, n);
        var nOpt = Math.min(12, Math.max(6, n * 2));
        var options = shuffle(pool.slice(0, nOpt), r);
        pair.push({ seq: seq, options: options, show: 2 + n });
      }
      trials.push(pair);
    }
    return trials;
  }
  function scorePictureTrial(seq, answer) {
    if (answer.length === seq.length && seq.every(function (p, i) { return p === answer[i]; })) return 2;
    var sameSet = answer.length === seq.length && seq.every(function (p) { return answer.indexOf(p) >= 0; });
    return sameSet ? 1 : 0;
  }

  // ---------- 處理速度：符號搜尋 / 符號替代 ----------
  var GLYPHS = ['halfL', 'halfR', 'halfB', 'halfT', 'triU', 'triD', 'triL', 'triR', 'square', 'diamond', 'circle', 'circPlus', 'circX', 'sqPlus', 'sqX', 'cap', 'cup', 'subL', 'subR', 'spade', 'club', 'house'];
  function makeSymbolSearch(n) {
    var r = rng(5150), rows = [];
    for (var i = 0; i < (n || 80); i++) {
      var pool = shuffle(GLYPHS, r);
      var targets = pool.slice(0, 2);
      var present = r() < 0.5;
      var search = pool.slice(2, 7);
      if (present) search[Math.floor(r() * 5)] = targets[Math.floor(r() * 2)];
      rows.push({ targets: targets, search: search, present: present });
    }
    return rows;
  }
  var CODE_SYMBOLS = ['tee', 'wedge', 'bullseye', 'sqsupset', 'times', 'cup', 'equals', 'diamond', 'cap'];
  function makeCoding(n) {
    var r = rng(8080), out = [], last = 0;
    while (out.length < (n || 150)) { var d = 1 + Math.floor(r() * 9); if (d !== last) { out.push(d); last = d; } }
    return out;
  }
  function speedScore(correct, wrong) { return Math.max(0, correct - wrong); }

  // ---------- 常模（自訂、透明的啟發式） ----------
  // fixed：期望答對比例 = lo + (hi-lo) * f(t)，t=(年齡-6)/10，f(t)=t(1.6-0.6t)（前期成長快、後期趨緩）
  // speed：期望分數 = a6 + (a16-a6) * f(t)
  var SUBTESTS = [
    { id: 'SI', name: '類同', index: 'VCI', type: 'fixed', max: 28, lo: 0.28, hi: 0.80 },
    { id: 'VC', name: '詞彙', index: 'VCI', type: 'fixed', max: 32, lo: 0.25, hi: 0.78 },
    { id: 'BD', name: '圖形拼構', index: 'VSI', type: 'fixed', max: 24, lo: 0.30, hi: 0.82 },
    { id: 'VP', name: '視覺拼圖', index: 'VSI', type: 'fixed', max: 10, lo: 0.40, hi: 0.85 },
    { id: 'MR', name: '矩陣推理', index: 'FRI', type: 'fixed', max: 14, lo: 0.35, hi: 0.82 },
    { id: 'FW', name: '圖形等重', index: 'FRI', type: 'fixed', max: 12, lo: 0.30, hi: 0.82 },
    { id: 'DS', name: '數字記憶', index: 'WMI', type: 'fixed', max: 30, lo: 0.33, hi: 0.65 },
    { id: 'PS', name: '圖畫記憶', index: 'WMI', type: 'fixed', max: 24, lo: 0.35, hi: 0.75 },
    { id: 'SS', name: '符號搜尋', index: 'PSI', type: 'speed', a6: 12, a16: 40 },
    { id: 'CD', name: '符號替代', index: 'PSI', type: 'speed', a6: 20, a16: 60 }
  ];
  var INDEXES = [
    { id: 'VCI', name: '語文理解', desc: '用語言理解概念、說明意思、找出共通點的能力' },
    { id: 'VSI', name: '視覺空間', desc: '看懂圖形、心中轉動與組合圖形的能力' },
    { id: 'FRI', name: '流體推理', desc: '在新問題中找出規律、做邏輯推理的能力' },
    { id: 'WMI', name: '工作記憶', desc: '把資訊暫存在腦中並加以操作的能力' },
    { id: 'PSI', name: '處理速度', desc: '快速且正確地完成簡單視覺作業的能力' }
  ];
  function meta(id) { return SUBTESTS.filter(function (s) { return s.id === id; })[0]; }
  function growth(age) { var t = clamp((age - 6) / 10, 0, 1); return t * (1.6 - 0.6 * t); }
  function expected(id, age) {
    var m = meta(id), f = growth(age);
    if (m.type === 'fixed') {
      var mean = m.max * (m.lo + (m.hi - m.lo) * f);
      return { mean: mean, sd: Math.max(1.5, m.max * 0.14) };
    }
    var mu = m.a6 + (m.a16 - m.a6) * f;
    return { mean: mu, sd: 0.2 * mu + 2 };
  }
  function scaled(id, raw, age) {
    var e = expected(id, age);
    return clamp(Math.round(10 + 3 * (raw - e.mean) / e.sd), 1, 19);
  }
  // 合成分數：以量表分數平均換算，考慮分測驗間相關 r
  function composite(scaledList, r) {
    var k = scaledList.length; if (!k) return null;
    var m = scaledList.reduce(function (a, b) { return a + b; }, 0) / k;
    var sdMean = 3 * Math.sqrt((1 + (k - 1) * r) / k);
    return clamp(Math.round(100 + 15 * (m - 10) / sdMean), 40, 160);
  }
  function normCdf(z) { // Abramowitz–Stegun
    var t = 1 / (1 + 0.2316419 * Math.abs(z));
    var d = 0.3989423 * Math.exp(-z * z / 2);
    var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  function percentile(score) { return Math.round(normCdf((score - 100) / 15) * 1000) / 10; }
  function category(score) {
    if (score >= 130) return '非常優秀';
    if (score >= 120) return '優秀';
    if (score >= 110) return '中上';
    if (score >= 90) return '中等';
    if (score >= 80) return '中下';
    if (score >= 70) return '偏低';
    return '明顯偏低';
  }
  // results: { SI: raw, VC: raw, ... }（未施測者省略）
  function scoreAll(results, age) {
    var subs = [], byIndex = {};
    SUBTESTS.forEach(function (m) {
      if (results[m.id] == null) return;
      var s = scaled(m.id, results[m.id], age);
      var e = expected(m.id, age);
      subs.push({ id: m.id, name: m.name, index: m.index, raw: results[m.id], max: m.max || null, expected: Math.round(e.mean * 10) / 10, scaled: s });
      (byIndex[m.index] = byIndex[m.index] || []).push(s);
    });
    var indexes = INDEXES.filter(function (ix) { return byIndex[ix.id]; }).map(function (ix) {
      var sc = composite(byIndex[ix.id], 0.6);
      return { id: ix.id, name: ix.name, desc: ix.desc, score: sc, n: byIndex[ix.id].length, percentile: percentile(sc), category: category(sc) };
    });
    var all = subs.map(function (s) { return s.scaled; });
    var fsiq = composite(all, 0.45);
    var out = { age: age, subtests: subs, indexes: indexes, total: null, strengths: [], weaknesses: [] };
    if (fsiq != null) {
      out.total = { score: fsiq, low: clamp(fsiq - 8, 40, 160), high: clamp(fsiq + 8, 40, 160), percentile: percentile(fsiq), category: category(fsiq), nSubtests: all.length };
    }
    if (indexes.length >= 2) {
      var mean = indexes.reduce(function (a, b) { return a + b.score; }, 0) / indexes.length;
      indexes.forEach(function (ix) {
        ix.diff = Math.round(ix.score - mean);
        if (ix.diff >= 8) out.strengths.push(ix.name);
        if (ix.diff <= -8) out.weaknesses.push(ix.name);
      });
    }
    if (subs.length >= 3) {
      var ms = all.reduce(function (a, b) { return a + b; }, 0) / all.length;
      subs.forEach(function (s) { s.diff = Math.round((s.scaled - ms) * 10) / 10; s.flag = s.diff >= 3 ? 'S' : (s.diff <= -3 ? 'W' : ''); });
    }
    return out;
  }

  var api = {
    rng: rng, shuffle: shuffle,
    SIMILARITIES: SIMILARITIES, VOCABULARY: VOCABULARY, BLOCKS: BLOCKS, scoreBlock: scoreBlock,
    makeRotationItems: makeRotationItems, rot: rot, mirror: mirror, key: key, rotKeys: rotKeys, norm: norm,
    makeMatrixItems: makeMatrixItems, cellKey: cellKey,
    makeWeightItems: makeWeightItems, weightOf: weightOf, WEIGHTS: WEIGHTS,
    makeDigitSpan: makeDigitSpan, checkSpan: checkSpan,
    makePictureSpan: makePictureSpan, scorePictureTrial: scorePictureTrial, PICS: PICS,
    makeSymbolSearch: makeSymbolSearch, makeCoding: makeCoding, GLYPHS: GLYPHS, CODE_SYMBOLS: CODE_SYMBOLS, speedScore: speedScore,
    SUBTESTS: SUBTESTS, INDEXES: INDEXES, meta: meta, expected: expected, scaled: scaled, composite: composite,
    percentile: percentile, category: category, scoreAll: scoreAll, growth: growth
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== 'undefined' ? window : this);
