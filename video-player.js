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

   The preview picture (poster) opens like a curtain while the mouse is on it,
   and the film runs behind it without sound. data-nz-preview="24" on the
   figure says from which second; without it the script takes a third of the
   length, past intro and title.

   data-nz-voice="7.2 11.4" on the figure (optional, only for a film whose
   speaker is an AI voice): shows the notice "AI voice" once in the picture.
   First number: second of the title card, after the intro without voice.
   Second number, if given: second of the first spoken word.

   <figcaption class="nz-player__license"> inside the figure (optional): the
   licence under the bar. The script adds the signs and the copy button:
     <figcaption class="nz-player__license" data-nz-title="Titel" data-nz-source="https://…">
       <a rel="license" href="https://creativecommons.org/licenses/by/4.0/deed.de">CC BY 4.0</a>
       <span class="nz-player__author">Name</span>
     </figcaption>
============================================================================ */
(function () {
  "use strict";
  var nz = (window.nz = window.nz || {});
  var STORE = "nz-untertitel";
  var IDLE_MS = 3000;
  var SEEK_SEC = 5;
  var VOICE_SEC = 5;         // how long the notice about the AI voice stands
  var VOICE_SPOKEN_SEC = 2;  // and how far it reaches into the first sentence

  var TEXT = {
    de: {
      region: "Video", play: "Abspielen", pause: "Anhalten", seek: "Stelle im Film", of: "von",
      cc: "Untertitel", lang: "Sprache der Untertitel", mute: "Ton ausschalten", unmute: "Ton einschalten",
      full: "Vollbild", exit: "Vollbild beenden", space: "Leertaste",
      error: "Das Video lädt nicht. Bitte laden Sie die Seite neu.",
      voice: "Voice Clone Damian Paderta",
      copy: "Kopieren", copyLabel: "Lizenzangabe kopieren", copied: "Kopiert", copyFailed: "Geht hier nicht",
      by: " von ", license: "Lizenz: ", quotes: ["„", "“"]
    },
    en: {
      region: "Video", play: "Play", pause: "Pause", seek: "Position in the film", of: "of",
      cc: "Subtitles", lang: "Subtitle language", mute: "Mute", unmute: "Unmute",
      full: "Full screen", exit: "Exit full screen", space: "Space",
      error: "The video does not load. Please reload the page.",
      voice: "Voice clone Damian Paderta",
      copy: "Copy", copyLabel: "Copy licence notice", copied: "Copied", copyFailed: "Not possible here",
      by: " by ", license: "Licence: ", quotes: ["“", "”"]
    }
  };

  /* Paths of the CI icons nz-play, nz-pause … (project/assets/icons). */
  var ICON = {
    play: '<path d="M18 10 L52 32 L18 54 Z"/>',
    pause: '<rect x="16" y="12" width="10" height="40"/><rect x="38" y="12" width="10" height="40"/>',
    sound: '<path d="M8 24 H18 L30 12 V52 L18 40 H8 Z"/><path d="M38 24 A11 11 0 0 1 38 40"/><path d="M46 17 A21 21 0 0 1 46 47"/>',
    muted: '<path d="M8 24 H18 L30 12 V52 L18 40 H8 Z"/><path d="M40 24 L56 40"/><path d="M56 24 L40 40"/>',
    full: '<path d="M12 26 V12 H26"/><path d="M38 12 H52 V26"/><path d="M52 38 V52 H38"/><path d="M26 52 H12 V38"/>',
    exit: '<path d="M26 12 V26 H12"/><path d="M52 26 H38 V12"/><path d="M38 52 V38 H52"/><path d="M12 38 H26 V52"/>',
    cc: '<rect x="6" y="14" width="52" height="36"/><path d="M28 26 A8 8 0 0 0 16 32 A8 8 0 0 0 28 38"/><path d="M48 26 A8 8 0 0 0 36 32 A8 8 0 0 0 48 38"/>',
    copy: '<path d="M20 44 H8 V8 H40 V18"/><path d="M24 18 H56 V56 H24 Z"/>'
  };

  /* Official signs, drawn unchanged: Creative Commons (creativecommons.org,
     press kit) and the label "AI" of the European Commission. */
  var SIGN = {
    cc: '<svg viewBox="5.5 -3.5 64 64" aria-hidden="true" focusable="false"><g><circle fill="#FFFFFF" cx="37.785" cy="28.501" r="28.836"/><path d="M37.441-3.5c8.951,0,16.572,3.125,22.857,9.372c3.008,3.009,5.295,6.448,6.857,10.314 c1.561,3.867,2.344,7.971,2.344,12.314c0,4.381-0.773,8.486-2.314,12.313c-1.543,3.828-3.82,7.21-6.828,10.143 c-3.123,3.085-6.666,5.448-10.629,7.086c-3.961,1.638-8.057,2.457-12.285,2.457s-8.276-0.808-12.143-2.429 c-3.866-1.618-7.333-3.961-10.4-7.027c-3.067-3.066-5.4-6.524-7-10.372S5.5,32.767,5.5,28.5c0-4.229,0.809-8.295,2.428-12.2 c1.619-3.905,3.972-7.4,7.057-10.486C21.08-0.394,28.565-3.5,37.441-3.5z M37.557,2.272c-7.314,0-13.467,2.553-18.458,7.657 c-2.515,2.553-4.448,5.419-5.8,8.6c-1.354,3.181-2.029,6.505-2.029,9.972c0,3.429,0.675,6.734,2.029,9.913 c1.353,3.183,3.285,6.021,5.8,8.516c2.514,2.496,5.351,4.399,8.515,5.715c3.161,1.314,6.476,1.971,9.943,1.971 c3.428,0,6.75-0.665,9.973-1.999c3.219-1.335,6.121-3.257,8.713-5.771c4.99-4.876,7.484-10.99,7.484-18.344 c0-3.543-0.648-6.895-1.943-10.057c-1.293-3.162-3.18-5.98-5.654-8.458C50.984,4.844,44.795,2.272,37.557,2.272z M37.156,23.187 l-4.287,2.229c-0.458-0.951-1.019-1.619-1.685-2c-0.667-0.38-1.286-0.571-1.858-0.571c-2.856,0-4.286,1.885-4.286,5.657 c0,1.714,0.362,3.084,1.085,4.113c0.724,1.029,1.791,1.544,3.201,1.544c1.867,0,3.181-0.915,3.944-2.743l3.942,2 c-0.838,1.563-2,2.791-3.486,3.686c-1.484,0.896-3.123,1.343-4.914,1.343c-2.857,0-5.163-0.875-6.915-2.629 c-1.752-1.752-2.628-4.19-2.628-7.313c0-3.048,0.886-5.466,2.657-7.257c1.771-1.79,4.009-2.686,6.715-2.686 C32.604,18.558,35.441,20.101,37.156,23.187z M55.613,23.187l-4.229,2.229c-0.457-0.951-1.02-1.619-1.686-2 c-0.668-0.38-1.307-0.571-1.914-0.571c-2.857,0-4.287,1.885-4.287,5.657c0,1.714,0.363,3.084,1.086,4.113 c0.723,1.029,1.789,1.544,3.201,1.544c1.865,0,3.18-0.915,3.941-2.743l4,2c-0.875,1.563-2.057,2.791-3.541,3.686 c-1.486,0.896-3.105,1.343-4.857,1.343c-2.896,0-5.209-0.875-6.941-2.629c-1.736-1.752-2.602-4.19-2.602-7.313 c0-3.048,0.885-5.466,2.658-7.257c1.77-1.79,4.008-2.686,6.713-2.686C51.117,18.558,53.938,20.101,55.613,23.187z"/></g></svg>',
    by: '<svg viewBox="5.5 -3.5 64 64" aria-hidden="true" focusable="false"><g><circle fill="#FFFFFF" cx="37.637" cy="28.806" r="28.276"/><g><path d="M37.443-3.5c8.988,0,16.57,3.085,22.742,9.257C66.393,11.967,69.5,19.548,69.5,28.5c0,8.991-3.049,16.476-9.145,22.456 C53.879,57.319,46.242,60.5,37.443,60.5c-8.649,0-16.153-3.144-22.514-9.43C8.644,44.784,5.5,37.262,5.5,28.5 c0-8.761,3.144-16.342,9.429-22.742C21.101-0.415,28.604-3.5,37.443-3.5z M37.557,2.272c-7.276,0-13.428,2.553-18.457,7.657 c-5.22,5.334-7.829,11.525-7.829,18.572c0,7.086,2.59,13.22,7.77,18.398c5.181,5.182,11.352,7.771,18.514,7.771 c7.123,0,13.334-2.607,18.629-7.828c5.029-4.838,7.543-10.952,7.543-18.343c0-7.276-2.553-13.465-7.656-18.571 C50.967,4.824,44.795,2.272,37.557,2.272z M46.129,20.557v13.085h-3.656v15.542h-9.944V33.643h-3.656V20.557 c0-0.572,0.2-1.057,0.599-1.457c0.401-0.399,0.887-0.6,1.457-0.6h13.144c0.533,0,1.01,0.2,1.428,0.6 C45.918,19.5,46.129,19.986,46.129,20.557z M33.042,12.329c0-3.008,1.485-4.514,4.458-4.514s4.457,1.504,4.457,4.514 c0,2.971-1.486,4.457-4.457,4.457S33.042,15.3,33.042,12.329z"/></g></g></svg>',
    ai: '<svg viewBox="89 100 366 367" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M272.03,100.72c100.92,0,182.74,81.82,182.74,182.75s-81.82,182.74-182.74,182.74-182.75-81.82-182.75-182.74,81.82-182.75,182.75-182.75"/><g><path fill="#fff" d="M170.79,353.74c-1.08,0-2.05-.43-2.92-1.31-.88-.87-1.31-1.84-1.31-2.92,0-.67.07-1.27.2-1.81l47.34-129.32c.4-1.48,1.24-2.79,2.52-3.93,1.27-1.14,3.05-1.71,5.34-1.71h29.81c2.28,0,4.06.57,5.34,1.71,1.27,1.14,2.11,2.45,2.52,3.93l47.14,129.32c.27.54.4,1.14.4,1.81,0,1.08-.44,2.05-1.31,2.92s-1.91,1.31-3.12,1.31h-24.78c-2.01,0-3.52-.5-4.53-1.51-1.01-1.01-1.65-1.91-1.91-2.72l-7.86-20.55h-53.78l-7.65,20.55c-.27.81-.88,1.71-1.81,2.72-.94,1.01-2.55,1.51-4.83,1.51h-24.78ZM218.13,299.96h37.47l-18.93-53.18-18.53,53.18Z"/><path fill="#fff" d="M328.11,353.74c-1.48,0-2.69-.47-3.63-1.41-.94-.94-1.41-2.15-1.41-3.63v-130.93c0-1.48.47-2.68,1.41-3.63s2.15-1.41,3.63-1.41h26.99c1.48,0,2.68.47,3.63,1.41.94.94,1.41,2.15,1.41,3.63v130.93c0,1.48-.47,2.69-1.41,3.63-.94.94-2.15,1.41-3.63,1.41h-26.99Z"/></g></svg>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square" aria-hidden="true" focusable="false">' +
      ICON[name] + '</svg>';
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

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (done, failed) {
      var field = document.createElement("textarea");
      var before = document.activeElement;
      field.value = text;
      field.style.position = "fixed";
      field.style.top = "0";
      document.body.appendChild(field);
      field.select();
      var ok = document.execCommand("copy");
      field.remove();
      if (before) before.focus({ preventScroll: true });
      if (ok) done(); else failed();
    });
  }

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
    start.innerHTML = '<svg viewBox="0 0 112 118" focusable="false"><path d="M24 14 104 62 24 110Z"/><path d="M16 6 96 54 16 102Z"/></svg>';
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

    /* ── Curtain: the preview picture in two halves ───────────────────────
       A second video runs behind it, so that place, sound and subtitles of the
       film itself stay untouched. It is fetched with the first hover, never on
       a phone. The curtain opens only when there is a picture to show. */
    var curtain = null, preview = null, hovered = false;
    var poster = video.getAttribute("poster");
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (poster) {
      curtain = el("div", "nz-player__curtain", { "aria-hidden": "true" });
      ["l", "r"].forEach(function (side) {
        var half = el("div", "nz-player__half nz-player__half--" + side);
        half.appendChild(el("img", "", { src: poster, alt: "" }));
        curtain.appendChild(half);
      });
      stage.insertBefore(curtain, start);
      stage.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse" || !curtain) return;
        hovered = true;
        root.classList.add("is-hovered");
        if (calm.matches || (navigator.connection && navigator.connection.saveData)) return;
        if (!preview) {
          preview = document.createElement("video");
          preview.muted = true;
          preview.loop = true;
          preview.playsInline = true;
          preview.tabIndex = -1;
          preview.addEventListener("loadedmetadata", function () {
            var at = parseFloat(root.getAttribute("data-nz-preview"));
            preview.currentTime = isNaN(at) ? preview.duration / 3 : Math.min(at, preview.duration);
          });
          preview.addEventListener("timeupdate", function () { if (preview && hovered && !preview.paused) root.classList.add("is-open"); });
          preview.src = video.currentSrc || video.src;
          curtain.insertBefore(preview, curtain.firstChild);
        } else if (preview.readyState >= 2) root.classList.add("is-open");
        preview.play().catch(function () { /* no preview: the picture stays closed */ });
      });
      stage.addEventListener("pointerleave", function () {
        hovered = false;
        root.classList.remove("is-hovered");
        if (!curtain) return;
        root.classList.remove("is-open");
        if (preview) preview.pause();
      });
    }
    // The film begins: the halves leave the picture, or are gone at once (jump, reduced motion).
    function drawCurtain(slowly) {
      start.hidden = true;
      if (!curtain) return;
      var old = curtain;
      curtain = null;
      if (preview) { preview.pause(); preview.removeAttribute("src"); preview.load(); preview.remove(); preview = null; }
      if (!slowly || calm.matches) { old.remove(); return; }
      root.classList.add("is-gone");
      setTimeout(function () { old.remove(); }, 600);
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

    /* ── Notice about the AI voice ────────────────────────────────────────
       Once per visit of the page, over the picture: with the title card after
       the intro, or at once where someone enters the film later. Counted is
       the time it was seen while the film ran, so a pause does not eat it up.
       In the full screen of the iPhone nobody sees it: there it waits. */
    var voice = (root.getAttribute("data-nz-voice") || "").trim();
    if (voice) {
      var from = voice.split(/\s+/).map(Number);
      var spoken = from.length > 1 ? from[1] : from[0];
      var notice = el("p", "nz-player__voice", { role: "status" });
      stage.appendChild(notice);
      var seen = 0, last = 0, ran = false, noticed = false;
      var showNotice = function () {
        if (noticed) return;
        var at = video.currentTime, tick = performance.now();
        var up = notice.childNodes.length > 0;
        if (up && ran) seen += Math.min(1, (tick - last) / 1000);
        last = tick;
        ran = !video.paused && !nativeFull;
        if (up && seen >= VOICE_SEC && at >= spoken + VOICE_SPOKEN_SEC) noticed = true;
        var show = !noticed && at >= from[0] && (up || !video.paused);
        if (show && !up) notice.innerHTML = SIGN.ai + "<span>" + t.voice + "</span>";
        else if (!show && up) notice.textContent = "";
      };
      ["play", "playing", "pause", "timeupdate", "seeked"].forEach(function (e) { video.addEventListener(e, showNotice); });
    }

    /* ── Licence under the bar ──────────────────────────────────────────── */
    var license = root.querySelector(".nz-player__license");
    var deed = license && license.querySelector("a[rel~='license']");
    if (deed) {
      var author = license.querySelector(".nz-player__author");
      var signs = el("span", "nz-player__signs", { "aria-hidden": "true" });
      signs.innerHTML = SIGN.cc + SIGN.by;
      license.insertBefore(signs, license.firstChild);
      var copy = button("nz-player__btn--copy");
      copy.innerHTML = icon("copy") + '<span aria-live="polite"></span>';
      var word = copy.lastChild, copyTimer = 0;
      var showCopy = function (text, label, done) {
        word.textContent = text;
        copy.setAttribute("aria-label", label);
        copy.classList.toggle("is-done", !!done);
      };
      showCopy(t.copy, t.copyLabel);
      copy.title = t.copyLabel;
      license.appendChild(copy);
      copy.addEventListener("click", function () {
        var canonical = document.querySelector('link[rel="canonical"]');
        var source = license.getAttribute("data-nz-source") || (canonical && canonical.href) || location.href.split("#")[0];
        var title = license.getAttribute("data-nz-title") || root.getAttribute("aria-label") || document.title;
        var text = t.quotes[0] + title + t.quotes[1] + (author ? t.by + author.textContent.trim() : "") +
          ", " + source + ", " + t.license + deed.textContent.trim() + ", " + deed.href;
        clearTimeout(copyTimer);
        copyText(text).then(
          function () { showCopy(t.copied, t.copied, true); },
          function () { showCopy(t.copyFailed, t.copyFailed); }
        ).then(function () { copyTimer = setTimeout(function () { showCopy(t.copy, t.copyLabel); }, 2000); });
      });
    }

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
    function fail() { drawCurtain(false); message.hidden = false; message.textContent = t.error; }

    play.addEventListener("click", toggle);
    mute.addEventListener("click", function () { video.muted = !video.muted; });
    seek.addEventListener("input", function () { video.currentTime = Number(seek.value); });
    video.addEventListener("play", function () {
      if (playing && playing !== video) playing.pause();
      playing = video;
      drawCurtain(true);
      showPlay();
      wake();
    });
    video.addEventListener("pause", function () { showPlay(); wake(); });
    video.addEventListener("seeking", function () { drawCurtain(false); });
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

    if (!video.paused) { drawCurtain(false); playing = video; }
    showPlay(); showTime(); showSound(); showFull(); showSubtitles();
  };

  function init() { document.querySelectorAll("[data-nz-player]").forEach(nz.player); }
  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();
