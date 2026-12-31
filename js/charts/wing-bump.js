/* ============================================================================
   WingBump (Top-Left: x 34..404, y 42..410)
   Calligraphic Silk Rank Reversal Stream (SP #17 -> FS #1 -> Final #5)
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
    var data = global.SKATING_DATA;
    var st = global.IceState.get();
    var U = global.IceUtils;
    var pal = U.getPalette(st.theme);

    var skaters = data.skaters.filter(function (s) {
      return s.qualified && s.fs && s.sp;
    });

    layer.selectAll("*").remove();

    var g = layer.append("g").attr("class", "wing-bump");

    // Editorial print plate heading
    g.append("text")
      .attr("x", 36)
      .attr("y", 58)
      .attr("class", "plate-kicker")
      .text("PLATE I · RANK REVERSAL (N=24)");

    g.append("text")
      .attr("x", 36)
      .attr("y", 79)
      .attr("class", "plate-title")
      .text("名次大反转丝带");

    g.append("text")
      .attr("x", 400)
      .attr("y", 79)
      .attr("text-anchor", "end")
      .attr("class", "svg-mono")
      .attr("font-size", "9.5px")
      .attr("fill", pal.chen)
      .text("陈巍 17 → 1 → 5");

    g.append("line")
      .attr("x1", 36)
      .attr("x2", 400)
      .attr("y1", 89)
      .attr("y2", 89)
      .attr("stroke", pal.hairline)
      .attr("stroke-width", 0.7);

    var colX = [70, 206, 340];
    var colLabels = ["短节目 SP", "自由滑 FS", "最终 FINAL"];
    var yScale = d3.scaleLinear().domain([1, 24]).range([122, 392]);

    colX.forEach(function (cx, idx) {
      g.append("line")
        .attr("x1", cx)
        .attr("x2", cx)
        .attr("y1", 114)
        .attr("y2", 398)
        .attr("stroke", pal.hairline)
        .attr("stroke-width", 0.65);

      g.append("text")
        .attr("x", cx)
        .attr("y", 106)
        .attr("text-anchor", "middle")
        .attr("class", "svg-mono")
        .attr("font-size", "8.8px")
        .attr("fill", pal.inkMuted)
        .text(colLabels[idx]);
    });

    [1, 5, 10, 17, 24].forEach(function (rk) {
      g.append("text")
        .attr("x", 54)
        .attr("y", yScale(rk) + 3)
        .attr("text-anchor", "end")
        .attr("class", "svg-mono")
        .attr("font-size", "8.2px")
        .attr("fill", rk === 17 ? pal.chen : pal.inkMuted)
        .text("#" + rk);
    });

    var lineGen = d3
      .line()
      .x(function (d) { return d[0]; })
      .y(function (d) { return d[1]; })
      .curve(d3.curveBumpX);

    var focusName = st.hoveredAthlete || st.selectedAthlete;
    var ordered = skaters.slice().sort(function (a, b) {
      var sa = a.name === focusName ? 3 : a.finalRank <= 5 ? 2 : 1;
      var sb = b.name === focusName ? 3 : b.finalRank <= 5 ? 2 : 1;
      return sa - sb;
    });

    ordered.forEach(function (sk) {
      var pts = [
        [colX[0], yScale(sk.sp.rank)],
        [colX[1], yScale(sk.fs.rank)],
        [colX[2], yScale(sk.finalRank)]
      ];
      var isTop5 = sk.finalRank <= 5;
      var isFocus = sk.name === focusName;
      var col = U.getSkaterColor(sk.name, st.theme);

      var sg = g.append("g").style("cursor", isTop5 ? "pointer" : "default");

      // Soft translucent calligraphy under-wash for focused athlete
      if (isFocus) {
        sg.append("path")
          .attr("d", lineGen(pts))
          .attr("fill", "none")
          .attr("stroke", col)
          .attr("stroke-width", 6.5)
          .attr("opacity", 0.14)
          .attr("stroke-linecap", "round");
      }

      sg.append("path")
        .attr("d", lineGen(pts))
        .attr("fill", "none")
        .attr("stroke", col)
        .attr("stroke-width", isFocus ? 2.2 : isTop5 ? 1.15 : 0.6)
        .attr("stroke-linecap", "round")
        .attr("opacity", isFocus ? 0.96 : isTop5 ? 0.70 : 0.38);

      if (isTop5 || isFocus) {
        pts.forEach(function (pt) {
          sg.append("circle")
            .attr("cx", pt[0])
            .attr("cy", pt[1])
            .attr("r", isFocus ? 3.2 : 2.0)
            .attr("fill", isFocus ? col : pal.paper)
            .attr("stroke", col)
            .attr("stroke-width", 1.1);
        });

        var labelY = yScale(sk.finalRank) + (sk.finalRank - 1) * 2.5;
        sg.append("line").attr("x1",colX[2]+3).attr("x2",colX[2]+12)
          .attr("y1",yScale(sk.finalRank)).attr("y2",labelY).attr("stroke",col).attr("stroke-width",0.7);
        sg.append("text")
          .attr("x", colX[2] + 15)
          .attr("y", labelY + 3.5)
          .attr("class", isFocus ? "svg-serif" : "")
          .attr("font-size", isFocus ? "10.5px" : "9.2px")
          .attr("font-weight", isFocus ? "700" : "500")
          .attr("fill", isFocus ? col : pal.inkSecondary)
          .text(U.getSkaterShortZh(sk.name));
      }

      sg.append("path")
        .attr("d", lineGen(pts))
        .attr("fill", "none")
        .attr("stroke", "transparent")
        .attr("stroke-width", 10)
        .on("mouseenter", function (event) {
          global.IceState.setActiveWing("bump", "bump");
          if (isTop5) global.IceState.setHoveredAthlete(sk.name, "bump");
          U.showTooltip(
            '<div class="tip-head"><span class="tip-title" style="color:' + col + '">' +
              sk.nameZh + " (" + sk.noc + ')</span><span class="tip-badge">最终 #' +
              sk.finalRank + '</span></div>' +
              '<div class="tip-row"><span>短节目 SP</span><strong>' + U.fmt2(sk.sp.tss) + " (#" + sk.sp.rank + ")</strong></div>" +
              '<div class="tip-row"><span>自由滑 FS</span><strong>' + U.fmt2(sk.fs.tss) + " (#" + sk.fs.rank + ")</strong></div>" +
              '<div class="tip-row"><span>总成绩</span><strong>' + U.fmt2(sk.totalScore) + "</strong></div>" +
              (isTop5 ? '<div class="tip-foot">点击切换中央冰花主角</div>' : ""),
            event
          );
        })
        .on("mousemove", function (event) { U.moveTooltip(event); })
        .on("mouseleave", function () {
          global.IceState.setActiveWing(null, "bump");
          if (isTop5) global.IceState.setHoveredAthlete(null, "bump");
          U.hideTooltip();
        })
        .on("click", function () {
          if (isTop5) global.IceState.setAthlete(sk.name, "bump");
        });
    });

    // Editorial serif callout along Chen's climb
    g.append("text")
      .attr("x", 150)
      .attr("y", yScale(11.4))
      .attr("text-anchor", "middle")
      .attr("class", "svg-serif")
      .attr("font-size", "9.5px")
      .attr("fill", pal.chen)
      .text("跃升 12 位");
  }

  global.WingBump = {
    init: init,
    render: render
  };
})(window);
