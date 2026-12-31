/* ============================================================================
   IceFilaments — Whisper-Fine Copperplate Botanical Silk Linkages
   Organically weaves all 4 corner instruments directly into the Center Ice-Flower
   ============================================================================ */
(function (global) {
  "use strict";

  var CX = 800;
  var CY = 456;

  var TRUNKS = [
    { id: "bump", from: [432, 240], to: [541, 326], c1: [464, 240], c2: [464, 306] },
    { id: "scatter", from: [432, 668], to: [541, 588], c1: [464, 668], c2: [464, 610] },
    { id: "tiers", from: [1168, 240], to: [1059, 326], c1: [1136, 240], c2: [1136, 306] },
    { id: "whatif", from: [1168, 668], to: [1059, 588], c1: [1136, 668], c2: [1136, 610] }
  ];

  var layer = null;
  var elementAnchors = {};

  function cubicPath(f, c1, c2, t) {
    return (
      "M " + f[0].toFixed(1) + "," + f[1].toFixed(1) +
      " C " + c1[0].toFixed(1) + "," + c1[1].toFixed(1) +
      " " + c2[0].toFixed(1) + "," + c2[1].toFixed(1) +
      " " + t[0].toFixed(1) + "," + t[1].toFixed(1)
    );
  }

  function init(svgLayer) {
    layer = svgLayer;
    render();
  }

  function setElementAnchors(map) {
    elementAnchors = map || {};
    render();
  }

  function render() {
    if (!layer || !global.d3) return;
    var st = global.IceState.get();
    var U = global.IceUtils;
    var pal = U.getPalette(st.theme);
    var whatIfActive = global.IceState.isWhatIfModified();
    var athleteColor = U.getSkaterColor(st.hoveredAthlete || st.selectedAthlete, st.theme);

    layer.selectAll("*").remove();

    // 1. Graceful engraved trunk silk curves
    TRUNKS.forEach(function (tr) {
      var isLit =
        st.activeWing === tr.id ||
        (tr.id === "whatif" && whatIfActive) ||
        (tr.id === "scatter" && whatIfActive) ||
        (tr.id === "tiers" && st.tier !== "all") ||
        (tr.id === "bump" && !!st.hoveredAthlete);

      var strokeCol =
        tr.id === "whatif" && whatIfActive
          ? pal.gold
          : tr.id === "tiers" && st.tier !== "all"
          ? U.getTierColor(st.tier, st.theme)
          : isLit
          ? athleteColor
          : pal.hairlineStrong;

      var dStr = cubicPath(tr.from, tr.c1, tr.c2, tr.to);

      layer
        .append("path")
        .attr("class", "silk-filament")
        .attr("d", dStr)
        .attr("stroke", strokeCol)
        .attr("stroke-width", isLit ? 1.25 : 0.65)
        .attr("stroke-dasharray", isLit ? "none" : "2 4")
        .attr("opacity", isLit ? 0.78 : 0.45);

      [tr.from, tr.to].forEach(function (pt) {
        layer
          .append("circle")
          .attr("cx", pt[0])
          .attr("cy", pt[1])
          .attr("r", isLit ? 2.6 : 1.7)
          .attr("fill", isLit ? strokeCol : pal.inkMuted)
          .attr("opacity", isLit ? 0.88 : 0.42);
      });
    });

    // 2. Dynamic targeted silk tendrils reaching the exact polar petal anchor!
    var targetKeys = [];
    if (st.tier !== "all") {
      Object.keys(elementAnchors).forEach(function (k) {
        var a = elementAnchors[k];
        if (a.tier === st.tier && (st.stage === "all" || a.stage === st.stage)) {
          targetKeys.push(k);
        }
      });
    } else if (whatIfActive && st.selectedAthlete === "CHEN Nathan") {
      ["chen-nathan:SP:1", "chen-nathan:SP:4", "chen-nathan:SP:5"].forEach(function (k) {
        if (elementAnchors[k]) targetKeys.push(k);
      });
    } else if (st.hoveredElementKey && elementAnchors[st.hoveredElementKey]) {
      targetKeys.push(st.hoveredElementKey);
    }

    if (targetKeys.length > 0) {
      var col =
        st.tier !== "all"
          ? U.getTierColor(st.tier, st.theme)
          : whatIfActive
          ? pal.gold
          : athleteColor;

      targetKeys.forEach(function (k) {
        var anc = elementAnchors[k];
        if (!anc) return;
        var src =
          st.tier !== "all"
            ? [1168, 240]
            : whatIfActive
            ? [1168, 668]
            : anc.x < CX
            ? [432, anc.y < CY ? 240 : 668]
            : [1168, anc.y < CY ? 240 : 668];

        var midX = (src[0] + anc.x) / 2;
        var ctrlY =
          Math.abs(src[0] - anc.x) < 420
            ? (src[1] + anc.y) / 2
            : anc.y < CY
            ? Math.min(src[1], anc.y) - 52
            : Math.max(src[1], anc.y) + 52;

        layer
          .append("path")
          .attr("class", "silk-filament")
          .attr(
            "d",
            "M " + src[0].toFixed(1) + "," + src[1].toFixed(1) +
            " Q " + midX.toFixed(1) + "," + ctrlY.toFixed(1) +
            " " + anc.x.toFixed(1) + "," + anc.y.toFixed(1)
          )
          .attr("stroke", col)
          .attr("stroke-width", targetKeys.length > 3 ? 0.75 : 1.1)
          .attr("stroke-dasharray", "3 4")
          .attr("opacity", targetKeys.length > 3 ? 0.36 : 0.65);

        layer
          .append("circle")
          .attr("cx", anc.x)
          .attr("cy", anc.y)
          .attr("r", 2.3)
          .attr("fill", col)
          .attr("opacity", 0.85);
      });
    }
  }

  global.IceFilaments = {
    CX: CX,
    CY: CY,
    init: init,
    render: render,
    setElementAnchors: setElementAnchors
  };
})(window);
