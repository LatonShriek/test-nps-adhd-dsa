// Metodi aggiunti a Palco (vedi ../palco.js).
export const metodiAudio = {
  async preparaAudio() {
    return ((this.audio ??= new AudioContext()), await this.audio.resume(), this.audio);
  },

  tono(e, t, n, r = 0.25) {
    let i = this.audio,
      a = i.createOscillator(),
      o = i.createGain();
    ((a.frequency.value = t), a.connect(o), o.connect(i.destination));
    let s = 0.005,
      c = e + n / 1e3;
    (o.gain.setValueAtTime(0, e),
      o.gain.linearRampToValueAtTime(r, e + s),
      o.gain.setValueAtTime(r, Math.max(e + s, c - s)),
      o.gain.linearRampToValueAtTime(0, c),
      a.start(e),
      a.stop(c + 0.01));
  },

  get oraAudio() {
    return this.audio.currentTime;
  },

  suonaSerie(e, t) {
    return this.attesa((n) => {
      let r = this.audio,
        i = r.currentTime + 0.3,
        a = e.map((e, n) => {
          let a = r.createBufferSource();
          return ((a.buffer = e), a.connect(r.destination), a.start(i + (n * t) / 1e3), a);
        }),
        o = (e.length - 1) * t + e.at(-1).duration * 1e3,
        s = setTimeout(() => n(), 300 + o + 100);
      return () => {
        (clearTimeout(s),
          a.forEach((e) => {
            try {
              e.stop();
            } catch {}
          }));
      };
    });
  },
};
