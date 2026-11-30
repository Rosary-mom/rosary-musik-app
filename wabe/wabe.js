(function () {
  "use strict";

  var cells = window.RosaryD6.WABE_CELLS;
  var field = document.getElementById("wabe-field");
  var statusEl = document.getElementById("wabe-status");
  var metricsEl = document.getElementById("wabe-metrics");
  var litTimer = 0;

  function setStatus(msg) {
    statusEl.textContent = msg || "";
  }

  function ensureAudio() {
    var U = window.UnisonAudio;
    U.init();
    U.setTuning(434);
    if (U.ac && U.ac.state === "suspended") U.ac.resume();
    return U;
  }

  function hexPath(cx, cy, r) {
    var i, a, pts = [];
    for (i = 0; i < 6; i++) {
      a = Math.PI / 180 * (30 + i * 60);
      pts.push((cx + r * Math.cos(a)).toFixed(2) + "," + (cy + r * Math.sin(a)).toFixed(2));
    }
    return "M" + pts.join("L") + "Z";
  }

  function draw() {
    var size = 520, cx = size / 2, cy = size / 2;
    var R = 86, ring = 168;
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + size + " " + size);
    svg.setAttribute("class", "honey");
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", "Waben um den Ton D");
    cells.forEach(function (c) {
      var x = cx, y = cy;
      if (c.role !== "stillpoint") {
        var rad = (c.angle || 0) * Math.PI / 180;
        x = cx + ring * Math.cos(rad);
        y = cy + ring * Math.sin(rad);
      }
      var g = document.createElementNS(ns, "g");
      g.setAttribute("class", "cell" + (c.role === "stillpoint" ? " still" : ""));
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("data-id", c.id);
      g.setAttribute("aria-label", c.name + " spielen");
      var p = document.createElementNS(ns, "path");
      p.setAttribute("class", "hex");
      p.setAttribute("d", hexPath(x, y, c.role === "stillpoint" ? R * 1.08 : R));
      var t = document.createElementNS(ns, "text");
      t.setAttribute("x", x.toFixed(2));
      t.setAttribute("y", (y - 6).toFixed(2));
      t.textContent = c.label;
      var s = document.createElementNS(ns, "text");
      s.setAttribute("class", "sub");
      s.setAttribute("x", x.toFixed(2));
      s.setAttribute("y", (y + 16).toFixed(2));
      s.textContent = c.name;
      g.appendChild(p);
      g.appendChild(t);
      g.appendChild(s);
      g.addEventListener("click", function () { playCell(c, g); });
      g.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          playCell(c, g);
        }
      });
      svg.appendChild(g);
    });
    field.innerHTML = "";
    field.appendChild(svg);
  }

  function light(el) {
    document.querySelectorAll("#wabe .cell.on").forEach(function (n) { n.classList.remove("on"); });
    if (el) el.classList.add("on");
    clearTimeout(litTimer);
    litTimer = setTimeout(function () {
      document.querySelectorAll("#wabe .cell.on").forEach(function (n) { n.classList.remove("on"); });
    }, 900);
  }

  function groupOf(id) {
    return field.querySelector('.cell[data-id="' + id + '"]');
  }

  function playCell(c, el) {
    var U = ensureAudio();
    U.playVoice(U.ac.currentTime + 0.04, c.midi, 1.3, 0.2, "harfe", 0);
    light(el || groupOf(c.id));
    setStatus(c.name + " · MIDI " + c.midi);
  }

  function playMidis(midis, gap, dur) {
    var U = ensureAudio();
    var t = U.ac.currentTime + 0.05;
    gap = gap || 0.55;
    dur = dur || 0.9;
    midis.forEach(function (m, i) {
      U.playVoice(t + i * gap, m, dur, 0.2, "harfe", 0);
    });
  }

  document.getElementById("wabe-motif").onclick = function () {
    var ops = window.RosaryD6.operations();
    playMidis(ops[0].midis, 0.55, 0.95);
    setStatus("Leitmotiv " + ops[0].names.join("–"));
  };

  document.getElementById("wabe-ring").onclick = function () {
    var midis = cells.map(function (c) { return c.midi; });
    playMidis(midis, 0.42, 0.75);
    setStatus("Ring: D4 und Hexachord bis D5");
  };

  function scheduleRingAndMotif(ac, t0) {
    var U = window.UnisonAudio;
    U.setTuning(434);
    var t = t0;
    cells.forEach(function (c) {
      U.playVoice(t, c.midi, 0.85, 0.2, "harfe", 0);
      t += 0.5;
    });
    t += 0.35;
    window.RosaryD6.operations()[0].midis.forEach(function (m) {
      U.playVoice(t, m, 0.9, 0.2, "harfe", 0);
      t += 0.55;
    });
    return t + 1.2 - t0;
  }

  document.getElementById("wabe-wav").onclick = function () {
    setStatus("Export läuft …");
    metricsEl.textContent = "";
    var dur = 0.08 + cells.length * 0.5 + 0.35 + 4 * 0.55 + 1.6;
    window.RosaryWav.render(dur, scheduleRingAndMotif, {
      filename: "wabenfeld-ring-motiv.wav",
      space: 0.2,
      tuningHz: 434
    }).then(function (res) {
      var m = res.metrics;
      metricsEl.textContent = "Export: 48 kHz / 24 bit Stereo · LUFS-Näherung " + (m.lufsAfter != null ? m.lufsAfter : m.rmsAfter).toFixed(2) +
        " (vorher " + (m.lufsBefore != null ? m.lufsBefore : m.rmsBefore).toFixed(2) + ") · True Peak " + m.truePeakDb.toFixed(2) +
        " dBTP\n" + m.method;
      setStatus("WAV gespeichert: wabenfeld-ring-motiv.wav");
    }).catch(function (err) {
      setStatus("Export fehlgeschlagen: " + err.message);
    });
  };

  window.WabeTest = {
    scheduleRingAndMotif: scheduleRingAndMotif,
    cells: cells,
    exportWav: function (download) {
      var dur = 0.08 + cells.length * 0.5 + 0.35 + 4 * 0.55 + 1.6;
      return window.RosaryWav.render(dur, scheduleRingAndMotif, {
        filename: "wabenfeld-ring-motiv.wav",
        space: 0.2,
        tuningHz: 434,
        download: download !== false
      });
    }
  };

  draw();
})();
