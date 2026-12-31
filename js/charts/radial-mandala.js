/* ============================================================================
   RadialMandala — Federica Fragapane Botanical Ice-Feather Centerpiece
   100% Pure D3.js v7 Organic Cubic-Bézier Geometry:
   - Airy Serif Medallion Core + 24h SP↔FS Silk Redemption Chords
   - Inner Ring: Delicate Difficulty-Tier Botanical Arcs + Layered BV Petals
   - Main Blossom: Layered Organic Cubic-Bézier Ice-Feathers (Outward Celadon
     Feathers for +GOE, Inward Drooping Wisteria Petals for -GOE, Antique-Gold
     Bloom for What-If, Flowing Teal-Ink Hanyu Silhouette)
   - Outer Ring: Fine Botanical Stamens Carrying 9-Judge Stardust Pearls +
     Silk Consensus Wave + Unanimous Gold Starlets
   - Bottom: Copperplate 5-Line Musical-Staff 9-Judge Pitch Ribbon
   ============================================================================ */
(function (global) {
  "use strict";

  var CX = 800;
  var CY = 456;

  var R_CORE = 72;
  var R_TIER_IN = 80;
  var R_TIER_OUT = 86;
  var R_BV_IN = 92;
  var R_BV_MAX = 140;
  var R_BLOOM_BASE = 166;
  var R_POS_MAX = 248;
  var R_NEG_MIN = 102;
  var R_STAMEN_IN = 252;
  var R_STAMEN_STEP = 5.0; // 9 pearls: 252 .. 292
  var R_LABEL = 307;
  var R_HALO = 326;

  var TIER_ORDER = { quad: 0, triple: 1, nonjump: 2 };
  var layer = null;

  function sortElements(list, sortMode) {
    var arr = list.slice();
    if (sortMode === "tier") {
      arr.sort(function (a, b) {
        var ta = TIER_ORDER[a.tier] !== undefined ? TIER_ORDER[a.tier] : 9;
        var tb = TIER_ORDER[b.tier] !== undefined ? TIER_ORDER[b.tier] : 9;
        if (ta !== tb) return ta - tb;
        return a.order - b.order;
      });
    } else {
      arr.sort(function (a, b) {
        return a.order - b.order;
      });
    }
    return arr;
  }

  function layoutHemisphere(elements, side) {
    var n = elements.length;
    if (!n) return [];
    var startMag = 0.23;
    var endMag = Math.PI - 0.23;
    var span = endMag - startMag;
    var step = span / n;
    var pad = Math.min(0.018, step * 0.11);

    return elements.map(function (el, idx) {
      var a0Mag = startMag + idx * step + pad;
      var a1Mag = startMag + (idx + 1) * step - pad;
      var midMag = (a0Mag + a1Mag) / 2;
      if (side === "left") {
        return {
          el: el,
          side: "left",
          startAngle: -a1Mag,
          endAngle: -a0Mag,
          midAngle: -midMag,
          halfSpan: (a1Mag - a0Mag) / 2
        };
      }
      return {
        el: el,
        side: "right",
        startAngle: a0Mag,
        endAngle: a1Mag,
        midAngle: midMag,
        halfSpan: (a1Mag - a0Mag) / 2
      };
    });
  }

  /* Sculptural Organic Cubic-Bézier Botanical-Ice Feather Path
     Produces a lush, graceful, slightly curving calligraphic feather (NOT a sawtooth triangle!) */
  function buildOrganicFeather(midAngle, halfSpan, rBase, rTip, swaySign, widthScale) {
    var U = global.IceUtils;
    var len = rTip - rBase;
    var wAng = Math.min(halfSpan * 0.92, 0.115) * (widthScale || 1);
    var tipSway = swaySign * Math.min(0.036, Math.abs(len) * 0.00042);

    var pBase = U.polar(CX, CY, rBase, midAngle);
    var pTip = U.polar(CX, CY, rTip, midAngle + tipSway);

    var c1L = U.polar(CX, CY, rBase + len * 0.34, midAngle - wAng * 1.15);
    var c2L = U.polar(CX, CY, rBase + len * 0.76, midAngle - wAng * 0.42 + tipSway * 0.6);

    var c1R = U.polar(CX, CY, rBase + len * 0.74, midAngle + wAng * 0.46 + tipSway * 0.6);
    var c2R = U.polar(CX, CY, rBase + len * 0.32, midAngle + wAng * 0.96);

    var cMid = U.polar(CX, CY, rBase + len * 0.52, midAngle + tipSway * 0.32);

    var outerD =
      "M " + pBase[0].toFixed(1) + "," + pBase[1].toFixed(1) +
      " C " + c1L[0].toFixed(1) + "," + c1L[1].toFixed(1) +
      " " + c2L[0].toFixed(1) + "," + c2L[1].toFixed(1) +
      " " + pTip[0].toFixed(1) + "," + pTip[1].toFixed(1) +
      " C " + c1R[0].toFixed(1) + "," + c1R[1].toFixed(1) +
      " " + c2R[0].toFixed(1) + "," + c2R[1].toFixed(1) +
      " " + pBase[0].toFixed(1) + "," + pBase[1].toFixed(1) + " Z";

    var ribD =
      "M " + pBase[0].toFixed(1) + "," + pBase[1].toFixed(1) +
      " Q " + cMid[0].toFixed(1) + "," + cMid[1].toFixed(1) +
      " " + pTip[0].toFixed(1) + "," + pTip[1].toFixed(1);

    return { d: outerD, rib: ribD, tip: pTip, base: pBase };
  }

  /* Delicate translucent BV inner petal leaf */
  function buildBvLeaf(midAngle, halfSpan, rBase, rOut) {
    var U = global.IceUtils;
    var len = rOut - rBase;
    var w = Math.min(halfSpan * 0.84, 0.088);
    var p0 = U.polar(CX, CY, rBase, midAngle);
    var p1 = U.polar(CX, CY, rOut, midAngle);
    var cL = U.polar(CX, CY, rBase + len * 0.58, midAngle - w);
    var cR = U.polar(CX, CY, rBase + len * 0.58, midAngle + w);
    return (
      "M " + p0[0].toFixed(1) + "," + p0[1].toFixed(1) +
      " Q " + cL[0].toFixed(1) + "," + cL[1].toFixed(1) +
      " " + p1[0].toFixed(1) + "," + p1[1].toFixed(1) +
      " Q " + cR[0].toFixed(1) + "," + cR[1].toFixed(1) +
      " " + p0[0].toFixed(1) + "," + p0[1].toFixed(1) + " Z"
    );
  }

  function init(svgLayer) {
    layer = svgLayer;
    render();
  }

  function render() {
    if (!layer || !global.d3 || !global.SKATING_DATA) return;
    var d3 = global.d3;
    var data = global.SKATING_DATA;
    var st = global.IceState.get();
    var U = global.IceUtils;
    var pal = U.getPalette(st.theme);

    var activeName =
      st.hoveredAthlete && data.top5[st.hoveredAthlete]
        ? st.hoveredAthlete
        : data.top5[st.selectedAthlete]
        ? st.selectedAthlete
        : "CHEN Nathan";

    var skater = data.top5[activeName];
    var skaterSummary = data.skaters.find(function (s) {
      return s.name === activeName;
    });
    var isChen = activeName === "CHEN Nathan";
    var whatIfEval = isChen ? U.evaluateWhatIf(st.whatIf) : null;
    var whatIfActive = isChen && global.IceState.isWhatIfModified();

    var spEls = sortElements(skater.elements.SP || [], st.sortMode);
    var fsEls = sortElements(skater.elements.FS || [], st.sortMode);
    var spSlots = layoutHemisphere(spEls, "left");
    var fsSlots = layoutHemisphere(fsEls, "right");
    var allSlots = spSlots.concat(fsSlots);

    // Publish exact polar anchor coordinates cleanly outside labels to IceFilaments
    var anchorMap = {};
    allSlots.forEach(function (slot) {
      var pt = U.polar(CX, CY, R_HALO + 8, slot.midAngle);
      anchorMap[slot.el.key] = {
        x: pt[0] * .9 + 80,
        y: pt[1] * .9 + 45.6,
        angle: slot.midAngle,
        tier: slot.el.tier,
        stage: slot.el.stage
      };
    });
    if (global.IceFilaments) {
      global.IceFilaments.setElementAnchors(anchorMap);
    }

    layer.selectAll("*").remove();

    var root = layer.append("g").attr("class", "mandala-root");

    /* ---------------- 1. Fine Copperplate Botanical Guide Circles ---------------- */
    var guides = root.append("g").attr("class", "mandala-guides");

    // Soft warm botanical blush inside the bloom baseline (adds painterly depth on archival paper)
    guides
      .append("circle")
      .attr("cx", CX)
      .attr("cy", CY)
      .attr("r", R_BLOOM_BASE)
      .attr("fill", pal.theme === "ivory" ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.015)")
      .attr("stroke", pal.hairlineStrong)
      .attr("stroke-width", 0.85);

    // Subtle concentric engraved rings (+3 bloom rim, -4 fracture rim, outer stamen circle)
    [R_NEG_MIN, R_POS_MAX, R_STAMEN_IN + 8 * R_STAMEN_STEP].forEach(function (r, idx) {
      guides
        .append("circle")
        .attr("cx", CX)
        .attr("cy", CY)
        .attr("r", r)
        .attr("fill", "none")
        .attr("stroke", pal.hairline)
        .attr("stroke-width", idx === 2 ? 0.6 : 0.55)
        .attr("stroke-dasharray", idx < 2 ? "2 5" : "none");
    });

    // Delicate 12-o'clock & 6-o'clock meridian hairlines separating SP (left) vs FS (right)
    [0, Math.PI].forEach(function (ang) {
      var a = U.polar(CX, CY, R_CORE + 6, ang);
      var b = U.polar(CX, CY, R_HALO + 2, ang);
      guides
        .append("line")
        .attr("x1", a[0])
        .attr("y1", a[1])
        .attr("x2", b[0])
        .attr("y2", b[1])
        .attr("stroke", pal.hairlineStrong)
        .attr("stroke-width", 0.7)
        .attr("stroke-dasharray", "2 4");
    });

    // Micro GOE scale marks at 12 o'clock
    [
      { r: R_POS_MAX, t: "+3.0" },
      { r: R_BLOOM_BASE, t: "0" },
      { r: R_NEG_MIN, t: "−4.0" }
    ].forEach(function (m) {
      guides
        .append("text")
        .attr("x", CX)
        .attr("y", CY - m.r + 3)
        .attr("text-anchor", "middle")
        .attr("class", "svg-mono")
        .attr("font-size", "8px")
        .attr("fill", pal.inkMuted)
        .text(m.t);
    });

    // Editorial Serif Hemisphere Headers above the Ice-Flower
    var spDisp = whatIfActive ? whatIfEval.sp : skaterSummary.sp.tss;
    var spRankDisp = whatIfActive ? whatIfEval.spRank : skaterSummary.sp.rank;

    guides
      .append("text")
      .attr("x", CX - 20)
      .attr("y", 96)
      .attr("text-anchor", "end")
      .attr("class", "svg-serif")
      .attr("font-size", "13px")
      .attr("font-weight", "700")
      .attr("fill", st.stage === "FS" ? pal.inkMuted : pal.inkPrimary)
      .style("cursor", "pointer")
      .text("短节目 SP · " + U.fmt2(spDisp) + " (#" + spRankDisp + ")")
      .on("click", function () {
        global.IceState.setStage(st.stage === "SP" ? "all" : "SP", "mandala");
      });

    guides
      .append("text")
      .attr("x", CX + 20)
      .attr("y", 96)
      .attr("text-anchor", "start")
      .attr("class", "svg-serif")
      .attr("font-size", "13px")
      .attr("font-weight", "700")
      .attr("fill", st.stage === "SP" ? pal.inkMuted : pal.inkPrimary)
      .style("cursor", "pointer")
      .text("自由滑 FS · " + U.fmt2(skaterSummary.fs.tss) + " (#" + skaterSummary.fs.rank + ")")
      .on("click", function () {
        global.IceState.setStage(st.stage === "FS" ? "all" : "FS", "mandala");
      });

    guides
      .append("text")
      .attr("x", CX)
      .attr("y", 75)
      .attr("text-anchor", "middle")
      .attr("class", "plate-kicker")
      .attr("class","reading-key").attr("y",61).text("每片冰羽代表一个动作　绿色向外加分 · 紫色向内减分　外围圆点代表裁判评分");

    /* ---------------- 2. Inner 24-Hour Quad Redemption Silk Chords ---------------- */
    var chordG = root.append("g").attr("class", "mandala-chords");
    var spQuads = spSlots.filter(function (s) {
      return s.el.tier === "quad";
    });
    var fsQuads = fsSlots.filter(function (s) {
      return s.el.tier === "quad";
    });
    spQuads.forEach(function (sq) {
      var p1 = U.polar(CX, CY, R_TIER_IN - 2, sq.midAngle);
      fsQuads.forEach(function (fq) {
        var p2 = U.polar(CX, CY, R_TIER_IN - 2, fq.midAngle);
        var activeTier = st.tier === "all" || st.tier === "quad";
        chordG
          .append("path")
          .attr(
            "d",
            "M " + p1[0].toFixed(1) + "," + p1[1].toFixed(1) +
            " Q " + CX + "," + (CY - 12) + " " + p2[0].toFixed(1) + "," + p2[1].toFixed(1)
          )
          .attr("fill", "none")
          .attr("stroke", whatIfActive ? pal.gold : pal.chen)
          .attr("stroke-width", activeTier ? 0.75 : 0.4)
          .attr("opacity", activeTier ? 0.26 : 0.06);
      });
    });

    /* ---------------- 3. Inner Difficulty-Tier Fine Botanical Arcs ---------------- */
    var tierG = root.append("g").attr("class", "mandala-tiers");
    var tierArcGen = d3.arc().innerRadius(R_TIER_IN).outerRadius(R_TIER_OUT).cornerRadius(3);

    function drawTierArcs(slots, stageKey) {
      var groups = [];
      slots.forEach(function (s) {
        var last = groups[groups.length - 1];
        if (last && last.tier === s.el.tier) {
          last.startAngle = Math.min(last.startAngle, s.startAngle);
          last.endAngle = Math.max(last.endAngle, s.endAngle);
        } else {
          groups.push({
            tier: s.el.tier,
            stage: stageKey,
            startAngle: s.startAngle,
            endAngle: s.endAngle
          });
        }
      });

      groups.forEach(function (grp) {
        var isMatch =
          (st.tier === "all" || st.tier === grp.tier) &&
          (st.stage === "all" || st.stage === grp.stage);
        var col = U.getTierColor(grp.tier, st.theme);

        tierG
          .append("path")
          .attr("transform", "translate(" + CX + "," + CY + ")")
          .attr("d", tierArcGen({ startAngle: grp.startAngle, endAngle: grp.endAngle }))
          .attr("fill", col)
          .attr("fill-opacity", isMatch ? (st.tier === grp.tier ? 0.9 : 0.65) : 0.14)
          .style("cursor", "pointer")
          .on("mouseenter", function (event) {
            global.IceState.setActiveWing("mandala", "mandala");
            var ts = skater.tierSummary[grp.stage][grp.tier];
            U.showTooltip(
              '<div class="tip-head"><span class="tip-title" style="color:' + col + '">' +
                skater.nameZh + " · " + grp.stage + " " + U.getTierZh(grp.tier) +
                '</span></div><div class="tip-row"><span>动作数</span><strong>' +
                ts.count + " (" + ts.posCount + "正 / " + ts.negCount + "负)</strong></div>" +
                '<div class="tip-row"><span>基础分 BV</span><strong>' + U.fmt2(ts.bv) + "</strong></div>" +
                '<div class="tip-row"><span>执行分 GOE</span><strong>' + U.fmtSigned(ts.goe) + "</strong></div>" +
                '<div class="tip-foot">点击锁定此难度层</div>',
              event
            );
          })
          .on("mousemove", function (event) { U.moveTooltip(event); })
          .on("mouseleave", function () {
            global.IceState.setActiveWing(null, "mandala");
            U.hideTooltip();
          })
          .on("click", function () {
            global.IceState.setTier(grp.tier, "mandala");
          });
      });
    }

    drawTierArcs(spSlots, "SP");
    drawTierArcs(fsSlots, "FS");

    /* ---------------- 4. Hanyu Benchmark Flowing Ink Silhouette ---------------- */
    var posScale = d3.scaleLinear().domain([0, 3.0]).range([R_BLOOM_BASE, R_POS_MAX]).clamp(true);
    var negScale = d3.scaleLinear().domain([0, 4.0]).range([R_BLOOM_BASE, R_NEG_MIN]).clamp(true);

    if (st.overlayHanyu && activeName !== "HANYU Yuzuru" && data.top5["HANYU Yuzuru"]) {
      var hanyu = data.top5["HANYU Yuzuru"];
      var hSp = layoutHemisphere(sortElements(hanyu.elements.SP, st.sortMode), "left");
      var hFs = layoutHemisphere(sortElements(hanyu.elements.FS, st.sortMode), "right");
      var ghostG = root.append("g").attr("pointer-events", "none");

      var hLine = d3
        .lineRadial()
        .angle(function (d) { return d.midAngle; })
        .radius(function (d) {
          return d.el.goe >= 0 ? posScale(d.el.goe) : negScale(Math.abs(d.el.goe));
        })
        .curve(d3.curveCatmullRom);

      [hSp, hFs].forEach(function (sideArr) {
        ghostG
          .append("path")
          .attr("transform", "translate(" + CX + "," + CY + ")")
          .attr("d", hLine(sideArr))
          .attr("fill", "none")
          .attr("stroke", pal.hanyu)
          .attr("stroke-width", 1.15)
          .attr("stroke-dasharray", "3 3")
          .attr("opacity", 0.58);

        sideArr.forEach(function (hs) {
          var rh = hs.el.goe >= 0 ? posScale(hs.el.goe) : negScale(Math.abs(hs.el.goe));
          var pt = U.polar(CX, CY, rh, hs.midAngle);
          ghostG
            .append("circle")
            .attr("cx", pt[0])
            .attr("cy", pt[1])
            .attr("r", hs.el.unanimous ? 2.6 : 1.5)
            .attr("fill", pal.hanyu)
            .attr("opacity", 0.65);
        });
      });
    }

    /* ---------------- 5. Flowing Silk Judge-Consensus Wave ---------------- */
    var gradeOrbitScale = d3
      .scaleLinear()
      .domain([-3, 3])
      .range([R_STAMEN_IN + 2, R_STAMEN_IN + 8 * R_STAMEN_STEP - 2]);

    var waveG = root.append("g").attr("pointer-events", "none");
    [spSlots, fsSlots].forEach(function (sideSlots) {
      var waveLine = d3
        .lineRadial()
        .angle(function (d) { return d.midAngle; })
        .radius(function (d) { return gradeOrbitScale(d.el.trimmedMeanGrade); })
        .curve(d3.curveCatmullRom);

      waveG
        .append("path")
        .attr("transform", "translate(" + CX + "," + CY + ")")
        .attr("d", waveLine(sideSlots))
        .attr("fill", "none")
        .attr("stroke", pal.hairlineStrong)
        .attr("stroke-width", 0.85)
        .attr("opacity", 0.72);
    });

    /* ---------------- 6. Layered Organic Ice-Feathers + BV Leaves + 9-Judge Stamens ---------------- */
    var bvScale = d3.scaleLinear().domain([0, 18.5]).range([R_BV_IN + 10, R_BV_MAX]).clamp(true);
    var elLayer = root.append("g").attr("class", "mandala-elements");

    allSlots.forEach(function (slot) {
      var el = slot.el;
      var sim = whatIfEval && whatIfEval.byKey ? whatIfEval.byKey[el.key] : null;
      var isSimMod = !!(sim && sim.modified);

      var effBv = isSimMod ? sim.bv : el.bv;
      var effGoe = isSimMod ? sim.goe : el.goe;
      var effCode = isSimMod ? sim.code : el.code;

      var isFocused = st.hoveredElementKey === el.key || st.selectedElementKey === el.key;
      var isFilterMatch =
        (st.stage === "all" || st.stage === el.stage) &&
        (st.tier === "all" || st.tier === el.tier);
      var groupOpacity = isFocused ? 1 : isFilterMatch ? 0.96 : 0.14;

      var eg = elLayer
        .append("g")
        .attr("opacity", groupOpacity)
        .style("cursor", "pointer");

      // Hair-thin botanical stamen stalk from inner BV to outer judge tips
      var stalkA = U.polar(CX, CY, R_BV_IN, slot.midAngle);
      var stalkB = U.polar(CX, CY, R_STAMEN_IN + 8 * R_STAMEN_STEP, slot.midAngle);
      eg.append("line")
        .attr("x1", stalkA[0])
        .attr("y1", stalkA[1])
        .attr("x2", stalkB[0])
        .attr("y2", stalkB[1])
        .attr("stroke", isFocused ? pal.gold : pal.hairline)
        .attr("stroke-width", isFocused ? 1.0 : 0.48)
        .attr("opacity", isFocused ? 0.85 : 0.65);

      // Inner BV translucent botanical leaf
      var rBvOut = bvScale(effBv);
      eg.append("path")
        .attr("d", buildBvLeaf(slot.midAngle, slot.halfSpan, R_BV_IN, rBvOut))
        .attr("fill", isSimMod ? pal.goldSoft : pal.bvWash)
        .attr("stroke", isSimMod ? pal.gold : pal.bvLine)
        .attr("stroke-width", isFocused ? 0.95 : 0.55);

      // 1.1x half-way bonus antique-gold seed pearl
      if (el.bonus) {
        var bp = U.polar(CX, CY, rBvOut + 3.5, slot.midAngle);
        eg.append("circle")
          .attr("cx", bp[0])
          .attr("cy", bp[1])
          .attr("r", 1.8)
          .attr("fill", pal.gold);
      }

      // If What-If repaired a negative jump, keep a poetic dashed wisteria ghost petal showing the original SP fracture!
      var swaySign = slot.side === "left" ? -1 : 1;
      if (isSimMod && el.goe < 0) {
        var origTip = negScale(Math.abs(el.goe));
        var ghostF = buildOrganicFeather(slot.midAngle, slot.halfSpan, R_BLOOM_BASE, origTip, -swaySign, 0.92);
        eg.append("path")
          .attr("d", ghostF.d)
          .attr("fill", pal.neg)
          .attr("fill-opacity", 0.10)
          .attr("stroke", pal.neg)
          .attr("stroke-width", 0.75)
          .attr("stroke-dasharray", "2 2");
      }

      // MAIN SCULPTURAL ORGANIC ICE-FEATHER PETAL (Double-Layered Watercolor Wash + Midrib Vein!)
      var rTip = effGoe >= 0 ? posScale(effGoe) : negScale(Math.abs(effGoe));
      if (Math.abs(rTip - R_BLOOM_BASE) < 12) {
        rTip = effGoe >= 0 ? R_BLOOM_BASE + 14 : R_BLOOM_BASE - 14;
      }

      var outerF = buildOrganicFeather(
        slot.midAngle,
        slot.halfSpan,
        R_BLOOM_BASE,
        rTip,
        effGoe >= 0 ? swaySign : -swaySign,
        1.0
      );
      var innerF = buildOrganicFeather(
        slot.midAngle,
        slot.halfSpan,
        R_BLOOM_BASE,
        R_BLOOM_BASE + (rTip - R_BLOOM_BASE) * 0.74,
        effGoe >= 0 ? swaySign : -swaySign,
        0.54
      );

      var strokeCol = isSimMod
        ? pal.gold
        : effGoe > 0
        ? pal.pos
        : effGoe < 0
        ? pal.neg
        : pal.zero;
      var deepCol = isSimMod
        ? pal.gold
        : effGoe > 0
        ? pal.posDeep
        : effGoe < 0
        ? pal.negDeep
        : pal.zero;

      // Outer translucent watercolor wash petal
      eg.append("path")
        .attr("d", outerF.d)
        .attr("fill", strokeCol)
        .attr("fill-opacity", isFocused ? 0.34 : 0.20)
        .attr("stroke", strokeCol)
        .attr("stroke-width", isFocused ? 1.45 : 0.95);

      // Inner concentrated mineral pigment core petal (gives delicate layered botanical beauty!)
      eg.append("path")
        .attr("d", innerF.d)
        .attr("fill", deepCol)
        .attr("fill-opacity", isFocused ? 0.36 : 0.24)
        .attr("stroke", "none");

      // Whisper-thin curved central midrib vein
      eg.append("path")
        .attr("d", outerF.rib)
        .attr("fill", "none")
        .attr("stroke", deepCol)
        .attr("stroke-width", isFocused ? 0.9 : 0.55)
        .attr("opacity", 0.85);

      // Tiny luminous dewdrop pearl at the feather tip
      eg.append("circle")
        .attr("cx", outerF.tip[0])
        .attr("cy", outerF.tip[1])
        .attr("r", isFocused ? 2.8 : Math.abs(effGoe) >= 2.2 ? 2.1 : 1.5)
        .attr("fill", strokeCol);

      // Outer Ring: 9-Judge Stardust Pearls along Stamen
      var trim = U.getTrimmedIndices(el.judges);
      (el.judges || []).forEach(function (g, j) {
        var jr = R_STAMEN_IN + j * R_STAMEN_STEP;
        var jp = U.polar(CX, CY, jr, slot.midAngle);
        var isTrim = j === trim.minIdx || j === trim.maxIdx;
        var jCol = U.getGradeColor(g, st.theme);

        eg.append("circle")
          .attr("cx", jp[0])
          .attr("cy", jp[1])
          .attr("r", isFocused ? 2.3 : 1.75)
          .attr("fill", isTrim ? pal.paper : jCol)
          .attr("stroke", jCol)
          .attr("stroke-width", isTrim ? 0.85 : 0.3)
          .attr("opacity", isTrim ? 0.72 : 0.9);
      });

      // Unanimous 9/9 antique-gold starlet at stamen tip
      if (el.unanimous && !isSimMod) {
        var starPt = U.polar(CX, CY, R_STAMEN_IN + 8 * R_STAMEN_STEP + 6, slot.midAngle);
        eg.append("path")
          .attr("transform", "translate(" + starPt[0].toFixed(1) + "," + starPt[1].toFixed(1) + ")")
          .attr("d", "M 0,-4 L 1.1,-1.1 L 4,0 L 1.1,1.1 L 0,4 L -1.1,1.1 L -4,0 L -1.1,-1.1 Z")
          .attr("fill", el.goe > 0 ? pal.pos : pal.neg);
      }

      // Delicate upright radial monospace element label (with paper halo for razor legibility)
      var lp = U.polar(CX, CY, R_LABEL + 4, slot.midAngle);
      var degRot = (slot.midAngle * 180) / Math.PI;
      var isLeft = slot.side === "left";
      var textRot = isLeft ? degRot + 90 : degRot - 90;
      var shortCode = effCode.replace("+COMBO", "+C");

      eg.append("text")
        .attr(
          "transform",
          "translate(" + lp[0].toFixed(1) + "," + lp[1].toFixed(1) + ") rotate(" + textRot.toFixed(1) + ")"
        )
        .attr("text-anchor", isLeft ? "end" : "start")
        .attr("dominant-baseline", "central")
        .attr("class", "svg-mono")
        .attr("font-size", isFocused ? "10px" : "8.8px")
        .attr("font-weight", isFocused || isSimMod ? "700" : "500")
        .attr(
          "fill",
          isSimMod ? pal.gold : isFocused ? pal.inkPrimary : effGoe < 0 ? pal.neg : pal.inkSecondary
        )
        .style("paint-order", "stroke")
        .style("stroke", pal.paper)
        .style("stroke-width", "3.2px")
        .style("stroke-linejoin", "round")
        .text(shortCode);

      // Generous invisible hit wedge
      var hitArc = d3
        .arc()
        .innerRadius(R_BV_IN)
        .outerRadius(R_HALO + 10)
        .startAngle(slot.startAngle - 0.014)
        .endAngle(slot.endAngle + 0.014);

      eg.append("path")
        .attr("transform", "translate(" + CX + "," + CY + ")")
        .attr("d", hitArc())
        .attr("fill", "transparent")
        .on("mouseenter", function (event) {
          global.IceState.setHoveredElement(el.key, "mandala");
          U.showTooltip(U.buildElementTooltip(el, sim), event);
        })
        .on("mousemove", function (event) { U.moveTooltip(event); })
        .on("mouseleave", function () {
          global.IceState.setHoveredElement(null, "mandala");
          U.hideTooltip();
        })
        .on("click", function () {
          global.IceState.setSelectedElement(el.key, "mandala");
        });
    });

    /* ---------------- 7. Airy Editorial Serif Core Medallion (NO clunky thick border!) ---------------- */
    var coreG = root.append("g").attr("class", "mandala-core");

    coreG
      .append("circle")
      .attr("cx", CX)
      .attr("cy", CY)
      .attr("r", R_CORE)
      .attr("fill", pal.coreBg)
      .attr("stroke", pal.hairlineStrong)
      .attr("stroke-width", 0.8);

    coreG
      .append("circle")
      .attr("cx", CX)
      .attr("cy", CY)
      .attr("r", R_CORE - 4.5)
      .attr("fill", "none")
      .attr("stroke", pal.hairline)
      .attr("stroke-width", 0.5);

    var inspectEl = st.hoveredElementKey
      ? allSlots.find(function (s) { return s.el.key === st.hoveredElementKey; })
      : null;

    if (inspectEl) {
      var iel = inspectEl.el;
      var isim = whatIfEval && whatIfEval.byKey ? whatIfEval.byKey[iel.key] : null;
      var iGoe = isim && isim.modified ? isim.goe : iel.goe;
      var iCode = isim && isim.modified ? isim.code : iel.code;
      var iScore = isim && isim.modified ? isim.score : iel.score;

      coreG
        .append("text")
        .attr("x", CX)
        .attr("y", CY - 26)
        .attr("text-anchor", "middle")
        .attr("class", "svg-mono")
        .attr("font-size", "8.5px")
        .attr("fill", U.getTierColor(iel.tier, st.theme))
        .text(iel.stage + " #" + iel.order + " · " + U.getTierShortZh(iel.tier));

      coreG
        .append("text")
        .attr("x", CX)
        .attr("y", CY - 3)
        .attr("text-anchor", "middle")
        .attr("class", "svg-serif")
        .attr("font-size", iCode.length > 7 ? "15px" : "19px")
        .attr("font-weight", "700")
        .attr("fill", pal.inkPrimary)
        .text(iCode);

      coreG
        .append("text")
        .attr("x", CX)
        .attr("y", CY + 19)
        .attr("text-anchor", "middle")
        .attr("class", "svg-mono")
        .attr("font-size", "13px")
        .attr("font-weight", "600")
        .attr("fill", isim && isim.modified ? pal.gold : iGoe >= 0 ? pal.pos : pal.neg)
        .text("GOE " + U.fmtSigned(iGoe));

      coreG
        .append("text")
        .attr("x", CX)
        .attr("y", CY + 36)
        .attr("text-anchor", "middle")
        .attr("class", "svg-mono")
        .attr("font-size", "9px")
        .attr("fill", pal.inkMuted)
        .text("得分 " + U.fmt2(iScore));
    } else {
      var displayTotal = whatIfActive ? whatIfEval.total : skaterSummary.totalScore;
      var displayRank = whatIfActive ? whatIfEval.rank : skaterSummary.finalRank;

      coreG
        .append("text")
        .attr("x", CX)
        .attr("y", CY - 26)
        .attr("text-anchor", "middle")
        .attr("class", "svg-serif")
        .attr("font-size", "13px")
        .attr("font-weight", "700")
        .attr("fill", U.getSkaterColor(activeName, st.theme))
        .text(skater.nameZh);

      coreG
        .append("text")
        .attr("x", CX)
        .attr("y", CY + 6)
        .attr("text-anchor", "middle")
        .attr("class", "svg-serif")
        .attr("font-size", "27px")
        .attr("font-weight", "700")
        .attr("fill", whatIfActive ? pal.gold : pal.inkPrimary)
        .text(U.fmt2(displayTotal));

      coreG
        .append("line")
        .attr("x1", CX - 26)
        .attr("x2", CX + 26)
        .attr("y1", CY + 15)
        .attr("y2", CY + 15)
        .attr("stroke", pal.hairlineStrong)
        .attr("stroke-width", 0.6);

      coreG
        .append("text")
        .attr("x", CX)
        .attr("y", CY + 29)
        .attr("text-anchor", "middle")
        .attr("class", "svg-mono")
        .attr("font-size", "9.5px")
        .attr("fill", whatIfActive ? pal.gold : pal.inkSecondary)
        .text(
          whatIfActive
            ? "模拟 #" + displayRank + " (" + U.fmtSigned(whatIfEval.gain) + ")"
            : "总分 #" + displayRank + " · " + skaterSummary.noc
        );

      coreG
        .append("text")
        .attr("x", CX)
        .attr("y", CY + 43)
        .attr("text-anchor", "middle")
        .attr("class", "svg-mono")
        .attr("font-size", "8.2px")
        .attr("fill", pal.inkMuted)
        .text("SP #" + spRankDisp + " / FS #" + skaterSummary.fs.rank);
    }

    /* ---------------- 8. Copperplate Musical-Staff 9-Judge Pitch Ribbon (Bottom Center) ---------------- */
    var activeKey = st.hoveredElementKey || st.selectedElementKey;
    var activeSlot =
      allSlots.find(function (s) { return s.el.key === activeKey; }) || allSlots[0];

    if (activeSlot) {
      var ael = activeSlot.el;
      var aTrim = U.getTrimmedIndices(ael.judges);
      var panelNames =
        data.meta && data.meta.judgesPanels && data.meta.judgesPanels[ael.stage]
          ? data.meta.judgesPanels[ael.stage]
          : [];

      var staffTop = 852;
      var staffBot = 892;
      var staffLeft = 556;
      var staffRight = 1044;
      var yGrade = d3.scaleLinear().domain([-3, 3]).range([staffBot, staffTop]);

      var staffG = root.append("g").attr("class", "mandala-judge-staff");

      // Header caption above musical staff
      staffG
        .append("text")
        .attr("x", CX)
        .attr("y", staffTop - 13)
        .attr("text-anchor", "middle")
        .attr("class", "svg-serif")
        .attr("font-size", "11.5px")
        .attr("font-weight", "700")
        .attr("fill", pal.inkPrimary)
        .text(
          (whatIfActive ? "实绩 · " : "") + ael.skaterNameZh + " · " + ael.stage + " #" + ael.order + " " + ael.code +
            "  —  BV " + U.fmt2(ael.bv) + " · GOE " + U.fmtSigned(ael.goe) +
            (ael.unanimous ? " · 9/9 全票一致" : " · 裁判极差 " + ael.judgeSpread)
        );

      // 5 hair-thin horizontal musical staff lines (+3, +1.5, 0, -1.5, -3)
      [-3, -1.5, 0, 1.5, 3].forEach(function (lvl) {
        var ly = yGrade(lvl);
        staffG
          .append("line")
          .attr("x1", staffLeft)
          .attr("x2", staffRight)
          .attr("y1", ly)
          .attr("y2", ly)
          .attr("stroke", lvl === 0 ? pal.hairlineStrong : pal.hairline)
          .attr("stroke-width", lvl === 0 ? 0.75 : 0.5)
          .attr("stroke-dasharray", lvl === 0 ? "3 3" : "none");
      });

      // Left pitch labels (+3 / 0 / -3)
      [3, 0, -3].forEach(function (lvl) {
        staffG
          .append("text")
          .attr("x", staffLeft - 8)
          .attr("y", yGrade(lvl) + 3)
          .attr("text-anchor", "end")
          .attr("class", "svg-mono")
          .attr("font-size", "7.8px")
          .attr("fill", pal.inkMuted)
          .text(U.fmtGrade(lvl));
      });

      // Melodic ink thread connecting all 9 judges' grades across the staff
      var jPts = (ael.judges || []).map(function (g, idx) {
        return [staffLeft + 24 + idx * 55, yGrade(g)];
      });

      var melodyGen = d3
        .line()
        .x(function (d) { return d[0]; })
        .y(function (d) { return d[1]; })
        .curve(d3.curveMonotoneX);

      staffG
        .append("path")
        .attr("d", melodyGen(jPts))
        .attr("fill", "none")
        .attr("stroke", ael.goe >= 0 ? pal.pos : pal.neg)
        .attr("stroke-width", 1.15)
        .attr("opacity", 0.55);

      // 9 delicate mineral pearls sitting on their exact musical-staff pitch
      (ael.judges || []).forEach(function (g, idx) {
        var jx = jPts[idx][0];
        var jy = jPts[idx][1];
        var isT = idx === aTrim.minIdx || idx === aTrim.maxIdx;
        var col = U.getGradeColor(g, st.theme);
        var fullName = panelNames[idx] || "J" + (idx + 1);
        var surname = fullName.split(" ")[0];

        // Vertical gossamer drop tick to judge surname
        staffG
          .append("line")
          .attr("x1", jx)
          .attr("x2", jx)
          .attr("y1", jy)
          .attr("y2", staffBot + 5)
          .attr("stroke", pal.hairline)
          .attr("stroke-width", 0.5);

        staffG
          .append("circle")
          .attr("cx", jx)
          .attr("cy", jy)
          .attr("r", isT ? 4.2 : 4.8)
          .attr("fill", isT ? pal.paper : col)
          .attr("stroke", col)
          .attr("stroke-width", isT ? 1.2 : 1.1);

        // Micro grade value tucked cleanly above/below pearl
        staffG
          .append("text")
          .attr("x", jx)
          .attr("y", g >= 2 ? jy + 13 : jy - 8)
          .attr("text-anchor", "middle")
          .attr("class", "svg-mono")
          .attr("font-size", "8.5px")
          .attr("font-weight", "600")
          .attr("fill", col)
          .attr("opacity", isT ? 0.55 : 0.95)
          .text(U.fmtGrade(g));

        staffG
          .append("text")
          .attr("x", jx)
          .attr("y", staffBot + 16)
          .attr("text-anchor", "middle")
          .attr("class", "svg-mono")
          .attr("font-size", "7.8px")
          .attr("fill", pal.inkMuted)
          .text("J" + (idx + 1) + " " + surname.slice(0, 6));
      });
    }
  }

  global.RadialMandala = {
    init: init,
    render: render
  };
})(window);
