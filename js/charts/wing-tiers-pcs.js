/* ============================================================================
   WingTiersPcs (Top-Right: x 1196..1566, y 42..410)
   Sculptural Organic Butterfly Teardrop Wings for Active Athlete's 3 Difficulty Tiers
   (ZERO chunky admin bars!) + Clean Text Toggle to PCS 5-Axis Watercolor Blossom
   ============================================================================ */
(function (global) {
  "use strict";

  var layer = null;

  var TIERS = [
    { key: "quad", zh: "四周跳层" },
    { key: "triple", zh: "三周半与三周" },
    { key: "nonjump", zh: "旋转与步法层" }
  ];

  var PCS_AXES = [
    { key: "ss", zh: "滑行" },
    { key: "tr", zh: "衔接" },
    { key: "pe", zh: "表演" },
    { key: "co", zh: "编排" },
    { key: "in", zh: "乐感" }
  ];

  /* Organic horizontal calligraphic teardrop/wing petal from x0 to x1 centered at cy */
  function buildWingPetal(x0, x1, cy, halfH) {
    var dx = x1 - x0;
    if (Math.abs(dx) < 2) {
      dx = dx === 0 ? 0 : dx > 0 ? 2 : -2;
      x1 = x0 + dx;
    }
    var c1x = x0 + dx * 0.36;
    var c2x = x0 + dx * 0.78;
    return (
      "M " + x0.toFixed(1) + "," + cy.toFixed(1) +
      " C " + c1x.toFixed(1) + "," + (cy - halfH * 1.12).toFixed(1) +
      " " + c2x.toFixed(1) + "," + (cy - halfH * 0.56).toFixed(1) +
      " " + x1.toFixed(1) + "," + cy.toFixed(1) +
      " C " + c2x.toFixed(1) + "," + (cy + halfH * 0.56).toFixed(1) +
      " " + c1x.toFixed(1) + "," + (cy + halfH * 1.12).toFixed(1) +
      " " + x0.toFixed(1) + "," + cy.toFixed(1) + " Z"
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
    var hanyu = data.top5["HANYU Yuzuru"];

    layer.selectAll("*").remove();

    var g = layer.append("g").attr("class", "wing-tiers-pcs");

    // Editorial plate header + whisper-clean underlined text toggle (ZERO capsule boxes!)
    g.append("text")
      .attr("x", 1198)
      .attr("y", 58)
      .attr("class", "plate-kicker")
      .text(st.rightWingMode === "tiers" ? "PLATE III · DIFFICULTY STRATA" : "PLATE III · ARTISTIC PCS STAR");

    g.append("text")
      .attr("x", 1198)
      .attr("y", 79)
      .attr("class", "plate-title")
      .text(st.rightWingMode === "tiers" ? skater.nameZh + " · 实绩分层" : "PCS 五维艺术花冠");

    [
      { id: "tiers", label: "难度双翼", x: 1502 },
      { id: "pcs", label: "PCS", x: 1554 }
    ].forEach(function (tab) {
      var active = st.rightWingMode === tab.id;
      var tg = g
        .append("g")
        .attr("class", "svg-hit")
        .on("click", function () {
          global.IceState.setRightWingMode(tab.id, "tiers-pcs");
        });

      tg.append("text")
        .attr("x", tab.x)
        .attr("y", 78)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-weight", active ? "700" : "500")
        .attr("fill", active ? pal.chen : pal.inkMuted)
        .text(tab.label);

      if (active) {
        tg.append("line")
          .attr("x1", tab.x - 16)
          .attr("x2", tab.x + 16)
          .attr("y1", 83)
          .attr("y2", 83)
          .attr("stroke", pal.chen)
          .attr("stroke-width", 1.2);
      }
    });

    g.append("line")
      .attr("x1", 1198)
      .attr("x2", 1564)
      .attr("y1", 89)
      .attr("y2", 89)
      .attr("stroke", pal.hairline)
      .attr("stroke-width", 0.7);

    if (st.rightWingMode === "tiers") {
      renderButterflyTiers(g, d3, skater, hanyu, activeName, st, U, pal);
    } else {
      renderPcsBlossom(g, d3, skater, hanyu, activeName, st, U, pal);
    }
  }

  /* ---------------- Mode A: Symmetric Organic Butterfly Petals per Difficulty Tier ---------------- */
  function renderButterflyTiers(g, d3, skater, hanyu, activeName, st, U, pal) {
    var metric = st.tierMetric;
    var rate = metric === "rate";
    function value(d) {
      if (!d.count) return null;
      return rate ? d.posCount / d.count : metric === "mean" ? d.meanGoe : d.goe;
    }
    function label(v) {
      if (v === null) return "无动作";
      return rate ? +(v * 100).toFixed(1) + "%" : U.fmtSigned(v);
    }
    var xScale = d3.scaleLinear().domain(rate ? [0,1] : metric === "mean" ? [-4,4] : [-10,10])
      .range([1276,1502]);
    var zeroX = xScale(0);
    [["sum","GOE 合计"],["mean","平均 GOE"],["rate","正 GOE 占比"]].forEach(function(opt,i){
      var tab = g.append("g").attr("class","svg-hit").attr("transform","translate("+(1255+i*121)+" 106)")
        .on("click",function(){global.IceState.setTierMetric(opt[0]);});
      tab.append("text").attr("text-anchor","middle").attr("y",4).attr("font-size",13)
        .attr("font-weight",metric===opt[0]?700:400).attr("fill",metric===opt[0]?pal.inkPrimary:pal.inkMuted).text(opt[1]);
      if(metric===opt[0]) tab.append("path").attr("d","M-34 8H34").attr("stroke",pal.inkPrimary);
      tab.append("rect").attr("x",-57).attr("y",-14).attr("width",114).attr("height",26).attr("fill","transparent");
    });

    // Central botanical stem meridian
    g.append("line")
      .attr("x1", zeroX)
      .attr("x2", zeroX)
      .attr("y1", 114)
      .attr("y2", 374)
      .attr("stroke", pal.hairlineStrong)
      .attr("stroke-width", 0.75)
      .attr("stroke-dasharray", "2 4");

    var rowTops = [132, 220, 308];

    TIERS.forEach(function (tier, idx) {
      var y0 = rowTops[idx];
      var spD = skater.tierSummary.SP[tier.key];
      var fsD = skater.tierSummary.FS[tier.key];
      var tCol = U.getTierColor(tier.key, st.theme);
      var isSel = st.tier === tier.key;
      var isDim = st.tier !== "all" && !isSel;

      var rg = g
        .append("g")
        .attr("opacity", isDim ? 0.25 : 1)
        .style("cursor", "pointer");

      // Subtle hairline underline when tier is locked
      if (isSel) {
        rg.append("line")
          .attr("x1", 1198)
          .attr("x2", 1564)
          .attr("y1", y0 - 11)
          .attr("y2", y0 - 11)
          .attr("stroke", tCol)
          .attr("stroke-width", 1.1)
          .attr("opacity", 0.65);
      }

      // Tier Serif Title + micro element count
      rg.append("circle")
        .attr("cx", 1204)
        .attr("cy", y0)
        .attr("r", 2.8)
        .attr("fill", tCol);

      rg.append("text")
        .attr("x", 1213)
        .attr("y", y0 + 3.5)
        .attr("class", "svg-serif")
        .attr("font-size", "11.5px")
        .attr("font-weight", "700")
        .attr("fill", pal.inkPrimary)
        .text(tier.zh);

      rg.append("text")
        .attr("x", 1562)
        .attr("y", y0 + 3.5)
        .attr("text-anchor", "end")
        .attr("class", "svg-mono")
        .attr("font-size", "8.5px")
        .attr("fill", pal.inkMuted)
        .text("SP " + spD.count + " · FS " + fsD.count);

      function drawOrganicWing(val, cy, stageTag, stageKey) {
        var x1 = xScale(val || 0);
        var col = val === 0 ? pal.inkSecondary : val > 0 ? pal.pos : pal.neg;
        var deepCol = val >= 0 ? pal.posDeep : pal.negDeep;
        var halfH = val === 0 ? 0 : 8.5;

        // Stage micro-tag at left margin
        rg.append("text")
          .attr("x", 1213)
          .attr("y", cy + 3)
          .attr("class", "svg-mono")
          .attr("font-size", "8.2px")
          .attr("fill", pal.inkMuted)
          .text(stageTag);

        // Layered watercolor organic teardrop petal (outer wash + inner core + midrib!)
        rg.append("path")
          .attr("d", buildWingPetal(zeroX, x1, cy, halfH))
          .attr("fill", col)
          .attr("fill-opacity", 0.22)
          .attr("stroke", col)
          .attr("stroke-width", 0.95);

        rg.append("path")
          .attr("d", buildWingPetal(zeroX, zeroX + (x1 - zeroX) * 0.72, cy, halfH * 0.5))
          .attr("fill", deepCol)
          .attr("fill-opacity", 0.26);

        rg.append("line")
          .attr("x1", zeroX)
          .attr("x2", x1)
          .attr("y1", cy)
          .attr("y2", cy)
          .attr("stroke", deepCol)
          .attr("stroke-width", 0.55)
          .attr("opacity", 0.75);

        // Tip dewdrop pearl
        rg.append("circle")
          .attr("cx", x1)
          .attr("cy", cy)
          .attr("r", 2.0)
          .attr("fill", col);

        // Optional Hanyu benchmark diamond placed cleanly along the axis
        var hx = x1;
        var showH = st.overlayHanyu && activeName !== "HANYU Yuzuru" && hanyu && hanyu.tierSummary[stageKey][tier.key].count;
        if (showH) {
          var hVal = value(hanyu.tierSummary[stageKey][tier.key]);
          hx = xScale(hVal);
          rg.append("path")
            .attr("transform", "translate(" + hx.toFixed(1) + "," + cy.toFixed(1) + ")")
            .attr("d", "M 0,-4 L 4,0 L 0,4 L -4,0 Z")
            .attr("fill", pal.paper)
            .attr("stroke", pal.hanyu)
            .attr("stroke-width", 1.15);
        }

        // Value readout safely positioned outside BOTH petal tip & Hanyu diamond
        var lx = rate ? x1 + 9 :
          val >= 0
            ? Math.min(1560, Math.max(x1, showH ? hx : x1) + 9)
            : x1 - 7;
        var anchor = val >= 0 ? (lx >= 1554 ? "end" : "start") : "end";

        rg.append("text")
          .attr("x", lx)
          .attr("y", cy + 3.2)
          .attr("text-anchor", anchor)
          .attr("class", "svg-mono")
          .attr("font-size", "9.2px")
          .attr("font-weight", "600")
          .attr("fill", col)
          .text(label(val));
      }

      drawOrganicWing(value(spD), y0 + 22, "SP", "SP");
      drawOrganicWing(value(fsD), y0 + 44, "FS", "FS");

      // Transparent hit box for smooth click & hover
      rg.append("rect")
        .attr("x", 1198)
        .attr("y", y0 - 10)
        .attr("width", 366)
        .attr("height", 68)
        .attr("fill", "transparent");

      rg.on("mouseenter", function (event) {
        global.IceState.setActiveWing("tiers", "tiers");
        U.showTooltip(
          '<div class="tip-head"><span class="tip-title" style="color:' + tCol + '">' +
            skater.nameZh + " · " + tier.zh + '</span></div>' +
            ["SP","FS"].map(function(stage) {
              var d = skater.tierSummary[stage][tier.key];
              return '<div class="tip-row"><span>' + stage + ' · ' + d.count + ' 个动作</span><strong>' +
                label(value(d)) + (rate ? ' ('+d.posCount+'/'+d.count+')' : ' 分') + '</strong></div>';
            }).join("") +
            '<div class="tip-foot">' + (rate ? '正 GOE 动作数 ÷ 全部动作数' : metric==="mean" ? 'GOE 分值合计 ÷ 动作数' : '全部动作执行加减分之和') + '</div>' +
            '<div class="tip-foot">点击锁定此难度层，丝线直连中央冰花</div>',
          event
        );
      })
        .on("mousemove", function (event) { U.moveTooltip(event); })
        .on("mouseleave", function () {
          global.IceState.setActiveWing(null, "tiers");
          U.hideTooltip();
        })
        .on("click", function () {
          global.IceState.setTier(tier.key, "tiers");
        });
    });

    g.append("text")
      .attr("x", 1198)
      .attr("y", 398)
      .attr("class", "svg-mono")
      .attr("font-size", "8.2px")
      .attr("fill", pal.inkMuted)
      .text(
        st.overlayHanyu && activeName !== "HANYU Yuzuru"
          ? "◇ 蓝色菱形为羽生实绩 · 点击分层查看动作"
          : "点击任一难度双翼，丝线直连中央冰花扇区"
      );
  }

  /* ---------------- Mode B: PCS 5-Axis Watercolor Botanical Blossom ---------------- */
  function renderPcsBlossom(g, d3, skater, hanyu, activeName, st, U, pal) {
    var cx = 1380;
    var cy = 244;
    var maxR = 100;
    var rScale = d3.scaleLinear().domain([7.5, 10.0]).range([16, maxR]);
    var angleSlice = (Math.PI * 2) / 5;

    function getAvgProfile(skObj) {
      var spP = skObj.pcsDetails.SP;
      var fsP = skObj.pcsDetails.FS;
      var totalScore = 0;
      var totalTens = 0;
      var vals = PCS_AXES.map(function (ax) {
        var sItem = spP.find(function (d) { return d.key === ax.key; });
        var fItem = fsP.find(function (d) { return d.key === ax.key; });
        var rating = +((sItem.panel + fItem.panel) / 2).toFixed(2);
        var tens = (sItem.tenCount || 0) + (fItem.tenCount || 0);
        totalScore += (sItem.factoredScore || 0) + (fItem.factoredScore || 0);
        totalTens += tens;
        return { key: ax.key, zh: ax.zh, rating: rating, tens: tens };
      });
      return { name: skObj.name, nameZh: skObj.nameZh, total: +totalScore.toFixed(2), tens: totalTens, axes: vals };
    }

    var pAct = getAvgProfile(skater);
    var pCmp = getAvgProfile(activeName === "HANYU Yuzuru" ? global.SKATING_DATA.top5["CHEN Nathan"] : hanyu);

    // Fine concentric circles instead of rigid dark spider web
    [8.0, 8.5, 9.0, 9.5, 10.0].forEach(function (lvl) {
      g.append("circle")
        .attr("cx", cx)
        .attr("cy", cy)
        .attr("r", rScale(lvl))
        .attr("fill", "none")
        .attr("stroke", lvl === 10.0 ? pal.hairlineStrong : pal.hairline)
        .attr("stroke-width", lvl === 10.0 ? 0.85 : 0.5)
        .attr("stroke-dasharray", lvl === 10.0 ? "none" : "2 4");
    });

    PCS_AXES.forEach(function (ax, i) {
      var ang = i * angleSlice;
      var outer = U.polar(cx, cy, maxR, ang);
      g.append("line")
        .attr("x1", cx).attr("y1", cy).attr("x2", outer[0]).attr("y2", outer[1])
        .attr("stroke", pal.hairline).attr("stroke-width", 0.55);

      var lp = U.polar(cx, cy, maxR + 18, ang);
      g.append("text")
        .attr("x", lp[0]).attr("y", lp[1] + 3)
        .attr("text-anchor", "middle")
        .attr("class", "svg-serif")
        .attr("font-size", "10.5px")
        .attr("fill", pal.inkSecondary)
        .text(ax.zh);
    });

    // Organic smooth closed curve blossoms (curveCardinalClosed)
    var blossomGen = d3
      .line()
      .x(function (d) { return d[0]; })
      .y(function (d) { return d[1]; })
      .curve(d3.curveCardinalClosed.tension(0.45));

    [pCmp, pAct].forEach(function (prof, idx) {
      var col = U.getSkaterColor(prof.name, st.theme);
      var isAct = idx === 1;
      var pts = prof.axes.map(function (ax, i) {
        return U.polar(cx, cy, rScale(ax.rating), i * angleSlice);
      });

      g.append("path")
        .attr("d", blossomGen(pts))
        .attr("fill", col)
        .attr("fill-opacity", isAct ? 0.16 : 0.11)
        .attr("stroke", col)
        .attr("stroke-width", isAct ? 1.5 : 1.15)
        .attr("stroke-dasharray", isAct ? "none" : "3 3");

      pts.forEach(function (pt, i) {
        var ax = prof.axes[i];
        g.append("circle")
          .attr("cx", pt[0]).attr("cy", pt[1])
          .attr("r", ax.tens > 0 ? 3.4 : 2.3)
          .attr("fill", ax.tens > 0 ? pal.gold : col)
          .attr("stroke", pal.paper)
          .attr("stroke-width", 0.9);
      });
    });

    var gap = +(pCmp.total - pAct.total).toFixed(2);
    g.append("text")
      .attr("x", cx).attr("y", 381)
      .attr("text-anchor", "middle")
      .attr("class", "svg-serif")
      .attr("font-size", "11px")
      .attr("fill", pal.inkPrimary)
      .text(pCmp.nameZh + " " + U.fmt2(pCmp.total) + "  vs  " + pAct.nameZh + " " + U.fmt2(pAct.total) + " (" + U.fmtSigned(gap) + ")");

    g.append("text")
      .attr("x", cx).attr("y", 398)
      .attr("text-anchor", "middle")
      .attr("class", "svg-mono")
      .attr("font-size", "8.5px")
      .attr("fill", pal.gold)
      .text("★ 10.00 裁判满分：" + pCmp.nameZh + " " + pCmp.tens + " 次 / " + pAct.nameZh + " " + pAct.tens + " 次");
  }

  global.WingTiersPcs = {
    init: init,
    render: render
  };
})(window);
