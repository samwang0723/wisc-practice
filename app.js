/* 兒童認知練習測驗 — 介面 */
(function () {
  'use strict';
  var E = window.Engine;
  var I = window.Icons;
  var $app = document.getElementById('app');
  var ORDER = ['BD', 'SI', 'MR', 'DS', 'CD', 'VC', 'FW', 'VP', 'PS', 'SS'];
  var IDX_COLOR = { VCI: 'var(--VCI)', VSI: 'var(--VSI)', FRI: 'var(--FRI)', WMI: 'var(--WMI)', PSI: 'var(--PSI)' };
  var HKEY = 'wiscp.history.v1', CKEY = 'wiscp.current.v1';
  var S = null, cleanups = [];

  // ---------- 共用 ----------
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(name, cls) { return I.ui(name, cls); }
  function heading(tag, name, text) { return '<' + tag + ' class="with-icon">' + icon(name) + '<span>' + text + '</span></' + tag + '>'; }
  function render(html) { cleanups.forEach(function (f) { try { f(); } catch (e) {} }); cleanups = []; $app.innerHTML = html; window.scrollTo(0, 0); }
  function q(sel) { return $app.querySelector(sel); }
  function qa(sel) { return Array.prototype.slice.call($app.querySelectorAll(sel)); }
  function on(sel, fn, ev) { qa(sel).forEach(function (el) { el.addEventListener(ev || 'click', function (e) { fn(e, el); }); }); }
  function later(fn, ms) { var t = setTimeout(fn, ms); cleanups.push(function () { clearTimeout(t); }); }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = 'zh-TW'; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {}
  }
  var ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  function timer(sec, el, onEnd, total) {
    var t0 = performance.now(), done = false;
    function tick() {
      var e = (performance.now() - t0) / 1000, left = Math.max(0, sec - e);
      if (el) { el.querySelector('.fill').style.width = (left / (total || sec) * 100) + '%'; el.querySelector('.txt').innerHTML = icon('timer', 'icon sm') + '<span>' + Math.ceil(left) + ' 秒</span>'; }
      if (left <= 0 && !done) { done = true; clearInterval(iv); onEnd && onEnd(); }
    }
    var iv = setInterval(tick, 100); tick();
    var h = { stop: function () { done = true; clearInterval(iv); }, elapsed: function () { return (performance.now() - t0) / 1000; } };
    cleanups.push(h.stop);
    return h;
  }
  var TIMER_HTML = '<div class="timer"><div class="fill"></div><div class="txt"></div></div>';

  // ---------- SVG 圖形 ----------
  function shapeSVG(shape, color, fill, cx, cy, s) {
    var f = fill === 'outline' ? '#fff' : color, st = 'fill="' + f + '" stroke="' + color + '" stroke-width="' + (fill === 'outline' ? 4 : 2) + '" stroke-linejoin="round"';
    function poly(pts) { return '<polygon ' + st + ' points="' + pts.map(function (p) { return (cx + p[0] * s).toFixed(1) + ',' + (cy + p[1] * s).toFixed(1); }).join(' ') + '"/>'; }
    switch (shape) {
      case 'circle': return '<circle ' + st + ' cx="' + cx + '" cy="' + cy + '" r="' + (s * 0.92) + '"/>';
      case 'square': return poly([[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]]);
      case 'triangle': return poly([[0, -1], [0.95, 0.8], [-0.95, 0.8]]);
      case 'diamond': return poly([[0, -1], [0.85, 0], [0, 1], [-0.85, 0]]);
      case 'hexagon': return poly([0, 1, 2, 3, 4, 5].map(function (i) { var a = Math.PI / 3 * i; return [Math.cos(a) * 0.95, Math.sin(a) * 0.95]; }));
      case 'star': return poly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var a = -Math.PI / 2 + Math.PI / 5 * i, rr = i % 2 ? 0.45 : 1; return [Math.cos(a) * rr, Math.sin(a) * rr]; }));
    }
    return '';
  }
  function cellSVG(c) {
    var pos = { 1: [[50, 50]], 2: [[28, 50], [72, 50]], 3: [[50, 28], [27, 70], [73, 70]] }[c.count];
    var s = c.count === 1 ? 30 : 18;
    return '<svg viewBox="0 0 100 100">' + pos.map(function (p) { return shapeSVG(c.shape, c.color, c.fill, p[0], p[1], s); }).join('') + '</svg>';
  }
  function tileSVG(state, x, y, w) {
    var R = '#e63946', pts = {
      2: [[0, 0], [w, 0], [0, w]], 3: [[0, 0], [w, 0], [w, w]], 4: [[w, 0], [w, w], [0, w]], 5: [[0, 0], [w, w], [0, w]]
    };
    var out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" fill="' + (state === 1 ? R : '#fff') + '"/>';
    if (pts[state]) out += '<polygon fill="' + R + '" points="' + pts[state].map(function (p) { return (x + p[0]) + ',' + (y + p[1]); }).join(' ') + '"/>';
    return out;
  }
  function blockPatternSVG(p, n) {
    var w = 100 / n, out = '<svg viewBox="-2 -2 104 104"><rect x="-2" y="-2" width="104" height="104" fill="#555" rx="4"/>';
    p.forEach(function (st, i) { out += tileSVG(st, (i % n) * w + 0.8, Math.floor(i / n) * w + 0.8, w - 1.6); });
    return out + '</svg>';
  }
  function polySVG(cells, color) {
    var mx = 0, my = 0; cells.forEach(function (c) { mx = Math.max(mx, c[0]); my = Math.max(my, c[1]); });
    var dim = Math.max(mx, my) + 1, u = 90 / Math.max(dim, 3), ox = (100 - (mx + 1) * u) / 2, oy = (100 - (my + 1) * u) / 2;
    return '<svg viewBox="0 0 100 100">' + cells.map(function (c) {
      return '<rect x="' + (ox + c[0] * u) + '" y="' + (oy + c[1] * u) + '" width="' + u + '" height="' + u + '" rx="2" fill="' + (color || '#118ab2') + '" stroke="#fff" stroke-width="1.5"/>';
    }).join('') + '</svg>';
  }
  var W_SHAPE = { R: ['circle', '#ef476f'], B: ['square', '#118ab2'], Y: ['triangle', '#ffb703'], G: ['star', '#06d6a0'] };
  function wIcons(str) {
    return str.split('').map(function (ch) { var s = W_SHAPE[ch]; return '<svg class="wicon" viewBox="0 0 40 40" width="34" height="34">' + shapeSVG(s[0], s[1], 'solid', 20, 20, 16) + '</svg>'; }).join('');
  }
  function scaleHTML(l, r) {
    return '<div class="scale"><div class="pan">' + wIcons(l) + '</div><div class="fulcrum">' + icon('scale', 'icon scale-icon') + '<div class="tri"></div></div><div class="pan">' + (r ? wIcons(r) : '<span class="qmark">？</span>') + '</div></div>';
  }

  // ---------- 首頁 ----------
  function home() {
    var cur = load(CKEY, null), hist = load(HKEY, []);
    var ages = ''; for (var a = 6; a <= 16; a++) ages += '<option value="' + a + '"' + (a === 8 ? ' selected' : '') + '>' + a + ' 歲</option>';
    var months = ''; for (var m = 0; m < 12; m++) months += '<option value="' + m + '">' + m + ' 個月</option>';
    var chips = E.INDEXES.map(function (ix) {
      return '<div><h3><span class="dot" style="background:' + IDX_COLOR[ix.id] + '"></span>' + ix.name + '</h3><div class="chips">' +
        E.SUBTESTS.filter(function (s) { return s.index === ix.id; }).map(function (s) {
          return '<label class="chip"><input type="checkbox" name="sub" value="' + s.id + '" checked> ' + s.name + '<span class="small muted">（' + INTRO[s.id].time + '）</span></label>';
        }).join('') + '</div></div>';
    }).join('');
    render(
      '<div class="card hero"><div class="emoji">' + icon('brain', 'icon xl') + icon('sparkle', 'icon lg') + '</div><h1>小腦袋大冒險</h1><div class="muted">兒童認知能力居家練習（6–16 歲）</div>' +
      '<p class="note" style="text-align:left;margin-top:14px">本測驗仿照魏氏兒童智力量表（WISC-V）的五大指數架構，<b>題目全部為原創練習題</b>，常模為自訂估算。最後的總分只能當作居家參考，<b>不是正式的 WISC 智商</b>。如有發展或學習上的疑慮，請找臨床／諮商心理師做正式評估。</p></div>' +
      (cur && cur.results ? '<div class="card">' + heading('h2', 'pause', '有未完成的測驗') + '<p>' + esc(cur.name || '孩子') + '（' + cur.age + ' 歲 ' + cur.months + ' 個月），已完成 ' + Object.keys(cur.results).length + ' 項。</p><div class="row"><button class="btn blue" id="resume">繼續作答</button><button class="btn sec" id="drop">放棄並重新開始</button></div></div>' : '') +
      '<div class="card">' + heading('h2', 'child', '孩子資料') + '<div class="row"><label class="field"><span>暱稱（選填）</span><input type="text" id="name" maxlength="20" placeholder="例如：小寶"></label>' +
      '<label class="field"><span>年齡</span><select id="age">' + ages + '</select></label><label class="field"><span>&nbsp;</span><select id="months">' + months + '</select></label></div>' +
      '<label class="chip" style="max-width:340px"><input type="checkbox" id="voice" checked> 用語音唸題目與數字（需裝置支援）</label></div>' +
      '<div class="card">' + heading('h2', 'clipboard', '選擇要做的測驗') + '<p class="small muted">全部做完約 40–60 分鐘，可以分次完成（進度會自動保存）。建議至少每個指數做一項，總分才有意義。</p>' + chips + '</div>' +
      '<div class="card">' + heading('h2', 'family', '施測小提醒') + '<ul class="small"><li>選安靜、光線好的地方，用平板最好；家長坐在孩子旁邊。</li><li>作答時不要提示答案、也不要告訴孩子對錯，只給鼓勵（「很努力喔！」）。</li><li>類同、詞彙兩項由家長聽孩子口頭回答後，依畫面的評分指引按 0／1／2 分。</li><li>有計時的題目時間到會自動跳下一題。孩子累了可以休息，之後再繼續。</li></ul></div>' +
      '<div class="row center"><button class="btn big" id="start">開始測驗 ' + icon('rocket', 'icon btn-icon') + '</button></div>' +
      (hist.length ? '<div class="card">' + heading('h2', 'chart', '歷史紀錄') + hist.slice().reverse().map(function (h) {
        return '<div class="hist-item"><div class="sc">' + (h.scored.total ? h.scored.total.score : '—') + '</div><div class="spacer">' + esc(h.name || '孩子') + '・' + h.age + ' 歲 ' + h.months + ' 個月<div class="small muted">' + new Date(h.date).toLocaleString('zh-TW') + '・' + h.scored.subtests.length + ' 項測驗</div></div><button class="btn sm sec" data-view="' + h.id + '">查看</button><button class="btn sm sec" data-del="' + h.id + '">刪除</button></div>';
      }).join('') + '</div>' : '')
    );
    if (q('#resume')) { on('#resume', function () { S = cur; nextSubtest(); }); on('#drop', function () { localStorage.removeItem(CKEY); home(); }); }
    on('#start', function () {
      var subs = qa('input[name=sub]:checked').map(function (i) { return i.value; });
      if (!subs.length) { alert('請至少選一項測驗'); return; }
      S = { id: 'r' + Date.now(), name: q('#name').value.trim(), age: +q('#age').value, months: +q('#months').value, voice: q('#voice').checked,
        queue: ORDER.filter(function (id) { return subs.indexOf(id) >= 0; }), results: {}, detail: {}, skipped: [], date: Date.now() };
      save(CKEY, S); nextSubtest();
    });
    on('[data-view]', function (e, el) { var h = load(HKEY, []).filter(function (x) { return x.id === el.dataset.view; })[0]; if (h) results(h); });
    on('[data-del]', function (e, el) { if (!confirm('確定刪除這筆紀錄？')) return; save(HKEY, load(HKEY, []).filter(function (x) { return x.id !== el.dataset.del; })); home(); });
  }

  // ---------- 流程 ----------
  function ageNum() { return S.age + S.months / 12; }
  function remaining() { return S.queue.filter(function (id) { return S.results[id] == null && S.skipped.indexOf(id) < 0; }); }
  function nextSubtest() {
    var rem = remaining();
    if (!rem.length) return finish();
    intro(rem[0]);
  }
  function topbar(id) {
    var done = S.queue.length - remaining().length, m = E.meta(id);
    return '<div class="topbar noprint"><span class="badge" style="background:' + IDX_COLOR[m.index] + '">' + E.INDEXES.filter(function (x) { return x.id === m.index; })[0].name + '</span><b>' + m.name + '</b>' +
      '<div class="progress"><div style="width:' + (done / S.queue.length * 100) + '%"></div></div><span class="small muted">' + (done + 1) + '/' + S.queue.length + '</span>' +
      '<button class="btn sm sec" id="quit">結束看結果</button></div>';
  }
  function bindTop() { on('#quit', function () { if (confirm('提早結束？已完成的項目會計分，未做的不列入。')) finish(); }); }
  function complete(id, raw, detail) {
    S.results[id] = raw; S.detail[id] = detail || {}; save(CKEY, S);
    render('<div class="card hero"><div class="emoji">' + icon('star', 'icon xl') + '</div><h2>「' + E.meta(id).name + '」完成！</h2><p>好棒！休息一下喝口水再繼續吧。</p>' +
      '<div class="row center"><button class="btn big" id="go">' + (remaining().length ? '下一關 ' + icon('arrowRight', 'icon btn-icon') : '看結果 ' + icon('party', 'icon btn-icon')) + '</button></div></div>');
    on('#go', nextSubtest);
  }

  var INTRO = {
    BD: { time: '約 6 分', parent: '畫面左邊是目標圖案。孩子點右邊的方格，每點一下會換一種顏色（白→紅→四種半紅斜角）。拼得和目標一樣會自動完成；越快完成分數越高。連續 2 題沒完成就結束。', kid: '把右邊的格子點成跟左邊一模一樣！' },
    SI: { time: '約 6 分', parent: '唸出兩個詞，問孩子「它們哪裡相同／像？」。依評分指引按分數：2 分＝說出上位概念；1 分＝說出具體共同特徵；0 分＝錯誤、只說差異或不知道。連續 3 題 0 分就結束。可以追問一次「還有呢？」。', kid: '想想看這兩個東西哪裡一樣？' },
    MR: { time: '約 6 分', parent: '孩子看 3×3 的圖形規律，選出問號處該放哪一個。不限時間，但不要提示。連續 3 題錯誤就結束。', kid: '找出規律，哪一個應該放在問號的地方？' },
    DS: { time: '約 6 分', parent: '畫面會一個一個出現（或唸出）數字。先「順著說」，再「倒著說」。數字播完後讓孩子用數字鍵輸入（也可以孩子口說、家長代按）。同一長度兩次都錯就停止。', kid: '仔細記住數字，等一下照順序（或倒過來）按出來！' },
    CD: { time: '約 3 分', parent: '上方是數字和符號的對照表。看到數字就點對應的符號按鈕。先練習 3 題，然後計時 120 秒，越快越準越好（按錯會扣分）。', kid: '看數字、找符號，越快越好！' },
    VC: { time: '約 7 分', parent: '唸出詞語，問孩子「＿＿是什麼意思？」。依評分指引按分數：2 分＝準確定義；1 分＝大致對但模糊或只說用途；0 分＝錯誤或不知道。連續 3 題 0 分就結束。', kid: '告訴我這個詞是什麼意思？' },
    FW: { time: '約 5 分', parent: '上方的天平都是平衡的。孩子要推理出，哪一個選項放在最後一個天平右邊會平衡。每題有時間限制，連續 3 題錯誤就結束。', kid: '天平要一樣重！哪一個放到問號才會平衡？' },
    VP: { time: '約 4 分', parent: '上方是一個圖形。四個選項裡只有一個是「同一個圖形轉了方向」，其他是翻面（鏡像）或不一樣的圖形。每題有時間限制。連續 3 題錯誤就結束。', kid: '哪一個是把上面的圖形轉一轉得到的？（不能翻面喔）' },
    PS: { time: '約 5 分', parent: '畫面會出現幾張圖片幾秒鐘，之後孩子要從選項中「照順序」點出剛才看到的圖。順序全對 2 分，圖對但順序錯 1 分。同一長度兩次都 0 分就停止。', kid: '記住圖片和順序，等一下照順序點出來！' },
    SS: { time: '約 3 分', parent: '左邊有 2 個目標符號，孩子判斷右邊 5 個符號中「有沒有」出現其中一個。先練習 3 題，然後計時 120 秒（答錯會扣分）。', kid: '左邊的符號有沒有出現在右邊？越快越好！' }
  };
  function intro(id) {
    var it = INTRO[id], m = E.meta(id);
    render(topbar(id) + '<div class="card"><h2>' + m.name + '</h2><p class="note"><b>給家長：</b>' + it.parent + '</p>' +
      '<p class="prompt kid-line" style="font-size:1.3rem">' + icon('kidTalk', 'icon') + '「' + it.kid + '」</p><div class="row center"><button class="btn big" id="begin">開始</button><button class="btn sec" id="skip">略過這項</button></div></div>');
    bindTop();
    on('#begin', function () { RUN[id](id); });
    on('#skip', function () { S.skipped.push(id); save(CKEY, S); nextSubtest(); });
  }

  // ---------- 語文：類同 / 詞彙 ----------
  function verbal(id) {
    var items = id === 'SI' ? E.SIMILARITIES : E.VOCABULARY, i = 0, total = 0, zeros = 0, scores = [];
    function show() {
      if (i >= items.length || zeros >= 3) return complete(id, total, { scores: scores });
      var it = items[i], text = id === 'SI' ? '「' + it.a + '」和「' + it.b + '」哪裡相同？' : '「' + it.w + '」是什麼意思？';
      var html = id === 'SI' ? '<span class="w">' + it.a + '</span> 和 <span class="w">' + it.b + '</span><br><span style="font-size:1.1rem">哪裡相同（像）？</span>'
        : '<span class="w" style="font-size:2.6rem">' + it.w + '</span><br><span style="font-size:1.1rem">是什麼意思？</span>';
      render(topbar(id) + '<div class="card"><div class="small muted">第 ' + (i + 1) + ' / ' + items.length + ' 題</div><div class="prompt">' + html + '</div>' +
        '<div class="row center"><button class="btn sm sec" id="say">' + icon('speaker', 'icon btn-icon') + ' 唸題目</button></div>' +
        '<h3>家長評分指引</h3><div class="guide"><div><b style="color:#059669">2 分</b>' + it.two + '</div><div><b style="color:#d97706">1 分</b>' + it.one + '</div><div><b style="color:#dc2626">0 分</b>' + it.zero + '、或不知道</div>' +
        '<div class="small muted" style="margin-top:6px">意思相近的說法都可給分；答案含糊時可追問一次「可以多說一點嗎？」。</div></div>' +
        '<div class="scorebtns"><button class="btn red" data-s="0">0 分</button><button class="btn" style="background:#f59e0b;box-shadow:0 4px 0 #b45309" data-s="1">1 分</button><button class="btn green" data-s="2">2 分</button></div></div>');
      bindTop();
      on('#say', function () { speak(text); });
      if (S.voice) speak(text);
      on('[data-s]', function (e, el) { var s = +el.dataset.s; scores.push(s); total += s; zeros = s === 0 ? zeros + 1 : 0; i++; show(); });
    }
    show();
  }

  // ---------- 視覺：圖形拼構 ----------
  function blockDesign(id) {
    var items = E.BLOCKS, i = 0, total = 0, fails = 0, scores = [];
    function show() {
      if (i >= items.length || fails >= 2) return complete(id, total, { scores: scores });
      var it = items[i], n = it.n, state = it.p.map(function () { return 0; }), finished = false;
      render(topbar(id) + '<div class="card"><div class="small muted">第 ' + (i + 1) + ' / ' + items.length + ' 題</div>' + TIMER_HTML +
        '<div class="bd-wrap"><div><h3 class="center with-icon" style="justify-content:center">目標 ' + icon('target') + '</h3><div style="max-width:300px;margin:0 auto">' + blockPatternSVG(it.p, n) + '</div></div>' +
        '<div><h3 class="with-icon" style="justify-content:center">點我拼拼看 ' + icon('point') + '</h3><div class="bd-grid" style="grid-template-columns:repeat(' + n + ',1fr)">' +
        state.map(function (s, k) { return '<button data-k="' + k + '" aria-label="方格' + (k + 1) + '"><svg viewBox="0 0 10 10">' + tileSVG(0, 0, 0, 10) + '</svg></button>'; }).join('') +
        '</div></div></div><div class="feedback" id="fb"></div><div class="row center"><button class="btn sm sec" id="giveup">放棄這題</button></div></div>');
      bindTop();
      var tm = timer(it.limit, q('.timer'), function () { end(false); });
      function end(ok) {
        if (finished) return; finished = true; tm.stop();
        var sc = E.scoreBlock(it, ok, tm.elapsed()); scores.push(sc); total += sc; fails = sc ? 0 : fails + 1;
        q('#fb').innerHTML = ok ? '完成！太厲害了 ' + icon('party') : '時間到，沒關係！';
        later(function () { i++; show(); }, 900);
      }
      on('.bd-grid button', function (e, el) {
        if (finished) return;
        var k = +el.dataset.k; state[k] = (state[k] + 1) % 6;
        el.innerHTML = '<svg viewBox="0 0 10 10">' + tileSVG(state[k], 0, 0, 10) + '</svg>';
        if (state.every(function (s, j) { return s === it.p[j]; })) end(true);
      });
      on('#giveup', function () { end(false); });
    }
    show();
  }

  // ---------- 通用選擇題（VP / MR / FW） ----------
  function choice(id, items, renderItem, renderOpt, opts) {
    var i = 0, total = 0, wrong = 0, scores = [];
    function show() {
      if (i >= items.length || wrong >= 3) return complete(id, total, { scores: scores });
      var it = items[i], answered = false;
      render(topbar(id) + '<div class="card"><div class="small muted">第 ' + (i + 1) + ' / ' + items.length + ' 題</div>' + (it.limit ? TIMER_HTML : '') + renderItem(it) +
        '<div class="opts" style="grid-template-columns:repeat(' + (opts && opts.cols || 'auto-fit') + ',minmax(0,1fr))">' + it.options.map(function (o, k) { return '<div class="opt" data-k="' + k + '"><span class="n">' + (k + 1) + '</span>' + renderOpt(o, it) + '</div>'; }).join('') + '</div></div>');
      bindTop();
      var tm = it.limit ? timer(it.limit, q('.timer'), function () { pick(-1); }) : null;
      function pick(k) {
        if (answered) return; answered = true; if (tm) tm.stop();
        var ok = k === it.answer; scores.push(ok ? 1 : 0); total += ok ? 1 : 0; wrong = ok ? 0 : wrong + 1;
        if (k >= 0) qa('.opt')[k].classList.add('sel');
        later(function () { i++; show(); }, 350);
      }
      on('.opt', function (e, el) { pick(+el.dataset.k); });
    }
    show();
  }
  function visualPuzzles(id) {
    choice(id, E.makeRotationItems(), function (it) {
      return '<div class="prompt" style="font-size:1.1rem">哪一個是這個圖形「轉一轉」後的樣子？</div><div style="max-width:170px;margin:0 auto;background:#e8f6ff;border-radius:16px;padding:8px">' + polySVG(it.target, '#8338ec') + '</div>';
    }, function (o) { return polySVG(o, '#8338ec'); }, { cols: 2 });
  }
  function matrix(id) {
    choice(id, E.makeMatrixItems(), function (it) {
      return '<div class="matrix">' + it.grid.map(function (c) { return '<div>' + cellSVG(c) + '</div>'; }).join('') + '<div class="q">？</div></div>';
    }, function (o) { return cellSVG(o); }, { cols: 5 });
  }
  function weights(id) {
    choice(id, E.makeWeightItems(), function (it) {
      return '<div class="eqs">' + it.eqs.map(function (e) { return scaleHTML(e[0], e[1]); }).join('') + '</div><div class="prompt" style="font-size:1.1rem">哪一個放在「？」會平衡？</div>' +
        '<div style="background:#fff4ef;border-radius:16px;padding:4px">' + scaleHTML(it.q, null) + '</div>';
    }, function (o) { return '<div style="display:flex;flex-wrap:wrap;justify-content:center">' + wIcons(o) + '</div>'; }, { cols: 2 });
  }

  // ---------- 工作記憶：數字 ----------
  function digitSpan(id) {
    var D = E.makeDigitSpan(), phase = 'forward', L = 0, t = 0, total = 0, fails = 0, longest = { forward: 0, backward: 0 }, phaseTotals = { forward: 0, backward: 0 };
    function phaseIntro() {
      render(topbar(id) + '<div class="card hero"><div class="emoji">' + icon(phase === 'forward' ? 'arrowRight' : 'arrowLeft', 'icon xl') + '</div><h2>' + (phase === 'forward' ? '順著說' : '倒著說') + '</h2>' +
        '<p class="prompt" style="font-size:1.2rem">' + (phase === 'forward' ? '記住數字，照一樣的順序按出來。<br>例如看到 3、8，就按 3、8。' : '記住數字，倒過來按。<br>例如看到 3、8，就按 8、3。') + '</p><button class="btn big" id="go">準備好了</button></div>');
      bindTop(); on('#go', trial);
    }
    function trial() {
      var list = D[phase];
      if (L >= list.length || fails >= 2) {
        if (phase === 'forward') { phase = 'backward'; L = 0; t = 0; fails = 0; return phaseIntro(); }
        return complete(id, total, { forward: phaseTotals.forward, backward: phaseTotals.backward, longestF: longest.forward, longestB: longest.backward });
      }
      var seq = list[L][t];
      render(topbar(id) + '<div class="card"><div class="small muted">' + (phase === 'forward' ? '順著說' : '倒著說') + '・' + seq.length + ' 個數字・第 ' + (t + 1) + ' 次</div><div class="digit-show" id="ds">' + icon('eyes', 'icon xl') + '</div><div class="feedback">仔細看喔！</div></div>');
      bindTop();
      var k = 0;
      function step() {
        var el = q('#ds'); if (!el) return;
        if (k < seq.length) { el.textContent = seq[k]; if (S.voice) speak(ZH[seq[k]]); later(function () { el.textContent = ''; later(step, 200); }, 800); k++; }
        else later(input, 300);
      }
      later(step, 900);
      function input() {
        var ans = [];
        render(topbar(id) + '<div class="card"><div class="prompt" style="font-size:1.2rem">' + (phase === 'forward' ? '照順序按出來' : '倒過來按出來') + '</div><div class="answer-line" id="al"></div>' +
          '<div class="keypad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) { return '<button data-d="' + d + '">' + d + '</button>'; }).join('') +
          '<button data-x="1" aria-label="刪除">' + icon('backspace', 'icon lg') + '</button><button data-d="0">0</button><button data-ok="1" aria-label="確定" style="background:var(--green)">' + icon('check', 'icon lg') + '</button></div></div>');
        bindTop();
        function upd() { q('#al').textContent = ans.join(' '); }
        on('[data-d]', function (e, el) { if (ans.length < 12) { ans.push(+el.dataset.d); upd(); } });
        on('[data-x]', function () { ans.pop(); upd(); });
        on('[data-ok]', function () {
          var ok = E.checkSpan(seq, ans, phase === 'backward');
          if (ok) { total++; phaseTotals[phase]++; longest[phase] = Math.max(longest[phase], seq.length); }
          if (t === 0) { list[L].ok0 = ok; t = 1; }
          else { fails = (!ok && !list[L].ok0) ? 2 : 0; t = 0; L++; }
          trial();
        });
      }
    }
    phaseIntro();
  }

  // ---------- 工作記憶：圖畫 ----------
  function pictureSpan(id) {
    var T = E.makePictureSpan(), L = 0, t = 0, total = 0, first = 0, stop = false, longest = 0;
    function trial() {
      if (L >= T.length || stop) return complete(id, total, { longest: longest });
      var tr = T[L][t];
      render(topbar(id) + '<div class="card"><div class="small muted">' + tr.seq.length + ' 張圖・第 ' + (t + 1) + ' 次</div>' + TIMER_HTML + '<div class="prompt" style="font-size:1.1rem">記住圖片和順序（從左到右）</div><div class="pics">' + tr.seq.map(function (p) { return '<div>' + I.pic(p) + '</div>'; }).join('') + '</div></div>');
      bindTop();
      timer(tr.show, q('.timer'), pick);
      function pick() {
        var ans = [];
        render(topbar(id) + '<div class="card"><div class="prompt" style="font-size:1.1rem">照剛才的順序點出圖片（' + tr.seq.length + ' 張）</div><div class="picgrid">' +
          tr.options.map(function (p, k) { return '<button data-k="' + k + '" aria-label="' + esc(I.PIC_NAMES[p] || p) + '">' + I.pic(p) + '</button>'; }).join('') + '</div><div class="row center"><button class="btn sm sec" id="reset">重選</button><button class="btn sm sec" id="dunno">想不起來</button></div></div>');
        bindTop();
        function draw() { qa('.picgrid button').forEach(function (b) { var p = tr.options[+b.dataset.k], o = ans.indexOf(p); b.classList.toggle('sel', o >= 0); b.innerHTML = I.pic(p) + (o >= 0 ? '<span class="ord">' + (o + 1) + '</span>' : ''); }); }
        on('.picgrid button', function (e, b) {
          var p = tr.options[+b.dataset.k]; if (ans.indexOf(p) >= 0) return; ans.push(p); draw();
          if (ans.length === tr.seq.length) later(done, 300);
        });
        on('#reset', function () { ans = []; draw(); });
        on('#dunno', function () { ans = []; done(); });
        function done() {
          var sc = E.scorePictureTrial(tr.seq, ans); total += sc; if (sc === 2) longest = Math.max(longest, tr.seq.length);
          if (t === 0) { first = sc; t = 1; } else { if (first === 0 && sc === 0) stop = true; t = 0; L++; }
          trial();
        }
      }
    }
    trial();
  }

  // ---------- 處理速度：符號搜尋 ----------
  function symbolSearch(id) {
    var rows = E.makeSymbolSearch(120), practice = E.makeSymbolSearch(123).slice(120), r = 0, correct = 0, wrongN = 0, mode = 'practice', p = 0, tm = null;
    function rowHTML(row) {
      return '<div class="ss-row">' + row.targets.map(function (g) { return '<span class="t">' + I.glyph(g) + '</span>'; }).join('') + '<span class="bar"></span>' + row.search.map(function (g) { return '<span class="s">' + I.glyph(g) + '</span>'; }).join('') + '</div>';
    }
    function screen(row, extra) {
      render(topbar(id) + '<div class="card">' + (mode === 'test' ? TIMER_HTML : '<div class="note">練習題（不計分）</div>') + '<div class="small muted center" style="text-align:center">左邊藍底的符號，有沒有出現在右邊？</div>' + rowHTML(row) +
        '<div class="row center"><button class="btn big green" data-a="1">' + icon('check', 'icon btn-icon') + ' 有</button><button class="btn big red" data-a="0">' + icon('cross', 'icon btn-icon') + ' 沒有</button></div><div class="feedback" id="fb">' + (extra || '') + '</div>' +
        (mode === 'test' ? '<div class="small muted" style="text-align:center">已作答 ' + (correct + wrongN) + ' 題</div>' : '') + '</div>');
      bindTop();
    }
    function prac() {
      if (p >= practice.length) {
        render(topbar(id) + '<div class="card hero"><h2>練習結束！</h2><p>接下來要計時 120 秒，越快越準越好。</p><button class="btn big" id="go">開始計時 ' + icon('timer', 'icon btn-icon') + '</button></div>');
        bindTop(); return on('#go', function () { mode = 'test'; testRow(); });
      }
      var row = practice[p]; screen(row);
      on('[data-a]', function (e, el) {
        var ok = (+el.dataset.a === 1) === row.present;
        q('#fb').innerHTML = ok ? '答對了！' + icon('thumbs') : '再看一次：' + (row.present ? '有出現喔' : '沒有出現喔');
        later(function () { p++; prac(); }, ok ? 600 : 1600);
      });
    }
    var t0 = null;
    function testRow() {
      if (r >= rows.length) return end();
      var row = rows[r]; screen(row);
      if (!t0) t0 = performance.now();
      var left = 120 - (performance.now() - t0) / 1000;
      tm = timer(left, q('.timer'), end, 120);
      on('[data-a]', function (e, el) { var ok = (+el.dataset.a === 1) === row.present; if (ok) correct++; else wrongN++; r++; testRow(); });
    }
    var ended = false;
    function end() { if (ended) return; ended = true; complete(id, E.speedScore(correct, wrongN), { correct: correct, wrong: wrongN }); }
    prac();
  }

  // ---------- 處理速度：符號替代 ----------
  function coding(id) {
    var seq = E.makeCoding(150), sym = E.CODE_SYMBOLS, order = E.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8], E.rng(99)), i = 0, correct = 0, wrongN = 0, mode = 'practice', p = 0, prac = [3, 7, 1], t0 = null, ended = false;
    var keyHTML = '<div class="codekey">' + sym.map(function (g, k) { return '<div><div class="d">' + (k + 1) + '</div><div class="g">' + I.code(g) + '</div></div>'; }).join('') + '</div>';
    function screen(d, nexts, timed) {
      render(topbar(id) + '<div class="card">' + (timed ? '<div class="timer"><div class="fill"></div><div class="txt"></div></div>' : '<div class="note">練習題（不計分）</div>') + keyHTML +
        '<div class="code-q"><div class="cur">' + d + '</div><div class="next">' + nexts.join('　') + '</div></div>' +
        '<div class="codebtns">' + order.map(function (k) { return '<button data-k="' + k + '" aria-label="符號' + (k + 1) + '">' + I.code(sym[k]) + '</button>'; }).join('') + '</div><div class="feedback" id="fb"></div></div>');
      bindTop();
    }
    function practice() {
      if (p >= prac.length) {
        render(topbar(id) + '<div class="card hero"><h2>練習結束！</h2><p>接下來要計時 120 秒，看數字點符號，越快越準越好。</p><button class="btn big" id="go">開始計時 ' + icon('timer', 'icon btn-icon') + '</button></div>');
        bindTop(); return on('#go', function () { mode = 'test'; t0 = performance.now(); test(); });
      }
      screen(prac[p], [], false);
      on('[data-k]', function (e, el) {
        var ok = +el.dataset.k === prac[p] - 1;
        q('#fb').innerHTML = ok ? '答對了！' + icon('thumbs') : '找找看，' + prac[p] + ' 下面是 ' + I.code(sym[prac[p] - 1]);
        if (ok) later(function () { p++; practice(); }, 500);
      });
    }
    function test() {
      if (i >= seq.length) return end();
      screen(seq[i], seq.slice(i + 1, i + 4), true);
      var left = 120 - (performance.now() - t0) / 1000;
      timer(left, q('.timer'), end, 120);
      on('[data-k]', function (e, el) { if (+el.dataset.k === seq[i] - 1) correct++; else wrongN++; i++; test(); });
    }
    function end() { if (ended) return; ended = true; complete(id, E.speedScore(correct, wrongN), { correct: correct, wrong: wrongN }); }
    practice();
  }

  var RUN = { SI: verbal, VC: verbal, BD: blockDesign, VP: visualPuzzles, MR: matrix, FW: weights, DS: digitSpan, PS: pictureSpan, SS: symbolSearch, CD: coding };

  // ---------- 結果 ----------
  function finish() {
    if (!Object.keys(S.results).length) { localStorage.removeItem(CKEY); alert('還沒有完成任何測驗喔'); return home(); }
    var rec = { id: S.id, name: S.name, age: S.age, months: S.months, date: Date.now(), results: S.results, detail: S.detail, scored: E.scoreAll(S.results, ageNum()) };
    var hist = load(HKEY, []).filter(function (h) { return h.id !== rec.id; }); hist.push(rec); save(HKEY, hist.slice(-50));
    localStorage.removeItem(CKEY);
    results(rec);
  }
  var TIPS = {
    VCI: '多親子共讀、聊天時請孩子解釋詞語意思，玩「它們哪裡一樣」的分類遊戲。',
    VSI: '積木、樂高、七巧板、拼圖與摺紙，都能練習看圖與心像旋轉。',
    FRI: '找規律、數獨、邏輯桌遊（如嗒寶、德國心臟病變化玩法）能練推理。',
    WMI: '玩「我去市場買了…」接龍記憶、倒著唸電話號碼、心算小遊戲。',
    PSI: '限時找不同、連連看、運筆描線練習，重點是又快又準而非只求快。'
  };
  function pctTxt(p) { return p >= 99.9 ? '99.9 以上' : p <= 0.1 ? '0.1 以下' : p; }
  function results(rec) {
    var sc = rec.scored, T = sc.total;
    var lo = 40, hi = 160, pct = function (v) { return ((v - lo) / (hi - lo) * 100).toFixed(1) + '%'; };
    var bars = sc.indexes.map(function (ix) {
      return '<div class="bar-row"><div><b>' + ix.name + '</b><div class="small muted">' + ix.category + '</div></div><div class="track"><div class="band" style="left:' + pct(90) + ';width:calc(' + pct(110) + ' - ' + pct(90) + ')"></div>' +
        '<div class="val" style="width:' + pct(ix.score) + ';background:' + IDX_COLOR[ix.id] + '"></div><div class="mid" style="left:' + pct(100) + '"></div></div><div class="score">' + ix.score + '</div></div>';
    }).join('');
    var rows = sc.subtests.map(function (s) {
      return '<tr><td><span class="dot" style="background:' + IDX_COLOR[s.index] + '"></span>' + s.name + '</td><td>' + s.raw + (s.max ? ' / ' + s.max : '') + '</td><td>' + s.expected + '</td><td><b>' + s.scaled + '</b>' + (s.flag === 'S' ? ' ' + icon('up', 'icon sm') : s.flag === 'W' ? ' ' + icon('down', 'icon sm') : '') + '</td></tr>';
    }).join('');
    var sw = '';
    if (sc.indexes.length >= 2) {
      sw += sc.strengths.length ? '<p class="with-icon">' + icon('muscle') + '<b>相對強項：</b>' + sc.strengths.join('、') + '</p>' : '';
      sw += sc.weaknesses.length ? '<p class="with-icon">' + icon('seedling') + '<b>可加強：</b>' + sc.weaknesses.join('、') + '</p>' : '';
      if (!sc.strengths.length && !sc.weaknesses.length) sw += '<p>各指數表現相當平均，沒有明顯落差（差距都在 8 分以內）。</p>';
      sw += '<p class="small muted">強弱項是和孩子自己的平均指數比較（±8 分以上），不是和別人比。</p>';
      var tipIds = sc.indexes.filter(function (ix) { return sc.weaknesses.indexOf(ix.name) >= 0; }).map(function (ix) { return ix.id; });
      if (!tipIds.length) tipIds = sc.indexes.slice().sort(function (a, b) { return a.score - b.score; }).slice(0, 1).map(function (x) { return x.id; });
      sw += '<h3>居家練習建議</h3><ul class="small">' + tipIds.map(function (k) { return '<li><b>' + E.INDEXES.filter(function (x) { return x.id === k; })[0].name + '：</b>' + TIPS[k] + '</li>'; }).join('') + '</ul>';
    } else sw = '<p class="muted">需要至少兩個指數的資料才能比較強弱項。</p>';
    render(
      '<div class="card"><div class="row">' + heading('h1', 'bars', esc(rec.name || '孩子') + ' 的結果') + '</div><div class="muted small">' + rec.age + ' 歲 ' + rec.months + ' 個月・' + new Date(rec.date).toLocaleString('zh-TW') + '</div></div>' +
      (T ? '<div class="total"><div class="sub">總分（估計）</div><div class="num">' + T.score + '</div><div class="sub" style="font-size:1.15rem;font-weight:800;margin-top:6px">' + T.category + '・百分等級約 ' + pctTxt(T.percentile) + '</div>' +
        '<div class="sub small">大約範圍 ' + T.low + '–' + T.high + '・依 ' + T.nSubtests + ' 項分測驗計算（平均 100、標準差 15）</div></div>' : '') +
      '<p class="note with-icon">' + icon('warning') + '<span>這是居家練習的估計分數，題目為原創、常模為自訂的年齡推估，<b>不是經過常模化的正式 WISC 智商</b>，只適合當參考與追蹤自己的進步。</span></p>' +
      '<div class="card"><h2>五大指數</h2><div class="bars">' + bars + '</div><div class="small muted">灰線＝100（同齡平均估計），淺綠區＝90–110 一般範圍。</div></div>' +
      '<div class="card"><h2>強項與弱項</h2>' + sw + '</div>' +
      '<div class="card"><h2>分測驗明細</h2><table><thead><tr><th>分測驗</th><th>原始分</th><th>同齡期望</th><th>量表分</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="small muted with-icon">' + icon('up', 'icon sm') + icon('down', 'icon sm') + '<span>＝比孩子自己的平均高或低 3 分以上。</span></p></div>' +
      '<div class="card small"><h2>計分方式說明</h2><ol>' +
      '<li><b>原始分</b>：各分測驗答對題數或得分（類同、詞彙為家長評 0/1/2；圖形拼構完成 2 分、快速完成 3 分；處理速度＝答對−答錯）。</li>' +
      '<li><b>同齡期望</b>：以自訂公式推估，6 歲到 16 歲之間依成長曲線 f(t)=t(1.6−0.6t) 內插（低年齡成長較快）。</li>' +
      '<li><b>量表分</b>＝10 + 3 ×（原始分 − 期望）÷ 標準差，限制在 1–19。</li>' +
      '<li><b>指數分數</b>：該指數量表分的平均，依分測驗相關（r=0.6）換算成平均 100、標準差 15。</li>' +
      '<li><b>總分</b>：全部已做分測驗的量表分平均，依 r=0.45 換算成平均 100、標準差 15；大約範圍 ±8。</li></ol></div>' +
      '<div class="row center noprint"><button class="btn blue" id="print">' + icon('printer', 'icon btn-icon') + ' 列印／存成 PDF</button><button class="btn sec" id="json">' + icon('download', 'icon btn-icon') + ' 下載紀錄檔</button><button class="btn" id="home">回首頁</button></div>'
    );
    on('#print', function () { window.print(); });
    on('#json', function () {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(rec, null, 2)], { type: 'application/json' }));
      a.download = 'cognitive-practice-' + (rec.name || 'child') + '-' + new Date(rec.date).toISOString().slice(0, 10) + '.json'; a.click();
    });
    on('#home', home);
  }

  window.__app = { home: home, results: results };
  home();
})();
