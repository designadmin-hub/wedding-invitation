/* "An Evening of Forever": an original waltz for felt piano and strings, in D major.
   This is the score and the instruments. render-music.js records it to assets/music/; the page itself does not load it.
   window.ReceptionTune(ctx, out, seed) returns { bars, play(from, to, time), finish(time) }; both give back the end time. */
(function () {
  "use strict";

  var EIGHTH = 0.365, BAR = EIGHTH * 6;
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  /* ── The score ──
     Chords: b = bass note, t = the rolling left hand, both as MIDI numbers (60 is middle C). */
  var CH = {
    D: { b: 38, t: [45, 50, 54] }, Dadd9: { b: 38, t: [45, 52, 54] }, "F#m/C#": { b: 37, t: [45, 49, 54] },
    Bm7: { b: 35, t: [47, 50, 57] }, "D/A": { b: 33, t: [45, 50, 54] }, Gmaj7: { b: 31, t: [50, 54, 59] },
    "D/F#": { b: 42, t: [45, 50, 57] }, Em7: { b: 40, t: [47, 50, 55] }, Asus: { b: 33, t: [45, 50, 52] },
    A: { b: 33, t: [45, 49, 52] }, A7: { b: 33, t: [49, 52, 55] }, "A/G": { b: 43, t: [49, 52, 57] },
    "F#m7": { b: 42, t: [49, 52, 57] }, B7: { b: 35, t: [45, 51, 54] }, Gm6: { b: 31, t: [50, 52, 58] },
    "G/D": { b: 38, t: [47, 50, 55] }
  };
  // Each bar: its chord or two half-bar chords, then the melody as [eighth, note, length in eighths]
  var intro = [
    ["Dadd9", []], ["G/D", [[4, 81, 2]]], ["Dadd9", [[2, 78, 4]]], ["Asus A", [[0, 76, 3]]]
  ];
  var verse = [
    ["D", [[0, 69, 3], [3, 78, 3]]], ["F#m/C#", [[0, 76, 2], [2, 73, 1], [3, 69, 3]]],
    ["Bm7", [[0, 71, 3], [3, 74, 2], [5, 76, 1]]], ["D/A", [[0, 78, 4], [4, 76, 1], [5, 74, 1]]],
    ["Gmaj7", [[0, 71, 3], [3, 74, 3]]], ["D/F#", [[0, 69, 4], [4, 74, 1], [5, 76, 1]]],
    ["Em7", [[0, 79, 2], [2, 78, 1], [3, 76, 2], [5, 74, 1]]], ["Asus A", [[0, 76, 6]]]
  ];
  var verse2 = [
    ["D", [[0, 69, 3], [3, 78, 3]]], ["F#m/C#", [[0, 81, 2], [2, 78, 1], [3, 76, 3]]],
    ["Bm7", [[0, 74, 3], [3, 71, 1], [4, 74, 1], [5, 78, 1]]], ["D/A", [[0, 76, 3], [3, 74, 3]]],
    ["Gmaj7", [[0, 83, 3], [3, 81, 1], [4, 79, 1], [5, 78, 1]]], ["A/G", [[0, 76, 3], [3, 81, 3]]],
    ["F#m7 B7", [[0, 78, 3], [3, 75, 3]]], ["Em7 A7", [[0, 76, 3], [3, 73, 3]]]
  ];
  var swell = [
    ["Gmaj7", [[0, 83, 4], [4, 81, 2]]], ["A", [[0, 85, 3], [3, 81, 3]]],
    ["F#m7", [[0, 81, 2], [2, 78, 2], [4, 76, 2]]], ["Bm7", [[0, 78, 6]]],
    ["Em7", [[0, 79, 3], [3, 83, 3]]], ["A7", [[0, 81, 2], [2, 79, 2], [4, 76, 2]]],
    ["Dadd9", [[0, 78, 3], [3, 76, 1], [4, 74, 2]]], ["D/F#", [[0, 69, 2], [2, 74, 2], [4, 78, 2]]]
  ];
  var swell2 = [
    ["Gmaj7", [[0, 83, 3], [3, 86, 3]]], ["A", [[0, 85, 4], [4, 83, 1], [5, 81, 1]]],
    ["F#m7", [[0, 81, 3], [3, 85, 3]]], ["Bm7", [[0, 83, 4], [4, 81, 1], [5, 78, 1]]],
    ["Gm6", [[0, 79, 3], [3, 82, 3]]], ["D/F#", [[0, 81, 4], [4, 78, 2]]],
    ["Em7 Asus", [[0, 76, 2], [2, 78, 1], [3, 79, 2], [5, 76, 1]]], ["D", [[0, 74, 6]]]
  ];
  var rest = [
    ["G/D", [[0, 71, 3], [3, 74, 3]]], ["D", [[0, 69, 6]]], ["G/D", [[0, 67, 3], [3, 71, 3]]], ["Asus A", [[0, 69, 3], [3, 76, 3]]]
  ];
  // How strongly each part is played, and how much of the strings comes with it
  var SONG = [];
  [[intro, 0.55, 0], [verse, 0.68, 0.25], [verse2, 0.78, 0.6], [swell, 0.92, 1], [swell2, 1, 1.15], [rest, 0.6, 0.45]].forEach(function (part) {
    part[0].forEach(function (b, i, all) {
      SONG.push({ ch: b[0].split(" "), mel: b[1], v: part[1], s: part[2], last: i === all.length - 1 });
    });
  });

  window.ReceptionTune = function (ctx, out, seed) {
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 - 0.5; };

    /* ── Instruments ── */
    var pianoBus = [-0.28, 0, 0.26].map(function (pan) {
      var g = ctx.createGain();
      if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); } else g.connect(out);
      return g;
    });
    var strBus = ctx.createGain();
    strBus.connect(out);
    var verb = ctx.createConvolver();
    verb.buffer = (function () { // a warm hall: the high notes die away first
      var len = Math.floor(ctx.sampleRate * 2.8), buf = ctx.createBuffer(2, len, ctx.sampleRate), pre = Math.floor(ctx.sampleRate * 0.018);
      for (var c = 0; c < 2; c++) {
        var d = buf.getChannelData(c), y = 0;
        for (var i = pre; i < len; i++) {
          var k = (i - pre) / (len - pre);
          y += (Math.random() * 2 - 1 - y) * (0.55 - 0.45 * k);
          d[i] = y * Math.exp(-5.2 * k) * (1 - k);
        }
      }
      return buf;
    })();
    var wet = ctx.createGain();
    wet.gain.value = 0.42;
    pianoBus.forEach(function (b) { b.connect(verb); });
    strBus.connect(verb);
    verb.connect(wet);
    wet.connect(out);

    // One felt-piano note for every three keys, made the first time it is needed; the keys between are retuned from it
    var notes = {};
    function sample(root) {
      if (notes[root]) return notes[root];
      var rate = 24000, f = hz(root), dur = Math.max(2.6, Math.min(6.2, 7 - (root - 33) * 0.075)), len = Math.floor(rate * dur);
      var buf = ctx.createBuffer(1, len, rate), d = buf.getChannelData(0), i, n, peak = 0;
      var stiff = 0.0003 * Math.pow(2, (root - 60) / 20), hold = 3.2 * Math.pow(2, -(root - 48) / 24);
      for (n = 1; n <= 16; n++) {
        var fn = n * f * Math.sqrt(1 + stiff * n * n);
        if (fn > 10500) break;
        var amp = (0.25 + Math.abs(Math.sin(Math.PI * n / 7.4))) / Math.pow(n, 1.1) * Math.exp(-(n - 1) * 0.2);
        var tau = hold / (1 + 0.24 * (n - 1)), strings = n < 4 ? 2 : 1;
        for (var q = 0; q < strings; q++) {
          var w = 2 * Math.PI * fn * (1 + (strings === 2 ? (q ? 0.0003 : -0.0003) : 0)) / rate;
          var c2 = 2 * Math.cos(w), s1 = 0, s0 = -Math.sin(w); // sine by recurrence, much quicker than Math.sin
          var e1 = 0.62 * amp / strings, e2 = 0.38 * amp / strings, d1 = Math.exp(-1 / (rate * tau * 0.26)), d2 = Math.exp(-1 / (rate * tau));
          for (i = 0; i < len; i++) {
            d[i] += s1 * (e1 + e2);
            var s = c2 * s1 - s0; s0 = s1; s1 = s;
            e1 *= d1; e2 *= d2;
          }
        }
      }
      // The soft knock of the hammer, a gentle start and a clean end
      var y = 0, h = 0.09;
      for (i = 0; i < len; i++) {
        if (h > 0.0002) { y += (Math.random() * 2 - 1 - y) * 0.12; d[i] += y * h; h *= 0.9965; }
        if (i < 110) d[i] *= i / 110;
        if (i > len - 4000) d[i] *= (len - i) / 4000;
        if (Math.abs(d[i]) > peak) peak = Math.abs(d[i]);
      }
      for (i = 0; i < len; i++) d[i] /= peak;
      return (notes[root] = buf);
    }
    function key(m, t, vel, until) {
      var root = 33 + Math.round((m - 33) / 3) * 3, src = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = sample(root);
      src.playbackRate.value = Math.pow(2, (m - root) / 12);
      tone.type = "lowpass";
      tone.frequency.value = Math.min(9000, 500 + hz(m) * 1.5 + 3600 * vel * vel); // harder is brighter
      tone.Q.value = 0.3;
      g.gain.setValueAtTime(vel, t);
      g.gain.setTargetAtTime(0, until, 0.22);
      src.connect(tone);
      tone.connect(g);
      g.connect(pianoBus[m < 48 ? 0 : m < 66 ? 1 : 2]);
      src.start(t);
      src.stop(until + 1.6);
    }
    function strings(list, t, len, level, bright) {
      var tone = ctx.createBiquadFilter(), g = ctx.createGain(), left = 0;
      tone.type = "lowpass";
      tone.frequency.value = bright;
      tone.Q.value = 0.2;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + Math.min(1.1, len * 0.5));
      g.gain.setValueAtTime(level, t + len);
      g.gain.setTargetAtTime(0, t + len, 0.42);
      tone.connect(g);
      g.connect(strBus);
      var vib = ctx.createOscillator(), depth = ctx.createGain();
      vib.frequency.value = 5.1 + rnd() * 0.5;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(7, t + 1.2);
      vib.connect(depth);
      vib.start(t);
      vib.stop(t + len + 2.6);
      list.forEach(function (m) {
        [-7, 5].forEach(function (cents) {
          var o = ctx.createOscillator();
          o.type = "sawtooth";
          o.frequency.value = hz(m);
          o.detune.value = cents + rnd() * 3;
          depth.connect(o.detune);
          o.connect(tone);
          o.start(t);
          o.stop(t + len + 2.6);
          left++;
          o.onended = function () { o.disconnect(); if (!--left) { vib.disconnect(); depth.disconnect(); tone.disconnect(); g.disconnect(); } };
        });
      });
    }

    /* ── The player ── */
    function play(b, round, t) {
      var stretch = b.slow || (b.last ? 1.07 : 1); // ease into the end of each part
      var e = EIGHTH * stretch, end = t + BAR * stretch, half = b.ch.length === 2;
      b.ch.forEach(function (name, k) {
        var c = CH[name], t0 = t + (half ? k * 3 * e : 0), stop = half && !k ? t + 3 * e : end;
        var line = half ? [c.b, c.t[0], c.t[2]] : [c.b, c.t[0], c.t[1], c.t[2], c.t[1], c.t[0]];
        line.forEach(function (m, i) {
          key(m, t0 + i * e + (rnd() + 0.5) * 0.014, b.v * (i ? 0.2 - i * 0.008 : 0.34) * (1 + rnd() * 0.16), stop + 0.12);
        });
        if (b.v > 0.9) key(c.b + 12, t0 + 0.012, b.v * 0.17, stop + 0.12);
        if (b.s) {
          var up = c.t.map(function (m) { return m + 12; });
          strings(up, t0, stop - t0, 0.017 * b.s, 700 + 620 * b.s);
          strings([c.b < 36 ? c.b + 12 : c.b], t0, stop - t0, 0.026 * b.s, 520);
        }
      });
      b.mel.forEach(function (n) {
        var at = t + n[0] * e, len = n[2] * e, vel = b.v * (n[0] === 0 ? 0.62 : 0.54) * (1 + rnd() * 0.12);
        key(n[1], at + 0.016 + rnd() * 0.012, vel, at + len + 0.3);
        if (b.v > 0.95) key(n[1] - 12, at + 0.02, vel * 0.4, at + len + 0.2);
        // From the second time round a solo cello joins the melody, an octave below
        if (round % 2 && b.s && n[2] > 1) strings([n[1] - 12], at, len, 0.028, 1500);
      });
      return end;
    }
    return {
      bars: SONG.length,
      play: function (from, to, t) {
        for (var i = from; i < to; i++) t = play(SONG[i % SONG.length], Math.floor(i / SONG.length), t);
        return t;
      },
      finish: function (t) { return play({ ch: ["D"], mel: [[0, 74, 6]], v: 0.5, s: 0.4, slow: 1.7 }, 0, t); }
    };
  };
})();
