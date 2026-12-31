/* ============================================================================
   WingScatter (Bottom-Left: x 34..404, y 492..890)
   Open Borderless Copperplate Iso-Score Contour Field (ZERO clunky gray box!)
   With Soft Watercolor Medal Corner Wash + Curved Gold What-If Trajectory
   ============================================================================ */
(function (global) {
  "use strict";

  var layer = null;

  function clipTotal(poly, total, above) {
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var a = poly[i];
      var b = poly[(i + 1) % poly.length];
      var da = a[0] + a[1] - total;
      var db = b[0] + b[1] - total;
      var inA = above ? da >= 0 : da <= 0;
      var inB = above ? db >= 0 : db <= 0;
      if (inA) out.push(a);
      if (inA !== inB) {
        var t = da / (da - db);
        out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
      }
    }
    return out;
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

    var skaters = data.skaters.filter(function (s) {
      return s.qualified && s.fs && s.sp;
    });
    var focusName = st.hoveredAthlete || st.selectedAthlete;
    var whatIfActive = global.IceState.isWhatIfModified();
    var whatIfEval = U.evaluateWhatIf(st.whatIf);

    layer.selectAll("*").remove();

    var g = layer.append("g").attr("class", "wing-scatter");

    g.append("text")
      .attr("x", 36)
      .attr("y", 512)
      .attr("class", "plate-kicker")
      .text("PLATE II · ISO-TOTAL CONTOURS");

    g.append("text")
      .attr("x", 36)
      .attr("y", 533)
      .attr("class", "plate-title")
      .text("全场等高星场");

    g.append("text")
      .attr("x", 400)
      .attr("y", 533)
      .attr("text-anchor", "end")
      .attr("class", "svg-mono")
      .attr("font-size", "9px")
      .attr("fill", whatIfActive ? pal.gold : pal.inkMuted)
      .text(whatIfActive ? "模拟 " + U.fmt2(whatIfEval.total) + " · " + whatIfEval.medalZh : "SP + FS 等分斜线");

    g.append("line")
      .attr("x1", 36)
      .attr("x2", 400)
      .attr("y1", 543)
      .attr("y2", 543)
      .attr("stroke", pal.hairline)
      .attr("stroke-width", 0.7);

    var left = 66;
    var right = 394;
    var top = 564;
    var bottom = 842;

    var x = d3.scaleLinear().domain([66, 118]).range([left, right]);
    var y = d3.scaleLinear().domain([120, 228]).range([bottom, top]);

    var bronze = 305.24;
    var gold = 317.85;
    var corners = [
      [66, 120],
      [118, 120],
      [118, 228],
      [66, 228]
    ];

    // Delicate translucent watercolor medal corner washes (NO harsh opaque rectangle!)
    var medalPoly = clipTotal(clipTotal(corners, bronze, true), gold, false);
    var goldPoly = clipTotal(corners, gold, true);

    g.append("polygon")
      .attr("points", medalPoly.map(function (p) { return x(p[0]).toFixed(1) + "," + y(p[1]).toFixed(1); }).join(" "))
      .attr("fill", pal.hanyu)
      .attr("opacity", 0.06);

    g.append("polygon")
      .attr("points", goldPoly.map(function (p) { return x(p[0]).toFixed(1) + "," + y(p[1]).toFixed(1); }).join(" "))
      .attr("fill", pal.gold)
      .attr("opacity", 0.10);

    // Fine engraved diagonal isolines
    function drawIso(total, stroke, major, label, placeLeft) {
      var lo = Math.max(66, total - 228);
      var hi = Math.min(118, total - 120);
      if (lo >= hi) return;
      var x1 = x(lo), y1 = y(total - lo), x2 = x(hi), y2 = y(total - hi);

      g.append("line")
        .attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2)
        .attr("stroke", stroke)
        .attr("stroke-width", major ? 1.0 : 0.5)
        .attr("stroke-dasharray", major ? "4 3" : "1.5 5")
        .attr("opacity", major ? 0.78 : 0.4);

      if (label) {
        g.append("text")
          .attr("x", placeLeft ? x1 + 5 : x2 - 2)
          .attr("y", placeLeft ? y1 + 11 : y2 - 5)
          .attr("text-anchor", placeLeft ? "start" : "end")
          .attr("class", "svg-mono")
          .attr("font-size", "8px")
          .attr("fill", stroke)
          .style("paint-order", "stroke")
          .style("stroke", pal.paper)
          .style("stroke-width", "3.5px")
          .style("stroke-linejoin", "round")
          .text(label);
      }
    }

    drawIso(250, pal.inkMuted, false, "", false);
    drawIso(280, pal.inkMuted, false, "", false);
    drawIso(bronze, pal.bronze, true, "铜 305.24", false);
    drawIso(gold, pal.gold, true, "金 317.85", true);

    // Whisper-fine L-frame coordinate hairlines
    var xAxis = g
      .append("g")
      .attr("transform", "translate(0," + bottom + ")")
      .call(d3.axisBottom(x).ticks(5).tickSize(3));
    xAxis.select(".domain").attr("stroke", pal.hairlineStrong).attr("stroke-width", 0.7);
    xAxis.selectAll("line").attr("stroke", pal.hairlineStrong).attr("stroke-width", 0.6);
    xAxis.selectAll("text").attr("class", "svg-mono").attr("font-size", "8px").attr("fill", pal.inkMuted);

    var yAxis = g
      .append("g")
      .attr("transform", "translate(" + left + ",0)")
      .call(d3.axisLeft(y).ticks(5).tickSize(3));
    yAxis.select(".domain").attr("stroke", pal.hairlineStrong).attr("stroke-width", 0.7);
    yAxis.selectAll("line").attr("stroke", pal.hairlineStrong).attr("stroke-width", 0.6);
    yAxis.selectAll("text").attr("class", "svg-mono").attr("font-size", "8px").attr("fill", pal.inkMuted);

    g.append("text")
      .attr("x", (left + right) / 2)
      .attr("y", bottom + 26)
      .attr("text-anchor", "middle")
      .attr("class", "svg-mono")
      .attr("font-size", "8.5px")
      .attr("fill", pal.inkMuted)
      .text("短节目 SP (分)");

    g.append("text")
      .attr("x", left - 2)
      .attr("y", top - 7)
      .attr("class", "svg-mono")
      .attr("font-size", "8.5px")
      .attr("fill", pal.inkMuted)
      .text("自由滑 FS");

    // Focused crosshair hairlines
    var focusSk = skaters.find(function (s) { return s.name === focusName; });
    if (focusSk) {
      var fx = x(focusSk.sp.tss), fy = y(focusSk.fs.tss);
      g.append("path")
        .attr("d", "M " + left + "," + fy + " H " + fx + " V " + bottom)
        .attr("fill", "none")
        .attr("stroke", U.getSkaterColor(focusSk.name, st.theme))
        .attr("stroke-width", 0.7)
        .attr("stroke-dasharray", "2 3")
        .attr("opacity", 0.55);
    }

    // Sweeping antique-gold trajectory arc on What-If
    if (whatIfActive) {
      var chenSk = skaters.find(function (s) { return s.name === "CHEN Nathan"; });
      if (chenSk) {
        var cx0 = x(chenSk.sp.tss), cy0 = y(chenSk.fs.tss);
        var cx1 = x(Math.min(117.5, whatIfEval.sp)), cy1 = y(chenSk.fs.tss);

        g.append("path")
          .attr("d", "M " + cx0 + "," + cy0 + " Q " + (cx0 + cx1) / 2 + "," + (cy0 - 18) + " " + cx1 + "," + cy1)
          .attr("fill", "none")
          .attr("stroke", pal.gold)
          .attr("stroke-width", 1.5)
          .attr("stroke-dasharray", "3 2.5");

        g.append("path")
          .attr("transform", "translate(" + cx1.toFixed(1) + "," + cy1.toFixed(1) + ")")
          .attr("d", "M 0,-6 L 1.8,-1.8 L 6,0 L 1.8,1.8 L 0,6 L -1.8,1.8 L -6,0 L -1.8,-1.8 Z")
          .attr("fill", pal.gold);

        g.append("text")
          .attr("x", cx1 + 9)
          .attr("y", cy1 + 4)
          .attr("text-anchor", "start")
          .attr("class", "svg-mono")
          .attr("font-size", "8.5px")
          .attr("font-weight", "600")
          .attr("fill", pal.gold)
          .text("模拟 " + U.fmt2(whatIfEval.total));
      }
    }

    // Delicate pinpoint skater marks
    skaters.forEach(function (sk) {
      var px = x(sk.sp.tss), py = y(sk.fs.tss);
      var isTop5 = sk.finalRank <= 5;
      var isFocus = sk.name === focusName;
      var col = U.getSkaterColor(sk.name, st.theme);

      var ptG = g
        .append("g")
        .attr("transform", "translate(" + px.toFixed(1) + "," + py.toFixed(1) + ")")
        .style("cursor", isTop5 ? "pointer" : "default");

      if (isFocus) {
        ptG
          .append("circle")
          .attr("r", 9)
          .attr("fill", "none")
          .attr("stroke", col)
          .attr("stroke-width", 0.85)
          .attr("opacity", 0.55);
      }

      ptG
        .append("circle")
        .attr("r", isFocus ? 4.4 : isTop5 ? 3.2 : 1.9)
        .attr("fill", isFocus || isTop5 ? col : pal.field)
        .attr("opacity", isFocus ? 1 : isTop5 ? 0.85 : 0.45)
        .attr("stroke", isTop5 ? pal.paper : "none")
        .attr("stroke-width", 0.9);

      if (sk.name === "HANYU Yuzuru") {
        ptG
          .append("text")
          .attr("x", -8)
          .attr("y", 15)
          .attr("text-anchor", "end")
          .attr("class", "svg-serif")
          .attr("font-size", "9.5px")
          .attr("font-weight", "700")
          .attr("fill", pal.hanyu)
          .style("paint-order", "stroke")
          .style("stroke", pal.paper)
          .style("stroke-width", "3.5px")
          .style("stroke-linejoin", "round")
          .text("羽生 317.85");
      } else if (sk.name === "CHEN Nathan") {
        ptG
          .append("text")
          .attr("x", -8)
          .attr("y", -9)
          .attr("text-anchor", "middle")
          .attr("class", "svg-serif")
          .attr("font-size", "9.5px")
          .attr("font-weight", "700")
          .attr("fill", pal.chen)
          .style("paint-order", "stroke")
          .style("stroke", pal.paper)
          .style("stroke-width", "3.5px")
          .style("stroke-linejoin", "round")
          .text("陈巍 297.35");
      }

      ptG
        .append("circle")
        .attr("r", 10)
        .attr("fill", "transparent")
        .on("mouseenter", function (event) {
          global.IceState.setActiveWing("scatter", "scatter");
          if (isTop5) global.IceState.setHoveredAthlete(sk.name, "scatter");
          U.showTooltip(
            '<div class="tip-head"><span class="tip-title" style="color:' + col + '">' +
              sk.nameZh + " · #" + sk.finalRank + '</span></div>' +
              '<div class="tip-row"><span>短节目 SP</span><strong>' + U.fmt2(sk.sp.tss) + "</strong></div>" +
              '<div class="tip-row"><span>自由滑 FS</span><strong>' + U.fmt2(sk.fs.tss) + "</strong></div>" +
              '<div class="tip-row"><span>总成绩</span><strong>' + U.fmt2(sk.totalScore) + "</strong></div>" +
              '<div class="tip-row"><span>距铜牌线</span><strong>' + U.fmtSigned(sk.totalScore - bronze) + "</strong></div>",
            event
          );
        })
        .on("mousemove", function (event) { U.moveTooltip(event); })
        .on("mouseleave", function () {
          global.IceState.setActiveWing(null, "scatter");
          if (isTop5) global.IceState.setHoveredAthlete(null, "scatter");
          U.hideTooltip();
        })
        .on("click", function () {
          if (isTop5) global.IceState.setAthlete(sk.name, "scatter");
        });
    });
  }

  global.WingScatter = {
    init: init,
    render: render
  };
})(window);
