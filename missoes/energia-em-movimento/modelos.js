/* Modelos da missão "Energia em movimento": Luana, célula e máquinas. Carregados só quando o estudante entra. Frente = -z. */
(function (iC) {
  'use strict';
  const T = window.THREE, M = iC.modelos, C = M.CORES, parte = M.parte, pessoa = M.pessoa, parado = () => {};

  Object.assign(M, {
    luana() {
      const p = pessoa({
        blusa: C.amarelo, manga: C.pele, mao: C.pele, perna: C.pele, tenis: C.branco,
        detalheCorpo: [[0, 0.72, 0, 0.6, 0.24, 0.36, C.azul], [0, 1.02, -0.17, 0.26, 0.2, 0.02, C.branco], [0, 1.02, -0.185, 0.08, 0.14, 0.02, C.azul]],
        cabeca: [[0, 0.22, 0, 0.42, 0.44, 0.4, C.pele], [0, 0.45, 0.04, 0.6, 0.22, 0.54, C.cabelo], [0, 0.28, 0.2, 0.62, 0.36, 0.22, C.cabelo], [0, 0.62, 0.1, 0.34, 0.2, 0.34, C.cabelo], [0, 0.37, -0.2, 0.46, 0.07, 0.06, C.coral], [-0.1, 0.24, -0.205, 0.07, 0.09, 0.02, C.preto], [0.1, 0.24, -0.205, 0.07, 0.09, 0.02, C.preto], [0, 0.1, -0.205, 0.14, 0.03, 0.02, '#5a2f1e']]
      });
      const base = p.animar;
      p.animar = (t, dt, e) => { // ofegante no começo; animada quando a missão termina
        base(t, dt, { andando: 0 });
        const feliz = e.marcas.concluida;
        p.corpo.position.y = feliz ? Math.abs(Math.sin(t * 5)) * 0.22 : 0;
        p.corpo.rotation.x = feliz ? 0 : -0.16 + Math.sin(t * 6) * 0.03;
        p.be.rotation.x = feliz ? -2.7 : 0.35; p.bd.rotation.x = feliz ? -2.7 : 0.35;
      };
      return p;
    },
    guardia() { // proteína da membrana, guardiã da mitocôndria
      const g = new T.Group(), c = new T.Group(); g.add(c);
      parte(c, [[0, 0.45, 0, 0.95, 0.9, 0.7, C.teal], [0, 1.2, 0, 0.75, 0.7, 0.62, C.teal2], [0, 1.72, 0, 0.45, 0.36, 0.42, C.teal], [-0.18, 1.3, -0.32, 0.14, 0.2, 0.03, C.preto], [0.18, 1.3, -0.32, 0.14, 0.2, 0.03, C.preto], [0, 1.03, -0.32, 0.26, 0.05, 0.03, C.preto], [0, 0.5, -0.36, 0.4, 0.4, 0.03, C.creme]]);
      const l = parte(c, [[0, 1.1, 0, 0.09, 2.2, 0.09, C.creme], [0, 2.25, 0, 0.32, 0.32, 0.32, C.amarelo]], 0.72, 0, -0.1);
      return { grupo: g, olha: true, animar(t) { c.scale.y = 1 + Math.sin(t * 2) * 0.025; l.rotation.z = Math.sin(t * 1.4) * 0.05; } };
    },
    mioglobina() {
      const g = new T.Group(), c = new T.Group(); g.add(c);
      parte(c, [[0, 0.6, 0, 0.9, 0.8, 0.8, '#B8475E'], [0.35, 1.05, 0.1, 0.5, 0.5, 0.5, '#9C3450'], [-0.35, 0.95, 0.1, 0.45, 0.45, 0.5, '#CF6C7E'], [-0.18, 0.7, -0.41, 0.1, 0.16, 0.03, C.preto], [0.14, 0.7, -0.41, 0.1, 0.16, 0.03, C.preto], [0, 0.48, -0.41, 0.22, 0.05, 0.03, C.preto]]);
      const o = parte(c, [[-0.13, 0, 0, 0.26, 0.26, 0.26, '#E5484D'], [0.13, 0, 0, 0.26, 0.26, 0.26, '#E5484D']], 0, 1.6, 0);
      return { grupo: g, olha: true, animar(t) { c.position.y = Math.sin(t * 1.7) * 0.06; o.rotation.y = t; o.position.y = 1.6 + Math.sin(t * 3) * 0.08; } };
    },
    capsula() {
      const g = new T.Group();
      parte(g, [[0, 0.1, 0, 2.6, 0.2, 2.6, C.roxo2], [0, 0.25, 0, 2.1, 0.1, 2.1, C.menta], [-1.05, 1.5, 0.9, 0.22, 2.6, 0.22, C.roxo], [1.05, 1.5, 0.9, 0.22, 2.6, 0.22, C.roxo], [-1.05, 1.5, -0.9, 0.22, 2.6, 0.22, C.roxo], [1.05, 1.5, -0.9, 0.22, 2.6, 0.22, C.roxo], [0, 2.9, 0, 2.6, 0.24, 2.3, C.roxo2], [0, 3.1, 0, 1.2, 0.2, 1.1, C.menta]]);
      const luz = parte(g, [[0, 1.5, 0, 1.7, 2.4, 1.5, C.menta]], 0, 0, 0, true);
      const aneis = [0, 1, 2].map((i) => parte(g, [[0, 0, 0.8, 1.7, 0.1, 0.1, C.branco], [0, 0, -0.8, 1.7, 0.1, 0.1, C.branco], [0.85, 0, 0, 0.1, 0.1, 1.7, C.branco], [-0.85, 0, 0, 0.1, 0.1, 1.7, C.branco]], 0, i, 0));
      return { grupo: g, animar(t, dt, e) { luz.visible = e.pronta; aneis.forEach((a, i) => { a.visible = e.pronta; a.position.y = 0.4 + ((t * 0.9 + i * 0.8) % 2.4); }); } };
    },
    maquinaGlicolise() { // a glicose (6 carbonos) entra e saem dois piruvatos (3 carbonos cada)
      const g = new T.Group();
      parte(g, [[0, 0.3, 0, 3.6, 0.6, 2.2, C.azul], [0, 0.66, 0, 3.3, 0.12, 1.9, C.amarelo], [-1.3, 1.6, 0.4, 0.7, 1.9, 0.9, C.azul2], [1.3, 1.6, 0.4, 0.7, 1.9, 0.9, C.azul2], [0, 2.75, 0.4, 3.5, 0.5, 1.1, C.azul], [0, 2.75, -0.17, 1.7, 0.26, 0.05, C.amarelo], [-1.3, 1.8, -0.07, 0.4, 0.4, 0.05, C.creme], [1.3, 1.8, -0.07, 0.4, 0.4, 0.05, C.creme]]);
      const faca = parte(g, [[0, 0, 0, 0.16, 0.7, 0.9, C.branco]], 0, 2.1, 0.4);
      const meias = [-1, 1].map((s) => parte(g, [[s * 0.2, 0, 0.45, 0.28, 0.28, 0.28, '#3C404A'], [s * 0.45, 0, 0, 0.28, 0.28, 0.28, '#3C404A'], [s * 0.2, 0, -0.45, 0.28, 0.28, 0.28, '#3C404A'], [s * 0.33, 0.02, 0.22, 0.12, 0.12, 0.3, C.amarelo], [s * 0.33, 0.02, -0.22, 0.12, 0.12, 0.3, C.amarelo]], 0, 1.05, 0.4));
      return {
        grupo: g, animar(t, dt, e) {
          const f = e.ligada ? (t * 0.45) % 1 : 0, sep = f < 0.5 ? 0 : Math.min(1, (f - 0.5) * 4);
          faca.position.y = 2.1 - (e.ligada ? Math.max(0, Math.sin(f * Math.PI * 2 - 0.6)) * 0.85 : 0);
          meias.forEach((m, i) => { m.visible = e.ligada; m.position.x = (i ? 1 : -1) * sep * 0.35; });
        }
      };
    },
    rodaKrebs() {
      const g = new T.Group();
      parte(g, [[0, 0.3, 0, 3.2, 0.6, 1.8, '#A8432C'], [0, 0.66, 0, 2.8, 0.12, 1.5, C.amarelo], [0, 1.9, 0.55, 0.5, 2.6, 0.4, C.coral]]);
      const roda = new T.Group(); roda.position.set(0, 2.5, 0); g.add(roda);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        const m = parte(roda, [[0, 0, 0, 0.72, 0.5, 0.5, i % 2 ? C.teal : C.amarelo], [0, 0, -0.27, 0.24, 0.2, 0.05, C.branco]], Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0); m.rotation.z = a + Math.PI / 2;
      }
      parte(roda, [[0, 0, 0, 0.6, 0.6, 0.6, C.creme], [0, 0, 0, 2.3, 0.14, 0.14, C.creme], [0, 0, 0, 0.14, 2.3, 0.14, C.creme]]);
      return { grupo: g, animar(t, dt, e) { roda.rotation.z -= dt * (e.ligada ? 1.8 : 0.12); } };
    },
    cadeiaRespiratoria() { // complexos na membrana e a ATP-sintase girando
      const g = new T.Group();
      parte(g, [[0, 0.3, 0, 6.4, 0.6, 1.8, '#A8432C'], [0, 0.66, 0, 6.1, 0.12, 1.5, C.coral], [-2.5, 1.35, 0, 0.9, 1.3, 1, C.azul], [-1.3, 1.2, 0, 0.7, 1, 0.9, C.teal], [-0.2, 1.3, 0, 0.8, 1.2, 1, '#8A63C9'], [1.9, 1.15, 0, 1.3, 0.9, 1.2, C.coral]]);
      const rotor = parte(g, [[0, 0, 0, 0.3, 1.3, 0.3, C.creme], [0.42, 0.75, 0, 0.62, 0.8, 0.7, C.amarelo], [-0.42, 0.75, 0, 0.62, 0.8, 0.7, C.teal], [0, 0.75, 0.42, 0.6, 0.72, 0.5, C.creme], [0, 0.75, -0.42, 0.6, 0.72, 0.5, C.creme]], 1.9, 2.1, 0);
      const el = [0, 1, 2, 3].map(() => parte(g, [[0, 0, 0, 0.2, 0.2, 0.2, C.amarelo]], 0, 2.1, -0.2));
      return { grupo: g, animar(t, dt, e) { rotor.rotation.y += dt * (e.ligada ? 6 : 0); el.forEach((m, i) => { m.visible = e.ligada; m.position.x = -2.7 + ((t * 1.6 + i * 0.7) % 2.8); m.position.y = 2.15 + Math.abs(Math.sin(t * 5 + i)) * 0.25; }); } };
    },
    fermentador() {
      const g = new T.Group();
      parte(g, [[0, 0.3, 0, 3, 0.6, 2, '#4F2338'], [0, 0.66, 0, 2.7, 0.12, 1.7, C.rosa], [-0.9, 1.7, 0.2, 0.9, 2, 0.9, C.rosa], [0.8, 1.35, 0.2, 1.1, 1.3, 1.1, C.creme], [0, 2.4, 0.2, 1.4, 0.26, 0.3, C.amarelo], [0.8, 1.35, -0.38, 0.6, 0.7, 0.05, C.vinho]]);
      const b = [0, 1, 2].map((i) => parte(g, [[0, 0, 0, 0.22, 0.22, 0.22, C.creme]], 0.6 + i * 0.2, 2.2, 0.2));
      return { grupo: g, animar(t, dt, e) { b.forEach((m, i) => { m.visible = e.ligada; m.position.y = 2 + ((t * 0.8 + i * 0.5) % 1.3); }); } };
    },
    porta() {
      const g = new T.Group();
      parte(g, [[0, 2, -1, 0.5, 4, 0.9, C.teal2], [0, 2, 0, 0.5, 4, 0.9, C.teal], [0, 2, 1, 0.5, 4, 0.9, C.teal2], [-0.28, 2, 0, 0.06, 1, 1, C.amarelo], [-0.32, 2, 0, 0.06, 0.4, 0.4, C.preto]]);
      return { grupo: g, animar: parado };
    },
    vaso() { // manjericão
      const g = new T.Group();
      parte(g, [[0, 0.25, 0, 0.6, 0.5, 0.6, '#C9653F'], [0, 0.52, 0, 0.7, 0.1, 0.7, '#DB7A52']]);
      const f = parte(g, [[0, 0.25, 0, 0.08, 0.6, 0.08, C.folha3], [0, 0.6, 0, 0.6, 0.4, 0.6, C.folha], [0.22, 0.38, 0.1, 0.34, 0.26, 0.34, C.folha3], [-0.22, 0.42, -0.1, 0.34, 0.28, 0.34, C.folha2], [0, 0.88, 0, 0.32, 0.22, 0.32, C.folha2]], 0, 0.5, 0);
      return { grupo: g, animar(t) { f.rotation.z = Math.sin(t * 1.3) * 0.05; } };
    },
    miofibrila(def) { // listras do músculo: encurtam quando há ATP
      const g = new T.Group(), n = def.partes || 14, segs = [];
      for (let i = 0; i < n; i++) segs.push(parte(g, [[0, 0, 0, 2.2, 1.9, 1.9, i % 2 ? '#D9566B' : '#CC4A60'], [1.3, 0, 0, 0.7, 1.4, 1.4, '#F6B8BE'], [1.3, 0, 0, 0.16, 2, 2, C.creme]]));
      return { grupo: g, animar(t, dt, e) { const k = e.ligada ? 0.89 + Math.sin(t * 2.6) * 0.11 : 1; segs.forEach((s, i) => { s.position.x = (i - n / 2) * 3 * k; s.scale.x = k; s.scale.y = s.scale.z = 1 + (1 - k) * 0.9; }); } };
    },
    bolhas(def) { // gases que sobem e saem
      const g = new T.Group(), n = 6, l = [];
      for (let i = 0; i < n; i++) l.push(parte(g, def.atomos.map(([x, y, z, cor, s]) => [x, y, z, s || 0.34, s || 0.34, s || 0.34, cor])));
      return { grupo: g, animar(t) { l.forEach((m, i) => { const f = (t * 0.16 + i / n) % 1; m.position.set(Math.sin(i * 2.4 + t * 0.6) * 1.1, 1.5 + f * 9, Math.cos(i * 1.7 + t * 0.5) * 1.1); m.rotation.y = t + i; const s = Math.min(1, (1 - f) * 4, f * 8); m.scale.setScalar(Math.max(0.01, s)); }); } };
    }
  });
})(window.iChamps = window.iChamps || {});
