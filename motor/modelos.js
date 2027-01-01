/* Modelos 3D usados em mais de um lugar, feitos só de blocos. Os que são de um lugar só ficam em missoes/<lugar>/modelos.js.
   Cada função devolve { grupo, animar(t, dt, estado) }. */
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

  const mats = {}; // um material por cor, reaproveitado entre visitas
  const material = (cor, op) => mats[cor + (op || '')] = mats[cor + (op || '')] || new T.MeshBasicMaterial(op ? { color: cor, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false } : { color: cor });
  const PEDRA = '#D8CCB8', PEDRA2 = '#C4B69E';
  const anel = (n, r, t, cores) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 0, t, t, t * 0.9, cores[i % cores.length]]; });

  // símbolos no alto dos portais; os modelos de um lugar podem acrescentar outros: iC.modelos.SIMBOLOS.novo = [...]
  const SIMBOLOS = {
    raio: [[0.28, 1.1, 0, 0.5, 0.36, 0.3, '#FFD23F'], [0.1, 0.78, 0, 0.5, 0.36, 0.3, '#FFD23F'], [-0.1, 0.46, 0, 0.5, 0.36, 0.3, '#FFD23F'], [0.02, 0.16, 0, 1, 0.3, 0.3, '#F8BE2C'], [0.14, -0.14, 0, 0.5, 0.36, 0.3, '#FFD23F'], [-0.06, -0.44, 0, 0.42, 0.34, 0.3, '#FFD23F'], [-0.24, -0.72, 0, 0.3, 0.3, 0.3, '#F8BE2C']],
    interrogacao: [[-0.4, 0.75, 0, 0.28, 0.28, 0.28, C.branco], [0, 1.02, 0, 0.8, 0.28, 0.28, C.branco], [0.42, 0.74, 0, 0.28, 0.4, 0.28, C.branco], [0.22, 0.4, 0, 0.36, 0.28, 0.28, C.branco], [0, 0.12, 0, 0.28, 0.4, 0.28, C.branco], [0, -0.42, 0, 0.3, 0.3, 0.3, C.branco]],
    rosa: [[0, 0.2, 0, 0.3, 1.7, 0.24, C.branco], [0, 0.2, 0, 1.7, 0.3, 0.24, C.branco], [0, 0.2, 0, 0.8, 0.8, 0.28, '#6FA9DC'], [0, 0.2, 0, 0.36, 0.36, 0.36, C.amarelo]],
    mitocondria: [[0, 0, 0, 1.5, 0.75, 0.6, '#F49A5E'], [-0.85, 0, 0, 0.3, 0.5, 0.5, '#F49A5E'], [0.85, 0, 0, 0.3, 0.5, 0.5, '#F49A5E'], [0, 0, 0, 1.5, 0.5, 0.64, '#FBE3C6'], ...[-0.5, -0.1, 0.3].map((x, i) => [x + 0.1, i % 2 ? 0.1 : -0.1, 0, 0.14, 0.42, 0.7, '#D9583C'])],
    folha: [[0, -0.6, 0, 0.12, 0.5, 0.12, C.folha3], [0, -0.2, 0, 0.7, 0.4, 0.16, C.folha], [0, 0.15, 0, 1, 0.4, 0.16, C.folha2], [0, 0.5, 0, 0.7, 0.35, 0.16, C.folha], [0, 0.8, 0, 0.3, 0.3, 0.16, C.folha2], [0, 0.1, 0, 0.09, 1.2, 0.22, '#D9F0A8']],
    pote: [[0, 0, 0, 0.95, 1, 0.95, '#FFF3DC'], [0, 0.6, 0, 0.75, 0.2, 0.75, '#CF6C7E'], [0, 0, 0, 1, 0.4, 1, '#B8475E'], [0.2, 0.9, 0, 0.18, 0.18, 0.18, C.branco], [-0.15, 1.15, 0.1, 0.14, 0.14, 0.14, C.branco]],
    chamine: [[0, -0.35, 0, 1, 0.4, 1, '#4A4550'], [0, 0.05, 0, 0.7, 0.5, 0.7, '#5C5663'], [0, 0.45, 0, 0.5, 0.4, 0.5, '#4A4550'], [0, 0.75, 0, 0.3, 0.2, 0.3, '#FFD23F'], [0.12, 1.05, 0, 0.22, 0.22, 0.22, '#BFE9EE'], [-0.1, 1.35, 0, 0.16, 0.16, 0.16, '#BFE9EE']]
  };

  const M = {
    explorador() { // traje fechado: qualquer estudante pode se imaginar ali dentro
      return pessoa({
        blusa: C.roxo, manga: C.roxo, mao: C.branco, perna: C.roxo2, tenis: C.branco,
        detalheCorpo: [[0, 1.02, -0.17, 0.3, 0.1, 0.03, C.menta], [0, 1.02, 0.25, 0.38, 0.44, 0.2, C.lilas], [0, 1.1, 0.36, 0.14, 0.14, 0.04, C.menta], [0, 0.7, 0, 0.58, 0.07, 0.34, C.preto]],
        cabeca: [[0, 0.24, 0, 0.52, 0.48, 0.5, C.branco], [0, 0.25, -0.25, 0.4, 0.26, 0.04, C.preto], [-0.09, 0.3, -0.275, 0.1, 0.07, 0.02, C.menta], [0, 0.5, 0, 0.12, 0.05, 0.36, C.menta], [-0.28, 0.22, 0, 0.06, 0.18, 0.18, C.roxo], [0.28, 0.22, 0, 0.06, 0.18, 0.18, C.roxo]]
      });
    },
    caju() { // robô guia
      const g = new T.Group(), c = new T.Group(); g.add(c);
      parte(c, [[0, 0, 0, 0.62, 0.56, 0.5, C.laranja], [0, 0.02, -0.26, 0.46, 0.32, 0.03, C.preto], [-0.11, 0.05, -0.28, 0.08, 0.12, 0.02, C.creme], [0.11, 0.05, -0.28, 0.08, 0.12, 0.02, C.creme], [0, 0.33, 0, 0.3, 0.1, 0.3, C.amarelo], [0.1, 0.47, 0, 0.08, 0.2, 0.08, C.folha], [0, -0.34, 0, 0.36, 0.12, 0.3, C.coral]]);
      const asa = [parte(c, [[-0.13, 0, 0, 0.26, 0.08, 0.2, C.folha2]], -0.32, 0.02, 0), parte(c, [[0.13, 0, 0, 0.26, 0.08, 0.2, C.folha2]], 0.32, 0.02, 0)];
      return { grupo: g, olha: true, animar(t) { c.position.y = 1.25 + Math.sin(t * 2.2) * 0.12; asa[0].rotation.z = Math.sin(t * 9) * 0.35; asa[1].rotation.z = -Math.sin(t * 9) * 0.35; } };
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
    banco() {
      const g = new T.Group();
      parte(g, [[-1, 0.2, 0, 0.25, 0.4, 0.7, PEDRA2], [1, 0.2, 0, 0.25, 0.4, 0.7, PEDRA2], [0, 0.48, 0, 2.6, 0.16, 0.8, C.tronco]]);
      return { grupo: g, animar: parado };
    },
    portal(def) {
      const g = new T.Group(), aberto = def.aberto, cor = def.cor, cor2 = def.cor2;
      parte(g, [[0, 0.12, 0, 5.8, 0.24, 2.2, PEDRA2], [-2.2, 0.75, 0, 1, 1.4, 1.2, PEDRA], [2.2, 0.75, 0, 1, 1.4, 1.2, PEDRA], [-2.2, 1.5, 0, 1.2, 0.16, 1.4, cor], [2.2, 1.5, 0, 1.2, 0.16, 1.4, cor]]);
      const n = 24, l = [];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * 2.3, y = Math.sin(a) * 2.3; if (y > -2.1) l.push([x, y, 0, 0.66, 0.66, 0.7, i % 3 ? cor : cor2]); }
      parte(g, l, 0, 2.6, 0);
      const veu = new T.Mesh(new T.CircleGeometry(2.05, 28), material(aberto ? cor2 : '#4B4A55', aberto ? 0.5 : 0.72)); veu.position.y = 2.6; g.add(veu);
      const giros = aberto ? [1.6, 1.1, 0.6].map((r, i) => parte(g, anel(9 - i * 2, r, 0.24 - i * 0.03, [C.branco, cor]), 0, 2.6, 0)) : [];
      if (!aberto) parte(g, [[0, 0, -0.1, 0.9, 0.7, 0.3, PEDRA], [-0.27, 0.55, -0.1, 0.16, 0.5, 0.2, PEDRA2], [0.27, 0.55, -0.1, 0.16, 0.5, 0.2, PEDRA2], [0, 0.82, -0.1, 0.7, 0.16, 0.2, PEDRA2], [0, 0, -0.27, 0.16, 0.26, 0.04, C.preto]], 0, 2.4, 0);
      const s = parte(g, SIMBOLOS[def.simbolo], 0, 6, 0);
      const estrela = parte(g, [[0, 0, 0, 0.24, 0.9, 0.2, C.amarelo], [0, 0, 0, 0.9, 0.24, 0.2, C.amarelo], [0, 0, 0, 0.5, 0.5, 0.24, C.amarelo]], -2.2, 2, -0.75); estrela.visible = false;
      return { grupo: g, animar(t, dt, e) {
        s.position.y = 6 + Math.sin(t * 1.6) * 0.12; s.rotation.y = Math.sin(t * 0.7) * 0.7;
        giros.forEach((m, i) => { m.rotation.z = t * (0.9 + i * 0.5) * (i % 2 ? -1 : 1); m.position.z = Math.sin(t * 1.5 + i) * 0.12; });
        estrela.visible = !!e.concluida; estrela.rotation.z = t * 0.8;
      } };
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
  M.descartar = () => [matBloco, matBrilho, matBolha, ...Object.values(mats)].forEach((m) => m.dispose()); // materiais comuns a todos os modelos
  Object.assign(M, { CORES: C, SIMBOLOS, parte, pessoa, material }); // usados pelos modelos de cada lugar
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
