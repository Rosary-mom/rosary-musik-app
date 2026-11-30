(function () {
  "use strict";

  var ops = window.RosaryD6.operations();
  var box = document.getElementById("d6-ops");
  var statusEl = document.getElementById("d6-status");
  var metricsEl = document.getElementById("d6-metrics");
  var stopTimer = 0;
  var seqTimers = [];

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

  function clearLit() {
    box.querySelectorAll("button.op.on").forEach(function (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); });
  }

  function light(i) {
    clearLit();
    var b = box.querySelector('button.op[data-i="' + i + '"]');
    if (b) {
      b.classList.add("on");
      b.setAttribute("aria-pressed", "true");
    }
  }

  function playOp(op, i, when) {
    var U = ensureAudio();
    var t = (when != null) ? when : (U.ac.currentTime + 0.05);
    var gap = 0.42;
    op.midis.forEach(function (m, k) {
      U.playVoice(t + k * gap, m, 0.7, 0.2, "harfe", 0);
    });
    if (i != null) light(i);
    setStatus(op.label + "  ·  " + op.names.join("–"));
    return t + op.midis.length * gap + 0.15;
  }

  function stopSeq() {
    seqTimers.forEach(function (id) { clearTimeout(id); });
    seqTimers = [];
    clearTimeout(stopTimer);
    clearLit();
  }

  function playAllLive() {
    stopSeq();
    var U = ensureAudio();
    var t = U.ac.currentTime + 0.08;
    var start = t;
    ops.forEach(function (op, i) {
      var at = t;
      var delay = Math.max(0, (at - U.ac.currentTime) * 1000);
      seqTimers.push(setTimeout(function () { light(i); setStatus(op.label + "  ·  " + op.names.join("–")); }, delay));
      op.midis.forEach(function (m, k) {
        U.playVoice(at + k * 0.42, m, 0.7, 0.2, "harfe", 0);
      });
      t += 4 * 0.42 + 0.28;
    });
    stopTimer = setTimeout(clearLit, (t - start) * 1000 + 200);
  }

  function scheduleAll(ac, t0) {
    var U = window.UnisonAudio;
    U.setTuning(434);
    var t = t0;
    ops.forEach(function (op) {
      op.midis.forEach(function (m, k) {
        U.playVoice(t + k * 0.90, m, 0.72, 0.2, "harfe", 0);
      });
      t += 4 * 0.90 + 0.40;
    });
  }

  function allDuration() {
    return 0.08 + ops.length * (4 * 0.90 + 0.40) + 1.4;
  }

  function exportAll(download) {
    setStatus("Export läuft …");
    if (metricsEl) metricsEl.textContent = "";
    return window.RosaryWav.render(allDuration(), scheduleAll, {
      filename: "d6-leitmotiv-zwoelf.wav",
      space: 0.18,
      tuningHz: 434,
      download: download !== false
    }).then(function (res) {
      var m = res.metrics;
      if (metricsEl) {
        metricsEl.textContent = "Export: 48 kHz / 24 bit Stereo · RMS " + m.rmsAfter.toFixed(2) +
          " dB (vorher " + m.rmsBefore.toFixed(2) + ") · True Peak " + m.truePeakDb.toFixed(2) +
          " dBTP\n" + m.method;
      }
      setStatus("WAV gespeichert: d6-leitmotiv-zwoelf.wav");
      return res;
    }).catch(function (err) {
      setStatus("Export fehlgeschlagen: " + err.message);
      throw err;
    });
  }

  ops.forEach(function (op, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "op";
    b.setAttribute("data-i", String(i));
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = '<span class="lab">' + op.label + "</span><span class=\"notes\">" + op.names.join("–") + "</span>";
    b.addEventListener("click", function () {
      stopSeq();
      playOp(op, i);
    });
    box.appendChild(b);
  });

  document.getElementById("d6-all").onclick = playAllLive;
  document.getElementById("d6-wav").onclick = function () { exportAll(true); };

  window.D6Test = {
    operations: ops,
    scheduleAll: scheduleAll,
    allDuration: allDuration,
    exportAll: exportAll,
    playOp: playOp
  };
})();
