/* ============================================================================
   WingWhatIf (Bottom-Right: x 1196..1566, y 492..890)
   Engraved Copperplate Semicircular Medal Arc + 2022 Beijing 332.60 Coda Star
   + 3 Whisper-Thin Copperplate Micro-Tracks with Clickable Mineral Pearls
   (ZERO boxed form buttons anywhere!)
   ============================================================================ */
(function (global) {
  "use strict";

  var layer = null;

  function init(svgLayer) {
    layer = svgLayer;
    render();
  }

  function render() {
    if (!layer || !global.d3 || !global.SKATING_DATA) return;
    var d3 = global.d3;
    var st = global.IceState.get();
    var U = global.IceUtils;
    var pal = U.getPalette(st.theme);

    var w = st.whatIf;
    var evalRes = U.evaluateWhatIf(w);
    var modified = global.IceState.isWhatIfModified();

    layer.selectAll("*").remove();

    var g = layer.append("g").attr("class", "wing-whatif");

    g.append("text")
      .attr("x", 1198)
      .attr("y", 512)
      .attr("class", "plate-kicker")
      .text("PLATE IV · REPAIR DIAL & 2022 CODA");

    g.append("text")
      .attr("x", 1198)
      .attr("y", 533)
      .attr("class", "plate-title")
      .text("铜版修复标尺");

    g.append("text")
      .attr("x", 1564)
      .attr("y", 533)
      .attr("text-anchor", "end")
      .attr("class", "svg-mono")
      .attr("font-size", "9px")
      .attr("fill", modified ? pal.gold : pal.inkMuted)
      .text(modified ? U.fmtSigned(evalRes.gain) + " → " + evalRes.medalZh : "ISU 2089 规则约束");

    g.append("line")
      .attr("x1", 1198)
      .attr("x2", 1564)
      .attr("y1", 543)
      .attr("y2", 543)
      .attr("stroke", pal.hairline)
      .attr("stroke-width", 0.7);

    /* ---------------- Upper Half: Whisper-Fine Engraved Semicircular Medal Arc ---------------- */
    var cx = 1380;
    var cy = 678;
    var R_ARC = 108;
    var R_WASH_IN = 98;
    var R_BEIJING = 122;

    var minScore = 294;
    var maxScore = 336;
    var angScale = d3
      .scaleLinear()
      .domain([minScore, maxScore])
      .range([-Math.PI * 0.48, Math.PI * 0.48])
      .clamp(true);

    var washArc = d3.arc().innerRadius(R_WASH_IN).outerRadius(R_ARC);
    var hairlineArc = d3.arc().innerRadius(R_ARC - 0.6).outerRadius(R_ARC + 0.6);

    // Delicate translucent medal zone watercolor washes (NO thick clunky dark bar!)
    g.append("path")
      .attr("transform", "translate(" + cx + "," + cy + ")")
      .attr("d", washArc({ startAngle: angScale(305.24), endAngle: angScale(317.85) }))
      .attr("fill", pal.hanyu)
      .attr("opacity", 0.14);

    g.append("path")
      .attr("transform", "translate(" + cx + "," + cy + ")")
      .attr("d", washArc({ startAngle: angScale(317.85), endAngle: angScale(maxScore) }))
      .attr("fill", pal.gold)
      .attr("opacity", 0.18);

    // Fine main engraved copperplate semicircle track
    g.append("path")
      .attr("transform", "translate(" + cx + "," + cy + ")")
      .attr("d", hairlineArc({ startAngle: angScale(minScore), endAngle: angScale(maxScore) }))
      .attr("fill", pal.hairlineStrong);

    // Active delicate gold sweep from actual 297.35 to simulated total
    if (modified && evalRes.total > 297.35) {
      g.append("path")
        .attr("transform", "translate(" + cx + "," + cy + ")")
        .attr(
          "d",
          d3.arc().innerRadius(R_ARC - 2.2).outerRadius(R_ARC + 2.2)({
            startAngle: angScale(297.35),
            endAngle: angScale(evalRes.total)
          })
        )
        .attr("fill", evalRes.rank <= 3 ? pal.gold : pal.chen)
        .attr("opacity", 0.85);
    }

    // Fine etched 2-point scale ticks
    for (var s = 296; s <= 336; s += 2) {
      var a = angScale(s);
      var major = s % 10 === 0;
      var p0 = U.polar(cx, cy, R_ARC + 1, a);
      var p1 = U.polar(cx, cy, R_ARC + (major ? 6 : 2.8), a);
      g.append("line")
        .attr("x1", p0[0]).attr("y1", p0[1]).attr("x2", p1[0]).attr("y2", p1[1])
        .attr("stroke", major ? pal.hairlineStrong : pal.hairline)
        .attr("stroke-width", major ? 0.8 : 0.45);
    }

    // Milestone ticks (Actual / Bronze / Gold)
    [
      { v: 297.35, label: "实际", col: pal.chen },
      { v: 305.24, label: "铜 305.2", col: pal.bronze },
      { v: 317.85, label: "金 317.9", col: pal.gold }
    ].forEach(function (m) {
      var ma = angScale(m.v);
      var pA = U.polar(cx, cy, R_WASH_IN - 2, ma);
      var pB = U.polar(cx, cy, R_ARC + 6, ma);
      g.append("line")
        .attr("x1", pA[0]).attr("y1", pA[1]).attr("x2", pB[0]).attr("y2", pB[1])
        .attr("stroke", m.col).attr("stroke-width", 1.0);

      var lp = U.polar(cx, cy, m.v > 315 ? R_BEIJING + 11 : R_ARC + 16, ma);
      g.append("text")
        .attr("x", lp[0]).attr("y", lp[1] + 2)
        .attr("text-anchor", ma < -0.25 ? "end" : ma > 0.25 ? "start" : "middle")
        .attr("class", "svg-mono")
        .attr("font-size", "8px")
        .attr("fill", m.col)
        .style("paint-order", "stroke")
        .style("stroke", pal.paper)
        .style("stroke-width", "3.5px")
        .style("stroke-linejoin", "round")
        .text(m.label);
    });

    // Outer 2022 Beijing Coda Hairline Arc (297.35 -> 332.60 ★)
    g.append("path")
      .attr("transform", "translate(" + cx + "," + cy + ")")
      .attr(
        "d",
        d3.arc().innerRadius(R_BEIJING - 0.5).outerRadius(R_BEIJING + 0.5)({
          startAngle: angScale(297.35),
          endAngle: angScale(332.6)
        })
      )
      .attr("fill", pal.gold)
      .attr("opacity", 0.42);

    var bPt = U.polar(cx, cy, R_BEIJING, angScale(332.6));
    var bG = g
      .append("g")
      .attr("transform", "translate(" + bPt[0].toFixed(1) + "," + bPt[1].toFixed(1) + ")")
      .style("cursor", "pointer")
      .on("mouseenter", function (event) {
        U.showTooltip(
          '<div class="tip-head"><span class="tip-title" style="color:' + pal.gold + '">2022 北京冬奥 · 宿命闭环</span></div>' +
            '<div class="tip-row"><span>陈巍夺金总分</span><strong>332.60 (#1)</strong></div>' +
            '<div class="tip-row"><span>短节目 (世界纪录)</span><strong>113.97 (#1)</strong></div>' +
            '<div class="tip-row"><span>自由滑 (5四周)</span><strong>218.63 (#1)</strong></div>' +
            '<div class="tip-row"><span>羽生 (挑战 4A)</span><strong>283.21 (#4)</strong></div>' +
            '<div class="tip-foot">注：2018–19 赛季起 ISU 改制为 ±5 GOE，跨届不可直接线性等同。</div>',
          event
        );
      })
      .on("mousemove", function (event) { U.moveTooltip(event); })
      .on("mouseleave", function () { U.hideTooltip(); });

    bG.append("path")
      .attr("d", "M 0,-4.5 L 1.4,-1.4 L 4.5,0 L 1.4,1.4 L 0,4.5 L -1.4,1.4 L -4.5,0 L -1.4,-1.4 Z")
      .attr("fill", pal.gold);

    bG.append("text")
      .attr("x", 7).attr("y", -4)
      .attr("class", "svg-mono")
      .attr("font-size", "7.8px")
      .attr("fill", pal.gold)
      .text("2022北京");

    bG.append("text")
      .attr("x", 7).attr("y", 6)
      .attr("class", "svg-mono")
      .attr("font-size", "7.8px")
      .attr("fill", pal.inkMuted)
      .text("332.60★");

    // Delicate Peripheral Diamond Pointer on the Engraved Rim (never obscures center digits!)
    var curAng = angScale(evalRes.total);
    var pTip = U.polar(cx, cy, R_ARC + 4, curAng);
    var pBaseL = U.polar(cx, cy, R_WASH_IN - 4, curAng - 0.045);
    var pBaseR = U.polar(cx, cy, R_WASH_IN - 4, curAng + 0.045);
    var ptrCol = modified ? (evalRes.rank <= 3 ? pal.gold : pal.chen) : pal.chen;

    g.append("polygon")
      .attr(
        "points",
        pBaseL[0].toFixed(1) + "," + pBaseL[1].toFixed(1) + " " +
        pTip[0].toFixed(1) + "," + pTip[1].toFixed(1) + " " +
        pBaseR[0].toFixed(1) + "," + pBaseR[1].toFixed(1)
      )
      .attr("fill", ptrCol);

    // Center Serif Score Readout
    g.append("text")
      .attr("x", cx)
      .attr("y", cy - 26)
      .attr("text-anchor", "middle")
      .attr("class", "svg-serif")
      .attr("font-size", "26px")
      .attr("font-weight", "700")
      .attr("fill", modified ? pal.gold : pal.inkPrimary)
      .text(U.fmt2(evalRes.total));

    g.append("text")
      .attr("x", cx)
      .attr("y", cy - 8)
      .attr("text-anchor", "middle")
      .attr("class", "svg-mono")
      .attr("font-size", "8.6px")
      .attr("fill", modified ? pal.gold : pal.inkSecondary)
      .text(
        modified
          ? "模拟 #" + evalRes.rank + " " + evalRes.medalZh + " · BV+" + U.fmt2(evalRes.deltaBv) + " / GOE+" + U.fmt2(evalRes.deltaGoe)
          : "真实第 5 名 · 距铜牌差 −7.89"
      );

    /* ---------------- Lower Half: 3 Whisper-Thin Copperplate Pearl Micro-Tracks (ZERO form boxes!) ---------------- */
    var trackStartX = 1296;
    var trackEndX = 1546;

    function drawPearlTrack(y, label, stops, currentVal, onSelect, locked) {
      g.append("text")
        .attr("x", 1200)
        .attr("y", y + 3)
        .attr("class", "svg-serif")
        .attr("font-size", "10.5px")
        .attr("font-weight", "700")
        .attr("fill", locked ? pal.inkMuted : pal.inkPrimary)
        .text(label);

      // Single engraved horizontal copperplate line
      g.append("line")
        .attr("x1", trackStartX)
        .attr("x2", trackEndX)
        .attr("y1", y)
        .attr("y2", y)
        .attr("stroke", pal.hairlineStrong)
        .attr("stroke-width", 0.85)
        .attr("opacity", locked ? 0.35 : 0.9);

      var activeIdx = 0;
      stops.forEach(function (stObj, i) {
        if (String(stObj.v) === String(currentVal)) activeIdx = i;
      });
      var stepX = (trackEndX - trackStartX) / (stops.length - 1);

      // Highlighted ink segment from stop 0 to active pearl
      if (activeIdx > 0 && !locked) {
        g.append("line")
          .attr("x1", trackStartX)
          .attr("x2", trackStartX + activeIdx * stepX)
          .attr("y1", y)
          .attr("y2", y)
          .attr("stroke", pal.gold)
          .attr("stroke-width", 2.0);
      }

      stops.forEach(function (stop, idx) {
        var sx = trackStartX + idx * stepX;
        var isAct = idx === activeIdx;
        var isMod = isAct && String(stop.v) !== "actual";
        var col = isMod ? pal.gold : isAct ? pal.chen : pal.inkMuted;

        var sg = g
          .append("g")
          .attr("class", locked ? "" : "svg-hit")
          .attr("opacity", locked && !isAct ? 0.32 : 1)
          .on("mouseenter", function () {
            global.IceState.setActiveWing("whatif", "whatif");
          })
          .on("mouseleave", function () {
            global.IceState.setActiveWing(null, "whatif");
          })
          .on("click", function () {
            if (locked) return;
            onSelect(stop.v);
          });

        // Subtle halo around active pearl
        if (isAct) {
          sg.append("circle")
            .attr("cx", sx)
            .attr("cy", y)
            .attr("r", 7.5)
            .attr("fill", "none")
            .attr("stroke", col)
            .attr("stroke-width", 0.75)
            .attr("opacity", 0.55);
        }

        // Clickable mineral pearl stop
        sg.append("circle")
          .attr("cx", sx)
          .attr("cy", y)
          .attr("r", isAct ? 4.2 : 2.8)
          .attr("fill", isAct ? col : pal.paper)
          .attr("stroke", col)
          .attr("stroke-width", 1.15);

        // Micro stop label cleanly tucked beneath
        sg.append("text")
          .attr("x", sx)
          .attr("y", y + 16)
          .attr("text-anchor", "middle")
          .attr("class", "svg-mono")
          .attr("font-size", "8.3px")
          .attr("font-weight", isAct ? "700" : "400")
          .attr("fill", isAct ? col : pal.inkMuted)
          .text(stop.t);

        // Generous invisible touch target
        sg.append("circle")
          .attr("cx", sx)
          .attr("cy", y + 4)
          .attr("r", 15)
          .attr("fill", "transparent");
      });
    }

    drawPearlTrack(
      714,
      "4Lz 连跳",
      [
        { v: "actual", t: "原状" },
        { v: "2T", t: "+2T" },
        { v: "3T", t: "+3T" }
      ],
      w.combo,
      function (val) { global.IceState.setWhatIf({ combo: val }, "whatif"); },
      false
    );

    drawPearlTrack(
      754,
      "4Lz 质量",
      [
        { v: "actual", t: "原−4" },
        { v: 0, t: "0" },
        { v: 1, t: "+1" },
        { v: 2, t: "+2" }
      ],
      w.g1,
      function (val) { global.IceState.setWhatIf({ g1: val === "actual" ? "actual" : Number(val) }, "whatif"); },
      w.combo === "actual"
    );

    drawPearlTrack(
      794,
      "4T 质量",
      [
        { v: "actual", t: "原−2.6" },
        { v: 0, t: "0" },
        { v: 1, t: "+1" },
        { v: 2, t: "+2" }
      ],
      w.g2,
      function (val) { global.IceState.setWhatIf({ g2: val === "actual" ? "actual" : Number(val) }, "whatif"); },
      false
    );

    drawPearlTrack(
      834,
      "3A 质量",
      [
        { v: "actual", t: "原−3" },
        { v: 0, t: "0" },
        { v: 1, t: "+1" },
        { v: 2, t: "+2" }
      ],
      w.g3,
      function (val) { global.IceState.setWhatIf({ g3: val === "actual" ? "actual" : Number(val) }, "whatif"); },
      false
    );

    // Whisper-clean underlined editorial preset links (ZERO boxy buttons!)
    var presetRowY = 874;
    var presets = [
      { id: "bronze", t: "过铜牌线", x: 1244, col: pal.bronze },
      { id: "silver", t: "冲银牌", x: 1334, col: pal.hanyu },
      { id: "gold", t: "近金牌", x: 1418, col: pal.gold },
      { id: "actual", t: "还原真实", x: 1510, col: pal.inkMuted }
    ];

    presets.forEach(function (pr) {
      var pg = g
        .append("g")
        .attr("class", "svg-hit")
        .on("click", function () {
          global.IceState.applyWhatIfPreset(pr.id, "whatif");
        });

      pg.append("text")
        .attr("x", pr.x)
        .attr("y", presetRowY)
        .attr("text-anchor", "middle")
        .attr("font-size", "9.8px")
        .attr("font-weight", "600")
        .attr("fill", pr.col)
        .text(pr.t);

      pg.append("line")
        .attr("x1", pr.x - 18)
        .attr("x2", pr.x + 18)
        .attr("y1", presetRowY + 4)
        .attr("y2", presetRowY + 4)
        .attr("stroke", pr.col)
        .attr("stroke-width", 0.7)
        .attr("opacity", 0.55);

      pg.append("rect")
        .attr("x", pr.x - 32)
        .attr("y", presetRowY - 12)
        .attr("width", 64)
        .attr("height", 20)
        .attr("fill", "transparent");
    });

    g.append("text")
      .attr("x", 1380)
      .attr("y", 896)
      .attr("text-anchor", "middle")
      .attr("class", "svg-mono")
      .attr("font-size", "7.8px")
      .attr("fill", pal.inkMuted)
      .text("固定 PCS、FS 与 −1.00 扣分 · 2022 为 ±5 GOE 改制成绩");
  }

  global.WingWhatIf = {
    init: init,
    render: render
  };
})(window);
