/* ============================================================================
   IceMain — Master Orchestrator for the Archival Ice-Feather Print Canvas
   - Subtle Inline SVG Archival Paper Grain (<feTurbulence>) + Ice-Blade Engravings
   - Mounts Center Organic Ice-Feather Mandala + 4 Copperplate Wings + Silk Filaments
   - Wires Minimal Gallery Plaque Header, Shortcuts (T / H / V / R), & Video Modal
   ============================================================================ */
(function (global) {
  "use strict";

  var CX = 800;
  var CY = 456;

  function buildDefsAndBackdrop(svg, pal) {
    var d3 = global.d3;
    svg.select("defs").remove();
    svg.select("#layer-backdrop").remove();

    var defs = svg.insert("defs", ":first-child");

    // Subtle archival cotton-paper fine grain texture (pure SVG, zero external assets!)
    var grain = defs
      .append("filter")
      .attr("id", "paper-grain")
      .attr("x", "0%")
      .attr("y", "0%")
      .attr("width", "100%")
      .attr("height", "100%");
    grain
      .append("feTurbulence")
      .attr("type", "fractalNoise")
      .attr("baseFrequency", "0.85")
      .attr("numOctaves", "3")
      .attr("stitchTiles", "stitch");
    grain
      .append("feColorMatrix")
      .attr("type", "saturate")
      .attr("values", "0");

    // Backdrop layer
    var bg = svg
      .insert("g", "#layer-filaments")
      .attr("id", "layer-backdrop")
      .attr("pointer-events", "none");

    // Archival paper grain overlay at whisper-subtle opacity
    bg.append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", 1600)
      .attr("height", 940)
      .attr("filter", "url(#paper-grain)")
      .attr("opacity", pal.theme === "ivory" ? 0.032 : 0);

    // Delicate mathematical figure-skating figure-8 ice-blade tracings etched onto the paper
    var samples = d3.range(0, Math.PI * 2 + 0.04, 0.04);

    var blade1 = d3
      .lineRadial()
      .angle(function (t) { return t; })
      .radius(function (t) { return 372 + 44 * Math.sin(2 * t) + 14 * Math.cos(4 * t); })
      .curve(d3.curveLinearClosed);

    bg.append("path")
      .attr("transform", "translate(" + CX + "," + CY + ")")
      .attr("d", blade1(samples))
      .attr("fill", "none")
      .attr("stroke", pal.hairline)
      .attr("stroke-width", 0.7)
      .attr("opacity", 0.65);

    var blade2 = d3
      .lineRadial()
      .angle(function (t) { return t; })
      .radius(function (t) { return 404 + 32 * Math.cos(3 * t); })
      .curve(d3.curveLinearClosed);

    bg.append("path")
      .attr("transform", "translate(" + CX + "," + CY + ")")
      .attr("d", blade2(samples))
      .attr("fill", "none")
      .attr("stroke", pal.hairline)
      .attr("stroke-width", 0.5)
      .attr("stroke-dasharray", "2 6")
      .attr("opacity", 0.55);

    // Whisper-fine archival colophon along bottom edge
    bg.append("text")
      .attr("x", 36)
      .attr("y", 928)
      .attr("class", "svg-mono")
      .attr("font-size", "8px")
      .attr("fill", pal.inkMuted)
      .text("ISU 平昌冬奥会男单 · 短节目 30 人 · 自由滑 24 人 · 前五名 100 个动作");

    bg.append("text")
      .attr("x", 1564)
      .attr("y", 928)
      .attr("text-anchor", "end")
      .attr("class", "svg-mono")
      .attr("font-size", "8px")
      .attr("fill", pal.inkMuted)
      .text("[T] 切换主题 · [H] 羽生标杆 · [V] 实况 · [R] 重置");
  }

  function syncPlaqueBar(st) {
    var U = global.IceUtils;

    document.querySelectorAll("#ctrl-skaters .text-tab").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-skater") === st.selectedAthlete);
    });

    var ovBtn = document.getElementById("btn-overlay-hanyu");
    if (ovBtn) {
      ovBtn.classList.toggle("is-active", st.overlayHanyu);
      ovBtn.setAttribute("aria-pressed", String(st.overlayHanyu));
    }

    document.querySelectorAll("#ctrl-stage .text-tab").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-stage") === st.stage);
    });

    document.querySelectorAll("#ctrl-sort .text-tab").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-sort") === st.sortMode);
    });

    var themeLbl = document.getElementById("theme-label");
    if (themeLbl) {
      themeLbl.textContent = st.theme === "ivory" ? "炭墨版" : "雪纸版";
    }

    var readout = document.getElementById("linkage-text");
    if (readout) {
      var sk = U.getSkaterShortZh(st.hoveredAthlete || st.selectedAthlete);
      var stg = st.stage === "all" ? "全赛" : st.stage;
      var tr = st.tier === "all" ? "" : " · " + U.getTierShortZh(st.tier);
      var wi = global.IceState.isWhatIfModified() ? (sk === "陈巍" ? " · 模拟中" : " · 陈巍模拟") : "";
      readout.textContent = sk + " · " + stg + tr + wi;
    }
  }

  function setupVideoModal() {
    var modal = document.getElementById("video-modal");
    var openBtn = document.getElementById("btn-video-modal");
    var video = document.getElementById("modal-video-player");
    var caption = document.getElementById("video-caption");
    if (!modal || !video) return;

    var SOURCES = {
      chen: {
        src: "assets/chen-highlight.mp4",
        cap: "陈巍（USA）· 自由滑六四周跳历史性爆发，单段 215.08 全场第一"
      },
      hanyu: {
        src: "assets/hanyu-highlight.mp4",
        cap: "羽生结弦（JPN）· 短节目《第一叙事曲》111.68，3A 获 9 位裁判全票 +3"
      }
    };

    function loadTrack(key) {
      var item = SOURCES[key] || SOURCES.chen;
      video.pause();
      var srcEl = video.querySelector("source");
      if (srcEl) srcEl.setAttribute("src", item.src);
      else video.setAttribute("src", item.src);
      video.load();
      if (caption) caption.textContent = item.cap;
      modal.querySelectorAll("[data-video-tab]").forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-video-tab") === key);
      });
    }

    function openModal() {
      modal.hidden = false;
      video.play().catch(function () {});
    }

    function closeModal() {
      video.pause();
      modal.hidden = true;
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    modal.querySelectorAll("[data-close-modal]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    modal.querySelectorAll("[data-video-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadTrack(btn.getAttribute("data-video-tab"));
        video.play().catch(function () {});
      });
    });

    global.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });

    return { open: openModal, close: closeModal };
  }

  function bootstrap() {
    if (!global.d3 || !global.SKATING_DATA || !global.IceState) {
      if (global.console && global.console.error) {
        global.console.error("[IceMain] Missing D3, SKATING_DATA, or IceState.");
      }
      return;
    }

    var d3 = global.d3;
    var svg = d3.select("#ice-canvas");
    if (svg.empty()) return;

    var layerFilaments = svg.append("g").attr("id", "layer-filaments");
    var layerWingBump = svg.append("g").attr("id", "layer-wing-bump");
    var layerWingScatter = svg.append("g").attr("id", "layer-wing-scatter");
    var layerWingTiers = svg.append("g").attr("id", "layer-wing-tiers");
    var layerWingWhatIf = svg.append("g").attr("id", "layer-wing-whatif");
    var layerMandala = svg.append("g").attr("id", "layer-mandala");

    var pal = global.IceUtils.getPalette(global.IceState.get().theme);
    buildDefsAndBackdrop(svg, pal);

    // Keep the center and its link anchors on the same scale.
    layerMandala.attr("transform", "translate(80 45.6) scale(.9)");
    layerWingBump.attr("transform","translate(-16 -24) scale(1.1)");
    layerWingScatter.attr("transform","translate(-16 -71) scale(1.1)");
    layerWingTiers.attr("transform","translate(-144 -24) scale(1.1)");
    layerWingWhatIf.attr("transform","translate(-144 -85) scale(1.1)");
    var guide = document.getElementById("read-guide");
    var panel = document.getElementById("guide-content");
    function showGuide(open) {
      panel.hidden = !open;
      guide.setAttribute("aria-expanded",String(open));
      guide.textContent = open ? "收起读图说明 ×" : "如何读图 ＋";
    }
    guide.onclick = function(){ showGuide(panel.hidden); };
    document.addEventListener("click",function(e){
      if (!panel.hidden && !e.target.closest(".guide")) showGuide(false);
    });
    document.addEventListener("keydown",function(e){if(e.key==="Escape") showGuide(false);});
    global.IceFilaments.init(layerFilaments);
    global.WingBump.init(layerWingBump);
    global.WingScatter.init(layerWingScatter);
    global.WingTiersPcs.init(layerWingTiers);
    global.WingWhatIf.init(layerWingWhatIf);
    global.RadialMandala.init(layerMandala);

    syncPlaqueBar(global.IceState.get());

    global.IceState.subscribe(function (st, reason) {
      syncPlaqueBar(st);

      if (reason === "theme") {
        buildDefsAndBackdrop(svg, global.IceUtils.getPalette(st.theme));
      }

      if (
        reason === "theme" ||
        reason === "reset" ||
        reason === "athlete" ||
        reason === "hoverAthlete" ||
        reason === "whatIf"
      ) {
        global.WingBump.render();
        global.WingScatter.render();
        global.WingTiersPcs.render();
        global.WingWhatIf.render();
        global.RadialMandala.render();
      } else if (reason === "tier" || reason === "stage" || reason === "overlay" || reason === "sortMode") {
        global.WingTiersPcs.render();
        global.RadialMandala.render();
      } else if (reason === "rightWingMode") {
        global.WingTiersPcs.render();
      } else if (reason === "hoverElement" || reason === "selectElement") {
        global.RadialMandala.render();
      }

      global.IceFilaments.render();
    });

    document.querySelectorAll("#ctrl-skaters .text-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        global.IceState.setAthlete(btn.getAttribute("data-skater"), "topbar");
      });
    });

    var ovBtn = document.getElementById("btn-overlay-hanyu");
    if (ovBtn) {
      ovBtn.addEventListener("click", function () {
        global.IceState.toggleOverlayHanyu(undefined, "topbar");
      });
    }

    document.querySelectorAll("#ctrl-stage .text-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        global.IceState.setStage(btn.getAttribute("data-stage"), "topbar");
      });
    });

    document.querySelectorAll("#ctrl-sort .text-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        global.IceState.setSortMode(btn.getAttribute("data-sort"), "topbar");
      });
    });

    var themeBtn = document.getElementById("btn-theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        global.IceState.toggleTheme("topbar");
      });
    }

    var resetBtn = document.getElementById("btn-reset-all");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        global.IceState.resetAll("topbar");
      });
    }

    var videoCtrl = setupVideoModal();

    global.addEventListener("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      var k = e.key.toLowerCase();
      if (k === "t") global.IceState.toggleTheme("hotkey");
      else if (k === "h") global.IceState.toggleOverlayHanyu(undefined, "hotkey");
      else if (k === "r") global.IceState.resetAll("hotkey");
      else if (k === "v" && videoCtrl) videoCtrl.open();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window);
