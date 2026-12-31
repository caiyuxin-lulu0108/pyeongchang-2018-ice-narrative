/* ============================================================================
   IceState — Unified Reactive Bus for the Archival Ice-Feather Print Canvas
   Default theme: velvet (black) | Alternate: ivory
   ============================================================================ */
(function (global) {
  "use strict";

  var DEFAULT_WHATIF = {
    combo: "actual", // "actual" | "2T" | "3T"
    g1: "actual",    // "actual" | 0 | 1 | 2 | 3
    g2: "actual",    // "actual" | 0 | 1 | 2 | 3
    g3: "actual"     // "actual" | 0 | 1 | 2 | 3
  };

  var state = {
    selectedAthlete: "CHEN Nathan",
    hoveredAthlete: null,
    overlayHanyu: true,
    stage: "all",           // "all" | "SP" | "FS"
    tier: "all",            // "all" | "quad" | "triple" | "nonjump"
    sortMode: "tier",       // "tier" | "order"
    rightWingMode: "tiers", // "tiers" | "pcs"
    hoveredElementKey: null,
    selectedElementKey: "chen-nathan:SP:1",
    activeWing: null,
    tierMetric: "sum",
    theme: "velvet",        
    whatIf: Object.assign({}, DEFAULT_WHATIF)
  };

  var listeners = [];

  function cloneState() {
    return Object.assign({}, state, {
      whatIf: Object.assign({}, state.whatIf)
    });
  }

  function emit(reason, source) {
    var snap = cloneState();
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](snap, reason, source || "system");
      } catch (err) {
        if (global.console && global.console.error) {
          global.console.error("[IceState] Listener error:", err);
        }
      }
    }
  }

  function isWhatIfModified() {
    var w = state.whatIf;
    return (
      w.combo !== "actual" ||
      w.g1 !== "actual" ||
      w.g2 !== "actual" ||
      w.g3 !== "actual"
    );
  }

  var IceState = {
    get: cloneState,

    subscribe: function (fn) {
      if (typeof fn === "function") listeners.push(fn);
      return function unsubscribe() {
        var idx = listeners.indexOf(fn);
        if (idx >= 0) listeners.splice(idx, 1);
      };
    },

    setAthlete: function (name, source) {
      if (!name || state.selectedAthlete === name) return;
      state.selectedAthlete = name;
      state.whatIf = Object.assign({}, DEFAULT_WHATIF);
      var data = global.SKATING_DATA;
      if (data && data.top5 && data.top5[name]) {
        if (name === "CHEN Nathan") {
          state.selectedElementKey = "chen-nathan:SP:1";
        } else if (name === "HANYU Yuzuru") {
          state.selectedElementKey = "hanyu-yuzuru:SP:4";
        } else {
          var spEls = data.top5[name].elements.SP || [];
          state.selectedElementKey = spEls[0] ? spEls[0].key : null;
        }
      }
      emit("athlete", source);
    },

    setHoveredAthlete: function (name, source) {
      if (state.hoveredAthlete === name) return;
      state.hoveredAthlete = name || null;
      emit("hoverAthlete", source);
    },

    toggleOverlayHanyu: function (val, source) {
      var next = typeof val === "boolean" ? val : !state.overlayHanyu;
      if (state.overlayHanyu === next) return;
      state.overlayHanyu = next;
      emit("overlay", source);
    },

    setStage: function (stage, source) {
      if (state.stage === stage) return;
      state.stage = stage;
      emit("stage", source);
    },

    setTier: function (tier, source) {
      var next = state.tier === tier ? "all" : tier;
      state.tier = next;
      emit("tier", source);
    },

    setSortMode: function (mode, source) {
      if (state.sortMode === mode) return;
      state.sortMode = mode;
      emit("sortMode", source);
    },

    setRightWingMode: function (mode, source) {
      if (state.rightWingMode === mode) return;
      state.rightWingMode = mode;
      emit("rightWingMode", source);
    },

    setHoveredElement: function (key, source) {
      if (state.hoveredElementKey === key) return;
      state.hoveredElementKey = key || null;
      emit("hoverElement", source);
    },

    setSelectedElement: function (key, source) {
      if (!key || state.selectedElementKey === key) return;
      state.selectedElementKey = key;
      emit("selectElement", source);
    },

    setActiveWing: function (wing, source) {
      if (state.activeWing === wing) return;
      state.activeWing = wing || null;
      emit("activeWing", source);
    },

    setTierMetric: function(metric) {
      state.tierMetric = metric;
      emit("rightWingMode", "tiers");
    },

    setWhatIf: function (patch, source) {
      var next = Object.assign({}, state.whatIf, patch);
      if (next.combo === "actual") {
        next.g1 = "actual";
      } else if (next.g1 === "actual") {
        next.g1 = 0;
      }
      state.whatIf = next;
      if (state.selectedAthlete !== "CHEN Nathan") {
        state.selectedAthlete = "CHEN Nathan";
      }
      state.hoveredAthlete = null;
      state.selectedElementKey = null;
      state.hoveredElementKey = null;
      if (state.stage === "FS") state.stage = "all";
      state.tier = "all";
      emit("whatIf", source);
    },

    applyWhatIfPreset: function (preset, source) {
      if (preset === "actual") {
        state.whatIf = Object.assign({}, DEFAULT_WHATIF);
      } else if (preset === "pair") {
        state.whatIf = { combo: "actual", g1: "actual", g2: 0, g3: 0 };
      } else if (preset === "combo") {
        state.whatIf = { combo: "2T", g1: 0, g2: 0, g3: 0 };
      } else if (preset === "gold") {
        state.whatIf = { combo: "3T", g1: 2, g2: 2, g3: 2 };
      }
      state.selectedAthlete = "CHEN Nathan";
      state.hoveredAthlete = null;
      state.selectedElementKey = null;
      state.hoveredElementKey = null;
      if (state.stage === "FS") state.stage = "all";
      state.tier = "all";
      emit("whatIf", source);
    },

    setTheme: function (theme, source) {
      var next = theme === "velvet" ? "velvet" : "ivory";
      if (state.theme === next) return;
      state.theme = next;
      document.documentElement.setAttribute("data-theme", next);
      emit("theme", source);
    },

    toggleTheme: function (source) {
      this.setTheme(state.theme === "ivory" ? "velvet" : "ivory", source);
    },

    isWhatIfModified: isWhatIfModified,

    resetAll: function (source) {
      state.selectedAthlete = "CHEN Nathan";
      state.hoveredAthlete = null;
      state.overlayHanyu = true;
      state.stage = "all";
      state.tier = "all";
      state.sortMode = "tier";
      state.rightWingMode = "tiers";
      state.tierMetric = "sum";
      state.hoveredElementKey = null;
      state.selectedElementKey = "chen-nathan:SP:1";
      state.activeWing = null;
      state.whatIf = Object.assign({}, DEFAULT_WHATIF);
      emit("reset", source);
    }
  };

  global.IceState = IceState;
})(window);
