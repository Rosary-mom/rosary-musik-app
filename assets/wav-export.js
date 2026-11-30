/**
 * WAV-Export im Browser über OfflineAudioContext.
 * 48 kHz, 24 bit, Stereo.
 *
 * Lautheit: Annäherung an −16 LUFS mit den K-Gewichtungs-Biquads
 * aus ITU-R BS.1770-4 (Pre-Filter + RLB), ohne Lautheits-Gating.
 * Kein zertifiziertes Meter. Anschließend True-Peak-Begrenzung
 * unter −1 dBTP (4× lineare Interpolation, Grenze −1,05 dBTP).
 *
 * Ändert die Stimmungs-Mathematik von UnisonAudio nicht. Tauscht
 * nur kurz den Audio-Kontext für die Offline-Renderung und stellt
 * den vorherigen Zustand danach wieder her.
 */
(function (root) {
  "use strict";

  var SR = 48000;
  var TARGET_LUFS = -16;
  var TP_LIMIT_DB = -1.05;
  /* ITU-R BS.1770-4 K-Gewichtung, 48 kHz */
  var KW_PRE_B = [1.53512485958697, -2.69169618940638, 1.19839281085285];
  var KW_PRE_A = [1.0, -1.69065929318241, 0.73248077421585];
  var KW_RLB_B = [1.0, -2.0, 1.0];
  var KW_RLB_A = [1.0, -1.99004745483398, 0.99007225036621];

  function snapshotEngine() {
    var U = root.UnisonAudio;
    if (!U) return null;
    return {
      ac: U.ac,
      bus: U.bus,
      wetGain: U.wetGain,
      spaceAmount: U.spaceAmount,
      tuningHz: U.tuningHz,
      useJust: U.useJust
    };
  }

  function restoreEngine(snap) {
    var U = root.UnisonAudio;
    if (!U || !snap) return;
    U.ac = snap.ac;
    U.bus = snap.bus;
    U.wetGain = snap.wetGain;
    U.spaceAmount = snap.spaceAmount;
    U.tuningHz = snap.tuningHz;
    U.useJust = snap.useJust;
  }

  function biquad(src, b, a) {
    var out = new Float32Array(src.length);
    var x1 = 0, x2 = 0, y1 = 0, y2 = 0, i, x, y;
    for (i = 0; i < src.length; i++) {
      x = src[i];
      y = b[0] * x + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      out[i] = y;
    }
    return out;
  }

  function kWeight(ch) {
    return biquad(biquad(ch, KW_PRE_B, KW_PRE_A), KW_RLB_B, KW_RLB_A);
  }

  /* Annäherung an integrierte LUFS ohne Gating: −0,691 + 10 log10(Mittel der Quadrate). */
  function lufsApprox(l, r) {
    var L = kWeight(l), R = kWeight(r);
    var n = L.length, acc = 0, i;
    for (i = 0; i < n; i++) {
      acc += 0.5 * (L[i] * L[i] + R[i] * R[i]);
    }
    var z = acc / Math.max(1, n);
    if (z <= 1e-20) return -70;
    return -0.691 + 10 * Math.log(z) / Math.LN10;
  }

  function truePeakLinear4x(l, r) {
    var n = l.length, peak = 0, i, t, a, b, sl, sr_, m;
    function consider(x) {
      var ax = x < 0 ? -x : x;
      if (ax > peak) peak = ax;
    }
    for (i = 0; i < n - 1; i++) {
      consider(l[i]);
      consider(r[i]);
      for (t = 1; t < 4; t++) {
        a = t / 4;
        b = 1 - a;
        sl = l[i] * b + l[i + 1] * a;
        sr_ = r[i] * b + r[i + 1] * a;
        consider(sl);
        consider(sr_);
      }
    }
    consider(l[n - 1]);
    consider(r[n - 1]);
    m = peak;
    return m <= 1e-12 ? -120 : 20 * Math.log(m) / Math.LN10;
  }

  function scaleChannels(l, r, g) {
    var i;
    for (i = 0; i < l.length; i++) {
      l[i] *= g;
      r[i] *= g;
    }
  }

  /**
   * Normalisiert Kopien der Kanaldaten. Gibt Metriken und die
   * normalisierten Float32-Kanäle zurück.
   */
  function normalizeStereo(lIn, rIn, sr) {
    var l = new Float32Array(lIn);
    var r = new Float32Array(rIn);
    var lufsBefore = lufsApprox(l, r);
    var gain = 1;
    if (lufsBefore > -69) {
      gain = Math.pow(10, (TARGET_LUFS - lufsBefore) / 20);
    }
    scaleChannels(l, r, gain);
    var tp = truePeakLinear4x(l, r);
    var peakGain = 1;
    if (tp > TP_LIMIT_DB) {
      peakGain = Math.pow(10, (TP_LIMIT_DB - tp) / 20);
      scaleChannels(l, r, peakGain);
      tp = TP_LIMIT_DB;
    }
    var lufsAfter = lufsApprox(l, r);
    return {
      left: l,
      right: r,
      lufsBefore: lufsBefore,
      lufsAfter: lufsAfter,
      rmsBefore: lufsBefore,
      rmsAfter: lufsAfter,
      gainDb: 20 * Math.log((gain * peakGain) || 1e-12) / Math.LN10,
      truePeakDb: tp,
      method: "LUFS-Näherung mit BS.1770-K-Gewichtung ohne Gating, Ziel −16 LUFS; True Peak 4× linear, Grenze −1,05 dBTP"
    };
  }

  function encodeWav24(left, right, sr) {
    var n = left.length;
    var block = 6;
    var dataSize = n * block;
    var buf = new ArrayBuffer(44 + dataSize);
    var v = new DataView(buf);
    function str(o, s) {
      var i;
      for (i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
    }
    str(0, "RIFF");
    v.setUint32(4, 36 + dataSize, true);
    str(8, "WAVE");
    str(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 2, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, sr * block, true);
    v.setUint16(32, block, true);
    v.setUint16(34, 24, true);
    str(36, "data");
    v.setUint32(40, dataSize, true);
    var o = 44, i, sl, sr_, cl, cr, u;
    function pack24(off, sample) {
      var x = Math.round(sample * 8388607);
      if (x > 8388607) x = 8388607;
      if (x < -8388608) x = -8388608;
      if (x < 0) x += 0x1000000;
      v.setUint8(off, x & 0xff);
      v.setUint8(off + 1, (x >> 8) & 0xff);
      v.setUint8(off + 2, (x >> 16) & 0xff);
    }
    for (i = 0; i < n; i++) {
      pack24(o, left[i]);
      pack24(o + 3, right[i]);
      o += 6;
    }
    return buf;
  }

  function downloadBuf(arrayBuf, filename) {
    var blob = new Blob([arrayBuf], { type: "audio/wav" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 2000);
    return blob;
  }

  /**
   * scheduleFn(ac, startTime) muss Töne über UnisonAudio.playVoice /
   * playChord ab startTime (immer > 0, nie 0) planen.
   * opts: { space, tuningHz, filename, download }
   */
  function render(duration, scheduleFn, opts) {
    opts = opts || {};
    var U = root.UnisonAudio;
    if (!U) return Promise.reject(new Error("UnisonAudio fehlt"));
    if (typeof OfflineAudioContext === "undefined") {
      return Promise.reject(new Error("OfflineAudioContext nicht verfügbar"));
    }
    var frames = Math.max(SR, Math.ceil((duration + 0.8) * SR));
    var off = new OfflineAudioContext(2, frames, SR);
    var snap = snapshotEngine();
    U.bus = null;
    U.wetGain = null;
    U.ac = off;
    if (typeof opts.space === "number") U.spaceAmount = opts.space;
    if (typeof opts.tuningHz === "number") U.tuningHz = opts.tuningHz;
    U.ensureBus();
    try {
      scheduleFn(off, 0.08);
    } catch (err) {
      restoreEngine(snap);
      return Promise.reject(err);
    }
    return off.startRendering().then(function (buf) {
      restoreEngine(snap);
      var norm = normalizeStereo(buf.getChannelData(0), buf.getChannelData(1), SR);
      var wav = encodeWav24(norm.left, norm.right, SR);
      var blob = null;
      if (opts.download !== false) {
        blob = downloadBuf(wav, opts.filename || "rosary-export.wav");
      } else {
        blob = new Blob([wav], { type: "audio/wav" });
      }
      return {
        wav: wav,
        blob: blob,
        metrics: {
          duration: buf.duration,
          sampleRate: SR,
          bitDepth: 24,
          channels: 2,
          rmsBefore: norm.rmsBefore,
          rmsAfter: norm.rmsAfter,
          gainDb: norm.gainDb,
          truePeakDb: norm.truePeakDb,
          method: norm.method,
          tuningHz: (snap && snap.tuningHz) || U.tuningHz
        }
      };
    }, function (err) {
      restoreEngine(snap);
      throw err;
    });
  }

  function playLive(midiOrMidis, dur, vol, instr, pan) {
    var U = root.UnisonAudio;
    if (!U) return;
    U.init();
    if (U.ac.state === "suspended") U.ac.resume();
    var t = U.ac.currentTime + 0.05;
    dur = dur || 1.2;
    vol = vol == null ? 0.18 : vol;
    instr = instr || "harfe";
    if (Array.isArray(midiOrMidis) && midiOrMidis.length && typeof midiOrMidis[0] !== "number") {
      return;
    }
    if (Array.isArray(midiOrMidis) && midiOrMidis.length > 1 && arguments.length >= 1 && (arguments[5] === "chord" || (midiOrMidis.length >= 3 && arguments[5] !== "seq"))) {
      U.playChord(t, midiOrMidis, dur, vol * 0.45, instr);
      return;
    }
    if (Array.isArray(midiOrMidis)) {
      var i, step = dur * 0.72;
      for (i = 0; i < midiOrMidis.length; i++) {
        U.playVoice(t + i * step, midiOrMidis[i], dur, vol, instr, pan || 0);
      }
      return;
    }
    U.playVoice(t, midiOrMidis, dur, vol, instr, pan || 0);
  }

  root.RosaryWav = {
    SR: SR,
    render: render,
    encodeWav24: encodeWav24,
    normalizeStereo: normalizeStereo,
    playLive: playLive,
    downloadBuf: downloadBuf
  };
})(typeof window !== "undefined" ? window : this);
