(function () {
  "use strict";

  var majors, minors;
  var statusEl = document.getElementById("qq-status");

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

  function playChord(notes, label) {
    var U = ensureAudio();
    U.playChord(U.ac.currentTime + 0.05, notes, 1.6, 0.09, "unison_pad");
    document.querySelectorAll("#qq-axis button.chord.on").forEach(function (b) { b.classList.remove("on"); });
    if (label) {
      var btn = document.querySelector('#qq-axis button.chord[data-lab="' + label + '"]');
      if (btn) btn.classList.add("on");
    }
    setStatus(label);
  }

  function fill(col, list, suffix) {
    col.innerHTML = "";
    list.forEach(function (ch, i) {
      var lab = ch.name + " " + ch.quality;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chord";
      b.setAttribute("data-lab", lab);
      /* D als Spiegelpunkt: erster Ton beider Achsen ist D, optisch in der Mitte geführt. */
      if (i === 0) b.textContent = lab + " (Spiegelpunkt)";
      else b.textContent = lab;
      b.addEventListener("click", function () { playChord(ch.notes, lab); });
      col.appendChild(b);
    });
  }

  function playAxis(list, gap) {
    var U = ensureAudio();
    var t = U.ac.currentTime + 0.06;
    gap = gap || 1.15;
    list.forEach(function (ch, i) {
      U.playChord(t + i * gap, ch.notes, 1.3, 0.09, "unison_pad");
    });
  }

  function playMirror() {
    var U = ensureAudio();
    var t = U.ac.currentTime + 0.06;
    var gap = 1.2;
    /* D-Dur und D-Moll teilen sich den Spiegelpunkt, danach öffnen sich beide Achsen. */
    U.playChord(t, majors[0].notes, 1.35, 0.08, "unison_pad");
    U.playChord(t + 0.12, minors[0].notes, 1.35, 0.05, "unison_pad");
    var i;
    for (i = 1; i < majors.length; i++) {
      U.playChord(t + i * gap, majors[i].notes, 1.3, 0.09, "unison_pad");
      U.playChord(t + i * gap + 0.08, minors[i].notes, 1.3, 0.08, "unison_pad");
    }
    setStatus("Spiegelachse: Dur (Quinten) und Moll (Quarten) um D");
  }

  majors = window.RosaryD6.fifthsMajor();
  minors = window.RosaryD6.fourthsMinor();
  fill(document.getElementById("qq-major"), majors, "Dur");
  fill(document.getElementById("qq-minor"), minors, "Moll");

  document.getElementById("qq-fifths").onclick = function () {
    playAxis(majors);
    setStatus("Quintenreihe aufwärts, Dur-Achse ab D");
  };
  document.getElementById("qq-fourths").onclick = function () {
    playAxis(minors);
    setStatus("Quartenreihe, Moll-Achse ab D");
  };
  document.getElementById("qq-mirror").onclick = playMirror;
  document.getElementById("qq-d").onclick = function () {
    playChord(majors[0].notes, "D Dur");
    var U = window.UnisonAudio;
    U.playChord(U.ac.currentTime + 0.18, minors[0].notes, 1.6, 0.06, "unison_pad");
    setStatus("D als Spiegelpunkt (Dur und Moll)");
  };

  window.QQTest = { majors: majors, minors: minors };
})();
