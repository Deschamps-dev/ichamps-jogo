/* Sons curtos criados na hora pelo navegador (nenhum arquivo de áudio). */
(function (iC) {
  'use strict';
  let ctx = null;
  const NOTAS = {
    pulo: [[260, 0, 0.09, 420]], pegar: [[660, 0, 0.08], [990, 0.07, 0.12]], falar: [[340, 0, 0.05]],
    certo: [[523, 0, 0.1], [659, 0.09, 0.1], [784, 0.18, 0.2]], errado: [[300, 0, 0.14], [250, 0.12, 0.18]],
    maquina: [[110, 0, 0.5, 440], [220, 0.35, 0.35, 880]], premio: [[523, 0, 0.12], [784, 0.11, 0.12], [1047, 0.22, 0.32]],
    clique: [[480, 0, 0.04]], viagem: [[900, 0, 0.7, 120]]
  };
  iC.som = {
    ligado: true,
    encerrar() { if (ctx) { ctx.close().catch(() => {}); ctx = null; } },
    tocar(nome) {
      if (!this.ligado || !NOTAS[nome]) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        NOTAS[nome].forEach(([f, ini, dur, fim]) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + ini;
          o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
          if (fim) o.frequency.exponentialRampToValueAtTime(fim, t + dur);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
        });
      } catch (e) { /* sem som, o jogo continua */ }
    }
  };
})(window.iChamps = window.iChamps || {});
