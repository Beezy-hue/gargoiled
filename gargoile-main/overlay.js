/**
 * Gargoil Spreadsheet Camouflage Overlay
 * ----------------------------------------
 * Drop-in SVG that sits on top of the page looking like Google Sheets.
 * pointer-events: none on everything — clicks, keyboard, scroll all pass
 * straight through to the arcade underneath.
 *
 * HOW TO USE:
 *   Add this ONE line just before </body> in your index.html:
 *   <script src="overlay.js"></script>
 */

(function () {
  'use strict';

  /* ── Config ──────────────────────────────────────────────────── */
  const CFG = {
    /** Opacity of the whole overlay (0 = totally invisible, 1 = fully opaque).
     *  0.55 gives a very convincing spreadsheet look while the arcade
     *  shows through clearly. Raise/lower to taste. */
    opacity: 0.58,

    /** Column width (px) used for the cell grid + header letters. */
    colW: 100,

    /** Row height (px) used for the cell grid + row numbers. */
    rowH: 26,

    /** How many column letters and row numbers to render. */
    cols: 18,
    rows: 38,

    /** Left gutter (row-number column) width in px. */
    gutterW: 52,

    /** Top chrome height: menu + ribbon + formula bar + col-header. */
    chromeH: 110,

    /** Tab bar height. */
    tabH: 24,

    /** Colours — keep these light; the arcade is dark-ish underneath. */
    bgChrome:  'rgba(249,251,253,0.88)',
    bgGutter:  'rgba(242,245,250,0.82)',
    bgGrid:    'rgba(255,255,255,0.72)',
    lineColor: 'rgba(180,200,218,0.55)',
    textMuted: 'rgba( 80,110,140,0.75)',
    textFaint: 'rgba(100,130,158,0.55)',
    accentTab: '#1a73e8',

    /** Sheet tab labels. */
    tabs: ['Homework 4', 'Notes', 'Sheet3'],

    /** Column header letters. */
    letters: 'ABCDEFGHIJKLMNOPQR'.split(''),

    /** Fake formula-bar content — cycles randomly per page load. */
    formulas: [
      '=AVERAGE(B2:B14)',
      '=SUM(C3:C20)',
      '=B5*$C$2',
      '=COUNTIF(A:A,"Pass")',
      '=IF(D4>90,"A","B")',
      '=VLOOKUP(A3,Table1,2,0)',
      '=MAX(B2:B30)-MIN(B2:B30)',
    ],

    /** Fake cell-name box label — cycles per page load. */
    cellNames: ['B12','A3','C7','D15','B4','E9','F2'],
  };

  /* ── Helpers ─────────────────────────────────────────────────── */
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function svgEl(tag, attrs, text) {
    const NS = 'http://www.w3.org/2000/svg';
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v);
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /* ── Build SVG ───────────────────────────────────────────────── */
  function buildOverlay() {
    const { opacity, colW, rowH, cols, rows,
            gutterW, chromeH, tabH,
            bgChrome, bgGutter, bgGrid, lineColor,
            textMuted, textFaint, accentTab,
            tabs, letters, formulas, cellNames } = CFG;

    const vw  = Math.max(window.innerWidth,  1440);
    const vh  = Math.max(window.innerHeight, 900);
    const gridTop  = chromeH;
    const gridLeft = gutterW;

    const svg = svgEl('svg', {
      id:               'gargoilCamoOverlay',
      xmlns:            'http://www.w3.org/2000/svg',
      'aria-hidden':    'true',
      viewBox:          `0 0 ${vw} ${vh}`,
      preserveAspectRatio: 'xMidYMid slice',
      style: [
        'position:fixed',
        'inset:0',
        `width:100vw`,
        `height:100vh`,
        `z-index:999997`,
        'pointer-events:none',
        'overflow:hidden',
        `opacity:${opacity}`,
      ].join(';'),
    });

    /* ── <defs> ─────────────────────────────────────────── */
    const defs = svgEl('defs');

    /* Cell-grid pattern */
    const pat = svgEl('pattern', {
      id: 'gcCellGrid', x: gridLeft, y: gridTop,
      width: colW, height: rowH,
      patternUnits: 'userSpaceOnUse',
    });
    pat.appendChild(svgEl('rect', {
      width: colW, height: rowH,
      fill: bgGrid,
      stroke: lineColor, 'stroke-width': '0.55',
    }));
    defs.appendChild(pat);

    svg.appendChild(defs);

    /* ── Full backdrop ──────────────────────────────────── */
    svg.appendChild(svgEl('rect', {
      x: 0, y: 0, width: '100%', height: '100%',
      fill: bgGrid,
    }));

    /* ── Cell area ──────────────────────────────────────── */
    svg.appendChild(svgEl('rect', {
      x: gridLeft, y: gridTop,
      width: vw - gridLeft, height: vh - gridTop,
      fill: 'url(#gcCellGrid)',
    }));

    /* ── Top chrome (menu + ribbon bar) ─────────────────── */
    /* 1 — very top: app chrome bar */
    const menuBarH = 36;
    svg.appendChild(svgEl('rect', {
      x: 0, y: 0, width: '100%', height: menuBarH,
      fill: bgChrome,
      stroke: lineColor, 'stroke-width': '0.4',
    }));

    /* App icon placeholder circle */
    svg.appendChild(svgEl('circle', {
      cx: 16, cy: menuBarH / 2, r: 7,
      fill: '#0f9d58',
    }));

    /* File name text */
    svg.appendChild(svgEl('text', {
      x: 30, y: 23,
      'font-family': 'Arial,sans-serif',
      'font-size': '14',
      'font-weight': '600',
      fill: textMuted,
    }, 'Homework Assignment 4 ☆'));

    /* Top-right fake buttons */
    ['Share', 'Comments', '⋮'].forEach((label, i) => {
      svg.appendChild(svgEl('text', {
        x: vw - 120 + i * 42, y: 23,
        'font-family': 'Arial,sans-serif',
        'font-size': '12',
        fill: textFaint,
        'text-anchor': 'middle',
      }, label));
    });

    /* 2 — toolbar / ribbon */
    const tbY = menuBarH;
    const tbH = 34;
    svg.appendChild(svgEl('rect', {
      x: 0, y: tbY, width: '100%', height: tbH,
      fill: bgChrome,
      stroke: lineColor, 'stroke-width': '0.35',
    }));

    /* Toolbar icons (tiny rectangles as placeholders) */
    const tbIcons = ['↩', 'B', 'I', 'U', '≡', '◼', '%', ',', '$', '↑↓'];
    tbIcons.forEach((icon, i) => {
      svg.appendChild(svgEl('text', {
        x: 18 + i * 30, y: tbY + 22,
        'font-family': 'Arial,sans-serif',
        'font-size': '13',
        'font-weight': icon === 'B' ? '800' : '400',
        fill: textFaint,
        'text-anchor': 'middle',
      }, icon));
    });

    /* 3 — formula bar */
    const fbY = tbY + tbH;
    const fbH = 26;
    svg.appendChild(svgEl('rect', {
      x: 0, y: fbY, width: '100%', height: fbH,
      fill: bgChrome,
      stroke: lineColor, 'stroke-width': '0.3',
    }));

    /* Name box */
    const cellName = pick(cellNames);
    svg.appendChild(svgEl('rect', {
      x: 4, y: fbY + 3, width: 60, height: 20, rx: 2,
      fill: bgGrid,
      stroke: lineColor, 'stroke-width': '0.5',
    }));
    svg.appendChild(svgEl('text', {
      x: 34, y: fbY + 17,
      'font-family': 'Arial,monospace',
      'font-size': '12',
      fill: textMuted,
      'text-anchor': 'middle',
    }, cellName));

    /* Separator pipe */
    svg.appendChild(svgEl('line', {
      x1: 68, y1: fbY + 3, x2: 68, y2: fbY + fbH - 3,
      stroke: lineColor, 'stroke-width': '0.6',
    }));

    /* fx label */
    svg.appendChild(svgEl('text', {
      x: 80, y: fbY + 17,
      'font-family': 'Arial,sans-serif',
      'font-size': '12',
      'font-style': 'italic',
      fill: textFaint,
    }, 'fx'));

    /* Formula content */
    svg.appendChild(svgEl('text', {
      x: 100, y: fbY + 17,
      'font-family': 'Arial,monospace',
      'font-size': '12',
      fill: textMuted,
    }, pick(formulas)));

    /* 4 — column header row */
    const chY = fbY + fbH;
    const chH = rowH;
    svg.appendChild(svgEl('rect', {
      x: 0, y: chY, width: '100%', height: chH,
      fill: bgGutter,
      stroke: lineColor, 'stroke-width': '0.45',
    }));

    /* "Row-number gutter" top-left corner cell */
    svg.appendChild(svgEl('rect', {
      x: 0, y: chY, width: gutterW, height: chH,
      fill: bgGutter,
      stroke: lineColor, 'stroke-width': '0.45',
    }));

    /* Column letters */
    for (let c = 0; c < cols && c < letters.length; c++) {
      const cx = gridLeft + c * colW + colW / 2;
      svg.appendChild(svgEl('text', {
        x: cx, y: chY + chH * 0.67,
        'font-family': 'Arial,sans-serif',
        'font-size': '11',
        'font-weight': '600',
        fill: textMuted,
        'text-anchor': 'middle',
      }, letters[c]));

      /* Column dividers */
      svg.appendChild(svgEl('line', {
        x1: gridLeft + c * colW, y1: chY,
        x2: gridLeft + c * colW, y2: vh,
        stroke: lineColor, 'stroke-width': '0.5',
      }));
    }

    /* ── Row gutter ─────────────────────────────────────── */
    svg.appendChild(svgEl('rect', {
      x: 0, y: gridTop, width: gutterW, height: vh - gridTop,
      fill: bgGutter,
    }));
    svg.appendChild(svgEl('line', {
      x1: gutterW, y1: gridTop, x2: gutterW, y2: vh,
      stroke: lineColor, 'stroke-width': '0.7',
    }));

    /* Row numbers + horizontal lines */
    for (let r = 0; r < rows; r++) {
      const ry = gridTop + r * rowH;

      /* Horizontal grid line */
      svg.appendChild(svgEl('line', {
        x1: 0, y1: ry, x2: vw, y2: ry,
        stroke: lineColor, 'stroke-width': '0.45',
      }));

      /* Row number text */
      svg.appendChild(svgEl('text', {
        x: gutterW / 2, y: ry + rowH * 0.67,
        'font-family': 'Arial,sans-serif',
        'font-size': '10',
        fill: textFaint,
        'text-anchor': 'middle',
      }, String(r + 1)));
    }

    /* ── Fake cell content — scattered data that looks like homework ── */
    const sampleData = [
      /* [col_idx, row_idx, text] */
      [0, 0, 'Problem'],    [1, 0, 'Work shown'],  [2, 0, 'Answer'],
      [0, 1, '8x + 4 = 36'],[1, 1, 'x = 4'],       [2, 1, '✓'],
      [0, 2, '12 ÷ 3 + 7'], [1, 2, '4 + 7'],        [2, 2, '11'],
      [0, 3, 'Area 9×6'],   [1, 3, '54 sq units'],  [2, 3, '✓'],
      [0, 4, 'Slope'],      [1, 4, 'rise ÷ run'],   [2, 4, '0.75'],
      [0, 6, 'Quiz avg'],   [1, 6, '=AVERAGE(C2:C5)'],
      [3, 1, '92'],  [3, 2, '88'], [3, 3, '95'], [3, 4, '79'],
      [3, 0, 'Score'],
      [4, 0, 'Grade'], [4, 1, 'A'], [4, 2, 'B+'], [4, 3, 'A'], [4, 4, 'C+'],
    ];

    for (const [c, r, txt] of sampleData) {
      svg.appendChild(svgEl('text', {
        x: gridLeft + c * colW + 5,
        y: gridTop + r * rowH + rowH * 0.68,
        'font-family': 'Arial,sans-serif',
        'font-size': '11',
        fill: textMuted,
        'clip-path': `inset(0 0 0 0)`,
      }, txt));
    }

    /* Highlight a "selected" cell range to look active */
    const selC = 1, selR = 0, selCols = 2, selRows = 5;
    svg.appendChild(svgEl('rect', {
      x: gridLeft + selC * colW,
      y: gridTop + selR * rowH,
      width: selCols * colW,
      height: selRows * rowH,
      fill: 'rgba(26,115,232,0.06)',
      stroke: '#1a73e8',
      'stroke-width': '1.2',
    }));

    /* ── Tab bar ────────────────────────────────────────── */
    const tabBarY = vh - tabH;
    svg.appendChild(svgEl('rect', {
      x: 0, y: tabBarY, width: '100%', height: tabH,
      fill: bgChrome,
      stroke: lineColor, 'stroke-width': '0.4',
    }));

    let tabX = 0;
    tabs.forEach((label, i) => {
      const tw = label.length * 7.5 + 28;
      svg.appendChild(svgEl('rect', {
        x: tabX, y: tabBarY, width: tw, height: tabH,
        fill: i === 0 ? bgGrid : bgGutter,
        stroke: lineColor, 'stroke-width': '0.4',
        rx: i === 0 ? '0 0 0 0' : '0',
      }));
      if (i === 0) {
        /* Active tab accent line */
        svg.appendChild(svgEl('rect', {
          x: tabX, y: tabBarY, width: tw, height: 2,
          fill: accentTab,
        }));
      }
      svg.appendChild(svgEl('text', {
        x: tabX + tw / 2, y: tabBarY + 16,
        'font-family': 'Arial,sans-serif',
        'font-size': '11',
        'font-weight': i === 0 ? '700' : '400',
        fill: i === 0 ? accentTab : textFaint,
        'text-anchor': 'middle',
      }, label));
      tabX += tw;
    });

    return svg;
  }

  /* ── Inject & manage ─────────────────────────────────────────── */
  function inject() {
    const existing = document.getElementById('gargoilCamoOverlay');
    if (existing) existing.remove();
    document.body.appendChild(buildOverlay());
  }

  /* Show only when NOT in calculator-cloaked mode */
  function syncVisibility() {
    const el = document.getElementById('gargoilCamoOverlay');
    if (!el) return;
    const cloaked = document.body.classList.contains('cloaked');
    el.style.display = cloaked ? 'none' : '';
  }

  /* Watch for body class changes (cloaked ↔ uncloaked) */
  function watchCloakState() {
    const obs = new MutationObserver(syncVisibility);
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  /* Rebuild on resize so the grid always fills the viewport */
  let resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(inject, 200);
  });

  /* ── Init ────────────────────────────────────────────────────── */
  function init() {
    inject();
    syncVisibility();
    watchCloakState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* Expose for debugging / toggling from the console:
       gargoilCamo.hide()
       gargoilCamo.show()
       gargoilCamo.setOpacity(0.3)
  */
  window.gargoilCamo = {
    hide() {
      const el = document.getElementById('gargoilCamoOverlay');
      if (el) el.style.display = 'none';
    },
    show() {
      const el = document.getElementById('gargoilCamoOverlay');
      if (el) el.style.display = '';
      else inject();
    },
    setOpacity(v) {
      CFG.opacity = v;
      inject();
      syncVisibility();
    },
    rebuild: inject,
  };
})();
