/* 兒童認知練習測驗 — 自含 SVG 圖示（不依賴系統 emoji / 符號字型） */
(function (root) {
  'use strict';

  function svg(inner, cls, label) {
    return '<svg class="' + (cls || 'icon') + '" viewBox="0 0 64 64" aria-hidden="' + (label ? 'false' : 'true') + '"' +
      (label ? ' role="img" aria-label="' + label + '"' : '') +
      ' focusable="false" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }

  var UI = {
    brain: '<ellipse cx="32" cy="34" rx="20" ry="18" fill="#ff8fab"/>' +
      '<path d="M18 30c0-8 6-14 14-14 3 0 5 1 7 3 2-2 5-3 8-3 7 0 13 6 13 13 0 3-1 6-3 8 2 2 3 5 3 8 0 8-7 14-15 14h-8c-8 0-15-6-15-14 0-3 1-6 3-8-2-2-3-5-3-7z" fill="#ff6b8a"/>' +
      '<path d="M32 18v32M24 24c4 2 6 6 6 10M40 24c-4 2-6 6-6 10M22 38c4 1 7 4 8 8M42 38c-4 1-7 4-8 8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="24" cy="28" r="2" fill="#fff"/><circle cx="40" cy="28" r="2" fill="#fff"/>',
    sparkle: '<path d="M32 6l4.2 14.2L50 24l-13.8 3.8L32 42l-4.2-14.2L14 24l13.8-3.8z" fill="#ffb703"/>' +
      '<path d="M50 38l2 6.6 6.6 2-6.6 2L50 55.2 48 48.6 41.4 46.6 48 44.6z" fill="#ffd166"/>' +
      '<path d="M14 40l1.6 5.2 5.2 1.6-5.2 1.6L14 53.6 12.4 48.4 7.2 46.8l5.2-1.6z" fill="#fb8500"/>',
    pause: '<rect x="16" y="12" width="12" height="40" rx="4" fill="#118ab2"/>' +
      '<rect x="36" y="12" width="12" height="40" rx="4" fill="#118ab2"/>',
    child: '<circle cx="32" cy="20" r="10" fill="#ffb703"/>' +
      '<path d="M16 54c2-12 8-18 16-18s14 6 16 18" fill="#ff7a59"/>' +
      '<circle cx="28" cy="20" r="1.6" fill="#2b2d42"/><circle cx="36" cy="20" r="1.6" fill="#2b2d42"/>' +
      '<path d="M28 25c2 2 6 2 8 0" fill="none" stroke="#2b2d42" stroke-width="1.6" stroke-linecap="round"/>',
    clipboard: '<rect x="16" y="12" width="32" height="42" rx="6" fill="#118ab2"/>' +
      '<rect x="20" y="18" width="24" height="32" rx="3" fill="#fff"/>' +
      '<rect x="24" y="8" width="16" height="10" rx="3" fill="#ffb703"/>' +
      '<path d="M26 28h12M26 36h12M26 44h8" stroke="#118ab2" stroke-width="2.4" stroke-linecap="round"/>',
    family: '<circle cx="20" cy="20" r="8" fill="#118ab2"/>' +
      '<circle cx="44" cy="20" r="8" fill="#ef476f"/>' +
      '<circle cx="32" cy="28" r="6.5" fill="#ffb703"/>' +
      '<path d="M8 54c1-10 6-16 12-16s11 6 12 16" fill="#0b6584"/>' +
      '<path d="M32 54c1-10 6-16 12-16s11 6 12 16" fill="#b8304f"/>' +
      '<path d="M22 54c1-8 5-12 10-12s9 4 10 12" fill="#fb8500"/>',
    rocket: '<path d="M32 6c10 8 14 20 14 30l-8 8H26l-8-8C18 26 22 14 32 6z" fill="#ef476f"/>' +
      '<circle cx="32" cy="26" r="6" fill="#e8f6ff" stroke="#118ab2" stroke-width="2"/>' +
      '<path d="M18 36l-8 10 12-2M46 36l8 10-12-2" fill="#ffb703"/>' +
      '<path d="M26 44h12l-2 12h-8z" fill="#fb8500"/>' +
      '<path d="M28 56c2 4 6 4 8 0" fill="#ffd166"/>',
    chart: '<rect x="10" y="36" width="10" height="18" rx="2" fill="#118ab2"/>' +
      '<rect x="27" y="22" width="10" height="32" rx="2" fill="#06d6a0"/>' +
      '<rect x="44" y="12" width="10" height="42" rx="2" fill="#ff7a59"/>' +
      '<path d="M8 54h48" stroke="#2b2d42" stroke-width="2.4" stroke-linecap="round"/>',
    star: '<path d="M32 6l6.6 16.4L56 24.2 42.8 35.4 47 53 32 43.6 17 53l4.2-17.6L8 24.2l17.4-1.8z" fill="#ffb703" stroke="#fb8500" stroke-width="2" stroke-linejoin="round"/>',
    arrowRight: '<path d="M10 32h36" stroke="#118ab2" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M34 16l18 16-18 16" fill="none" stroke="#118ab2" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
    arrowLeft: '<path d="M54 32H18" stroke="#8338ec" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M30 16L12 32l18 16" fill="none" stroke="#8338ec" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
    party: '<path d="M12 52l16-36 24 24z" fill="#ff7a59"/>' +
      '<path d="M28 16l4 8M40 12l2 10M50 22l-8 4" stroke="#ffb703" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="46" cy="14" r="3" fill="#06d6a0"/><circle cx="54" cy="28" r="2.5" fill="#8338ec"/>' +
      '<circle cx="38" cy="10" r="2.2" fill="#ef476f"/>',
    kidTalk: '<circle cx="28" cy="22" r="11" fill="#ffb703"/>' +
      '<path d="M12 54c2-12 8-18 16-18s14 6 16 18" fill="#118ab2"/>' +
      '<path d="M42 18h12a6 6 0 0 1 0 12H48l-6 6v-6h0a6 6 0 0 1 0-12z" fill="#fff" stroke="#ff7a59" stroke-width="2"/>',
    speaker: '<path d="M10 26h10l14-12v36L20 38H10z" fill="#118ab2"/>' +
      '<path d="M40 24c4 3 4 13 0 16M46 18c8 6 8 22 0 28" fill="none" stroke="#06d6a0" stroke-width="3.2" stroke-linecap="round"/>',
    target: '<circle cx="32" cy="32" r="24" fill="#ef476f"/>' +
      '<circle cx="32" cy="32" r="16" fill="#fff"/>' +
      '<circle cx="32" cy="32" r="9" fill="#ef476f"/>' +
      '<circle cx="32" cy="32" r="3.5" fill="#fff"/>',
    point: '<path d="M28 8c0-3 5-3 5 0v20h3c2 0 3 2 3 4v2h3c2 0 3 2 3 4v10c0 8-6 12-14 12H24c-8 0-12-6-12-12V34c0-3 3-5 6-4l4 2V8z" fill="#ffb703"/>' +
      '<path d="M18 36c-4 0-6 3-6 6" fill="none" stroke="#fb8500" stroke-width="3" stroke-linecap="round"/>',
    scale: '<path d="M32 10v10" stroke="#6b7280" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M14 22h36" stroke="#6b7280" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M14 22l-8 16h16z" fill="#ffb703"/>' +
      '<path d="M50 22l-8 16h16z" fill="#06d6a0"/>' +
      '<rect x="28" y="20" width="8" height="28" rx="2" fill="#6b7280"/>' +
      '<path d="M18 52h28" stroke="#6b7280" stroke-width="4" stroke-linecap="round"/>',
    eyes: '<ellipse cx="20" cy="32" rx="14" ry="10" fill="#fff" stroke="#118ab2" stroke-width="3"/>' +
      '<ellipse cx="44" cy="32" rx="14" ry="10" fill="#fff" stroke="#118ab2" stroke-width="3"/>' +
      '<circle cx="22" cy="32" r="5" fill="#2b2d42"/><circle cx="46" cy="32" r="5" fill="#2b2d42"/>' +
      '<circle cx="24" cy="30" r="1.6" fill="#fff"/><circle cx="48" cy="30" r="1.6" fill="#fff"/>',
    backspace: '<path d="M22 14h30a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H22L8 32z" fill="#ef476f"/>' +
      '<path d="M30 24l16 16M46 24L30 40" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
    check: '<circle cx="32" cy="32" r="24" fill="#06d6a0"/>' +
      '<path d="M18 33l10 10 18-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    cross: '<circle cx="32" cy="32" r="24" fill="#ef476f"/>' +
      '<path d="M22 22l20 20M42 22L22 42" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    thumbs: '<path d="M18 30h8V16c0-4 6-6 8-2l2 8h12c4 0 6 3 5 7l-3 16c-.6 3-3 5-6 5H18z" fill="#ffb703"/>' +
      '<rect x="10" y="30" width="10" height="22" rx="3" fill="#fb8500"/>',
    timer: '<circle cx="32" cy="36" r="20" fill="#fff" stroke="#118ab2" stroke-width="4"/>' +
      '<path d="M32 36V24M32 36l10 6" stroke="#ef476f" stroke-width="3.2" stroke-linecap="round"/>' +
      '<rect x="26" y="8" width="12" height="6" rx="2" fill="#118ab2"/>' +
      '<path d="M46 16l6-4" stroke="#118ab2" stroke-width="3" stroke-linecap="round"/>',
    muscle: '<path d="M14 40c0-10 6-16 14-16h4l4-10c2-4 8-3 8 2v8h8c6 0 10 5 10 11v5c0 8-6 14-14 14H24c-6 0-10-5-10-14z" fill="#ffb703"/>' +
      '<path d="M28 24c4 2 8 2 12 0" fill="none" stroke="#fb8500" stroke-width="2.4" stroke-linecap="round"/>',
    seedling: '<path d="M32 54V30" stroke="#2a9d8f" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M32 34c-12-2-18-12-16-22 12 2 18 10 16 22z" fill="#06d6a0"/>' +
      '<path d="M32 30c12-2 18-12 16-22-12 2-18 10-16 22z" fill="#2a9d8f"/>' +
      '<ellipse cx="32" cy="56" rx="14" ry="4" fill="#d4a373"/>',
    bars: '<rect x="10" y="34" width="12" height="20" rx="2" fill="#118ab2"/>' +
      '<rect x="26" y="20" width="12" height="34" rx="2" fill="#8338ec"/>' +
      '<rect x="42" y="10" width="12" height="44" rx="2" fill="#ff7a59"/>',
    warning: '<path d="M32 8l26 46H6z" fill="#ffb703" stroke="#fb8500" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="29" y="24" width="6" height="16" rx="2" fill="#2b2d42"/>' +
      '<circle cx="32" cy="46" r="3" fill="#2b2d42"/>',
    up: '<path d="M32 10l18 22H40v22H24V32H14z" fill="#06d6a0"/>',
    down: '<path d="M32 54L14 32h10V10h16v22h10z" fill="#ef476f"/>',
    printer: '<rect x="16" y="8" width="32" height="16" rx="3" fill="#e5e7eb"/>' +
      '<rect x="10" y="22" width="44" height="22" rx="5" fill="#118ab2"/>' +
      '<rect x="18" y="36" width="28" height="18" rx="2" fill="#fff" stroke="#0b6584" stroke-width="2"/>' +
      '<circle cx="46" cy="30" r="2.4" fill="#06d6a0"/>',
    download: '<path d="M32 10v28" stroke="#118ab2" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M18 28l14 14 14-14" fill="none" stroke="#118ab2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M12 50h40" stroke="#ff7a59" stroke-width="6" stroke-linecap="round"/>'
  };

  var PIC_NAMES = {
    apple: '蘋果', dog: '小狗', car: '汽車', moon: '月亮', star: '星星', balloon: '氣球',
    fish: '魚', tree: '樹', house: '房子', ball: '足球', banana: '香蕉', cat: '小貓',
    butterfly: '蝴蝶', music: '音符', umbrella: '雨傘', bike: '腳踏車'
  };

  var PICS = {
    apple: '<path d="M32 16c-2-8 6-12 10-8-6 2-6 6-4 8" fill="#2a9d8f"/>' +
      '<path d="M32 18c-12 0-20 10-20 22 0 12 8 18 20 18s20-6 20-18c0-12-8-22-20-22z" fill="#ef476f"/>' +
      '<ellipse cx="24" cy="32" rx="5" ry="8" fill="#ff8fab" opacity=".7"/>',
    dog: '<ellipse cx="32" cy="38" rx="18" ry="16" fill="#d4a373"/>' +
      '<ellipse cx="16" cy="28" rx="7" ry="10" fill="#bc8a5f" transform="rotate(-20 16 28)"/>' +
      '<ellipse cx="48" cy="28" rx="7" ry="10" fill="#bc8a5f" transform="rotate(20 48 28)"/>' +
      '<circle cx="25" cy="36" r="2.4" fill="#2b2d42"/><circle cx="39" cy="36" r="2.4" fill="#2b2d42"/>' +
      '<ellipse cx="32" cy="44" rx="5" ry="3.5" fill="#2b2d42"/>' +
      '<path d="M32 47c-3 3-7 3-8 1M32 47c3 3 7 3 8 1" fill="none" stroke="#2b2d42" stroke-width="1.6"/>',
    car: '<rect x="8" y="28" width="48" height="16" rx="6" fill="#118ab2"/>' +
      '<path d="M16 28l8-12h16l8 12z" fill="#4cc9f0"/>' +
      '<rect x="20" y="18" width="10" height="10" rx="2" fill="#e8f6ff"/>' +
      '<rect x="34" y="18" width="10" height="10" rx="2" fill="#e8f6ff"/>' +
      '<circle cx="20" cy="46" r="6" fill="#2b2d42"/><circle cx="44" cy="46" r="6" fill="#2b2d42"/>' +
      '<circle cx="20" cy="46" r="2.5" fill="#adb5bd"/><circle cx="44" cy="46" r="2.5" fill="#adb5bd"/>',
    moon: '<path d="M40 8c-16 4-26 16-26 28s10 24 26 28c-10-6-16-16-16-28s6-22 16-28z" fill="#ffd166"/>' +
      '<circle cx="28" cy="26" r="3" fill="#f4c430"/>' +
      '<circle cx="26" cy="40" r="2.2" fill="#f4c430"/>',
    star: '<path d="M32 6l6.6 16.4L56 24.2 42.8 35.4 47 53 32 43.6 17 53l4.2-17.6L8 24.2l17.4-1.8z" fill="#ffb703" stroke="#fb8500" stroke-width="2" stroke-linejoin="round"/>',
    balloon: '<ellipse cx="32" cy="26" rx="16" ry="20" fill="#ef476f"/>' +
      '<ellipse cx="26" cy="20" rx="4" ry="6" fill="#ff8fab" opacity=".8"/>' +
      '<path d="M32 46l-3 4h6z" fill="#b8304f"/>' +
      '<path d="M32 50c0 6-4 8-2 12" fill="none" stroke="#6b7280" stroke-width="2"/>',
    fish: '<ellipse cx="30" cy="32" rx="18" ry="12" fill="#118ab2"/>' +
      '<path d="M46 32l12-10v20z" fill="#0b6584"/>' +
      '<circle cx="20" cy="30" r="2.4" fill="#fff"/><circle cx="20.6" cy="30" r="1.2" fill="#2b2d42"/>' +
      '<path d="M28 24c4 2 8 2 12 0" fill="none" stroke="#4cc9f0" stroke-width="2"/>' +
      '<path d="M24 40c6 3 12 3 18 0" fill="none" stroke="#4cc9f0" stroke-width="2"/>',
    tree: '<rect x="28" y="40" width="8" height="16" rx="2" fill="#9c6644"/>' +
      '<circle cx="32" cy="26" r="16" fill="#2a9d8f"/>' +
      '<circle cx="22" cy="32" r="10" fill="#06d6a0"/>' +
      '<circle cx="42" cy="32" r="10" fill="#40916c"/>',
    house: '<path d="M8 30L32 10l24 20v24H8z" fill="#ff7a59"/>' +
      '<rect x="26" y="36" width="12" height="18" fill="#fff4ef"/>' +
      '<rect x="14" y="34" width="8" height="8" rx="1" fill="#e8f6ff"/>' +
      '<rect x="42" y="34" width="8" height="8" rx="1" fill="#e8f6ff"/>' +
      '<path d="M6 30L32 8l26 22" fill="none" stroke="#b8304f" stroke-width="3" stroke-linejoin="round"/>',
    ball: '<circle cx="32" cy="32" r="22" fill="#fff" stroke="#2b2d42" stroke-width="3"/>' +
      '<path d="M32 10l6 10h12l-4 10 6 10H40L32 54l-8-14H12l6-10-4-10h12z" fill="#2b2d42"/>' +
      '<circle cx="32" cy="32" r="6" fill="#fff"/>',
    banana: '<path d="M12 28c8-16 26-22 40-12 3 2 2 6-1 7-10-6-22-2-28 10-2 4-8 3-11-5z" fill="#ffe08a"/>' +
      '<path d="M14 30c8 14 24 22 40 16 3-1 4-5 1-7-12 6-26 0-32-12-2-4-8-3-9 3z" fill="#ffd166"/>' +
      '<path d="M18 24c8 12 20 18 32 16" fill="none" stroke="#fb8500" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M12 28c-3-5 1-10 6-8" fill="#6b4f1d"/>' +
      '<ellipse cx="52" cy="40" rx="3.2" ry="2.4" fill="#6b4f1d"/>',
    cat: '<ellipse cx="32" cy="38" rx="18" ry="16" fill="#adb5bd"/>' +
      '<path d="M16 28L12 12l14 10M48 28l4-16-14 10" fill="#868e96"/>' +
      '<circle cx="25" cy="36" r="2.4" fill="#2b2d42"/><circle cx="39" cy="36" r="2.4" fill="#2b2d42"/>' +
      '<path d="M32 40l-3 3h6z" fill="#ef476f"/>' +
      '<path d="M18 40h-8M18 44h-8M46 40h8M46 44h8" stroke="#6b7280" stroke-width="1.6" stroke-linecap="round"/>',
    butterfly: '<ellipse cx="20" cy="24" rx="12" ry="14" fill="#8338ec"/>' +
      '<ellipse cx="44" cy="24" rx="12" ry="14" fill="#8338ec"/>' +
      '<ellipse cx="20" cy="42" rx="10" ry="12" fill="#c77dff"/>' +
      '<ellipse cx="44" cy="42" rx="10" ry="12" fill="#c77dff"/>' +
      '<rect x="29" y="16" width="6" height="32" rx="3" fill="#2b2d42"/>' +
      '<path d="M32 16c-4-8-10-8-12-4M32 16c4-8 10-8 12-4" fill="none" stroke="#2b2d42" stroke-width="2"/>',
    music: '<circle cx="22" cy="46" r="8" fill="#8338ec"/>' +
      '<circle cx="44" cy="40" r="8" fill="#8338ec"/>' +
      '<path d="M30 46V16l22-6v30" fill="none" stroke="#8338ec" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M30 22l22-6" stroke="#c77dff" stroke-width="5"/>',
    umbrella: '<path d="M8 32c0-14 10-24 24-24s24 10 24 24H8z" fill="#118ab2"/>' +
      '<path d="M8 32c8 0 8-8 16-8s8 8 16 8 8-8 16-8" fill="#4cc9f0"/>' +
      '<path d="M32 32v20c0 4 6 6 8 2" fill="none" stroke="#2b2d42" stroke-width="3" stroke-linecap="round"/>',
    bike: '<circle cx="16" cy="42" r="10" fill="none" stroke="#2b2d42" stroke-width="3.5"/>' +
      '<circle cx="48" cy="42" r="10" fill="none" stroke="#2b2d42" stroke-width="3.5"/>' +
      '<path d="M16 42l12-18h12l8 18M28 24l8 18H16M40 24l-4-8h8" fill="none" stroke="#ef476f" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>'
  };

  var GLYPHS = {
    halfL: '<circle cx="32" cy="32" r="22" fill="#e5e7eb" stroke="#2b2d42" stroke-width="3"/><path d="M32 10a22 22 0 0 0 0 44z" fill="#118ab2"/>',
    halfR: '<circle cx="32" cy="32" r="22" fill="#e5e7eb" stroke="#2b2d42" stroke-width="3"/><path d="M32 10a22 22 0 0 1 0 44z" fill="#118ab2"/>',
    halfB: '<circle cx="32" cy="32" r="22" fill="#e5e7eb" stroke="#2b2d42" stroke-width="3"/><path d="M10 32a22 22 0 0 0 44 0z" fill="#118ab2"/>',
    halfT: '<circle cx="32" cy="32" r="22" fill="#e5e7eb" stroke="#2b2d42" stroke-width="3"/><path d="M10 32a22 22 0 0 1 44 0z" fill="#118ab2"/>',
    triU: '<polygon points="32,8 56,52 8,52" fill="#ef476f"/>',
    triD: '<polygon points="8,12 56,12 32,56" fill="#ef476f"/>',
    triL: '<polygon points="52,8 52,56 8,32" fill="#ef476f"/>',
    triR: '<polygon points="12,8 12,56 56,32" fill="#ef476f"/>',
    square: '<rect x="12" y="12" width="40" height="40" rx="4" fill="#06d6a0"/>',
    diamond: '<polygon points="32,6 58,32 32,58 6,32" fill="#8338ec"/>',
    circle: '<circle cx="32" cy="32" r="22" fill="#ffb703"/>',
    circPlus: '<circle cx="32" cy="32" r="22" fill="#fff" stroke="#118ab2" stroke-width="4"/><path d="M32 18v28M18 32h28" stroke="#118ab2" stroke-width="5" stroke-linecap="round"/>',
    circX: '<circle cx="32" cy="32" r="22" fill="#fff" stroke="#ef476f" stroke-width="4"/><path d="M22 22l20 20M42 22L22 42" stroke="#ef476f" stroke-width="5" stroke-linecap="round"/>',
    sqPlus: '<rect x="10" y="10" width="44" height="44" rx="6" fill="#fff" stroke="#06d6a0" stroke-width="4"/><path d="M32 18v28M18 32h28" stroke="#06d6a0" stroke-width="5" stroke-linecap="round"/>',
    sqX: '<rect x="10" y="10" width="44" height="44" rx="6" fill="#fff" stroke="#fb8500" stroke-width="4"/><path d="M22 22l20 20M42 22L22 42" stroke="#fb8500" stroke-width="5" stroke-linecap="round"/>',
    cap: '<path d="M12 40c0-14 8-24 20-24s20 10 20 24" fill="none" stroke="#8338ec" stroke-width="6" stroke-linecap="round"/>',
    cup: '<path d="M12 24c0 14 8 24 20 24s20-10 20-24" fill="none" stroke="#118ab2" stroke-width="6" stroke-linecap="round"/>',
    subL: '<path d="M44 14H24c-10 0-16 8-16 18s6 18 16 18h20" fill="none" stroke="#2b2d42" stroke-width="6" stroke-linecap="round"/>',
    subR: '<path d="M20 14h20c10 0 16 8 16 18s-6 18-16 18H20" fill="none" stroke="#2b2d42" stroke-width="6" stroke-linecap="round"/>',
    spade: '<path d="M32 8c12 12 20 18 20 28 0 8-6 12-12 10 2 6 4 8 8 10H16c4-2 6-4 8-10-6 2-12-2-12-10 0-10 8-16 20-28z" fill="#2b2d42"/>',
    club: '<circle cx="32" cy="20" r="10" fill="#2b2d42"/><circle cx="20" cy="34" r="10" fill="#2b2d42"/><circle cx="44" cy="34" r="10" fill="#2b2d42"/><path d="M28 40h8l4 16H24z" fill="#2b2d42"/>',
    house: '<path d="M8 30L32 10l24 20v24H8z" fill="#ff7a59"/><rect x="26" y="36" width="12" height="18" fill="#fff4ef"/>'
  };

  var CODES = {
    tee: '<path d="M32 12v40M14 12h36" stroke="#118ab2" stroke-width="7" stroke-linecap="round"/>',
    wedge: '<path d="M12 48L32 14l20 34" fill="none" stroke="#ef476f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
    bullseye: '<circle cx="32" cy="32" r="22" fill="none" stroke="#8338ec" stroke-width="5"/><circle cx="32" cy="32" r="8" fill="#8338ec"/>',
    sqsupset: '<path d="M18 14h22c8 0 12 6 12 18s-4 18-12 18H18" fill="none" stroke="#06d6a0" stroke-width="7" stroke-linecap="round"/>',
    times: '<path d="M16 16l32 32M48 16L16 48" stroke="#fb8500" stroke-width="7" stroke-linecap="round"/>',
    cup: '<path d="M12 22c0 16 8 28 20 28s20-12 20-28" fill="none" stroke="#118ab2" stroke-width="7" stroke-linecap="round"/>',
    equals: '<path d="M12 24h40M12 40h40" stroke="#2b2d42" stroke-width="7" stroke-linecap="round"/>',
    diamond: '<polygon points="32,8 56,32 32,56 8,32" fill="none" stroke="#8338ec" stroke-width="6" stroke-linejoin="round"/>',
    cap: '<path d="M12 42c0-16 8-28 20-28s20 12 20 28" fill="none" stroke="#ef476f" stroke-width="7" stroke-linecap="round"/>'
  };

  function ui(name, cls) {
    var inner = UI[name];
    if (!inner) return '';
    return svg(inner, cls || 'icon');
  }
  function pic(id) {
    var inner = PICS[id];
    if (!inner) return '';
    return svg(inner, 'pic', PIC_NAMES[id] || id);
  }
  function glyph(id) {
    var inner = GLYPHS[id];
    if (!inner) return '';
    return svg(inner, 'glyph-svg');
  }
  function code(id) {
    var inner = CODES[id];
    if (!inner) return '';
    return svg(inner, 'code-svg');
  }

  var api = {
    ui: ui, pic: pic, glyph: glyph, code: code,
    UI: UI, PICS: PICS, GLYPHS: GLYPHS, CODES: CODES, PIC_NAMES: PIC_NAMES
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Icons = api;
})(typeof window !== 'undefined' ? window : this);
