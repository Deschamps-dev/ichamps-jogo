/* Cena: a parte 3D do jogo. Monta o cenário, desenha e cuida da qualidade gráfica.
   Não conhece as regras: pergunta à "fonte" o que existe e como está cada coisa: { existe(def), estado(def, est) }. */
(function (iC) {
  'use strict';
  const T = window.THREE;

  class Cena {
    constructor(tela, fonte, reduzida) {
      this.tela = tela; this.fonte = fonte; this.reduzida = !!reduzida; this.ents = []; this.quadros = 0; this.tq = 0; this.ruins = 0; this.fps = 0;
      this.r = new T.WebGLRenderer({ canvas: tela, antialias: devicePixelRatio < 2, powerPreference: 'high-performance' });
      this.cena = new T.Scene(); this.camera = new T.PerspectiveCamera(62, 1, 0.1, 160);
      this.jogador = new iC.Jogador(this.cena);
      this.marcador = iC.modelos.marcador(); this.marcador.grupo.visible = false; this.cena.add(this.marcador.grupo);
      this.aplicarQualidade();
    }
    encerrar() {
      this.fecharMapa();
      this.cena.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      iC.modelos.descartar(); this.r.dispose();
    }

    /* ---------- qualidade gráfica: normal ou reduzida (menos pontos na tela, sem partículas e com neblina mais perto) ---------- */
    aplicarQualidade() {
      this.qualidade = Math.min(devicePixelRatio || 1, this.reduzida ? 1 : 1.5); this.ruins = 0;
      this.redimensionar(); if (this.mapa) this.ajustarVista();
    }
    ajustarVista() {
      const [de, ate] = this.mapa.neblina, k = this.reduzida ? 0.6 : 1;
      this.cena.fog = new T.Fog(this.mapa.ceu[1], de * k, ate * k);
      this.camera.far = this.reduzida ? Math.max(60, ate * k + 2) : ate + 60; // 60: o céu fica a 50 blocos
      this.camera.updateProjectionMatrix();
      if (this.po) this.po.visible = !this.reduzida;
    }
    redimensionar() {
      const l = innerWidth, a = innerHeight;
      this.r.setPixelRatio(this.qualidade); this.r.setSize(l, a, false);
      this.camera.aspect = l / a; this.camera.updateProjectionMatrix();
    }
    // conta os quadros por segundo e reduz a resolução se o aparelho sofrer; devolve true uma vez por segundo
    medir(dt) {
      this.quadros++; this.tq += dt;
      if (this.tq < 1) return false;
      this.fps = Math.round(this.quadros / this.tq); this.quadros = 0; this.tq = 0;
      this.ruins = this.fps < 28 && !document.hidden ? this.ruins + 1 : 0;
      if (this.ruins >= 3 && this.qualidade > 0.75) { this.qualidade = Math.max(0.75, this.qualidade - 0.25); this.ruins = 0; this.redimensionar(); }
      return true;
    }
    get lenta() { return this.ruins >= 6 && !this.reduzida; }

    /* ---------- cenário ---------- */
    fecharMapa() { // libera a memória do cenário
      if (!this.mundo) return;
      this.cena.remove(this.mundo.grupo); this.mundo.descartar();
      this.ents.forEach((e) => { this.cena.remove(e.grupo); if (e.descartar) e.descartar(); e.grupo.traverse((o) => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); });
      if (this.ceu) { this.cena.remove(this.ceu); this.ceu.geometry.dispose(); this.ceu.material.dispose(); }
      if (this.po) { this.cena.remove(this.po); this.po.geometry.dispose(); this.po.material.dispose(); this.po.dispose(); this.po = null; }
      if (this.mar) { this.cena.remove(this.mar); this.mar.geometry.dispose(); this.mar.material.map.dispose(); this.mar.material.dispose(); this.mar = null; }
      this.mundo = null; this.ents = []; this.ceu = null;
    }
    abrirMapa(m, nome, pos, yaw) {
      this.fecharMapa();
      const M = this.mapa = m.mapas[nome]; this.itens = m.itens;
      this.mundo = new iC.Mundo(M, m.tintas); this.cena.add(this.mundo.grupo);
      (M.limites || []).forEach(([x0, y0, z0, x1, y1, z1]) => this.mundo.caixas.push({ x0, y0, z0, x1, y1, z1, ativa: () => true }));
      this.ceu = this.fazerCeu(M.ceu); this.cena.add(this.ceu);
      this.ents = m.entidades.filter((e) => e.mapa === nome).map((def) => this.fazerEntidade(def));
      if (M.particulas) this.fazerPo(M);
      if (M.mar) this.fazerMar(M);
      this.ajustarVista();
      this.jogador.colocar(pos, yaw || 0);
    }
    fazerCeu([alto, baixo]) {
      const g = new T.SphereGeometry(1, 16, 10), p = g.attributes.position, a = new T.Color(alto), b = new T.Color(baixo), c = new T.Color(), l = [];
      for (let i = 0; i < p.count; i++) { c.copy(b).lerp(a, Math.max(0, Math.min(1, p.getY(i) * 1.3))); l.push(c.r, c.g, c.b); }
      g.setAttribute('color', new T.Float32BufferAttribute(l, 3));
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
      m.renderOrder = -1; m.frustumCulled = false; m.scale.setScalar(50); return m;
    }
    fazerMar(M) { // água até o horizonte, com ondas em blocos que deslizam devagar
      const c = document.createElement('canvas'), N = 32, g = c.getContext('2d'), k = M.mar.cores; c.width = c.height = N;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = iC.ruido(x >> 2, 1, y) * 0.7 + iC.ruido(x, 2, y) * 0.3; g.fillStyle = r > 0.8 ? k[2] : r > 0.45 ? k[1] : k[0]; g.fillRect(x, y, 1, 1); }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.repeat.set(16, 16);
      this.mar = new T.Mesh(new T.CircleGeometry(256, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t }));
      this.mar.position.set(M.tamanho[0] / 2, M.mar.nivel - 0.04, M.tamanho[2] / 2); this.cena.add(this.mar);
    }
    fazerPo(M) {
      const n = M.particulas.n, [L, , P] = M.tamanho;
      this.po = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.16, 0.16), new T.MeshBasicMaterial({ color: M.particulas.cor, transparent: true, opacity: 0.6 }), n);
      this.po.frustumCulled = false;
      this.poPos = Array.from({ length: n }, (_, i) => [iC.ruido(i, 1, 2) * L, 3 + iC.ruido(i, 5, 2) * 11, iC.ruido(i, 9, 2) * P, iC.ruido(i, 3, 8) * 6]);
      this.cena.add(this.po);
    }
    fazerEntidade(def) {
      const it = def.coleta && this.itens[def.coleta.item];
      const mod = it ? iC.modelos.molecula(it) : def.segredo ? iC.modelos.segredo() : iC.modelos[def.modelo](def.itemModelo ? this.itens[def.itemModelo] : def);
      const e = { def, grupo: mod.grupo, animar: mod.animar, descartar: mod.descartar, olha: mod.olha, pos: new T.Vector3(...def.pos), visivel: true };
      e.grupo.position.copy(e.pos); e.grupo.rotation.y = def.giro || 0; this.cena.add(e.grupo);
      if (def.etiqueta) { const s = iC.modelos.etiqueta(def.etiqueta); s.position.y = def.alturaEtiqueta || 2.5; if (def.escalaEtiqueta) s.scale.multiplyScalar(def.escalaEtiqueta); e.grupo.add(s); }
      for (const [x, y, z, l, a, p] of def.solidos || (def.solido ? [[...def.pos, ...def.solido]] : [])) {
        this.mundo.caixas.push({ x0: x - l / 2, x1: x + l / 2, y0: y, y1: y + a, z0: z - p / 2, z1: z + p / 2, ativa: () => this.fonte.existe(e.def) });
      }
      e.visivel = e.grupo.visible = this.fonte.existe(e.def);
      return e;
    }

    /* ---------- desenho de cada quadro ---------- */
    passear(t, dt) { // tela inicial: a câmera dá voltas no cenário
      const v = this.mapa.vista, a = t * 0.07;
      this.camera.position.set(v.centro[0] + Math.sin(a) * v.raio, v.altura, v.centro[2] + Math.cos(a) * v.raio);
      this.camera.lookAt(v.centro[0], v.centro[1], v.centro[2]);
      this.jogador.desenharParado(t, dt);
    }
    desenhar(t, dt) {
      this.ceu.position.copy(this.camera.position);
      const est = {};
      for (const e of this.ents) {
        const v = this.fonte.existe(e.def); if (v !== e.visivel) { e.visivel = e.grupo.visible = v; }
        if (!v) continue;
        if (e.def.sempre || e.pos.distanceToSquared(this.camera.position) < 3600) {
          this.fonte.estado(e.def, est);
          if (e.olha) this.acompanhar(e, dt);
          e.animar(t, dt, est);
        }
      }
      if (this.po && this.po.visible) {
        const m = this._m = this._m || new T.Matrix4();
        this.poPos.forEach((p, i) => { m.makeTranslation(p[0] + Math.sin(t * 0.3 + p[3]) * 1.5, p[1] + Math.sin(t * 0.5 + p[3]) * 0.8, p[2] + Math.cos(t * 0.25 + p[3]) * 1.5); this.po.setMatrixAt(i, m); });
        this.po.instanceMatrix.needsUpdate = true;
      }
      if (this.mar) this.mar.material.map.offset.set(t * 0.012, Math.sin(t * 0.4) * 0.02);
      this.r.render(this.cena, this.camera);
    }
    acompanhar(e, dt) { // os personagens viram, pelo lado mais curto, até ficar de frente para o jogador
      const p = this.jogador.pos, dx = p.x - e.pos.x, dz = p.z - e.pos.z; if (Math.hypot(dx, dz) < 0.3) return;
      const d = Math.atan2(-dx, -dz) - e.grupo.rotation.y; e.grupo.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 7);
    }
    // põe a luz amarela no alvo mais próximo e devolve onde a seta deve ficar, quando ele está fora da tela
    apontar(ids, t) {
      let alvo = null, dm = 1e9;
      for (const e of this.ents) if (e.visivel && ids.includes(e.def.id)) { const d = e.pos.distanceTo(this.jogador.pos); if (d < dm) { dm = d; alvo = e; } }
      this.marcador.grupo.visible = !!alvo;
      if (!alvo) return null;
      this.marcador.grupo.position.set(alvo.pos.x, alvo.pos.y + (alvo.def.alturaMarca || (alvo.def.coleta ? 1.7 : 3)), alvo.pos.z); this.marcador.animar(t);
      const v = this._v = this._v || new T.Vector3();
      v.set(alvo.pos.x, alvo.pos.y + 1.2, alvo.pos.z).applyMatrix4(this.camera.matrixWorldInverse);
      const atras = v.z > 0, vx = v.x, vy = v.y; v.applyMatrix4(this.camera.projectionMatrix);
      if (!atras && Math.abs(v.x) <= 0.94 && Math.abs(v.y) <= 0.94) return null;
      const a = Math.atan2(atras ? -Math.abs(vy) - 0.5 : vy, vx), L = innerWidth / 2, A = innerHeight / 2;
      const x = Math.cos(a), y = -Math.sin(a), k = Math.min((L - 60) / Math.max(0.01, Math.abs(x)), (A - 84) / Math.max(0.01, Math.abs(y)));
      return { x: L + x * k, y: A + y * k, giro: -a };
    }
  }
  iC.Cena = Cena;
})(window.iChamps = window.iChamps || {});
