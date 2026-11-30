/**
 * D6 auf dem Hexachord D–E–Fis–G–A–H und Leitmotiv D4–A4–Fis4–D5.
 * Dieselbe Gruppenwirkung wie in build_brummkreisel.py.
 * Frequenzen kommen nicht von hier, sondern von UnisonAudio.midiToHz
 * (bestehende Stimmungs-Mathematik der App, Default a¹ = 434 Hz).
 */
(function (root) {
  "use strict";

  var HEX_SEMI = [0, 2, 4, 5, 7, 9];
  var HEX_NAMES = ["D", "E", "Fis", "G", "A", "H"];
  var D4_MIDI = 62;
  var MOTIF0 = [0, 4, 2, 6];

  function hexToMidi(deg) {
    var oct = Math.floor(deg / 6);
    var step = ((deg % 6) + 6) % 6;
    return D4_MIDI + 12 * oct + HEX_SEMI[step];
  }

  function hexToName(deg) {
    var oct = Math.floor(deg / 6);
    var step = ((deg % 6) + 6) % 6;
    return HEX_NAMES[step] + (4 + oct);
  }

  function transpose(motif, k) {
    return motif.map(function (d) { return d + k; });
  }

  function invert(motif) {
    return motif.map(function (d) { return 6 - d; });
  }

  function superscript(k) {
    return ["⁰", "¹", "²", "³", "⁴", "⁵"][k] || String(k);
  }

  function rotLabel(k) {
    if (k === 0) return "e";
    if (k === 1) return "r";
    return "r" + superscript(k);
  }

  function reflLabel(k) {
    if (k === 0) return "s";
    if (k === 1) return "r·s";
    return "r" + superscript(k) + "·s";
  }

  function pack(kind, k, deg, label) {
    return {
      kind: kind,
      k: k,
      label: label,
      deg: deg.slice(),
      names: deg.map(hexToName),
      midis: deg.map(hexToMidi)
    };
  }

  /** Zwölf Operationen: zuerst r^k (k=0..5), dann r^k·s (k=0..5). */
  function operations() {
    var out = [];
    var k;
    for (k = 0; k < 6; k++) {
      out.push(pack("r", k, transpose(MOTIF0, k), rotLabel(k)));
    }
    for (k = 0; k < 6; k++) {
      out.push(pack("s", k, transpose(invert(MOTIF0), k), reflLabel(k)));
    }
    return out;
  }

  /** Wabenring: Zentrum D4, darum Hexachord bis zur Oktave D5. */
  var WABE_CELLS = [
    { id: "center", name: "D4", label: "D", midi: 62, role: "stillpoint" },
    { id: "e", name: "E4", label: "E", midi: 64, angle: -90 + 60 * 0 },
    { id: "fis", name: "Fis4", label: "Fis", midi: 66, angle: -90 + 60 * 1 },
    { id: "g", name: "G4", label: "G", midi: 67, angle: -90 + 60 * 2 },
    { id: "a", name: "A4", label: "A", midi: 69, angle: -90 + 60 * 3 },
    { id: "h", name: "H4", label: "H", midi: 71, angle: -90 + 60 * 4 },
    { id: "d5", name: "D5", label: "D", midi: 74, angle: -90 + 60 * 5 }
  ];

  /** Quinten aufwärts (Dur), Quarten gespiegelt (Moll), D als Spiegelpunkt. */
  var FIFTHS_UP = [
    { name: "D", pc: 2 },
    { name: "A", pc: 9 },
    { name: "E", pc: 4 },
    { name: "H", pc: 11 },
    { name: "Fis", pc: 6 },
    { name: "Cis", pc: 1 }
  ];
  var FOURTHS_UP = [
    { name: "D", pc: 2 },
    { name: "G", pc: 7 },
    { name: "C", pc: 0 },
    { name: "F", pc: 5 },
    { name: "B", pc: 10 },
    { name: "Es", pc: 3 }
  ];

  function majorVoicing(pc) {
    if (root.UnisonData && typeof root.UnisonData.getVoicing === "function") {
      return root.UnisonData.getVoicing(pc, 0, 0);
    }
    return [48 + pc, 52 + pc, 55 + pc, 60 + pc, 64 + pc];
  }

  function minorVoicing(pc) {
    if (root.UnisonData && typeof root.UnisonData.getVoicing === "function") {
      return root.UnisonData.getVoicing(pc, 5, 0);
    }
    return [48 + pc, 51 + pc, 55 + pc, 60 + pc, 63 + pc];
  }

  function fifthsMajor() {
    return FIFTHS_UP.map(function (n) {
      return { name: n.name, pc: n.pc, quality: "Dur", notes: majorVoicing(n.pc) };
    });
  }

  function fourthsMinor() {
    return FOURTHS_UP.map(function (n) {
      return { name: n.name, pc: n.pc, quality: "Moll", notes: minorVoicing(n.pc) };
    });
  }

  root.RosaryD6 = {
    HEX_SEMI: HEX_SEMI,
    HEX_NAMES: HEX_NAMES,
    D4_MIDI: D4_MIDI,
    MOTIF0: MOTIF0,
    hexToMidi: hexToMidi,
    hexToName: hexToName,
    operations: operations,
    WABE_CELLS: WABE_CELLS,
    FIFTHS_UP: FIFTHS_UP,
    FOURTHS_UP: FOURTHS_UP,
    fifthsMajor: fifthsMajor,
    fourthsMinor: fourthsMinor,
    majorVoicing: majorVoicing,
    minorVoicing: minorVoicing
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = root.RosaryD6;
  }
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
