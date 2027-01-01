/* Modelos 3D feitos só de blocos. Cada função devolve { grupo, animar(t, dt, estado) }. */
(function (iC) {
  'use strict';
  const T = window.THREE;
  const C = {
    roxo: '#3815E8', roxo2: '#2509B0', menta: '#3EFFB6', menta2: '#D8FFEF', verde: '#1C8D70', preto: '#141414', branco: '#FFFFFF',
    lilas: '#EEEBFF', violeta: '#8C78F5', amarelo: '#FFD23F', azul: '#2F6FC4', azul2: '#5E9FE0', coral: '#E8694A', laranja: '#F2913D', vinho: '#6E3450', rosa: '#E79AB0', creme: '#FFF3DC', folha: '#4FA04A', folha2: '#66B858', folha3: '#3E8A42', tronco: '#A9794F', tronco2: '#95683F', teal: '#1F9E9A', teal2: '#54C6BC', pele: '#8A5636', cabelo: '#241712'
  };
  const LUZ = [[1, 0, 0, 0.82], [-1, 0, 0, 0.74], [0, 1, 0, 1], [0, -1, 0, 0.5], [0, 0, 1, 0.9], [0, 0, -1, 0.68]];
  const matBloco = new T.MeshBasicMaterial({ vertexColors: true });
  const matBrilho = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false });

  const matBolha = new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.38, depthWrite: false });

  // junta várias caixas [x, y, z (centro), largura, altura, profundidade, cor] em uma malha só
  function caixas(lista, brilho) {
    const pos = [], col = [], ind = [], cor = new T.Color();
    for (const [x, y, z, l, a, p, hex] of lista) {
      for (const [nx, ny, nz, luz] of LUZ) {
        const b = pos.length / 3;
        const u = nx ? [0, 1, 0] : ny ? [0, 0, 1] : [1, 0, 0]; // u × v = normal (positiva)
        const v = nx ? [0, 0, 1] : ny ? [1, 0, 0] : [0, 1, 0];
        const s = nx + ny + nz;
        cor.set(hex).multiplyScalar(brilho ? 1 : luz);
        for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          pos.push(x + (nx + u[0] * i + v[0] * j) * l / 2, y + (ny + u[1] * i + v[1] * j) * a / 2, z + (nz + u[2] * i + v[2] * j) * p / 2);
          col.push(cor.r, cor.g, cor.b);
        }
        if (s > 0) ind.push(b, b + 1, b + 2, b, b + 2, b + 3); else ind.push(b, b + 2, b + 1, b, b + 3, b + 2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(ind);
    return new T.Mesh(g, brilho ? matBrilho : matBloco);
  }
  function parte(grupo, lista, x, y, z, brilho) { const m = caixas(lista, brilho); m.position.set(x || 0, y || 0, z || 0); grupo.add(m); return m; }
  const parado = () => {};

  // Pessoa em blocos, com pernas e braços que se mexem. Frente = -z.
  function pessoa(k) {
    const g = new T.Group(), corpo = new T.Group(); g.add(corpo);
    parte(corpo, [[0, 0.98, 0, 0.56, 0.62, 0.32, k.blusa], ...(k.detalheCorpo || [])]);
    const cab = parte(corpo, k.cabeca, 0, 1.3, 0);
    const pe = parte(corpo, [[0, -0.3, 0, 0.22, 0.6, 0.24, k.perna], [0, -0.58, -0.05, 0.24, 0.14, 0.34, k.tenis]], -0.15, 0.68, 0);
    const pd = parte(corpo, [[0, -0.3, 0, 0.22, 0.6, 0.24, k.perna], [0, -0.58, -0.05, 0.24, 0.14, 0.34, k.tenis]], 0.15, 0.68, 0);
    const be = parte(corpo, [[0, -0.12, 0, 0.18, 0.28, 0.22, k.manga], [0, -0.4, 0, 0.16, 0.3, 0.2, k.mao]], -0.38, 1.24, 0);
    const bd = parte(corpo, [[0, -0.12, 0, 0.18, 0.28, 0.22, k.manga], [0, -0.4, 0, 0.16, 0.3, 0.2, k.mao]], 0.38, 1.24, 0);
    let fase = 0, amp = 0;
    return {
      grupo: g, corpo, cab, bd, be, olha: true, // olha: vira para o jogador (ver acompanhar, em jogo.js)
      animar(t, dt, e) {
        const a = (e && e.andando) || 0;
        fase += dt * 11 * a; amp += (a - amp) * Math.min(1, dt * 12);
        const s = Math.sin(fase) * 0.85 * amp;
        pe.rotation.x = s; pd.rotation.x = -s; be.rotation.x = -s * 0.9; bd.rotation.x = s * 0.9;
        corpo.position.y = Math.abs(Math.cos(fase)) * 0.05 * amp + (a ? 0 : Math.sin(t * 2) * 0.012);
        if (e && e.noAr) { be.rotation.x = bd.rotation.x = -2.3; pe.rotation.x = 0.5; pd.rotation.x = -0.4; }
      }
    };
  }

  const M = {
    explorador() { // traje fechado: qualquer estudante pode se imaginar ali dentro
      return pessoa({
        blusa: C.roxo, manga: C.roxo, mao: C.branco, perna: C.roxo2, tenis: C.branco,
        detalheCorpo: [[0, 1.02, -0.17, 0.3, 0.1, 0.03, C.menta], [0, 1.02, 0.25, 0.38, 0.44, 0.2, C.lilas], [0, 1.1, 0.36, 0.14, 0.14, 0.04, C.menta], [0, 0.7, 0, 0.58, 0.07, 0.34, C.preto]],
        cabeca: [[0, 0.24, 0, 0.52, 0.48, 0.5, C.branco], [0, 0.25, -0.25, 0.4, 0.26, 0.04, C.preto], [-0.09, 0.3, -0.275, 0.1, 0.07, 0.02, C.menta], [0, 0.5, 0, 0.12, 0.05, 0.36, C.menta], [-0.28, 0.22, 0, 0.06, 0.18, 0.18, C.roxo], [0.28, 0.22, 0, 0.06, 0.18, 0.18, C.roxo]]
      });
    },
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
    caju() { // robô guia
      const g = new T.Group(), c = new T.Group(); g.add(c);
      parte(c, [[0, 0, 0, 0.62, 0.56, 0.5, C.laranja], [0, 0.02, -0.26, 0.46, 0.32, 0.03, C.preto], [-0.11, 0.05, -0.28, 0.08, 0.12, 0.02, C.creme], [0.11, 0.05, -0.28, 0.08, 0.12, 0.02, C.creme], [0, 0.33, 0, 0.3, 0.1, 0.3, C.amarelo], [0.1, 0.47, 0, 0.08, 0.2, 0.08, C.folha], [0, -0.34, 0, 0.36, 0.12, 0.3, C.coral]]);
      const asa = [parte(c, [[-0.13, 0, 0, 0.26, 0.08, 0.2, C.folha2]], -0.32, 0.02, 0), parte(c, [[0.13, 0, 0, 0.26, 0.08, 0.2, C.folha2]], 0.32, 0.02, 0)];
      return { grupo: g, olha: true, animar(t) { c.position.y = 1.25 + Math.sin(t * 2.2) * 0.12; asa[0].rotation.z = Math.sin(t * 9) * 0.35; asa[1].rotation.z = -Math.sin(t * 9) * 0.35; } };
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
    coqueiro() {
      const g = new T.Group(), l = [];
      for (let i = 0; i < 6; i++) l.push([i * 0.1, 0.5 + i, 0, 0.46 - i * 0.03, 1.02, 0.46 - i * 0.03, i % 2 ? C.tronco2 : C.tronco]);
      parte(g, l);
      const folhas = [];
      [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7]].forEach(([x, z], i) => {
        for (let k = 1; k <= 4; k++) folhas.push([x * k * 0.55, 0.32 - k * k * 0.07, z * k * 0.55, 0.6, 0.14, 0.6, (i + k) % 2 ? C.folha : C.folha2]);
      });
      folhas.push([0.25, -0.15, 0.2, 0.32, 0.32, 0.32, C.folha3], [-0.2, -0.15, -0.2, 0.32, 0.32, 0.32, C.folha3]);
      const f = parte(g, folhas, 0.55, 6.1, 0);
      return { grupo: g, animar(t) { f.rotation.z = Math.sin(t * 0.9 + g.position.x) * 0.05; f.rotation.x = Math.cos(t * 0.7) * 0.04; } };
    },
    segredo() { // anel da marca, em blocos
      const g = new T.Group(), l = [];
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; l.push([Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0, 0.2, 0.2, 0.18, i % 2 ? C.menta : C.roxo]); }
      const a = parte(g, l, 0, 1, 0), n = parte(g, [[0, 0, 0, 0.26, 0.26, 0.26, C.branco]], 0, 1, 0);
      return { grupo: g, animar(t) { a.rotation.y = t * 1.6; n.rotation.set(t, t * 1.3, 0); a.position.y = n.position.y = 1 + Math.sin(t * 2) * 0.1; } };
    },
    molecula(def) { // atomos: [x, y, z, cor, tamanho]
      const g = new T.Group(), e = def.escala || 1;
      const m = parte(g, def.atomos.map(([x, y, z, cor, s]) => [x * e, y * e, z * e, (s || 0.34) * e, (s || 0.34) * e, (s || 0.34) * e, cor]), 0, 0.95, 0);
      const bolha = new T.Mesh(new T.SphereGeometry(0.78, 10, 7), matBolha); bolha.position.y = 0.95; g.add(bolha);
      const h = parte(g, [[0, 0, 0.42, 0.9, 0.05, 0.06, C.menta], [0, 0, -0.42, 0.9, 0.05, 0.06, C.menta], [0.42, 0, 0, 0.06, 0.05, 0.78, C.menta], [-0.42, 0, 0, 0.06, 0.05, 0.78, C.menta]], 0, 0.1, 0);
      return { grupo: g, animar(t) { m.rotation.y = t * 1.2; m.position.y = bolha.position.y = 0.95 + Math.sin(t * 2.4) * 0.12; h.rotation.y = -t; } };
    },
    placa() {
      const g = new T.Group();
      parte(g, [[0, 0.5, 0, 0.16, 1, 0.16, C.tronco2], [0, 1.25, 0, 1.3, 0.8, 0.14, C.tronco], [0, 1.25, -0.08, 1.12, 0.62, 0.03, C.creme], [-0.1, 1.38, -0.1, 0.7, 0.08, 0.02, C.tronco2], [-0.2, 1.22, -0.1, 0.5, 0.08, 0.02, C.folha3], [-0.1, 1.08, -0.1, 0.7, 0.08, 0.02, C.tronco2]]);
      return { grupo: g, animar: parado };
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
  };

  // etiqueta com o nome, sempre virada para a câmera
  M.etiqueta = function (texto) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), f = '800 34px Archivo, sans-serif';
    g.font = f; const l = Math.ceil(g.measureText(texto).width) + 40;
    c.width = l; c.height = 60; g.font = f;
    g.fillStyle = 'rgba(20,20,20,.78)'; g.beginPath();
    if (g.roundRect) g.roundRect(0, 0, l, 60, 30); else g.rect(0, 0, l, 60);
    g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, l / 2, 32);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter;
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(l / 60 * 0.46, 0.46, 1);
    return s;
  };
  M.marcador = function () { // aponta o objetivo atual
    const g = new T.Group();
    const m = parte(g, [[0, 0.5, 0, 0.24, 0.6, 0.24, C.amarelo], [0, 0.06, 0, 0.24, 0.2, 0.24, C.amarelo]]);
    const feixe = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 40, 10, 1, true), new T.MeshBasicMaterial({ color: C.amarelo, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, fog: false }));
    feixe.position.y = 21; g.add(feixe);
    return { grupo: g, animar(t) { m.position.y = Math.sin(t * 4) * 0.15; m.rotation.y = t * 2; } };
  };
  M.descartar = () => [matBloco, matBrilho, matBolha].forEach((m) => m.dispose()); // materiais comuns a todos os modelos
  M.CORES = C; M.parte = parte; M.pessoa = pessoa; // usados por modelos-praca.js
  iC.modelos = M;

  // Ícone 2D da molécula para a mochila (mesmos dados do modelo 3D)
  iC.iconeItem = function (item) {
    if (!item.atomos) return '';
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    const p = item.atomos.map(([x, y, z, cor, s]) => { const px = x + z * 0.35, py = -(y - z * 0.75), t = (s || 0.34) * 1.1; x0 = Math.min(x0, px - t / 2); x1 = Math.max(x1, px + t / 2); y0 = Math.min(y0, py - t / 2); y1 = Math.max(y1, py + t / 2); return [px, py, t, cor, z]; }).sort((a, b) => a[4] - b[4]);
    const l = Math.max(x1 - x0, y1 - y0) * 1.1, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return `<svg viewBox="${cx - l / 2} ${cy - l / 2} ${l} ${l}" aria-hidden="true">` + p.map(([x, y, t, c]) => `<rect x="${x - t / 2}" y="${y - t / 2}" width="${t}" height="${t}" rx="${t * 0.2}" fill="${c}" stroke="#141414" stroke-opacity=".35" stroke-width=".02"/>`).join('') + '</svg>';
  };
})(window.iChamps = window.iChamps || {});
