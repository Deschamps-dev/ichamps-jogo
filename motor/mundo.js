/* Mundo em blocos: lê a "construcao" de um mapa (dados) e gera a malha e as colisões. */
(function (iC) {
  'use strict';
  const T = window.THREE;

  // Ruído simples e sempre igual para a mesma posição (o mapa não muda entre partidas).
  function ruido(x, y, z) {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function texturaBloco() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(20,10,80,.13)'; g.fillRect(0, 0, 64, 2); g.fillRect(0, 62, 64, 2);
    g.fillRect(0, 0, 2, 64); g.fillRect(62, 0, 2, 64);
    g.fillStyle = 'rgba(20,10,80,.05)';
    g.beginPath(); g.arc(32, 32, 15, 0, 7); g.arc(32, 32, 10, 0, 7, true); g.fill(); // anel da marca
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.minFilter = T.LinearMipmapLinearFilter;
    return t;
  }

  // direção, 4 cantos (sentido anti-horário visto de fora) e luz de cada face
  const FACES = [
    { d: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], luz: 1 },
    { d: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], luz: 0.5 },
    { d: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], luz: 0.8 },
    { d: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], luz: 0.72 },
    { d: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], luz: 0.88 },
    { d: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], luz: 0.64 }
  ];
  const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const PEDACO = 20;

  function dentroArredondado(x, z, de, ate, r) {
    if (x < de[0] || z < de[1] || x > ate[0] || z > ate[1]) return false;
    const cx = Math.max(de[0] + r, Math.min(ate[0] - r, x));
    const cz = Math.max(de[1] + r, Math.min(ate[1] - r, z));
    return (x - cx) ** 2 + (z - cz) ** 2 <= (r + 0.3) ** 2;
  }

  class Mundo {
    constructor(mapa, tintas) {
      [this.L, this.A, this.P] = mapa.tamanho; // largura (x), altura (y), profundidade (z)
      this.blocos = new Uint8Array(this.L * this.A * this.P);
      this.nomes = Object.keys(tintas);
      this.cores = this.nomes.map((n) => new T.Color(tintas[n]));
      this.caixas = []; // sólidos que não são blocos (máquinas, portas, pessoas)
      mapa.construcao.forEach((p) => this.construir(p));
      this.grupo = new T.Group();
      this.textura = texturaBloco();
      this.material = new T.MeshBasicMaterial({ vertexColors: true, map: this.textura });
      this.gerarMalha();
    }
    i(x, y, z) { return x + this.L * (z + this.P * y); }
    por(x, y, z, cor) {
      if (x < 0 || y < 0 || z < 0 || x >= this.L || y >= this.A || z >= this.P) return;
      let nome = cor;
      if (Array.isArray(cor)) nome = cor[(x + y + z) % cor.length];
      const n = nome ? this.nomes.indexOf(nome) : -1;
      if (nome && n < 0) throw new Error('Tinta desconhecida no mapa: ' + nome);
      this.blocos[this.i(x, y, z)] = n + 1;
    }
    // Peças disponíveis nos arquivos de dados
    construir(p) {
      const y0 = p.y ? p.y[0] : 0, y1 = p.y ? p.y[1] : 0;
      if (p.peca === 'caixa') {
        for (let y = p.de[1]; y <= p.ate[1]; y++)
          for (let z = p.de[2]; z <= p.ate[2]; z++)
            for (let x = p.de[0]; x <= p.ate[0]; x++) this.por(x, y, z, p.cor);
      } else if (p.peca === 'arredondado') { // chão ou parede com cantos redondos
        const e = p.espessura || 0;
        for (let z = p.de[1]; z <= p.ate[1]; z++)
          for (let x = p.de[0]; x <= p.ate[0]; x++) {
            if (!dentroArredondado(x, z, p.de, p.ate, p.raio)) continue;
            if (e && dentroArredondado(x, z, [p.de[0] + e, p.de[1] + e], [p.ate[0] - e, p.ate[1] - e], Math.max(0, p.raio - e))) continue;
            for (let y = y0; y <= y1; y++) this.por(x, y, z, p.cor);
          }
      } else if (p.peca === 'esfera') {
        const [cx, cy, cz] = p.centro, r = p.raio;
        for (let y = Math.floor(cy - r); y <= cy + r; y++)
          for (let z = Math.floor(cz - r); z <= cz + r; z++)
            for (let x = Math.floor(cx - r); x <= cx + r; x++)
              if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= (r + 0.2) ** 2 && y >= (p.yMin || 0)) this.por(x, y, z, p.cor);
      } else if (p.peca === 'salpicar') { // troca a cor de alguns blocos do chão, para dar textura
        for (let z = p.de[1]; z <= p.ate[1]; z++)
          for (let x = p.de[0]; x <= p.ate[0]; x++) {
            const i = this.i(x, p.nivel, z);
            if (this.nomes[this.blocos[i] - 1] === p.sobre && ruido(x >> 1, 3, z >> 1) * 0.6 + ruido(x, 7, z) * 0.4 < p.chance) this.por(x, p.nivel, z, p.cor);
          }
      } else throw new Error('Peça desconhecida no mapa: ' + p.peca);
    }
    tem(x, y, z) {
      if (y < 0) return false;
      if (x < 0 || z < 0 || x >= this.L || z >= this.P) return true; // limite do mapa
      if (y >= this.A) return false;
      return this.blocos[this.i(x, y, z)] > 0;
    }
    cheio(x, y, z) { // só para desenhar e sombrear
      if (x < 0 || y < 0 || z < 0 || x >= this.L || y >= this.A || z >= this.P) return false;
      return this.blocos[this.i(x, y, z)] > 0;
    }
    gerarMalha() {
      const cor = new T.Color();
      for (let pz = 0; pz < this.P; pz += PEDACO)
        for (let px = 0; px < this.L; px += PEDACO) {
          const pos = [], col = [], uv = [], ind = [];
          for (let y = 0; y < this.A; y++)
            for (let z = pz; z < Math.min(this.P, pz + PEDACO); z++)
              for (let x = px; x < Math.min(this.L, px + PEDACO); x++) {
                const b = this.blocos[this.i(x, y, z)];
                if (!b) continue;
                const varia = 0.93 + ruido(x, y, z) * 0.1;
                for (const f of FACES) {
                  const [dx, dy, dz] = f.d;
                  if (this.cheio(x + dx, y + dy, z + dz) || (y === 0 && dy < 0)) continue;
                  const base = pos.length / 3, sombra = [];
                  for (let k = 0; k < 4; k++) {
                    const c = f.c[k];
                    pos.push(x + c[0], y + c[1], z + c[2]);
                    uv.push(UV[k][0], UV[k][1]);
                    // sombra suave nos cantos
                    const s = [c[0] * 2 - 1, c[1] * 2 - 1, c[2] * 2 - 1];
                    const eixos = [0, 1, 2].filter((e) => !f.d[e]);
                    const p1 = [x + dx, y + dy, z + dz], p2 = p1.slice(), p3 = p1.slice();
                    p1[eixos[0]] += s[eixos[0]]; p2[eixos[1]] += s[eixos[1]];
                    p3[eixos[0]] += s[eixos[0]]; p3[eixos[1]] += s[eixos[1]];
                    const a = this.cheio(...p1), q = this.cheio(...p2), r = this.cheio(...p3);
                    const o = a && q ? 3 : a + q + r;
                    sombra.push(o);
                    cor.copy(this.cores[b - 1]).multiplyScalar(f.luz * varia * (1 - o * 0.16));
                    col.push(cor.r, cor.g, cor.b);
                  }
                  if (sombra[0] + sombra[2] > sombra[1] + sombra[3]) ind.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
                  else ind.push(base, base + 1, base + 2, base, base + 2, base + 3);
                }
              }
          if (!ind.length) continue;
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
          g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
          g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
          g.setIndex(ind);
          this.grupo.add(new T.Mesh(g, this.material));
        }
    }
    // A caixa do jogador (centro x,z; pés em y) encosta em algo sólido?
    colide(x, y, z, r, h) {
      const e = 0.001;
      for (let by = Math.floor(y + e); by <= Math.floor(y + h - e); by++)
        for (let bz = Math.floor(z - r + e); bz <= Math.floor(z + r - e); bz++)
          for (let bx = Math.floor(x - r + e); bx <= Math.floor(x + r - e); bx++)
            if (this.tem(bx, by, bz)) return 'bloco';
      for (const c of this.caixas)
        if (c.ativa() && x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1 && y + h > c.y0 && y < c.y1 - e) return 'caixa';
      return null;
    }
    descartar() {
      this.grupo.children.forEach((m) => m.geometry.dispose());
      this.material.dispose(); this.textura.dispose();
    }
  }
  iC.Mundo = Mundo;
  iC.ruido = ruido;
})(window.iChamps = window.iChamps || {});
