/* Modelos da praça: portais, rosa dos ventos, esculturas, barcos e enfeites. Frente = -z. */
(function (iC) {
  'use strict';
  const T = window.THREE, M = iC.modelos, C = M.CORES, parte = M.parte, parado = () => {};
  const BRONZE = '#6B5A3E', BRONZE2 = '#7D6A49', PEDRA = '#D8CCB8', PEDRA2 = '#C4B69E';
  const FREVO = ['#E5383B', '#FFD23F', '#2F9E58', '#2F6FC4'];

  const mats = {}; // um material por cor, reaproveitado entre visitas
  const matVeu = (cor, op) => mats[cor + op] = mats[cor + op] || new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false });
  const matCheio = (cor) => mats[cor] = mats[cor] || new T.MeshBasicMaterial({ color: cor });
  const balancar = (g, c, k) => ({ grupo: g, animar(t) { c.position.y = Math.sin(t * 1.1 + g.position.x) * k; c.rotation.z = Math.sin(t * 0.9 + g.position.x) * k * 0.6; } });
  const anel = (n, r, t, cores) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 0, t, t, t * 0.9, cores[i % cores.length]]; });
  // guarda-chuva do frevo: oito gomos em quatro cores
  function gomos(raio) {
    const l = [];
    for (let i = 0; i < 16; i++) for (let k = 1; k <= 3; k++) { const a = i / 16 * Math.PI * 2, r = raio * k / 3; l.push([Math.cos(a) * r, -k * k * 0.035 * raio, Math.sin(a) * r, raio * 0.36, 0.07, raio * 0.36, FREVO[(i >> 1) % 4]]); }
    l.push([0, 0.04, 0, raio * 0.4, 0.08, raio * 0.4, C.branco]); return l;
  }

  const SIMBOLOS = {
    raio: [[0.28, 1.1, 0, 0.5, 0.36, 0.3, '#FFD23F'], [0.1, 0.78, 0, 0.5, 0.36, 0.3, '#FFD23F'], [-0.1, 0.46, 0, 0.5, 0.36, 0.3, '#FFD23F'], [0.02, 0.16, 0, 1, 0.3, 0.3, '#F8BE2C'], [0.14, -0.14, 0, 0.5, 0.36, 0.3, '#FFD23F'], [-0.06, -0.44, 0, 0.42, 0.34, 0.3, '#FFD23F'], [-0.24, -0.72, 0, 0.3, 0.3, 0.3, '#F8BE2C']],
    interrogacao: [[-0.4, 0.75, 0, 0.28, 0.28, 0.28, C.branco], [0, 1.02, 0, 0.8, 0.28, 0.28, C.branco], [0.42, 0.74, 0, 0.28, 0.4, 0.28, C.branco], [0.22, 0.4, 0, 0.36, 0.28, 0.28, C.branco], [0, 0.12, 0, 0.28, 0.4, 0.28, C.branco], [0, -0.42, 0, 0.3, 0.3, 0.3, C.branco]],
    rosa: [[0, 0.2, 0, 0.3, 1.7, 0.24, C.branco], [0, 0.2, 0, 1.7, 0.3, 0.24, C.branco], [0, 0.2, 0, 0.8, 0.8, 0.28, '#6FA9DC'], [0, 0.2, 0, 0.36, 0.36, 0.36, C.amarelo]],
    mitocondria: [[0, 0, 0, 1.5, 0.75, 0.6, '#F49A5E'], [-0.85, 0, 0, 0.3, 0.5, 0.5, '#F49A5E'], [0.85, 0, 0, 0.3, 0.5, 0.5, '#F49A5E'], [0, 0, 0, 1.5, 0.5, 0.64, '#FBE3C6'], ...[-0.5, -0.1, 0.3].map((x, i) => [x + 0.1, i % 2 ? 0.1 : -0.1, 0, 0.14, 0.42, 0.7, '#D9583C'])],
    folha: [[0, -0.6, 0, 0.12, 0.5, 0.12, C.folha3], [0, -0.2, 0, 0.7, 0.4, 0.16, C.folha], [0, 0.15, 0, 1, 0.4, 0.16, C.folha2], [0, 0.5, 0, 0.7, 0.35, 0.16, C.folha], [0, 0.8, 0, 0.3, 0.3, 0.16, C.folha2], [0, 0.1, 0, 0.09, 1.2, 0.22, '#D9F0A8']],
    pote: [[0, 0, 0, 0.95, 1, 0.95, '#FFF3DC'], [0, 0.6, 0, 0.75, 0.2, 0.75, '#CF6C7E'], [0, 0, 0, 1, 0.4, 1, '#B8475E'], [0.2, 0.9, 0, 0.18, 0.18, 0.18, C.branco], [-0.15, 1.15, 0.1, 0.14, 0.14, 0.14, C.branco]],
    chamine: [[0, -0.35, 0, 1, 0.4, 1, '#4A4550'], [0, 0.05, 0, 0.7, 0.5, 0.7, '#5C5663'], [0, 0.45, 0, 0.5, 0.4, 0.5, '#4A4550'], [0, 0.75, 0, 0.3, 0.2, 0.3, '#FFD23F'], [0.12, 1.05, 0, 0.22, 0.22, 0.22, '#BFE9EE'], [-0.1, 1.35, 0, 0.16, 0.16, 0.16, '#BFE9EE']]
  };

  Object.assign(M, {
    portal(def) {
      const g = new T.Group(), aberto = def.aberto, cor = def.cor, cor2 = def.cor2;
      parte(g, [[0, 0.12, 0, 5.8, 0.24, 2.2, PEDRA2], [-2.2, 0.75, 0, 1, 1.4, 1.2, PEDRA], [2.2, 0.75, 0, 1, 1.4, 1.2, PEDRA], [-2.2, 1.5, 0, 1.2, 0.16, 1.4, cor], [2.2, 1.5, 0, 1.2, 0.16, 1.4, cor]]);
      const n = 24, l = [];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * 2.3, y = Math.sin(a) * 2.3; if (y > -2.1) l.push([x, y, 0, 0.66, 0.66, 0.7, i % 3 ? cor : cor2]); }
      parte(g, l, 0, 2.6, 0);
      const veu = new T.Mesh(new T.CircleGeometry(2.05, 28), matVeu(aberto ? cor2 : '#4B4A55', aberto ? 0.5 : 0.72)); veu.position.y = 2.6; g.add(veu);
      const giros = aberto ? [1.6, 1.1, 0.6].map((r, i) => parte(g, anel(9 - i * 2, r, 0.24 - i * 0.03, [C.branco, cor]), 0, 2.6, 0)) : [];
      if (!aberto) parte(g, [[0, 0, -0.1, 0.9, 0.7, 0.3, PEDRA], [-0.27, 0.55, -0.1, 0.16, 0.5, 0.2, PEDRA2], [0.27, 0.55, -0.1, 0.16, 0.5, 0.2, PEDRA2], [0, 0.82, -0.1, 0.7, 0.16, 0.2, PEDRA2], [0, 0, -0.27, 0.16, 0.26, 0.04, C.preto]], 0, 2.4, 0);
      const s = parte(g, SIMBOLOS[def.simbolo], 0, 6, 0);
      const estrela = parte(g, [[0, 0, 0, 0.24, 0.9, 0.2, C.amarelo], [0, 0, 0, 0.9, 0.24, 0.2, C.amarelo], [0, 0, 0, 0.5, 0.5, 0.24, C.amarelo]], -2.2, 2, -0.75); estrela.visible = false;
      return { grupo: g, animar(t, dt, e) {
        s.position.y = 6 + Math.sin(t * 1.6) * 0.12; s.rotation.y = Math.sin(t * 0.7) * 0.7;
        giros.forEach((m, i) => { m.rotation.z = t * (0.9 + i * 0.5) * (i % 2 ? -1 : 1); m.position.z = Math.sin(t * 1.5 + i) * 0.12; });
        estrela.visible = !!e.concluida; estrela.rotation.z = t * 0.8;
      } };
    },

    // Piso em mosaico, inspirado no desenho da praça. Cada pedrinha vale 1/8 de bloco.
    // De fora para dentro: concreto, anel azul, rosa claro, anel branco, triângulos coloridos, vinho e pedra.
    rosaDosVentos(def) {
      const R = def.raio, N = R * 16, c = document.createElement('canvas'); c.width = c.height = N;
      const g = c.getContext('2d'), im = g.createImageData(N, N), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      const K = { conc: rgb('#BDB6A8'), conc2: rgb('#ADA698'), azul: rgb('#6FA9DC'), rosa: rgb('#DDB3A0'), rosa2: rgb('#D3A590'), branco: rgb('#F4EEDF'), verde: rgb('#6FBF9C'), verde2: rgb('#7FA287'), ocre: rgb('#E2AE48'), barro: rgb('#A8604C'), vinho: rgb('#85473F'), azul2: rgb('#5FA3D8'), pedra: rgb('#EADFC9'), pedra2: rgb('#DCC7B2'), junta: rgb('#6B5E54') };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(x, -y) / (Math.PI * 2) + 0.5, k = (j * N + i) * 4;
        if (r > 1.02) continue;
        let q;
        if (r > 0.84) q = Math.floor(a * 48) % 2 ? K.conc : K.conc2;
        else if (r > 0.79) q = K.azul;
        else if (r > 0.62) q = Math.floor(a * 16) % 2 ? K.rosa : K.rosa2;
        else if (r > 0.59) q = K.branco;
        else if (r > 0.23) { // oito setores: pontas ocre nas divisas, verde e barro entre elas, triângulos azuis na borda
          const s = (r - 0.23) / 0.36, m = Math.floor(a * 8) % 8, f = a * 8 % 1, d = Math.min(f, 1 - f), v = m % 2 === 0;
          q = v ? (m % 4 ? K.verde2 : K.verde) : K.barro;
          if (v && f > 0.5 && s > 0.3 + f * 0.5) q = K.verde;
          if (Math.abs(f - 0.5) < 0.42 * (s - 0.42)) q = v ? K.rosa : K.azul2;
          if (d < 0.34 * (1 - s)) q = f < 0.5 ? K.ocre : K.barro;
          if (!v && d < 0.2 * (1 - s)) q = K.ocre;
        } else if (r > 0.135) q = K.vinho;
        else { // roda de pedra em volta do marco
          const n = r > 0.105 ? 40 : 14, f = a * n % 1, borda = Math.abs(r - 0.105) < 0.004 || r > 0.131;
          q = borda || Math.min(f, 1 - f) * r * 6.28 / n < 0.0026 ? K.junta : iC.ruido(Math.floor(a * n), 9, n) > 0.55 ? K.pedra2 : K.pedra;
        }
        const f = 0.94 + iC.ruido(i, 4, j) * 0.1;
        for (let z = 0; z < 3; z++) im.data[k + z] = Math.min(255, q[z] * f); im.data[k + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.magFilter = T.NearestFilter; tx.minFilter = T.LinearMipmapLinearFilter; tx.anisotropy = 4;
      const m = new T.Mesh(new T.CircleGeometry(R, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx })); m.position.y = 0.015;
      const gr = new T.Group(); gr.add(m);
      return { grupo: gr, animar: parado, descartar() { tx.dispose(); m.material.dispose(); } };
    },
    esculturaAtp() { // adenosina (bloco escuro) e três fosfatos, girando sobre um pedestal
      const g = new T.Group(), CARB = '#3F3A4A', FOSF = '#F2913D', LIGA = '#FFF8EC';
      parte(g, [[0, 0.2, 0, 2.4, 0.4, 2.4, PEDRA2], [0, 0.75, 0, 1.6, 0.7, 1.6, PEDRA], [0, 1.15, 0, 1.8, 0.14, 1.8, '#E8B42E']]);
      const m = parte(g, [[-1.15, 0, 0, 0.95, 0.95, 0.7, CARB], [-0.5, 0, 0, 0.5, 0.16, 0.16, LIGA], [0, 0, 0, 0.6, 0.6, 0.6, FOSF], [0.42, 0, 0, 0.3, 0.16, 0.16, LIGA], [0.84, 0, 0, 0.6, 0.6, 0.6, FOSF], [1.26, 0, 0, 0.3, 0.16, 0.16, LIGA], [1.68, 0, 0, 0.6, 0.6, 0.6, FOSF]], 0, 2.6, 0);
      return { grupo: g, animar(t) { m.rotation.y = t * 0.5; m.position.y = 2.6 + Math.sin(t * 1.3) * 0.12; } };
    },
    marcoZero() { // disco de bronze no centro da rosa dos ventos
      const g = new T.Group();
      [[0.95, 0.03, '#5E4A2C'], [0.88, 0.045, '#A98545'], [0.62, 0.05, '#6F5833'], [0.56, 0.06, '#C39C55']].forEach(([r, y, cor]) => { const m = new T.Mesh(new T.CircleGeometry(r, 32).rotateX(-Math.PI / 2), matCheio(cor)); m.position.y = y; g.add(m); });
      parte(g, [[0, 0.065, 0, 0.09, 0.02, 1, '#5E4A2C'], [0, 0.065, 0, 1, 0.02, 0.09, '#5E4A2C'], [0, 0.07, 0, 0.26, 0.03, 0.26, '#E3C27A']]);
      return { grupo: g, animar: parado };
    },

    colunaDeCristal() { // torre verde-azulada com relevo em espiral e um botão de flor no alto
      const g = new T.Group(), E = '#4E7C80', E2 = '#5B8A8C', L = '#BFCDC2', M1 = '#3E6468';
      const l = [[0, 1.6, 0, 4.4, 3.2, 4.4, '#9C6C56'], [0, 3.3, 0, 4.7, 0.3, 4.7, '#83584A'], [0, 1.2, 2.22, 1.3, 2.2, 0.1, '#EFEAE0'], [0, 1.1, 2.28, 0.9, 1.8, 0.06, '#8FA3AB']];
      for (let i = 0; i < 17; i++) l.push([0, 4 + i, 0, 1.9, 1.02, 1.9, i % 2 ? E : E2]);
      for (let i = 0; i < 88; i++) { const y = 4.6 + i * 0.17; for (const f of [0, Math.PI]) { const a = i * 0.21 + f, q = 1.08 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); l.push([Math.cos(a) * q * 0.94, y, Math.sin(a) * q * 0.94, 0.5, 0.34, 0.5, L]); } }
      for (const y of [4.1, 16.6]) { l.push([0, y, 0, 2.7, 0.35, 2.7, L]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, z]) => l.push([x * 1.9, y, z * 1.9, x ? 1.4 : 0.22, 0.22, z ? 1.4 : 0.22, M1])); }
      l.push([0, 20.3, 0, 2.5, 0.4, 2.5, L]);
      for (let k = 0; k < 9; k++) { const q = Math.sin((k + 2.2) / 11 * Math.PI) * 1.35, n = 8; l.push([0, 20.8 + k * 0.5, 0, q * 1.5, 0.6, q * 1.5, M1]); for (let i = 0; i < n; i++) { const a = (i + (k % 2) / 2) / n * Math.PI * 2; l.push([Math.cos(a) * q, 20.9 + k * 0.5, Math.sin(a) * q, 0.44, 0.62, 0.44, (i + k) % 3 ? '#8FA9A2' : L]); } }
      l.push([0, 25.5, 0, 0.4, 0.9, 0.4, L]);
      parte(g, l); return { grupo: g, animar: parado };
    },
    prisma() { // pilares altos e finos, dos dois lados da coluna
      const g = new T.Group(); parte(g, [[0, 0.3, 0, 1.2, 0.6, 1.2, '#8A7F6C'], [0, 5, 0, 0.75, 9, 0.75, '#93A387'], [0.2, 5, 0.38, 0.1, 9, 0.02, '#7C8C72']]);
      return { grupo: g, animar: parado };
    },
    pinaculos() { // fileira de pináculos sobre a plataforma branca
      const g = new T.Group(), l = [];
      for (let i = 0; i < 6; i++) { const x = -4.5 + i * 1.8; l.push([x, 0.3, 0, 0.8, 0.6, 0.8, '#D8CFBE'], [x, 1.2, 0, 0.5, 1.2, 0.5, '#A9866A'], [x, 1.9, 0, 0.75, 0.3, 0.75, '#8E6B53'], [x, 2.4, 0, 0.42, 0.8, 0.42, '#B99A7C'], [x, 3, 0, 0.18, 0.5, 0.18, '#8E6B53']); }
      parte(g, l); return { grupo: g, animar: parado };
    },
    escultura(def) { // peças de barro inventadas para o jogo, no espírito do parque
      const g = new T.Group(), T1 = '#B07A45', T2 = '#8F5A36', V = '#6E7F5E';
      parte(g, [[0, 0.3, 0, 0.9, 0.6, 0.9, PEDRA2], ...[
        [[0, 1.1, 0, 0.7, 1, 0.7, T1], [0, 1.9, 0, 0.9, 0.6, 0.7, T2], [0, 2.4, 0, 0.45, 0.5, 0.45, T1]],
        [[0, 1, 0, 0.6, 0.9, 0.9, V], [0, 1.8, -0.2, 0.36, 0.9, 0.36, T1], [0, 2.3, -0.45, 0.24, 0.24, 0.6, T2]],
        [[0, 1.3, 0, 0.45, 1.5, 0.45, T2], [0, 2.1, 0, 0.9, 0.3, 0.9, T1], [0, 2.45, 0, 0.5, 0.45, 0.5, V]]
      ][def.tipo]]);
      return { grupo: g, animar: parado };
    },
    bote(def) { // barquinho a remo
      const g = new T.Group(), c = new T.Group(); g.add(c);
      parte(c, [[0, 0.2, 0, 1, 0.4, 3, def.cor], [0, 0.28, -1.75, 0.6, 0.4, 0.6, def.cor], [0, 0.28, 1.65, 0.7, 0.4, 0.4, def.cor], [0, 0.42, 0, 1.1, 0.08, 3.1, C.branco], [0, 0.44, 0, 0.76, 0.08, 2.7, C.tronco2], [0, 0.5, -0.6, 0.8, 0.08, 0.3, C.tronco], [0, 0.5, 0.6, 0.8, 0.08, 0.3, C.tronco]]);
      return balancar(g, c, 0.07);
    },
    barcoDePasseio() { // leva os visitantes ao parque
      const g = new T.Group(), c = new T.Group(); g.add(c); const l = [[-1.1, 0.25, 0, 0.7, 0.6, 7.4, C.branco], [1.1, 0.25, 0, 0.7, 0.6, 7.4, C.branco], [0, 0.65, 0, 3.2, 0.2, 7.2, '#3E86B8'], [0, 1, 0, 3.2, 0.12, 7.2, C.branco], [0, 2.5, 0, 3.5, 0.16, 7.4, C.branco]];
      for (const x of [-1.45, 1.45]) for (let z = -3.3; z <= 3.4; z += 1.65) l.push([x, 1.6, z, 0.12, 1.8, 0.12, '#3E86B8']);
      for (let z = -2.4; z <= 2.5; z += 1.2) l.push([0, 0.95, z, 2.2, 0.3, 0.4, '#E8D9B8']);
      parte(c, l); return balancar(g, c, 0.05);
    },
    veleiro() {
      const g = new T.Group(), c = new T.Group(), l = [[0, 0.25, 0, 1.3, 0.5, 2.8, C.branco], [0, 0.45, 0, 1, 0.12, 2.3, '#D9E2E6'], [0, 2.2, -0.7, 0.1, 4, 0.1, '#C8452F']]; g.add(c);
      for (let k = 0; k < 8; k++) { const w = 2.3 - k * 0.27; l.push([0, 0.95 + k * 0.42, -0.6 + w / 2, 0.06, 0.43, w, C.branco]); }
      parte(c, l); return balancar(g, c, 0.08);
    },
    arvore() { // copa larga, como as da avenida
      const g = new T.Group(); parte(g, [[0, 1.6, 0, 0.6, 3.2, 0.6, C.tronco2], [0.5, 3.1, 0.1, 1.2, 0.35, 0.35, C.tronco2], [-0.5, 3.3, -0.1, 1.2, 0.35, 0.35, C.tronco2]]);
      const f = parte(g, [[0, 4.1, 0, 4, 1, 3.6, '#3F7F3C'], [0.9, 4.7, 0.5, 2.6, 0.9, 2.4, C.folha], [-1, 4.6, -0.5, 2.4, 0.9, 2.6, '#478E43'], [0, 5.2, 0, 2.2, 0.7, 2, C.folha2], [1.9, 3.9, -0.9, 1.3, 0.8, 1.4, C.folha], [-1.9, 3.8, 0.9, 1.3, 0.8, 1.4, C.folha3]]);
      return { grupo: g, animar(t) { f.rotation.z = Math.sin(t * 0.8 + g.position.z) * 0.015; } };
    },
    estatua() {
      const g = new T.Group();
      parte(g, [[0, 0.25, 0, 2, 0.5, 2, PEDRA2], [0, 1.5, 0, 1.3, 2, 1.3, PEDRA], [0, 2.6, 0, 1.6, 0.24, 1.6, PEDRA2], [0, 1.6, -0.67, 0.8, 0.5, 0.04, BRONZE],
        [-0.18, 3.2, 0, 0.3, 1, 0.34, BRONZE], [0.18, 3.2, 0, 0.3, 1, 0.34, BRONZE], [0, 4.1, 0, 0.8, 0.9, 0.5, BRONZE2], [0, 3.7, 0.08, 0.9, 0.7, 0.5, BRONZE], [-0.5, 4.05, 0, 0.22, 0.9, 0.3, BRONZE], [0.5, 4.2, -0.15, 0.22, 0.6, 0.3, BRONZE], [0.5, 3.95, -0.4, 0.2, 0.2, 0.5, BRONZE2], [0, 4.85, 0, 0.44, 0.5, 0.44, BRONZE2], [0, 4.72, -0.24, 0.32, 0.1, 0.06, BRONZE]]);
      return { grupo: g, animar: parado };
    },
    passista() { // dança com a sombrinha do frevo
      const p = M.pessoa({
        blusa: '#FFD23F', manga: '#E5383B', mao: '#6E4327', perna: '#2F6FC4', tenis: C.branco,
        detalheCorpo: [[0, 0.72, 0, 0.62, 0.14, 0.38, '#2F9E58'], [0, 1.1, -0.17, 0.4, 0.1, 0.03, '#E5383B']],
        cabeca: [[0, 0.22, 0, 0.42, 0.44, 0.4, '#6E4327'], [0, 0.46, 0.03, 0.5, 0.16, 0.48, C.cabelo], [0, 0.4, -0.02, 0.52, 0.08, 0.5, '#E5383B'], [-0.1, 0.24, -0.205, 0.07, 0.09, 0.02, C.preto], [0.1, 0.24, -0.205, 0.07, 0.09, 0.02, C.preto], [0, 0.1, -0.205, 0.18, 0.04, 0.02, C.branco]]
      });
      const s = new T.Group(); s.position.set(0.38, 1.9, -0.1); p.corpo.add(s);
      parte(s, [[0, 0.3, 0, 0.06, 0.9, 0.06, C.preto]]); const copa = parte(s, gomos(0.75), 0, 0.8, 0);
      const base = p.animar;
      p.animar = (t, dt) => { base(t, dt, { andando: 0.75 }); p.corpo.position.y = Math.abs(Math.sin(t * 5)) * 0.16; p.corpo.rotation.y = Math.sin(t * 1.3) * 0.12; p.bd.rotation.x = -2.9; copa.rotation.y = t * 3; };
      return p;
    },
    sombrinhas(def) { // varal de sombrinhas de frevo sobre a avenida
      const g = new T.Group(), l = [];
      for (let f = 0; f < 2; f++) {
        parte(g, [[0, 9.2 + f, f * 3, def.largura, 0.05, 0.05, C.preto]]);
        for (let i = 0; i < 4; i++) { const m = parte(g, gomos(0.9), (i - 1.5) * def.largura / 4, 9 + f, f * 3); l.push(m); }
      }
      return { grupo: g, animar(t) { l.forEach((m, i) => { m.rotation.y = t * 0.5 + i; m.rotation.z = Math.sin(t * 1.2 + i) * 0.12; }); } };
    },
    guardaCais(def) { // frades de ferro com corrente, na beira do cais
      const g = new T.Group(), l = [];
      for (let x = 0; x <= def.comprimento; x += 4) { l.push([x, 0.45, 0, 0.34, 0.9, 0.34, '#3D4650'], [x, 0.95, 0, 0.44, 0.14, 0.44, '#525D69']); if (x < def.comprimento) for (let k = 1; k < 8; k++) l.push([x + k * 0.5, 0.75 - Math.sin(k / 8 * Math.PI) * 0.3, 0, 0.36, 0.09, 0.09, '#525D69']); }
      parte(g, l); return { grupo: g, animar: parado };
    },
    poste() {
      const g = new T.Group(), V = '#2E5B4B';
      parte(g, [[0, 0.25, 0, 0.5, 0.5, 0.5, V], [0, 2.4, 0, 0.18, 4, 0.18, V], [0, 4.1, 0, 1.5, 0.12, 0.12, V], [-0.7, 4.45, 0, 0.42, 0.5, 0.42, '#FFF6D8'], [0.7, 4.45, 0, 0.42, 0.5, 0.42, '#FFF6D8'], [0, 4.7, 0, 0.42, 0.5, 0.42, '#FFF6D8']]);
      return { grupo: g, animar: parado };
    },
    banco() {
      const g = new T.Group();
      parte(g, [[-1, 0.2, 0, 0.25, 0.4, 0.7, PEDRA2], [1, 0.2, 0, 0.25, 0.4, 0.7, PEDRA2], [0, 0.48, 0, 2.6, 0.16, 0.8, C.tronco]]);
      return { grupo: g, animar: parado };
    }
  });
})(window.iChamps = window.iChamps || {});
