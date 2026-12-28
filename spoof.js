// spoof.js — runs in the page MAIN world at document_start.
//
// Target: bypass guards that whitelist Apple mobile Safari, e.g. security-guard.js.
// That guard's only gate is isAppleMobileSafari(), which returns true only when:
//   - UA looks like iPhone/iPad/iPod + Safari
//   - navigator.vendor is Apple
//   - NOT a Chromium-like browser:
//       * window.chrome exists            -> Chromium signal
//       * navigator.userAgentData exists  -> Chromium signal (Chromium-only API)
//       * vendor contains "Google"        -> Chromium signal
//       * UA contains Chrome/Chromium/Edg/OPR/Firefox/...
// If we clear those Chromium signals and present a clean iPhone Safari fingerprint,
// the guard takes the "valid iOS Safari" branch and never starts anti-inspect.

(function () {
  "use strict";

  var IOS = {
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Mobile/15E148 Safari/604.1",
    platform: "iPhone",
    vendor: "Apple Computer, Inc.",
    appVersion:
      "5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Mobile/15E148 Safari/604.1",
    maxTouchPoints: 5,
    hardwareConcurrency: 6,
    deviceMemory: 4
  };

  function defineGetter(proto, key, value) {
    try {
      Object.defineProperty(proto, key, {
        get: function () { return value; },
        configurable: true,
        enumerable: true
      });
    } catch (_) {}
  }

  // Force a property to read as `undefined`, shadowing any inherited getter.
  // Used to erase Chromium-only signals (window.chrome, navigator.userAgentData).
  function shadowUndefined(obj, key) {
    try {
      Object.defineProperty(obj, key, {
        get: function () { return undefined; },
        configurable: true,
        enumerable: false
      });
    } catch (_) {
      try {
        obj[key] = undefined;
      } catch (_) {}
    }
  }

  // Report an action back to the background logger (shown in Console Log tab)
  function report(cat, msg) {
    try {
      if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.sendMessage === "function") {
        chrome.runtime.sendMessage({ action: "INJECT_LOG", cat: cat, msg: msg });
      }
    } catch (_) {}
  }

  // --- navigator static fingerprint ---
  if (typeof Navigator !== "undefined" && Navigator.prototype) {
    defineGetter(Navigator.prototype, "userAgent", IOS.userAgent);
    defineGetter(Navigator.prototype, "platform", IOS.platform);
    defineGetter(Navigator.prototype, "vendor", IOS.vendor);
    defineGetter(Navigator.prototype, "appVersion", IOS.appVersion);
    defineGetter(Navigator.prototype, "maxTouchPoints", IOS.maxTouchPoints);
    defineGetter(Navigator.prototype, "hardwareConcurrency", IOS.hardwareConcurrency);
    defineGetter(Navigator.prototype, "deviceMemory", IOS.deviceMemory);

    shadowUndefined(Navigator.prototype, "userAgentData");
  }

  // Direct instance overrides (in case page reads navigator directly)
  try {
    defineGetter(navigator, "userAgent", IOS.userAgent);
    defineGetter(navigator, "platform", IOS.platform);
    defineGetter(navigator, "vendor", IOS.vendor);
    defineGetter(navigator, "appVersion", IOS.appVersion);
    defineGetter(navigator, "maxTouchPoints", IOS.maxTouchPoints);
    defineGetter(navigator, "hardwareConcurrency", IOS.hardwareConcurrency);
    defineGetter(navigator, "deviceMemory", IOS.deviceMemory);
    shadowUndefined(navigator, "userAgentData");
  } catch (_) {}

  // CRITICAL: Chromium signal. window.chrome is always present in Chrome;
  // guard reads `!!window.chrome`. Shadow it to undefined on the instance so it
  // shadows the prototype getter.
  try { delete window.chrome; } catch (_) {}
  shadowUndefined(window, "chrome");

  // --- touch support (so touch-capable checks pass) ---
  try {
    if (!("ontouchstart" in window)) {
      Object.defineProperty(window, "ontouchstart", { value: null, writable: true, configurable: true });
      Object.defineProperty(window, "ontouchmove", { value: null, writable: true, configurable: true });
      Object.defineProperty(window, "ontouchend", { value: null, writable: true, configurable: true });
    }
    if (typeof window.TouchEvent === "undefined") {
      window.TouchEvent = function TouchEvent() {};
      window.Touch = function Touch() {};
      window.TouchList = function TouchList() {};
    }
  } catch (_) {}

  // --- devicePixelRatio ---
  try {
    if (!Object.getOwnPropertyDescriptor(window, "devicePixelRatio")) {
      Object.defineProperty(window, "devicePixelRatio", {
        get: function () { return 3; },
        configurable: true
      });
    }
  } catch (_) {}

  // --- screen dimensions (iPhone 12/13/14-ish) ---
  if (typeof Screen !== "undefined" && Screen.prototype) {
    var W = 390, H = 844;
    defineGetter(Screen.prototype, "width", W);
    defineGetter(Screen.prototype, "height", H);
    defineGetter(Screen.prototype, "availWidth", W);
    defineGetter(Screen.prototype, "availHeight", H);
    defineGetter(Screen.prototype, "colorDepth", 24);
    defineGetter(Screen.prototype, "pixelDepth", 24);
    defineGetter(Screen.prototype, "orientation", {
      angle: 0, type: "portrait-primary",
      onchange: null,
      addEventListener: function () {}, removeEventListener: function () {}
    });
  }

  // --- canvas fingerprint noise ---
  // Real devices produce slightly different canvas hashes per render.
  // Add deterministic-per-session noise so the hash isn't stable across reads.
  try {
    // Patch getContext so any 2d context is created with willReadFrequently,
    // silencing the browser's getImageData performance warning.
    var _getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attrs) {
      if (type === "2d" && attrs && typeof attrs === "object") {
        attrs.willReadFrequently = true;
      } else if (type === "2d") {
        attrs = { willReadFrequently: true };
      }
      return _getContext.call(this, type, attrs);
    };

    var _toDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function (type) {
      try {
        var ctx = this.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          var c = ctx.getImageData(0, 0, this.width || 1, this.height || 1);
          // inject 1px noise into the alpha channel of a random pixel
          var i = (Math.random() * c.data.length) & ~3;
          c.data[i + 3] = (c.data[i + 3] + 1) & 255;
          ctx.putImageData(c, 0, 0);
        }
      } catch (_) {}
      return _toDataURL.apply(this, arguments);
    };

    var _getImageData = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (x, y, w, h) {
      var img = _getImageData.apply(this, arguments);
      try {
        var d = img.data;
        var i = (Math.random() * d.length) & ~3;
        d[i + 3] = (d[i + 3] + 1) & 255;
      } catch (_) {}
      return img;
    };
  } catch (_) {}

  // Read config at call-time.
  //
  // IMPORTANT: this script is registered with world:"MAIN", so chrome.storage is
  // NOT reachable here the way it is in an ISOLATED-world content script. The
  // reliable channel is window.__EH_GEO__, which background.js injects on every
  // navigation (see readGeoMode()/buildGeoCfg()). The storage read below is kept
  // only as a best-effort path for the odd case where it does resolve.
  var _geoCfgCache = null;
  var _geoCfgTs = 0;

  function cfgFromWindow() {
    try {
      var w = (typeof window !== "undefined") ? window.__EH_GEO__ : null;
      return (w && typeof w === "object") ? w : null;
    } catch (_) {
      return null;
    }
  }

  function getGeoCfg() {
    // Prefer the injected config: it is the only source that carries geoMode.
    var injected = cfgFromWindow();
    if (injected) {
      _geoCfgCache = injected;
      _geoCfgTs = Date.now();
      return injected;
    }
    if (_geoCfgCache && (Date.now() - _geoCfgTs) < 500) return _geoCfgCache;
    if (_geoCfgCache) return _geoCfgCache;
    return { mode: "auto", geoMode: "wfo" };
  }

  // Async loader: warm the cache from storage when available, otherwise wait for
  // background to inject window.__EH_GEO__. Either way getGeoCfg() above stays
  // correct because it always re-reads the injected object first.
  function loadGeoCfg() {
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local && chrome.storage.local.get) {
        chrome.storage.local.get(["geoMode", "geoManual", "geoDisabled", "geoLat", "geoLng", "geoStyle"], function (d) {
          if (!d) return;
          var disabled = !!d.geoDisabled;
          var rawGeoMode = d.geoMode || "wfo";
          var geoMode = disabled ? "off" : (rawGeoMode === "manual" ? "wfo" : rawGeoMode);
          var style = d.geoStyle || "ios";
          var hasManual = Boolean(d.geoManual && String(d.geoManual).trim().length > 0);
          var mode = disabled ? "off" : (hasManual ? "manual" : "auto");
          var cfg = { mode: mode, geoMode: geoMode, disabled: disabled, style: style };
          if (d.geoLat != null && d.geoLng != null) {
            cfg.lat = parseFloat(d.geoLat);
            cfg.lng = parseFloat(d.geoLng);
          } else if (hasManual) {
            var trimmed = String(d.geoManual).trim();
            var parts = trimmed.includes(",") ? trimmed.split(",") : (trimmed.includes("\t") ? trimmed.split("\t") : trimmed.split(/\s+/));
            if (parts.length >= 2) {
              cfg.lat = parseFloat(parts[0].trim());
              cfg.lng = parseFloat(parts[1].trim());
            }
          }
          _geoCfgCache = cfg;
          _geoCfgTs = Date.now();
          // Only publish when background has not already injected a config,
          // so we never clobber the authoritative geoMode/lat/lng.
          if (!cfgFromWindow()) {
            try { window.__EH_GEO__ = cfg; } catch (_) {}
          }
        });
      }
    } catch (_) {}
  }
  loadGeoCfg();
  // refresh cache periodically in case the user changes config without reload
  try { setInterval(loadGeoCfg, 1000); } catch (_) {}

  // --- GPS spoof (intercept getCurrentPosition/watchPosition) ---
  // Returns coordinate from active injected config (__EH_GEO__), with fail-safe
  // fallbacks to registered WFH home or official office coordinates.
  try {
    var DEFAULT_OFFICE = { lat: -6.254909, lng: 106.8514313 }; // Kalibata main office

    function generateGeoJitter(baseLat, baseLng, style, minR, maxR) {
      var bLat = typeof baseLat === "number" ? baseLat : parseFloat(baseLat);
      var bLng = typeof baseLng === "number" ? baseLng : parseFloat(baseLng);
      if (isNaN(bLat) || isNaN(bLng)) return null;
      var s = style || "ios";
      var minDistance = (typeof minR === "number") ? minR : 1.2;
      var maxDistance = (typeof maxR === "number") ? maxR : 4.8;
      var m_per_deg_lat = 111132.954;
      var m_per_deg_lng = 111132.954 * Math.cos(bLat * (Math.PI / 180));
      var r = minDistance + Math.random() * (maxDistance - minDistance);
      var theta = Math.random() * 2 * Math.PI;
      var dlat = (r * Math.cos(theta)) / m_per_deg_lat;
      var dlng = (r * Math.sin(theta)) / m_per_deg_lng;
      var digits = s === "android" ? 7 : 14;
      return {
        lat: Number((bLat + dlat).toFixed(digits)),
        lng: Number((bLng + dlng).toFixed(digits))
      };
    }

    function pickCoord() {
      var cfg = getGeoCfg();
      var isWfh = isWfhModeActive();

      // Prioritas 1: Jika user mengisi koordinat kustom manual secara eksplisit
      if (cfg && cfg.isManual && cfg.lat != null && cfg.lng != null) {
        var mla = parseFloat(cfg.lat), mln = parseFloat(cfg.lng);
        if (!isNaN(mla) && !isNaN(mln)) return { latitude: mla, longitude: mln };
      }

      if (isWfh) {
        // Prioritas 2: Tarik titik dasar rumah WFH secara dinamis langsung dari profil pegawai (localStorage)
        var baseHome = null;
        try {
          var peg = JSON.parse(localStorage.getItem("pegawai") || "null");
          if (peg && peg.latitude_wfh && peg.longitude_wfh) {
            var plat = parseFloat(peg.latitude_wfh), plng = parseFloat(peg.longitude_wfh);
            if (!isNaN(plat) && !isNaN(plng) && plat !== 0 && plng !== 0) {
              baseHome = { lat: plat, lng: plng };
            }
          }
        } catch (_) {}

        // Prioritas 3: Titik rumah profil yang disinkronkan dari background (cfg.wfhHome)
        if (!baseHome && cfg && cfg.wfhHome && cfg.wfhHome.lat != null && cfg.wfhHome.lng != null) {
          var wlat = parseFloat(cfg.wfhHome.lat), wlng = parseFloat(cfg.wfhHome.lng);
          if (!isNaN(wlat) && !isNaN(wlng) && wlat !== 0 && wlng !== 0) {
            baseHome = { lat: wlat, lng: wlng };
          }
        }

        // Prioritas 4: Jika titik rumah profil ditemukan, hasilkan titik micro-jitter on-the-fly (1.2 - 4.8m)
        if (baseHome) {
          var jittered = generateGeoJitter(baseHome.lat, baseHome.lng, (cfg && cfg.style) || "ios");
          if (jittered) return { latitude: jittered.lat, longitude: jittered.lng };
          return { latitude: baseHome.lat, longitude: baseHome.lng };
        }

        // Prioritas 5: Gunakan cfg.lat jika ada
        if (cfg && cfg.geoMode === "wfh" && cfg.lat != null && cfg.lng != null) {
          var la = parseFloat(cfg.lat), ln = parseFloat(cfg.lng);
          if (!isNaN(la) && !isNaN(ln)) return { latitude: la, longitude: ln };
        }
      }

      if (cfg && cfg.lat != null && cfg.lng != null) {
        var la2 = parseFloat(cfg.lat), ln2 = parseFloat(cfg.lng);
        if (!isNaN(la2) && !isNaN(ln2)) return { latitude: la2, longitude: ln2 };
      }
      return { latitude: DEFAULT_OFFICE.lat, longitude: DEFAULT_OFFICE.lng };
    }

    function fakePos(coord) {
      var c = coord || pickCoord();
      var lat = typeof c.latitude === "number" ? c.latitude : parseFloat(c.latitude);
      var lng = typeof c.longitude === "number" ? c.longitude : parseFloat(c.longitude);
      var coordsObj = {
        latitude: lat,
        longitude: lng,
        altitude: 10,
        accuracy: 5,
        altitudeAccuracy: 5,
        heading: null,
        speed: null
      };

      // Match native GeolocationCoordinates prototype if available
      if (typeof GeolocationCoordinates !== "undefined" && GeolocationCoordinates.prototype) {
        try {
          coordsObj = Object.create(GeolocationCoordinates.prototype, {
            latitude: { value: lat, enumerable: true },
            longitude: { value: lng, enumerable: true },
            accuracy: { value: 5, enumerable: true },
            altitude: { value: 10, enumerable: true },
            altitudeAccuracy: { value: 5, enumerable: true },
            heading: { value: null, enumerable: true },
            speed: { value: null, enumerable: true }
          });
        } catch (_) {}
      }

      var posObj = {
        coords: coordsObj,
        timestamp: Date.now()
      };

      // Match native GeolocationPosition prototype if available
      if (typeof GeolocationPosition !== "undefined" && GeolocationPosition.prototype) {
        try {
          posObj = Object.create(GeolocationPosition.prototype, {
            coords: { value: coordsObj, enumerable: true },
            timestamp: { value: Date.now(), enumerable: true }
          });
        } catch (_) {}
      }

      return posObj;
    }

    // --- Override Geolocation & Permissions API ---
    var targetProto = (typeof Geolocation !== "undefined" && Geolocation.prototype)
      ? Geolocation.prototype
      : navigator.geolocation;

    // Save native implementations before overriding
    var _origGetCurrentPosition = targetProto ? targetProto.getCurrentPosition : null;
    var _origWatchPosition = targetProto ? targetProto.watchPosition : null;
    var _origClearWatch = targetProto ? targetProto.clearWatch : null;
    var _origPermissionsQuery = (typeof Permissions !== "undefined" && Permissions.prototype)
      ? Permissions.prototype.query
      : null;

    function isGeoDisabled() {
      var cfg = getGeoCfg();
      return !!cfg.disabled || cfg.mode === "off";
    }



    report("INJECT", "iOS Safari fingerprint armed — navigator UA/platform/vendor, screen 390x844, touch + Chromium signals (window.chrome, userAgentData) removed");
    report("INJECT", "GPS Location Spoof armed — Geolocation.prototype + Permissions.prototype intercepted");

    if (typeof Permissions !== "undefined" && Permissions.prototype && Permissions.prototype.query) {
      Permissions.prototype.query = function (queryObj) {
        if (!isGeoDisabled() && queryObj && queryObj.name === "geolocation") {
          report("INJECT", "permissions.query(geolocation) → granted (spoofed)");
          return Promise.resolve({
            state: "granted",
            name: "geolocation",
            onchange: null,
            addEventListener: function () {},
            removeEventListener: function () {},
            dispatchEvent: function () { return true; }
          });
        }
        if (_origPermissionsQuery) return _origPermissionsQuery.apply(this, arguments);
        return Promise.reject(new Error("Permissions query not supported"));
      };
    }

    if (targetProto) {
      targetProto.getCurrentPosition = function (success, error, opts) {
        if (isGeoDisabled()) {
          if (_origGetCurrentPosition) return _origGetCurrentPosition.apply(this, arguments);
          return;
        }
        if (typeof success !== "function") return;
        const c = pickCoord();
        setTimeout(function () { success(fakePos(c)); }, 10);
        report("INJECT", "getCurrentPosition intercepted → " + c.latitude + ", " + c.longitude);
      };

      targetProto.watchPosition = function (success, error, opts) {
        if (isGeoDisabled()) {
          if (_origWatchPosition) return _origWatchPosition.apply(this, arguments);
          return 0;
        }
        if (typeof success !== "function") return 0;
        var id = setInterval(function () { success(fakePos()); }, 1000);
        setTimeout(function () { success(fakePos()); }, 10);
        report("INJECT", "watchPosition intercepted → streaming spoofed coords");
        return id;
      };

      targetProto.clearWatch = function (id) {
        if (isGeoDisabled()) {
          if (_origClearWatch) return _origClearWatch.apply(this, arguments);
          return;
        }
        clearInterval(id);
      };
    }

    // Also assign to instance directly as fallback
    if (navigator.geolocation && navigator.geolocation !== targetProto) {
      navigator.geolocation.getCurrentPosition = targetProto.getCurrentPosition;
      navigator.geolocation.watchPosition = targetProto.watchPosition;
      navigator.geolocation.clearWatch = targetProto.clearWatch;
    }
  } catch (_) {}

  // =========================================================================
  // --- SweetAlert2 iOS AppStore Gatekeeper Blocker (Hardened) ---
  // =========================================================================
  var GATE_STYLE_ID = "__eh_gate_block_style__";

  /* =========================================================
     WFH v2 MODE  (opt-in, default OFF)
     Official app v1.0.13 and the /absen-dev/ build validate WFH against
     the employee's REGISTERED HOME point, via POST /api/absensi/v2/cek-lokasi.
     The legacy Presensi Lama page still calls POST /api/absensi/cek-lokasi,
     whose server response validates against OFFICE coordinates instead —
     measured on a real account: distance_meter 17787 (rejected,
     allowed:false) on v1 vs 0.57 (allowed:true) on v2 for the same input.

     So the fix is a single, surgical URL rewrite of that one fetch. The page's
     own response parsing already understands every v2 field it needs:
       - d.office_latitude / d.office_longitude  -> v2 returns the HOME point
       - d.distance_meter                         -> v2 returns home-relative distance
       - d.absen_token / d.absen_token_expired_at -> ONLY v2 returns these;
         ambilAbsenTokenDariResponse() already reads them, v1 never sends them.
     The submit payload then carries that token to /api/proxy/addpresensi-ios.

     Design rule: never break submission. If anything is not exactly as expected
     the rewrite stays off and the page behaves exactly as before.
     ========================================================= */

  // Only the legacy Presensi Lama paths need this. The /absen-dev/ build
  // already renders "R" from the server — never touch it, or we would
  // override markup that is already correct.
  function onLegacyWfhPage() {
    try {
      var p = (typeof window !== "undefined" && window.location) ? String(window.location.pathname) : "";
      // Explicitly exclude anything under /absen-dev/
      if (/\/absen-dev\//i.test(p)) return false;
      if (/\/cek-lokasi-(wfh|wfa)\/?$/i.test(p)) return true;
      try {
        if (window.sessionStorage && window.sessionStorage.getItem("ehAbsenMode") === "WFH") return true;
      } catch (_) {}
      return false;
    } catch (_) {
      return false;
    }
  }

  function isWfhModeActive() {
    try {
      var p = (typeof window !== "undefined" && window.location) ? String(window.location.pathname) : "";
      var isPathWfh = /\/cek-lokasi-(wfh|wfa)\/?$/i.test(p);
      var isSessionWfh = false;
      try {
        if (window.sessionStorage && window.sessionStorage.getItem("ehAbsenMode") === "WFH") isSessionWfh = true;
      } catch (_) {}

      // Jika halaman secara eksplisit adalah rute WFH, mode WFH selalu aktif
      if (isPathWfh || isSessionWfh) return true;

      var cfg = getGeoCfg();
      if (cfg && cfg.disabled) return false;
      if (!cfg) return false;
      var m = cfg.geoMode || cfg.mode;
      return m === "wfh";
    } catch (_) {
      return false;
    }
  }

  function hasInjectedCfg() {
    try {
      var w = (typeof window !== "undefined") ? window.__EH_GEO__ : null;
      return !!(w && typeof w === "object");
    } catch (_) {
      return false;
    }
  }

  // The master switch. Requires:
  //   1. Explicit WFH page / session OR
  //   2. "WFH v2 Mode" toggle on + user in WFH geo mode.
  function wfhV2Enabled() {
    try {
      var p = (typeof window !== "undefined" && window.location) ? String(window.location.pathname) : "";
      if (/\/cek-lokasi-(wfh|wfa)\/?$/i.test(p)) return true;
      try {
        if (window.sessionStorage && window.sessionStorage.getItem("ehAbsenMode") === "WFH") return true;
      } catch (_) {}

      var w = (typeof window !== "undefined") ? window.__EH_WFH_V2__ : null;
      var on = (w === undefined || w === null) ? true : !!w;
      if (!on) return false;
      return isWfhModeActive() || (!hasInjectedCfg() && onLegacyWfhPage());
    } catch (_) {
      return false;
    }
  }

  // Proactively intercept L.divIcon so the red marker is born as "R" from the very start
  function interceptLeafletDivIcon() {
    try {
      if (typeof window.L !== "undefined" && window.L.divIcon && !window.L.divIcon._ehIntercepted) {
        var origDivIcon = window.L.divIcon;
        window.L.divIcon = function (options) {
          if (wfhV2Enabled() && options && typeof options.html === "string") {
            options.html = options.html.replace(/>\s*K\s*</g, ">R<");
          }
          return origDivIcon.apply(this, arguments);
        };
        window.L.divIcon._ehIntercepted = true;
      }
    } catch (_) {}
  }

  function relabelWfhMarker() {
    if (!wfhV2Enabled()) return false;
    interceptLeafletDivIcon();
    var changed = false;
    try {
      // Leaflet renders our divIcon as .leaflet-marker-icon > div (the colored badge).
      var badges = document.querySelectorAll(".leaflet-marker-icon div, .custom-div-icon div");
      for (var i = 0; i < badges.length; i++) {
        var b = badges[i];
        var txt = (b.textContent || "").trim();
        if (txt === "K" && !b.dataset.ehRelabelled) {
          b.textContent = "R";
          b.dataset.ehRelabelled = "1";
          changed = true;
        }
      }

      // Popup label follows the same wording as the official app.
      var popups = document.querySelectorAll(".leaflet-popup-content, .leaflet-popup-content *");
      for (var j = 0; j < popups.length; j++) {
        var p = popups[j];
        if (p.textContent && /lokasi\s+kantor/i.test(p.textContent)) {
          p.textContent = p.textContent.replace(/lokasi\s+kantor/gi, "Rumah WFH");
          changed = true;
        }
      }
    } catch (_) {}
    return changed;
  }

  // Distance label: the old page says "Jarak ke kantor". Under WFH v2 the
  // anchor is conceptually the employee's home, so match the app's wording.
  // Text-only: never touches the computed number itself.
  function relabelWfhDistance() {
    if (!wfhV2Enabled()) return false;
    var changed = false;
    try {
      var walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
      var node;
      var guard = 0;
      while ((node = walker.nextNode()) && guard++ < 20000) {
        var t = node.nodeValue;
        if (!t) continue;
        var next = t
          .replace(/Jarak\s+ke\s+kantor/gi, "Jarak ke rumah")
          .replace(/Koordinat\s+kantor/gi, "Koordinat rumah")
          .replace(/Radius\s+kantor/gi, "Radius rumah")
          .replace(/Lokasi\s+kantor/gi, "Lokasi rumah")
          .replace(/dalam\s+radius\s+lokasi\s+kerja/gi, "dalam radius lokasi rumah");
        if (next !== t) {
          node.nodeValue = next;
          changed = true;
        }
      }
    } catch (_) {}
    return changed;
  }

  // ---- Canvas Watermark / Overlay Sanitization for WFH Photo ----
  //
  // On the legacy WFH page, drawOverlayScene hardcodes "Office: ..." and "Radius: ..."
  // in drawLabelBox, and hardcodes "K" marker pin + "S: Saya   K: Kantor" legend on
  // the mini-map canvas. When WFH is active, intercept CanvasRenderingContext2D.prototype.fillText
  // and strokeText (plus window.drawLabelBox if exposed) so the captured attendance photo carries
  // authentic WFH labels: "Rumah WFH: ...", "Radius WFH: ...", "R" pin, and "S: Saya  R: Rumah",
  // matching the official mobile attendance app 1:1.
  function isWfhActiveForWatermark() {
    try {
      if (onLegacyWfhPage()) return true;
      if (isWfhModeActive()) return true;
      if (wfhV2Enabled()) return true;
      return false;
    } catch (_) {
      return false;
    }
  }

  function sanitizeWfhText(text) {
    if (typeof text !== "string") return text;
    if (!isWfhActiveForWatermark()) return text;

    var str = text;

    // 1. "Office: -6.xxx, 106.xxx" -> "Rumah WFH: -6.xxx, 106.xxx"
    if (/^\s*Office\s*:/i.test(str)) {
      str = str.replace(/^\s*Office\s*:\s*/i, "Rumah WFH: ");
    } else if (/\bOffice\s*:\s*-?\d+/i.test(str)) {
      str = str.replace(/\bOffice\s*:\s*/gi, "Rumah WFH: ");
    }

    // 2. "Radius: 80 meter" -> "Radius WFH: 80 meter" (prevent duplicate "Radius WFH WFH")
    if (/^\s*Radius\s*:\s*(?!WFH)/i.test(str)) {
      str = str.replace(/^\s*Radius\s*:\s*/i, "Radius WFH: ");
    }

    // 3. Mini-map pin marker: "K" -> "R"
    if (str.trim() === "K") {
      str = "R";
    }

    // 4. Mini-map legend: "S: Saya   K: Kantor" -> "S: Saya  R: Rumah"
    if (/S\s*:\s*Saya\s+K\s*:\s*Kantor/i.test(str)) {
      str = str.replace(/S\s*:\s*Saya\s+K\s*:\s*Kantor/gi, "S: Saya  R: Rumah");
    } else if (/K\s*:\s*Kantor/i.test(str)) {
      str = str.replace(/K\s*:\s*Kantor/gi, "R: Rumah");
    }

    // 5. Status text if rendered (e.g. on /cek-lokasi): "Status: WFO" -> "Status: WFH"
    if (/Status\s*:\s*WFO/i.test(str)) {
      str = str.replace(/Status\s*:\s*WFO/gi, "Status: WFH");
    }

    return str;
  }

  function patchCanvasWfhWatermark() {
    try {
      if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype._ehWfhPatched) {
        var origFillText = CanvasRenderingContext2D.prototype.fillText;
        var origStrokeText = CanvasRenderingContext2D.prototype.strokeText;

        CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
          var filtered = sanitizeWfhText(text);
          if (arguments.length > 3) {
            return origFillText.call(this, filtered, x, y, maxWidth);
          }
          return origFillText.call(this, filtered, x, y);
        };

        if (origStrokeText) {
          CanvasRenderingContext2D.prototype.strokeText = function (text, x, y, maxWidth) {
            var filtered = sanitizeWfhText(text);
            if (arguments.length > 3) {
              return origStrokeText.call(this, filtered, x, y, maxWidth);
            }
            return origStrokeText.call(this, filtered, x, y);
          };
        }

        CanvasRenderingContext2D.prototype._ehWfhPatched = true;
      }

      // Also patch window.drawLabelBox if exposed
      if (typeof window !== "undefined" && typeof window.drawLabelBox === "function" && !window.drawLabelBox._ehPatched) {
        var origDrawLabelBox = window.drawLabelBox;
        window.drawLabelBox = function (ctx, lines, x, y, w, lineHeight) {
          if (isWfhActiveForWatermark() && Array.isArray(lines)) {
            lines = lines.map(sanitizeWfhText);
            if (typeof w === "number") {
              var isBottomBox = lines.some(function (l) {
                return typeof l === "string" && (/\bOffice\s*:/i.test(l) || /\bRumah WFH\s*:/i.test(l));
              });
              if (isBottomBox) {
                w = Math.max(w, 290);
              }
            }
          }
          return origDrawLabelBox.call(this, ctx, lines, x, y, w, lineHeight);
        };
        window.drawLabelBox._ehPatched = true;
      }
    } catch (_) {}
  }

  // Install canvas watermark patch immediately
  patchCanvasWfhWatermark();

  // ---- Foto kehadiran 9:16 (720x1280) ----
  //
  // Halaman menyusun foto dari frame kamera, lalu menggambar label (dan mini-map
  // untuk WFH) di atas kanvas yang ukurannya mengikuti frame itu. Supaya hasil
  // akhirnya 720x1280 seperti aplikasi resmi, frame kamera disodorkan ke halaman
  // sebagai kanvas 720x1280 (cover-crop, fokus tengah) — hanya selama
  // capturePhotoFromVideo berjalan. Ukuran kanvas dan posisi seluruh label pun
  // otomatis mengikuti 720x1280.
  var PHOTO_TARGET_W = 720;
  var PHOTO_TARGET_H = 1280;
  var PHOTO_ASPECT_916 = PHOTO_TARGET_W / PHOTO_TARGET_H;

  function buildPhotoSource916(src) {
    if (!src) return null;

    var sw = Number(src.videoWidth || src.width || src.naturalWidth || 0);
    var sh = Number(src.videoHeight || src.height || src.naturalHeight || 0);
    if (!sw || !sh) return null;

    var cropW = sw;
    var cropH = sh;

    if (sw / sh > PHOTO_ASPECT_916) {
      // Sumber lebih lebar dari 9:16 -> potong kiri-kanan, fokus tengah.
      cropW = Math.max(1, Math.round(sh * PHOTO_ASPECT_916));
    } else {
      // Sumber lebih tinggi dari 9:16 -> potong atas-bawah, fokus tengah.
      cropH = Math.max(1, Math.round(sw / PHOTO_ASPECT_916));
    }

    var sx = Math.max(0, Math.round((sw - cropW) / 2));
    var sy = Math.max(0, Math.round((sh - cropH) / 2));

    try {
      var canvas = document.createElement("canvas");
      canvas.width = PHOTO_TARGET_W;
      canvas.height = PHOTO_TARGET_H;

      var ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.drawImage(src, sx, sy, cropW, cropH, 0, 0, PHOTO_TARGET_W, PHOTO_TARGET_H);

      // Halaman membaca properti ini seperti elemen <video>.
      try {
        Object.defineProperty(canvas, "readyState", { value: 4, configurable: true });
        Object.defineProperty(canvas, "videoWidth", { value: PHOTO_TARGET_W, configurable: true });
        Object.defineProperty(canvas, "videoHeight", { value: PHOTO_TARGET_H, configurable: true });
      } catch (_) {
        canvas.readyState = 4;
        canvas.videoWidth = PHOTO_TARGET_W;
        canvas.videoHeight = PHOTO_TARGET_H;
      }

      return canvas;
    } catch (_) {
      return null;
    }
  }

  function patchAttendancePhoto916() {
    try {
      if (typeof window === "undefined") return;
      var origCapture = window.capturePhotoFromVideo;
      if (typeof origCapture !== "function" || origCapture._ehPhoto916) return;

      var wrapped = async function () {
        var prevDesc = Object.getOwnPropertyDescriptor(document, "getElementById");
        var swapped = false;

        try {
          // Hanya panggilan $("video") pertama selama capture yang dialihkan.
          Object.defineProperty(document, "getElementById", {
            configurable: true,
            writable: true,
            value: function (id) {
              var real = prevDesc && typeof prevDesc.value === "function"
                ? prevDesc.value.call(document, id)
                : Document.prototype.getElementById.call(document, id);

              if (!swapped && id === "video") {
                swapped = true;
                var framed = buildPhotoSource916(real);
                if (framed) return framed;
              }

              return real;
            }
          });

          return await origCapture.apply(this, arguments);
        } finally {
          try {
            if (prevDesc) {
              Object.defineProperty(document, "getElementById", prevDesc);
            } else {
              delete document.getElementById;
            }
          } catch (_) {}
        }
      };

      wrapped._ehPhoto916 = true;
      window.capturePhotoFromVideo = wrapped;
    } catch (_) {}
  }

  // Patch bisa dipasang sekarang (kalau fungsi halaman sudah ada) atau belakangan.
  patchAttendancePhoto916();

  // ---- Endpoint rewrite: /api/absensi/cek-lokasi -> /api/absensi/v2/cek-lokasi ----
  //
  // Only that ONE endpoint. Everything else the page calls (liveness, photo
  // upload, by-enroll, addpresensi-ios, wfh-radius) is left untouched.
  var V1_PATH = "/api/absensi/cek-lokasi";
  var V2_PATH = "/api/absensi/v2/cek-lokasi";

  function shouldRewriteWfhFetch(input, init) {
    if (!wfhV2Enabled()) return false;
    if (!onLegacyWfhPage()) return false;

    var url = null;
    try {
      url = typeof input === "string" ? input : (input && input.url) || "";
    } catch (_) {
      return false;
    }
    if (!url) return false;

    // Normalise absolute URLs down to a path so we match the BASE_URL form
    // (https://presensi.kemendesa.go.id/api/absensi/cek-lokasi).
    var path = url;
    var m = String(url).match(/^https?:\/\/[^/]+(\/[^?#]*)/);
    if (m) path = m[1];

    // Must be exactly the v1 endpoint — never touch v2, never touch the
    // WFO submit endpoints (/api/absensi/dev/check, /dev/submit).
    if (path === V1_PATH) return true;
    return false;
  }

  function installFetchRewrite() {
    if (typeof window.fetch !== "function") return false;
    if (window.__EH_FETCH_REWRITE__) return true;

    var origFetch = window.fetch;
    var wrapped = function (input, init) {
      var args = arguments;
      var doRewrite = false;
      try {
        doRewrite = shouldRewriteWfhFetch(input, init);
      } catch (_) {
        doRewrite = false;
      }

      if (doRewrite) {
        // Rewrite only the URL. Body, headers, method and credentials are
        // passed through untouched — the page sends status:"WFH" already.
        var newInput = input;
        try {
          if (typeof input === "string") {
            newInput = input.replace(V1_PATH, V2_PATH);
          } else if (input && typeof input === "object" && typeof input.url === "string") {
            var cloned = {};
            for (var k in input) {
              if (Object.prototype.hasOwnProperty.call(input, k)) cloned[k] = input[k];
            }
            cloned.url = input.url.replace(V1_PATH, V2_PATH);
            newInput = cloned;
          }
        } catch (_) {
          newInput = input;
        }

        try {
          if (typeof console !== "undefined" && console.info) {
            console.info("[eh-Presensi] WFH v2: cek-lokasi -> v2/cek-lokasi");
          }
        } catch (_) {}

        return origFetch.apply(window, [newInput].concat(Array.prototype.slice.call(args, 1)));
      }

      return origFetch.apply(window, args);
    };

    try {
      window.fetch = wrapped;
      window.__EH_FETCH_REWRITE__ = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  try {
    installFetchRewrite();
    // The page may install its own fetch later; re-assert defensively for a
    // short window, then stop so we never fight the page indefinitely.
    var _rewriteTries = 0;
    var _rewriteTimer = setInterval(function () {
      if (++_rewriteTries > 20 || window.__EH_FETCH_REWRITE__) {
        clearInterval(_rewriteTimer);
        return;
      }
      installFetchRewrite();
    }, 200);
  } catch (_) {}

  try {
    var _wfhRelabelCount = 0;
    var _wfhRelabelTimer = setInterval(function () {
      _wfhRelabelCount++;
      if (_wfhRelabelCount > 40) {
        clearInterval(_wfhRelabelTimer);
        return;
      }
      relabelWfhMarker();
      relabelWfhDistance();
      patchCanvasWfhWatermark();
      patchAttendancePhoto916();
    }, 250);

    var _wfhMarkerObserver = new MutationObserver(function () {
      relabelWfhMarker();
      relabelWfhDistance();
      patchCanvasWfhWatermark();
      patchAttendancePhoto916();
    });
    _wfhMarkerObserver.observe(document.documentElement, { childList: true, subtree: true });

    document.addEventListener("DOMContentLoaded", function () {
      relabelWfhMarker();
      relabelWfhDistance();
      patchCanvasWfhWatermark();
      patchAttendancePhoto916();
    });
    window.addEventListener("load", function () {
      relabelWfhMarker();
      relabelWfhDistance();
      patchCanvasWfhWatermark();
      patchAttendancePhoto916();
    });
  } catch (_) {}

  function isGateBlockEnabled() {
    if (typeof window !== "undefined" && window.__EH_GATE_BLOCK__ !== undefined) {
      return !!window.__EH_GATE_BLOCK__;
    }
    try {
      if (typeof localStorage !== "undefined") {
        var v = localStorage.getItem("__EH_GATE_BLOCK__");
        if (v !== null) return v === "1";
      }
    } catch (_) {}
    return true; // Default active protection against iOS AppStore gatekeeper modal
  }

  function applyGateBlock() {
    if (!isGateBlockEnabled()) return;

    // 1. Surgical CSS: targets ONLY the iOS AppStore gate modal container/wrap.
    // NEVER target generic .swal2-container or #swal2-title, and NEVER hijack body overflow globally!
    try {
      var existingStyle = document.getElementById(GATE_STYLE_ID);
      if (!existingStyle) {
        var style = document.createElement("style");
        style.id = GATE_STYLE_ID;
        style.textContent = [
          ".swal2-container:has(.ios-appstore-gate-popup),",
          ".swal2-container:has(.ios-appstore-gate-wrap),",
          ".swal2-container:has(a[href*='id6800222797']),",
          ".swal2-container:has(a[href*='epresensi-kemendespdt']),",
          ".ios-appstore-gate-popup,",
          ".ios-appstore-gate-wrap {",
          "  display: none !important;",
          "  opacity: 0 !important;",
          "  visibility: hidden !important;",
          "  pointer-events: none !important;",
          "  z-index: -999999 !important;",
          "}"
        ].join("\n");
        (document.head || document.documentElement).appendChild(style);
      }
    } catch (_) {}

    // 2. Scan and remove any existing gatekeeper modal in DOM
    purgeGateElements();
  }

  function purgeGateElements() {
    if (!isGateBlockEnabled()) return false;
    var purged = false;
    try {
      // Find elements strictly associated with the iOS AppStore gatekeeper modal
      var candidates = document.querySelectorAll(
        ".ios-appstore-gate-popup, .ios-appstore-gate-wrap, a[href*='id6800222797'], a[href*='epresensi-kemendespdt']"
      );
      for (var i = 0; i < candidates.length; i++) {
        var el = candidates[i];
        var container = (el.closest && el.closest(".swal2-container")) || el;
        if (container && container.parentNode) {
          container.parentNode.removeChild(container);
          purged = true;
        }
      }

      // Check specifically for the text of the gatekeeper modal in swal containers
      var swals = document.querySelectorAll(".swal2-container");
      for (var j = 0; j < swals.length; j++) {
        var s = swals[j];
        var title = s.querySelector && s.querySelector("#swal2-title");
        var htmlCont = s.querySelector && s.querySelector("#swal2-html-container");
        var fullText = (title ? title.textContent : "") + " " + (htmlCont ? htmlCont.textContent : "");
        if (
          fullText.indexOf("Versi Web Sudah Tidak Digunakan") !== -1 ||
          fullText.indexOf("Akses ePresensi KemendesPDT") !== -1 ||
          fullText.indexOf("id6800222797") !== -1
        ) {
          if (s.parentNode) {
            s.parentNode.removeChild(s);
            purged = true;
          }
        }
      }

      // Only clean up body classes if the gate modal was actually purged AND no other valid modal is showing
      if (purged) {
        try {
          if (typeof window.Swal !== "undefined" && typeof window.Swal.close === "function") {
            window.Swal.close();
          }
        } catch (_) {}
        var remaining = document.querySelectorAll(".swal2-container");
        if (!remaining.length) {
          document.documentElement.classList.remove("swal2-shown", "swal2-height-auto");
          document.documentElement.style.overflow = "";
          if (document.body) {
            document.body.classList.remove("swal2-shown", "swal2-height-auto");
            document.body.style.overflow = "";
            document.body.style.paddingRight = "";
          }
        }
        report("GATE", "Purged SweetAlert2 iOS AppStore modal from DOM");
      }
    } catch (_) {}
    return purged;
  }

  function removeGateBlock() {
    try {
      var style = document.getElementById(GATE_STYLE_ID);
      if (style) style.remove();
    } catch (_) {}
  }

  window.__EH_APPLY_GATE_BLOCK__ = function () {
    window.__EH_GATE_BLOCK__ = true;
    try { if (typeof localStorage !== "undefined") localStorage.setItem("__EH_GATE_BLOCK__", "1"); } catch (_) {}
    applyGateBlock();
  };
  window.__EH_REMOVE_GATE_BLOCK__ = function () {
    window.__EH_GATE_BLOCK__ = false;
    try { if (typeof localStorage !== "undefined") localStorage.setItem("__EH_GATE_BLOCK__", "0"); } catch (_) {}
    removeGateBlock();
  };

  // Run immediately at document_start
  applyGateBlock();

  // Hook DOMContentLoaded and window load
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", applyGateBlock, { once: true });
    } else {
      applyGateBlock();
    }
    window.addEventListener("load", applyGateBlock, { once: true });
  }

  // Poller interval for first 4 seconds to catch any delayed or asynchronous SweetAlert triggers
  try {
    var _gatePollCount = 0;
    var _gatePollTimer = setInterval(function () {
      _gatePollCount++;
      if (_gatePollCount > 20) {
        clearInterval(_gatePollTimer);
        return;
      }
      if (isGateBlockEnabled()) {
        purgeGateElements();
      }
    }, 200);
  } catch (_) {}

  // MutationObserver to catch dynamic creation instantly without false-positives
  try {
    var gateObserver = new MutationObserver(function (mutations) {
      if (!isGateBlockEnabled()) return;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        for (var j = 0; j < m.addedNodes.length; j++) {
          var node = m.addedNodes[j];
          if (node.nodeType !== 1) continue;
          if (
            (node.classList && (node.classList.contains("ios-appstore-gate-popup") || node.classList.contains("ios-appstore-gate-wrap") || node.classList.contains("swal2-container") || node.classList.contains("swal2-popup"))) ||
            (node.querySelector && node.querySelector(".ios-appstore-gate-popup, .ios-appstore-gate-wrap, a[href*='id6800222797'], a[href*='epresensi-kemendespdt']")) ||
            (node.textContent && (node.textContent.indexOf("Versi Web Sudah Tidak Digunakan") !== -1 || node.textContent.indexOf("id6800222797") !== -1))
          ) {
            purgeGateElements();
            return;
          }
        }
      }
    });
    gateObserver.observe(document.documentElement, { childList: true, subtree: true });
  } catch (_) {}

  // Hook window.Swal safely without breaking prototypes or legitimate dialogs
  function isBlockedSwalArgs(args) {
    if (!isGateBlockEnabled() || !args || !args.length) return false;
    try {
      for (var i = 0; i < args.length; i++) {
        var a = args[i];
        if (!a) continue;
        if (typeof a === "string") {
          if (
            a.indexOf("ios-appstore") !== -1 ||
            a.indexOf("Versi Web Sudah Tidak Digunakan") !== -1 ||
            a.indexOf("id6800222797") !== -1 ||
            a.indexOf("Akses ePresensi") !== -1
          ) {
            return true;
          }
        } else if (typeof a === "object") {
          var str = "";
          try { str = JSON.stringify(a); } catch (_) {
            str = (a.title || "") + " " + (a.text || "") + " " + (a.html || "");
          }
          if (
            str.indexOf("ios-appstore") !== -1 ||
            str.indexOf("Versi Web Sudah Tidak Digunakan") !== -1 ||
            str.indexOf("id6800222797") !== -1 ||
            str.indexOf("epresensi-kemendespdt") !== -1 ||
            str.indexOf("Akses ePresensi") !== -1
          ) {
            return true;
          }
        }
      }
    } catch (_) {}
    return false;
  }

  function wrapSwal(target) {
    if (!target || target.__eh_proxied__) return target;
    try {
      var proxy = new Proxy(target, {
        apply: function (fn, thisArg, args) {
          if (isBlockedSwalArgs(args)) {
            report("GATE", "Suppressed Swal() call for iOS AppStore gatekeeper");
            return Promise.resolve({ isConfirmed: false, isDenied: false, isDismissed: true, value: false });
          }
          return Reflect.apply(fn, thisArg, args);
        },
        get: function (obj, prop, receiver) {
          if (prop === "__eh_proxied__") return true;
          if (prop === "fire") {
            var origFire = obj.fire;
            if (typeof origFire === "function") {
              return function () {
                if (isBlockedSwalArgs(arguments)) {
                  report("GATE", "Suppressed Swal.fire() for iOS AppStore gatekeeper");
                  return Promise.resolve({ isConfirmed: false, isDenied: false, isDismissed: true, value: false });
                }
                return origFire.apply(obj, arguments);
              };
            }
          }
          return Reflect.get(obj, prop, receiver);
        }
      });
      return proxy;
    } catch (_) {
      return target;
    }
  }

  var _swalVal = wrapSwal(window.Swal);

  try {
    Object.defineProperty(window, "Swal", {
      configurable: true,
      enumerable: true,
      get: function () { return _swalVal; },
      set: function (v) { _swalVal = wrapSwal(v); }
    });
    Object.defineProperty(window, "sweetAlert", {
      configurable: true,
      enumerable: true,
      get: function () { return _swalVal; },
      set: function (v) { _swalVal = wrapSwal(v); }
    });
  } catch (_) {
    window.Swal = _swalVal;
  }

  // Clean up any legacy Revamp UI artifacts
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("__EH_REVAMP_UI__");
    }
    delete window.__EH_REVAMP_UI__;
    delete window.__EH_APPLY_REVAMP_UI__;
  } catch (_) {}

})();
