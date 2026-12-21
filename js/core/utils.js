/* ============================================================================
   IceUtils — Archival Mineral Pigments, Polar Geometry, ISU What-If Engine,
   and Minimal Glass Tooltip
   ============================================================================ */
(function (global) {
  "use strict";

  var SKATER_ZH = {
    "HANYU Yuzuru": "羽生结弦",
    "UNO Shoma": "宇野昌磨",
    "FERNANDEZ Javier": "费尔南德兹",
    "JIN Boyang": "金博洋",
    "CHEN Nathan": "陈巍"
  };

  var SKATER_SHORT_ZH = {
    "HANYU Yuzuru": "羽生",
    "UNO Shoma": "宇野",
    "FERNANDEZ Javier": "费尔",
    "JIN Boyang": "金博洋",
    "CHEN Nathan": "陈巍"
  };

  var TIER_META = {
    quad: { key: "quad", zh: "四周跳层", shortZh: "四周跳" },
    triple: { key: "triple", zh: "三周半与三周跳层", shortZh: "3A与三周" },
    nonjump: { key: "nonjump", zh: "旋转与步法层", shortZh: "旋转步法" }
  };

  /* Restrained 4-pigment mineral color alchemy (ZERO neon!) */
  function getPalette(theme) {
    var t = theme || (global.IceState ? global.IceState.get().theme : "ivory");
    if (t === "velvet") {
      return {
        theme: "velvet",
        paper: "#131519",
        coreBg: "rgba(21, 24, 30, 0.92)",
        inkPrimary: "#ece8df",
        inkSecondary: "#a2a7b0",
        inkMuted: "#6c727d",
        hairline: "rgba(236, 232, 223, 0.11)",
        hairlineStrong: "rgba(236, 232, 223, 0.25)",
        chen: "#d47456",
        chenWash: "rgba(212, 116, 86, 0.16)",
        hanyu: "#68aeb4",
        hanyuWash: "rgba(104, 174, 180, 0.16)",
        uno: "#829bb8",
        fer: "#9097a2",
        jin: "#6da69b",
        field: "#505662",
        pos: "#63ada1",
        posDeep: "#448a7f",
        posSoft: "rgba(99, 173, 161, 0.22)",
        zero: "#7c838f",
        neg: "#a684bd",
        negDeep: "#85629e",
        negSoft: "rgba(166, 132, 189, 0.24)",
        gold: "#d4b26a",
        goldSoft: "rgba(212, 178, 106, 0.22)",
        bronze: "#7f9bb2",
        tierQuad: "#d47456",
        tierTriple: "#d4b26a",
        tierNonjump: "#63ada1",
        bvWash: "rgba(236, 232, 223, 0.065)",
        bvLine: "rgba(236, 232, 223, 0.18)"
      };
    }
    return {
      theme: "ivory",
      paper: "#f6f3ec",
      coreBg: "rgba(251, 250, 246, 0.92)",
      inkPrimary: "#1b2632",
      inkSecondary: "#536170",
      inkMuted: "#8b959e",
      hairline: "rgba(27, 38, 50, 0.11)",
      hairlineStrong: "rgba(27, 38, 50, 0.26)",
      chen: "#b84d2e",
      chenWash: "rgba(184, 77, 46, 0.13)",
      hanyu: "#267580",
      hanyuWash: "rgba(38, 117, 128, 0.13)",
      uno: "#5a7491",
      fer: "#7e8894",
      jin: "#4c8277",
      field: "#aba59b",
      pos: "#287a74",
      posDeep: "#1b5954",
      posSoft: "rgba(40, 122, 116, 0.20)",
      zero: "#8d969e",
      neg: "#7a528f",
      negDeep: "#5a386e",
      negSoft: "rgba(122, 82, 143, 0.20)",
      gold: "#ad8432",
      goldSoft: "rgba(173, 132, 50, 0.22)",
      bronze: "#5c7a91",
      tierQuad: "#b84d2e",
      tierTriple: "#ad8432",
      tierNonjump: "#287a74",
      bvWash: "rgba(27, 38, 50, 0.055)",
      bvLine: "rgba(27, 38, 50, 0.16)"
    };
  }

  function getSkaterColor(name, theme) {
    var p = getPalette(theme);
    if (name === "CHEN Nathan") return p.chen;
    if (name === "HANYU Yuzuru") return p.hanyu;
    if (name === "UNO Shoma") return p.uno;
    if (name === "FERNANDEZ Javier") return p.fer;
    if (name === "JIN Boyang") return p.jin;
    return p.field;
  }

  function getTierColor(tier, theme) {
    var p = getPalette(theme);
    if (tier === "quad") return p.tierQuad;
    if (tier === "triple") return p.tierTriple;
    return p.tierNonjump;
  }

  function getGradeColor(grade, theme) {
    var p = getPalette(theme);
    var d3 = global.d3;
    if (!d3) return p.zero;
    return d3
      .scaleLinear()
      .domain([-3, 0, 3])
      .range([p.neg, p.zero, p.pos])
      .clamp(true)(grade);
  }

  function getSkaterZh(name) {
    if (SKATER_ZH[name]) return SKATER_ZH[name];
    var data = global.SKATING_DATA;
    if (data && data.skaters) {
      var found = data.skaters.find(function (s) {
        return s.name === name;
      });
      if (found && found.nameZh) return found.nameZh;
    }
    return name || "";
  }

  function getSkaterShortZh(name) {
    return SKATER_SHORT_ZH[name] || getSkaterZh(name);
  }

  function getTierZh(tier) {
    return TIER_META[tier] ? TIER_META[tier].zh : "全部难度层";
  }

  function getTierShortZh(tier) {
    return TIER_META[tier] ? TIER_META[tier].shortZh : "全部";
  }

  function fmt2(v) {
    var n = Number(v);
    return isFinite(n) ? n.toFixed(2) : "0.00";
  }

  function fmtSigned(v) {
    var n = Number(v);
    if (!isFinite(n)) return "0.00";
    if (Math.abs(n) < 0.005) return "0.00";
    return (n > 0 ? "+" : "−") + Math.abs(n).toFixed(2);
  }

  function fmtGrade(g) {
    var n = Number(g);
    if (n > 0) return "+" + n;
    if (n < 0) return "−" + Math.abs(n);
    return "0";
  }

  function polar(cx, cy, r, angleRad) {
    return [cx + r * Math.sin(angleRad), cy - r * Math.cos(angleRad)];
  }

  function getTrimmedIndices(judges) {
    if (!judges || judges.length < 3) return { minIdx: -1, maxIdx: -1 };
    var minVal = Infinity;
    var maxVal = -Infinity;
    var minIdx = 0;
    var maxIdx = judges.length - 1;
    for (var i = 0; i < judges.length; i++) {
      if (judges[i] < minVal) {
        minVal = judges[i];
        minIdx = i;
      }
      if (judges[i] >= maxVal) {
        maxVal = judges[i];
        maxIdx = i;
      }
    }
    if (minIdx === maxIdx) {
      maxIdx = judges.length - 1;
      if (minIdx === maxIdx) minIdx = 0;
    }
    return { minIdx: minIdx, maxIdx: maxIdx };
  }

  /* Exact ISU 2017–2018 Communication 2089 What-If Evaluator */
  var COMBO_BV = { actual: 13.6, "2T": 14.9, "3T": 17.9 };
  var ACTUAL_GOE = [-4.0, -2.63, -3.0];

  function evaluateWhatIf(w) {
    var data = global.SKATING_DATA;
    var jumps = data && data.chenWhatIf ? data.chenWhatIf.jumps : [];
    var bv1 = COMBO_BV[w.combo] || 13.6;
    var deltaBv = +(bv1 - 13.6).toFixed(2);

    var gVals = [w.g1, w.g2, w.g3];
    var simGoes = [];
    var deltaGoe = 0;

    for (var i = 0; i < 3; i++) {
      var gv = gVals[i];
      var targetGoe;
      if (i === 0 && w.combo === "actual") {
        targetGoe = ACTUAL_GOE[0];
      } else if (gv === "actual") {
        targetGoe = ACTUAL_GOE[i];
      } else {
        var map = jumps[i] && jumps[i].goeByGrade ? jumps[i].goeByGrade : null;
        var key = String(gv);
        targetGoe = map && typeof map[key] === "number" ? map[key] : Number(gv);
      }
      simGoes.push(targetGoe);
      deltaGoe += targetGoe - ACTUAL_GOE[i];
    }
    deltaGoe = +deltaGoe.toFixed(2);

    var gain = +(deltaBv + deltaGoe).toFixed(2);
    var sp = +(82.27 + gain).toFixed(2);
    var total = +(297.35 + gain).toFixed(2);

    var rank = 1;
    var spRank = 1;
    if (data && data.skaters) {
      for (var k = 0; k < data.skaters.length; k++) {
        var sk = data.skaters[k];
        if (sk.name !== "CHEN Nathan") {
          if (sk.qualified && sk.totalScore > total + 0.0001) rank++;
          if (sk.sp && sk.sp.tss > sp + 0.0001) spRank++;
        }
      }
    }

    var medalZh =
      rank === 1
        ? "金牌区"
        : rank === 2
        ? "银牌区"
        : rank === 3
        ? "铜牌区"
        : "第 " + rank + " 名";

    return {
      combo: w.combo,
      bv1: bv1,
      deltaBv: deltaBv,
      deltaGoe: deltaGoe,
      gain: gain,
      sp: sp,
      spRank: spRank,
      fs: 215.08,
      total: total,
      rank: rank,
      medalZh: medalZh,
      byKey: {
        "chen-nathan:SP:1": {
          code: w.combo === "actual" ? "4Lz+COMBO" : "4Lz+" + w.combo,
          bv: bv1,
          goe: simGoes[0],
          score: +(bv1 + simGoes[0]).toFixed(2),
          modified: w.combo !== "actual"
        },
        "chen-nathan:SP:4": {
          code: "4T",
          bv: 11.33,
          goe: simGoes[1],
          score: +(11.33 + simGoes[1]).toFixed(2),
          modified: w.g2 !== "actual"
        },
        "chen-nathan:SP:5": {
          code: "3A",
          bv: 9.35,
          goe: simGoes[2],
          score: +(9.35 + simGoes[2]).toFixed(2),
          modified: w.g3 !== "actual"
        }
      }
    };
  }

  /* Minimal Archival Tooltip */
  var tipEl = null;

  function ensureTip() {
    if (!tipEl) tipEl = document.getElementById("ice-tooltip");
    return tipEl;
  }

  function positionTip(event) {
    var el = ensureTip();
    if (!el || !event) return;
    var pad = 16;
    var rect = el.getBoundingClientRect();
    var w = rect.width || 240;
    var h = rect.height || 140;
    var x = event.clientX + 18;
    var y = event.clientY - 14;
    if (x + w + pad > global.innerWidth) x = event.clientX - w - 18;
    if (y + h + pad > global.innerHeight) y = global.innerHeight - h - pad;
    if (y < 52) y = 52;
    if (x < pad) x = pad;
    el.style.left = x + "px";
    el.style.top = y + "px";
  }

  function showTooltip(html, event) {
    var el = ensureTip();
    if (!el) return;
    el.innerHTML = html;
    el.classList.add("is-visible");
    el.setAttribute("aria-hidden", "false");
    positionTip(event);
  }

  function moveTooltip(event) {
    positionTip(event);
  }

  function hideTooltip() {
    var el = ensureTip();
    if (!el) return;
    el.classList.remove("is-visible");
    el.setAttribute("aria-hidden", "true");
  }

  function buildElementTooltip(el, simOverride) {
    var pal = getPalette();
    var trim = getTrimmedIndices(el.judges);
    var goe = simOverride && simOverride.modified ? simOverride.goe : el.goe;
    var bv = simOverride && simOverride.modified ? simOverride.bv : el.bv;
    var score = simOverride && simOverride.modified ? simOverride.score : el.score;
    var code = simOverride && simOverride.modified ? simOverride.code : el.code;

    var judgesHtml = (el.judges || [])
      .map(function (g, idx) {
        var isTrim = idx === trim.minIdx || idx === trim.maxIdx;
        var col = getGradeColor(g);
        return (
          '<span class="tip-j' +
          (isTrim ? " is-trim" : "") +
          '" style="color:' +
          col +
          '">' +
          fmtGrade(g) +
          "</span>"
        );
      })
      .join("");

    var badgeText =
      simOverride && simOverride.modified
        ? "沙盘模拟"
        : el.unanimous
        ? "9/9 全票一致"
        : el.tierLabelZh;

    return (
      '<div class="tip-head">' +
      '<span class="tip-title" style="color:' +
      getSkaterColor(el.skaterName) +
      '">' +
      el.skaterNameZh +
      " · " +
      el.stage +
      " #" +
      el.order +
      " " +
      code +
      "</span>" +
      '<span class="tip-badge">' +
      badgeText +
      "</span></div>" +
      '<div class="tip-row"><span>难度层</span><strong>' +
      el.tierLabelZh +
      (el.bonus ? " · 1.1×" : "") +
      "</strong></div>" +
      '<div class="tip-row"><span>基础分 BV</span><strong>' +
      fmt2(bv) +
      "</strong></div>" +
      '<div class="tip-row"><span>执行分 GOE</span><strong style="color:' +
      (goe > 0 ? pal.pos : goe < 0 ? pal.neg : pal.inkPrimary) +
      '">' +
      fmtSigned(goe) +
      "</strong></div>" +
      '<div class="tip-row"><span>动作总分</span><strong>' +
      fmt2(score) +
      "</strong></div>" +
      '<div class="tip-judges">' +
      judgesHtml +
      "</div>" +
      '<div class="tip-foot">J1–J9 原始打分（删除线为 ISU 剔除极值，极差 ' +
      el.judgeSpread +
      "）</div>"
    );
  }

  function prefersReducedMotion() {
    return (
      typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  global.IceUtils = {
    TIER_META: TIER_META,
    getPalette: getPalette,
    getSkaterColor: getSkaterColor,
    getTierColor: getTierColor,
    getGradeColor: getGradeColor,
    getSkaterZh: getSkaterZh,
    getSkaterShortZh: getSkaterShortZh,
    getTierZh: getTierZh,
    getTierShortZh: getTierShortZh,
    fmt2: fmt2,
    fmtSigned: fmtSigned,
    fmtGrade: fmtGrade,
    polar: polar,
    getTrimmedIndices: getTrimmedIndices,
    evaluateWhatIf: evaluateWhatIf,
    showTooltip: showTooltip,
    moveTooltip: moveTooltip,
    hideTooltip: hideTooltip,
    buildElementTooltip: buildElementTooltip,
    prefersReducedMotion: prefersReducedMotion
  };
})(window);
