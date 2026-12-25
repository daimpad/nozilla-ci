/* ============================================================================
   nozilla Video-Player (vanilla, zero dependencies)

   <figure class="nz-player" data-nz-player>
     <video controls playsinline preload="metadata" poster="vorschau.jpg">
       <source src="film.mp4" type="video/mp4"/>
       <track kind="subtitles" src="untertitel.de.vtt" srclang="de" label="Deutsch" default/>
     </video>
   </figure>
   <script src="video-player.js" defer></script>

   `default` on a track: subtitles are on until the visitor switches them off.
   The choice is kept in this browser (localStorage "nz-untertitel") and holds
   for every film. The language of the buttons follows the next lang attribute.
   Players that are added later: nz.player(figure).
============================================================================ */
(function () {
  "use strict";
  var nz = (window.nz = window.nz || {});
  var STORE = "nz-untertitel";
  var IDLE_MS = 3000;
  var SEEK_SEC = 5;

  var TEXT = {
    de: {
      region: "Video", play: "Abspielen", pause: "Anhalten", seek: "Stelle im Film", of: "von",
      cc: "Untertitel", lang: "Sprache der Untertitel", mute: "Ton ausschalten", unmute: "Ton einschalten",
      full: "Vollbild", exit: "Vollbild beenden", space: "Leertaste",
      error: "Das Video lädt nicht. Bitte laden Sie die Seite neu."
    },
    en: {
      region: "Video", play: "Play", pause: "Pause", seek: "Position in the film", of: "of",
      cc: "Subtitles", lang: "Subtitle language", mute: "Mute", unmute: "Unmute",
      full: "Full screen", exit: "Exit full screen", space: "Space",
      error: "The video does not load. Please reload the page."
    }
  };

  /* Paths of the CI icons nz-play, nz-pause … (project/assets/icons). The
     signature takes the colour of the text: green stays with the start sign. */
  var ICON = {
    play: '<path d="M18 10 L52 32 L18 54 Z"/>',
    pause: '<rect x="16" y="12" width="10" height="40"/><rect x="38" y="12" width="10" height="40"/>',
    sound: '<path d="M8 24 H18 L30 12 V52 L18 40 H8 Z"/><path d="M38 24 A11 11 0 0 1 38 40"/><path d="M46 17 A21 21 0 0 1 46 47"/>',
    muted: '<path d="M8 24 H18 L30 12 V52 L18 40 H8 Z"/><path d="M40 24 L56 40"/><path d="M56 24 L40 40"/>',
    full: '<path d="M12 26 V12 H26"/><path d="M38 12 H52 V26"/><path d="M52 38 V52 H38"/><path d="M26 52 H12 V38"/>',
    exit: '<path d="M26 12 V26 H12"/><path d="M52 26 H38 V12"/><path d="M38 52 V38 H52"/><path d="M12 38 H26 V52"/>',
    cc: '<rect x="6" y="14" width="52" height="36"/><path d="M28 26 A8 8 0 0 0 16 32 A8 8 0 0 0 28 38"/><path d="M48 26 A8 8 0 0 0 36 32 A8 8 0 0 0 48 38"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square" aria-hidden="true" focusable="false">' +
      ICON[name] + '<rect x="54" y="54" width="6" height="6" fill="currentColor" stroke="none"/></svg>';
  }

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    n.className = cls;
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function button(cls) { return el("button", "nz-player__btn" + (cls ? " " + cls : ""), { type: "button" }); }

  function clock(sec) {
    sec = isFinite(sec) ? Math.floor(sec) : 0;
    var h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
    return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function recall() { try { return localStorage.getItem(STORE); } catch (e) { return null; } }
  function remember(on) { try { localStorage.setItem(STORE, on ? "an" : "aus"); } catch (e) { /* private mode */ } }

  var playing = null;   // only one film speaks at a time

  nz.player = function (root) {
    var video = root.querySelector("video");
    if (!video || root.nzPlayer) return;
    root.nzPlayer = true;

    var langHost = root.closest("[lang]");
    var pageLang = ((langHost && langHost.getAttribute("lang")) || "de").slice(0, 2).toLowerCase();
    var t = TEXT[pageLang] || TEXT.de;

    /* ── Build ──────────────────────────────────────────────────────────── */
    video.controls = false;
    video.setAttribute("playsinline", "");
    if (!root.hasAttribute("aria-label") && !root.hasAttribute("aria-labelledby")) {
      root.setAttribute("aria-label", video.getAttribute("aria-label") || video.title || t.region);
    }
    if (!root.hasAttribute("role")) root.setAttribute("role", "group");

    var stage = el("div", "nz-player__stage");
    video.parentNode.insertBefore(stage, video);
    stage.appendChild(video);
    var start = el("span", "nz-player__start", { "aria-hidden": "true" });
    start.innerHTML = icon("play");
    var caption = el("div", "nz-player__caption");
    var line = document.createElement("p");
    caption.appendChild(line);
    var message = el("p", "nz-player__message", { role: "alert" });
    message.hidden = true;
    stage.appendChild(start);
    stage.appendChild(caption);
    stage.appendChild(message);

    var controls = el("div", "nz-player__controls");
    var bar = el("div", "nz-player__bar");
    var play = button();
    var seek = el("input", "nz-player__seek", { type: "range", min: "0", max: "0", step: "any", value: "0", "aria-label": t.seek });
    var time = el("span", "nz-player__time");
    var now = document.createTextNode("0:00");
    var total = document.createElement("span");
    time.appendChild(now);
    time.appendChild(total);
    var cc = button("nz-player__btn--cc");
    cc.innerHTML = icon("cc") + "<span>" + t.cc + "</span>";
    cc.title = t.cc + " (U)";
    var lang = button();
    var mute = button();
    var full = button();
    [play, seek, time, cc, lang, mute, full].forEach(function (n) { bar.appendChild(n); });
    controls.appendChild(bar);
    stage.parentNode.insertBefore(controls, stage.nextSibling);

    function face(btn, name, label, key) {
      btn.innerHTML = icon(name);
      btn.setAttribute("aria-label", label);
      btn.title = label + " (" + key + ")";
    }

    /* ── Subtitles ──────────────────────────────────────────────────────────
       The browser only loads and times the cues (mode "hidden"); the text is
       drawn here, because ::cue allows neither place nor size reliably. The
       full screen of the iPhone takes the video alone: there the browser
       draws ("showing"). */
    var tracks = Array.prototype.filter.call(video.querySelectorAll("track"), function (n) {
      return n.kind === "subtitles" || n.kind === "captions";
    });
    var preset = tracks.filter(function (n) { return n.default; })[0];
    var chosen = preset || tracks.filter(function (n) { return n.srclang.slice(0, 2) === pageLang; })[0] || tracks[0];
    var stored = recall();
    var on = stored ? stored === "an" : !!preset;
    var nativeFull = false;

    function draw() {
      var text = "";
      var cues = on && chosen && chosen.track.cues;
      if (cues) {
        var at = video.currentTime;
        text = Array.prototype.filter.call(cues, function (c) { return c.startTime <= at && at < c.endTime; })
          .map(function (c) { return c.getCueAsHTML ? c.getCueAsHTML().textContent : c.text; })
          .join("\n");
      }
      if (line.textContent !== text) line.textContent = text;
    }
    function setModes() {
      tracks.forEach(function (n) {
        var mode = on && n === chosen ? (nativeFull ? "showing" : "hidden") : "disabled";
        if (n.track.mode !== mode) n.track.mode = mode;
      });
    }
    function showSubtitles() {
      setModes();
      cc.hidden = !tracks.length;
      cc.setAttribute("aria-pressed", String(on));
      caption.hidden = !on || !tracks.length;
      lang.hidden = !on || tracks.length < 2;
      if (chosen) {
        lang.textContent = chosen.srclang.slice(0, 2);
        lang.title = t.lang + ": " + chosen.label;
        lang.setAttribute("aria-label", lang.title);
        line.lang = chosen.srclang;
      }
      draw();
    }
    function toggleSubtitles() {
      if (!tracks.length) return;
      on = !on;
      remember(on);
      showSubtitles();
    }
    function dropTrack(n) {
      tracks = tracks.filter(function (x) { return x !== n; });
      if (chosen === n) chosen = tracks[0];
      showSubtitles();
    }
    tracks.slice().forEach(function (n) {
      n.track.addEventListener("cuechange", draw);
      n.addEventListener("load", draw);
      n.addEventListener("error", function () { dropTrack(n); });
      if (n.readyState === 3) dropTrack(n);
    });
    // Some browsers switch tracks on by themselves (system setting): our switch decides.
    video.textTracks.addEventListener("change", function () { if (!nativeFull) setModes(); });
    cc.addEventListener("click", toggleSubtitles);
    lang.addEventListener("click", function () {
      chosen = tracks[(tracks.indexOf(chosen) + 1) % tracks.length];
      showSubtitles();
    });

    /* ── Playing ────────────────────────────────────────────────────────── */
    function toggle() {
      if (!video.paused) { video.pause(); return; }
      var p = video.play();
      if (p) p.catch(function (e) { if (e.name === "NotSupportedError") fail(); });
    }
    function jump(sec) {
      if (!isFinite(video.duration)) return;
      video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + sec));
    }
    function showPlay() { face(play, video.paused ? "play" : "pause", video.paused ? t.play : t.pause, t.space); }
    function showTime() {
      var d = isFinite(video.duration) ? video.duration : 0;
      seek.max = String(d);
      seek.value = String(video.currentTime);
      seek.style.setProperty("--_played", (d ? video.currentTime / d * 100 : 0) + "%");
      seek.setAttribute("aria-valuetext", clock(video.currentTime) + " " + t.of + " " + clock(d));
      now.nodeValue = clock(video.currentTime);
      total.textContent = " / " + clock(d);
    }
    function showSound() { face(mute, video.muted ? "muted" : "sound", video.muted ? t.unmute : t.mute, "M"); }
    function fail() { start.hidden = true; message.hidden = false; message.textContent = t.error; }

    play.addEventListener("click", toggle);
    mute.addEventListener("click", function () { video.muted = !video.muted; });
    seek.addEventListener("input", function () { video.currentTime = Number(seek.value); });
    video.addEventListener("play", function () {
      if (playing && playing !== video) playing.pause();
      playing = video;
      start.hidden = true;
      showPlay();
      wake();
    });
    video.addEventListener("pause", function () { showPlay(); wake(); });
    video.addEventListener("seeking", function () { start.hidden = true; });
    ["timeupdate", "seeking", "seeked", "loadedmetadata", "durationchange"].forEach(function (e) {
      video.addEventListener(e, function () { showTime(); draw(); });
    });
    video.addEventListener("volumechange", showSound);
    video.addEventListener("error", fail);
    var sources = video.querySelectorAll("source");
    if (sources.length) sources[sources.length - 1].addEventListener("error", fail);
    // Chrome drops the error of a missing file when the video moves in the page while it
    // looks for its source. It moved into the stage above, so let it look again.
    if (video.readyState === 0 && video.paused) video.load();
    else if (video.error) fail();

    /* ── Full screen, and the bar that leaves when nothing moves ────────── */
    var canFull = document.fullscreenEnabled && root.requestFullscreen;
    full.hidden = !canFull && !video.webkitEnterFullscreen;
    function isFull() { return document.fullscreenElement === root; }
    function toggleFull() {
      if (isFull()) document.exitFullscreen();
      else if (canFull) root.requestFullscreen().catch(function () { /* refused: stays in the page */ });
      else if (video.webkitEnterFullscreen && video.readyState) video.webkitEnterFullscreen();
    }
    function showFull() { face(full, isFull() ? "exit" : "full", isFull() ? t.exit : t.full, "F"); wake(); }
    full.addEventListener("click", toggleFull);
    document.addEventListener("fullscreenchange", showFull);
    video.addEventListener("webkitbeginfullscreen", function () { nativeFull = true; setModes(); });
    video.addEventListener("webkitendfullscreen", function () {
      // The visitor may have used the subtitle menu of the phone.
      var shown = tracks.filter(function (n) { return n.track.mode === "showing"; })[0];
      nativeFull = false;
      if (tracks.length && !!shown !== on) { on = !!shown; remember(on); }
      if (shown) chosen = shown;
      showSubtitles();
    });

    // The page behind the full screen must not take the focus.
    document.addEventListener("focusin", function (e) {
      if (isFull() && !root.contains(e.target)) play.focus();
    });

    var idleTimer = 0;
    function wake() {
      root.classList.remove("is-idle");
      clearTimeout(idleTimer);
      if (isFull() && !video.paused) idleTimer = setTimeout(function () { root.classList.add("is-idle"); }, IDLE_MS);
    }
    var wasIdle = false;
    root.addEventListener("pointerdown", function (e) {
      wasIdle = e.pointerType === "touch" && root.classList.contains("is-idle");
      wake();
    }, true);
    root.addEventListener("pointermove", wake);
    stage.addEventListener("click", function (e) {
      if (wasIdle) { wasIdle = false; return; }            // first tap only brings the bar back
      if (caption.contains(e.target)) return;              // text under the picture can be selected
      play.focus({ preventScroll: true });                 // so that the keys work after a click
      toggle();
    });

    /* ── Keys: while the focus is inside this player, in full screen always ── */
    document.addEventListener("keydown", function (e) {
      if (!isFull() && !root.contains(e.target)) return;
      wake();
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      var onButton = e.target.closest && e.target.closest("button");
      var key = e.key.toLowerCase();
      if (key === " " && onButton) return;                 // the button does its own work
      if (key === " " || key === "k") toggle();
      else if (key === "arrowleft") jump(-SEEK_SEC);
      else if (key === "arrowright") jump(SEEK_SEC);
      else if (key === "u" || key === "c") toggleSubtitles();
      else if (key === "m") video.muted = !video.muted;
      else if (key === "f") toggleFull();
      else return;
      e.preventDefault();
    });

    if (!video.paused) { start.hidden = true; playing = video; }
    showPlay(); showTime(); showSound(); showFull(); showSubtitles();
  };

  function init() { document.querySelectorAll("[data-nz-player]").forEach(nz.player); }
  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();
