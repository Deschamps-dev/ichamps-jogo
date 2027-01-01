/* Jogo: junta tudo e interpreta os dados da missão (condições e efeitos). */
(function (iC) {
  'use strict';
  const T = window.THREE, ui = iC.ui, $ = ui.$, esc = ui.esc;
  iC.missoes = iC.missoes || {};

  class Jogo {
    constructor(missao, principal, inicio) { // inicio = { perfil, dados, op }, já lidos da camada de dados
      this.m = missao; this.principal = principal; // principal = id da praça, onde o jogo começa
      this.op = Object.assign({ som: true, fps: false, qualidade: 'normal' }, inicio.op); this.fim = new AbortController(); this.encerrado = false; const sinal = { signal: this.fim.signal }; this.perfil = inicio.perfil; this.dados = inicio.dados; this.fila = Promise.resolve(); this.mudou = false;
      iC.som.ligado = this.op.som;
      this.d = this.dados[missao.id]; this.lerMissoes();
      this.tela = $('tela');
      this.r = new T.WebGLRenderer({ canvas: this.tela, antialias: devicePixelRatio < 2, powerPreference: 'high-performance' });
      this.cena = new T.Scene(); this.camera = new T.PerspectiveCamera(62, 1, 0.1, 160);
      this.jogador = new iC.Jogador(this.cena);
      this.marcador = iC.modelos.marcador(); this.cena.add(this.marcador.grupo);
      this.controles = new iC.Controles(this.tela, { direcional: $('direcional'), pino: $('pino'), pular: $('b-pular'), interagir: $('b-interagir') }, this.fim.signal);
      this.ents = []; this.t = 0; this.jogando = false; this.ocupado = false; this.quadros = 0; this.tq = 0; this.ruins = 0; this.fps = 0;
      ui.aoAbrir = () => { this.controles.ativo = false; this.controles.soltar(); document.body.classList.add('com-janela'); };
      ui.aoFechar = () => { document.body.classList.remove('com-janela'); this.controles.ativo = this.jogando; this.pintarHud(); };
      addEventListener('resize', () => this.redimensionar(), sinal); this.aplicarQualidade();
      addEventListener('visibilitychange', () => { if (document.hidden) this.aoSair(); }, sinal);
      addEventListener('pagehide', () => this.aoSair(), sinal);
      $('b-mochila').onclick = () => this.mochila(); $('b-menu').onclick = () => this.menu();
      addEventListener('keydown', (e) => { if (e.code === 'KeyI' && this.controles.ativo) this.mochila(); }, sinal);
      document.body.classList.toggle('mede', this.op.fps);
      this.abrirMapa(this.d.mapa || missao.inicio.mapa, this.d.pos || missao.inicio.pos, this.d.pos ? this.d.yaw : missao.inicio.yaw);
      this.telaInicial();
      this.ultimo = performance.now();
      this.pedido = requestAnimationFrame((n) => this.quadro(n));
    }
    // para tudo e solta a memória; o progresso é salvo antes. Depois disso, o jogo pode ser iniciado de novo na mesma página
    async encerrar() {
      if (this.encerrado) return;
      this.aoSair(); this.encerrado = true; this.jogando = false;
      cancelAnimationFrame(this.pedido); this.fim.abort(); this.controles.soltar(); ui.encerrar(); iC.som.encerrar();
      ['b-mochila', 'b-menu', 'i-jogar', 'i-recomecar', 'i-perfil'].forEach((id) => { const b = $(id); if (b) b.onclick = null; });
      document.body.classList.remove('jogando', 'com-janela', 'mede', 'toque', 'em-pe'); $('viagem').classList.remove('ativa'); $('seta').hidden = true;
      this.fecharMapa();
      this.cena.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      iC.modelos.descartar(); this.r.dispose();
      await this.fila;
    }
    esperar(f, ms) { setTimeout(() => { if (!this.encerrado) f(); }, ms); }

    /* ---------- qualidade gráfica: normal ou reduzida (menos pontos na tela, sem partículas e com neblina mais perto) ---------- */
    get reduzida() { return this.op.qualidade === 'reduzida'; }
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
      this.deitado = l >= a;
      document.body.classList.toggle('em-pe', !this.deitado);
    }

    /* ---------- praça, salas e missões ---------- */
    // XP somado e situação de cada missão: nova, comecada ou concluida
    lerMissoes() {
      this.xpOutras = 0; this.situacao = {};
      for (const id of Object.keys(iC.missoes)) {
        const d = this.dados[id];
        if (d !== this.d) this.xpOutras += d.xp;
        this.situacao[id] = d.marcas.concluida ? 'concluida' : d.iniciado ? 'comecada' : 'nova';
      }
    }
    get xpTotal() { return this.xpOutras + this.d.xp; }
    atravessar(id, volta, segue) {
      const v = $('viagem'); v.classList.add('ativa'); iC.som.tocar('viagem');
      this.esperar(() => {
        const de = this.m.id; this.guardarPosicao();
        if (volta) Object.assign(this.d, volta); // ao voltar, não reaparece dentro do portal
        this.gravar();
        this.m = iC.missoes[id]; this.d = this.dados[id]; this.lerMissoes();
        const nova = !this.d.iniciado, chs = this.m.chegadas || {}, ch = chs[de] || chs[iC.missoes[de].area], i = this.m.inicio; this.d.iniciado = true;
        if (ch) this.abrirMapa(i.mapa, ch.pos, ch.yaw); else if (this.d.pos) this.abrirMapa(this.d.mapa, this.d.pos, this.d.yaw); else this.abrirMapa(i.mapa, i.pos, i.yaw);
        this.perfil.ondeParou = id; this.salvar();
        this.esperar(() => {
          v.classList.remove('ativa'); const n = Object.keys(this.m.segredos).length;
          ui.aviso(this.m.titulo, nova && n ? `Fora do caminho principal há ${n} segredos.` : '', 'nivel'); segue();
        }, 250);
      }, 650);
    }

    /* ---------- condições e efeitos escritos nos dados ---------- */
    vale(c) {
      if (!c) return true;
      if (c.missao && this.situacao[c.missao[0]] !== c.missao[1]) return false;
      return iC.valeMarcas(c, this.d);
    }
    executar(efeitos, i = 0) {
      if (!efeitos || i >= efeitos.length) { this.ocupado = false; this.pintarHud(); if (this.mudou) this.salvar(); return; }
      this.ocupado = true;
      const e = efeitos[i], segue = () => this.executar(efeitos, i + 1);
      if (e.se && !this.vale(e.se)) return segue();
      if (e.falar) return ui.falar(this.m.falas[e.falar], this.m.nomes, segue);
      if (e.marcar) { [].concat(e.marcar).forEach((k) => { this.d.marcas[k] = true; }); this.mudou = true; return segue(); }
      if (e.dar) { Object.entries(e.dar).forEach(([k, n]) => this.dar(k, n)); return segue(); }
      if (e.xp) { this.ganharXp(e.xp, e.motivo); return segue(); }
      if (e.insignia) { this.insignia(e.insignia); return segue(); }
      if (e.desafio) return this.desafio(e.desafio, e.quem, segue);
      if (e.maquina) return this.maquina(e.maquina);
      if (e.ordenar) return ui.ordenar(this.m.sinteses[e.ordenar], (r, ordem, certo) => this.responder(`${e.ordenar}-${r + 1}`, this.m.sinteses[e.ordenar].rodadas[r].conteudo, ordem.map((i) => i + 1).join('-'), certo), segue);
      if (e.mapa) return this.viajar(e.mapa, e.pos, e.yaw, segue);
      if (e.missao) return this.atravessar(e.missao, e.volta, segue);
      if (e.esperar) { this.esperar(segue, e.esperar * 1000); return; }
      if (e.final) return this.final(segue);
      throw new Error('Efeito desconhecido: ' + JSON.stringify(e));
    }
    dar(id, n) {
      const it = this.m.itens[id], primeira = !this.d.marcas['viu:' + id];
      this.d.itens[id] = (this.d.itens[id] || 0) + n;
      this.d.marcas['viu:' + id] = true; this.mudou = true;
      ui.aviso(`+${n} ${n > 1 ? it.plural : it.nome}`, primeira ? it.descricao : '', 'item');
      this.pintarHud();
    }
    ganharXp(n, motivo) {
      const a = iC.nivel(this.xpTotal).n; this.d.xp += n; this.mudou = true; const b = iC.nivel(this.xpTotal).n;
      ui.aviso(`+${n} XP`, motivo || '', 'xp');
      if (b > a) { iC.som.tocar('premio'); ui.aviso(`Nível ${b}!`, 'Você subiu de nível.', 'nivel'); }
      this.pintarHud();
    }
    insignia(id) {
      if (this.d.insignias.includes(id)) return;
      this.d.insignias.push(id); this.mudou = true; iC.som.tocar('premio');
      ui.aviso('Insígnia: ' + this.m.insignias[id].nome, this.m.insignias[id].texto, 'nivel');
    }
    desafio(id, quem, fim) {
      const est = this.d.desafios[id] = this.d.desafios[id] || { escolhas: [], fim: false };
      if (est.fim) return fim();
      const d = this.m.desafios[id];
      ui.desafio(d, est, this.m.nomes[quem] || quem, () => {
        const a = d.alternativas.find((x) => x.letra === est.escolhas[est.escolhas.length - 1]); this.mudou = true;
        this.responder(id, d.conteudo, a.letra, !!a.correta, a.dificuldade);
      }, (e) => {
        if (e.primeira) this.ganharXp(50, 'Acerto na primeira tentativa'); fim();
      });
    }
    // cada resposta é registrada na hora, com acerto ou erro
    responder(desafioId, conteudo, alternativa, acertou, dificuldade) {
      const r = { perfilId: this.perfil.id, missaoId: this.m.id, rodada: this.d.rodada, desafioId, conteudo, alternativa, acertou, dificuldade };
      this.enfileirar(() => iC.dados.registrarResposta(r));
    }
    maquina(id) {
      const m = this.m.maquinas[id];
      ui.maquina(m, this.m.itens, this.d.itens, () => {
        const falta = Object.entries(m.entra).find(([k, n]) => (this.d.itens[k] || 0) < n);
        if (falta) return this.executar([{ falar: m.faltando[falta[0]] }]);
        Object.entries(m.entra).forEach(([k, n]) => { this.d.itens[k] -= n; });
        Object.entries(m.sai).forEach(([k, n]) => { if (!this.m.itens[k].naoGuarda) this.d.itens[k] = (this.d.itens[k] || 0) + n; this.d.marcas['viu:' + k] = true; });
        Object.entries(m.devolve || {}).forEach(([k, n]) => { this.d.itens[k] -= n; });
        this.d.marcas[id] = true; this.mudou = true; iC.som.tocar('maquina'); this.pintarHud();
        this.executar([{ esperar: 1.6 }, ...m.depois]);
      }, () => { this.ocupado = false; });
    }
    viajar(mapa, pos, yaw, segue) {
      const v = $('viagem'); v.classList.add('ativa'); iC.som.tocar('viagem');
      this.esperar(() => { this.abrirMapa(mapa, pos, yaw); this.mudou = true; this.esperar(() => { v.classList.remove('ativa'); segue(); }, 250); }, 650);
    }

    /* ---------- mapa ---------- */
    fecharMapa() { // libera a memória do cenário
      if (!this.mundo) return;
      this.cena.remove(this.mundo.grupo); this.mundo.descartar();
      this.ents.forEach((e) => { this.cena.remove(e.grupo); if (e.descartar) e.descartar(); e.grupo.traverse((o) => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); });
      if (this.ceu) { this.cena.remove(this.ceu); this.ceu.geometry.dispose(); this.ceu.material.dispose(); }
      if (this.po) { this.cena.remove(this.po); this.po.geometry.dispose(); this.po.material.dispose(); this.po.dispose(); this.po = null; }
      if (this.mar) { this.cena.remove(this.mar); this.mar.geometry.dispose(); this.mar.material.map.dispose(); this.mar.material.dispose(); this.mar = null; }
      this.mundo = null; this.ents = []; this.perto = null; this.ceu = null;
    }
    abrirMapa(nome, pos, yaw) {
      this.fecharMapa();
      const M = this.m.mapas[nome]; this.mapa = M; this.d.mapa = nome;
      this.mundo = new iC.Mundo(M, this.m.tintas); this.cena.add(this.mundo.grupo);
      (M.limites || []).forEach(([x0, y0, z0, x1, y1, z1]) => this.mundo.caixas.push({ x0, y0, z0, x1, y1, z1, ativa: () => true }));
      this.ceu = this.fazerCeu(M.ceu); this.cena.add(this.ceu);
      this.ents = this.m.entidades.filter((e) => e.mapa === nome).map((def) => this.fazerEntidade(def));
      if (M.particulas) this.fazerPo(M);
      if (M.mar) this.fazerMar(M);
      this.ajustarVista();
      this.jogador.colocar(pos, yaw || 0);
      this.pintarHud();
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
      const it = def.coleta && this.m.itens[def.coleta.item];
      const mod = it ? iC.modelos.molecula(it) : def.segredo ? iC.modelos.segredo() : iC.modelos[def.modelo](def.itemModelo ? this.m.itens[def.itemModelo] : def);
      const e = { def, grupo: mod.grupo, animar: mod.animar, descartar: mod.descartar, olha: mod.olha, pos: new T.Vector3(...def.pos), visivel: true };
      e.grupo.position.copy(e.pos); e.grupo.rotation.y = def.giro || 0; this.cena.add(e.grupo);
      if (def.etiqueta) { const s = iC.modelos.etiqueta(def.etiqueta); s.position.y = def.alturaEtiqueta || 2.5; if (def.escalaEtiqueta) s.scale.multiplyScalar(def.escalaEtiqueta); e.grupo.add(s); }
      for (const [x, y, z, l, a, p] of def.solidos || (def.solido ? [[...def.pos, ...def.solido]] : [])) {
        this.mundo.caixas.push({ x0: x - l / 2, x1: x + l / 2, y0: y, y1: y + a, z0: z - p / 2, z1: z + p / 2, ativa: () => this.existe(e) });
      }
      e.visivel = e.grupo.visible = this.existe(e);
      return e;
    }
    existe(e) { return !this.d.marcas['pegou:' + e.def.id] && this.vale(e.def.existe); }
    acao(e) { return e.def.acoes && e.def.acoes.find((a) => this.vale(a.se)); }

    /* ---------- laço principal ---------- */
    quadro(agora) {
      if (this.encerrado) return;
      this.pedido = requestAnimationFrame((n) => this.quadro(n));
      const bruto = (agora - this.ultimo) / 1000; this.ultimo = agora;
      const dt = Math.min(0.06, Math.max(0.0001, bruto)); this.t += dt;
      this.medir(bruto);
      const c = this.controles, livre = this.jogando && !ui.aberta && !this.ocupado && this.deitado;
      if (this.jogando) {
        if (livre) {
          if (c.camX || c.camY) { this.jogador.girarCamera(c.camX, c.camY); }
          const caiu = this.jogador.atualizar(dt, c, this.mundo);
          if (caiu) ui.aviso('Ops!', 'Você voltou para um lugar firme, sem perder nada.', 'item');
          this.tocarEmCoisas();
          if (c.interagir && this.perto) { const a = this.acao(this.perto); iC.som.tocar('clique'); this.executar(a.faz); }
        } else this.jogador.atualizar(dt, { x: 0, y: 0 }, this.mundo);
        c.camX = c.camY = 0; c.interagir = false;
        this.jogador.desenhar(this.t, dt, this.camera, this.mundo);
      } else { // tela inicial: passeio de câmera
        const v = this.mapa.vista, a = this.t * 0.07;
        this.camera.position.set(v.centro[0] + Math.sin(a) * v.raio, v.altura, v.centro[2] + Math.cos(a) * v.raio);
        this.camera.lookAt(v.centro[0], v.centro[1], v.centro[2]);
        this.jogador.desenharParado(this.t, dt);
      }
      this.ceu.position.copy(this.camera.position);
      const est = { marcas: this.d.marcas };
      for (const e of this.ents) {
        const v = this.existe(e); if (v !== e.visivel) { e.visivel = e.grupo.visible = v; }
        if (!v) continue;
        if (e.def.sempre || e.pos.distanceToSquared(this.camera.position) < 3600) {
          est.ligada = e.def.ligadaQuando ? !!this.d.marcas[e.def.ligadaQuando] : false;
          est.pronta = e.def.prontaQuando ? this.vale(e.def.prontaQuando) : true;
          est.concluida = this.situacao[e.def.missao] === 'concluida';
          if (e.olha) this.acompanhar(e, dt);
          e.animar(this.t, dt, est);
        }
      }
      if (this.po && this.po.visible) {
        const m = this._m = this._m || new T.Matrix4();
        this.poPos.forEach((p, i) => { m.makeTranslation(p[0] + Math.sin(this.t * 0.3 + p[3]) * 1.5, p[1] + Math.sin(this.t * 0.5 + p[3]) * 0.8, p[2] + Math.cos(this.t * 0.25 + p[3]) * 1.5); this.po.setMatrixAt(i, m); });
        this.po.instanceMatrix.needsUpdate = true;
      }
      if (this.mar) this.mar.material.map.offset.set(this.t * 0.012, Math.sin(this.t * 0.4) * 0.02);
      this.apontar();
      this.r.render(this.cena, this.camera);
    }
    acompanhar(e, dt) { // os personagens viram, pelo lado mais curto, até ficar de frente para o jogador
      const p = this.jogador.pos, dx = p.x - e.pos.x, dz = p.z - e.pos.z; if (Math.hypot(dx, dz) < 0.3) return;
      const d = Math.atan2(-dx, -dz) - e.grupo.rotation.y; e.grupo.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 7);
    }
    tocarEmCoisas() {
      const p = this.jogador.pos; let melhor = null, dm = 1e9;
      for (const e of this.ents) {
        if (!e.visivel) continue;
        const dx = e.pos.x - p.x, dy = e.pos.y - p.y, dz = e.pos.z - p.z, d = Math.hypot(dx, dz);
        if ((e.def.coleta || e.def.segredo) && d < 1.15 && Math.abs(dy) < 1.8) { this.pegar(e); if (this.ocupado) return; continue; }
        if (e.def.atravessa) { // só vale depois que o estudante se afasta, para ninguém ser levado de volta ao chegar
          if (d > 1.8) e.armado = true;
          else if (e.armado && d < 0.9 && Math.abs(dy) < 2) { e.armado = false; this.executar(this.acao(e).faz); return; }
        }
        if (e.def.acoes && d < (e.def.alcance || 2.6) && Math.abs(dy) < 3 && d < dm && this.acao(e)) { dm = d; melhor = e; }
      }
      if (melhor !== this.perto) {
        this.perto = melhor;
        const b = $('b-interagir'); b.classList.toggle('visivel', !!melhor);
        if (melhor) { const a = this.acao(melhor); $('interagir-texto').textContent = a.rotulo || melhor.def.rotulo || 'Interagir'; }
      }
    }
    pegar(e) {
      const etapa = this.obj; this.mudou = true;
      this.d.marcas['pegou:' + e.def.id] = true; iC.som.tocar('pegar');
      if (e.def.coleta) {
        const id = e.def.coleta.item, novo = !this.d.marcas['viu:' + id];
        this.dar(id, e.def.coleta.n || 1); if (novo) this.ganharXp(10, 'Descoberta nova');
        this.pintarHud(); if (this.obj !== etapa) this.salvar(); // salva quando o objetivo muda, e não a cada item
      } else {
        const s = this.m.segredos[e.def.segredo], ids = Object.keys(this.m.segredos);
        this.d.marcas['segredo:' + e.def.segredo] = true;
        const n = ids.filter((k) => this.d.marcas['segredo:' + k]).length;
        const ef = [{ falar: '_segredo' }, { xp: 30, motivo: `Segredo ${n} de ${ids.length}` }];
        this.m.falas._segredo = [['Segredo: ' + s.nome, s.texto]];
        if (n === ids.length) ef.push({ insignia: this.m.insigniaSegredos });
        this.executar(ef);
      }
    }

    /* ---------- objetivo atual ---------- */
    objetivo() { return this.m.objetivos.find((o) => this.vale(o.quando)); }
    apontar() {
      const o = this.jogando && this.obj, ind = $('seta');
      let alvo = null;
      if (o && o.alvos && o.mapa === this.d.mapa) {
        let dm = 1e9;
        for (const e of this.ents) if (e.visivel && o.alvos.includes(e.def.id)) { const d = e.pos.distanceTo(this.jogador.pos); if (d < dm) { dm = d; alvo = e; } }
      }
      this.marcador.grupo.visible = !!alvo;
      if (!alvo) { ind.hidden = true; return; }
      this.marcador.grupo.position.set(alvo.pos.x, alvo.pos.y + (alvo.def.alturaMarca || (alvo.def.coleta ? 1.7 : 3)), alvo.pos.z); this.marcador.animar(this.t);
      const v = this._v = this._v || new T.Vector3();
      v.set(alvo.pos.x, alvo.pos.y + 1.2, alvo.pos.z).applyMatrix4(this.camera.matrixWorldInverse);
      const atras = v.z > 0, vx = v.x, vy = v.y; v.applyMatrix4(this.camera.projectionMatrix);
      const fora = atras || Math.abs(v.x) > 0.94 || Math.abs(v.y) > 0.94;
      ind.hidden = !fora || ui.aberta;
      if (fora) {
        const a = Math.atan2(atras ? -Math.abs(vy) - 0.5 : vy, vx), L = innerWidth / 2, A = innerHeight / 2;
        const x = Math.cos(a), y = -Math.sin(a), k = Math.min((L - 60) / Math.max(0.01, Math.abs(x)), (A - 84) / Math.max(0.01, Math.abs(y)));
        ind.style.transform = `translate(${L + x * k - 20}px,${A + y * k - 20}px) rotate(${-a}rad)`;
      }
    }
    pintarHud() {
      this.obj = this.objetivo();
      $('objetivo-texto').textContent = this.obj ? this.obj.texto : '';
      const n = iC.nivel(this.xpTotal); $('nivel').textContent = 'Nível ' + n.n; $('xp-barra').style.width = n.parte * 100 + '%';
      $('atp').textContent = this.d.itens.atp || 0; $('atp-caixa').hidden = !this.d.marcas['viu:atp'];
      const it = Object.entries(this.d.itens).filter(([k, v]) => v > 0 && k !== 'atp');
      $('itens').innerHTML = it.map(([k, v]) => `<span title="${esc(this.m.itens[k].nome)}">${iC.iconeItem(this.m.itens[k])}<b>${v}</b></span>`).join('');
      this.perto = undefined; $('b-interagir').classList.remove('visivel');
    }

    /* ---------- telas ---------- */
    telaInicial() {
      const comecou = this.d.iniciado; $('inicio').hidden = false; document.body.classList.remove('jogando');
      $('i-missao').textContent = (this.m.sala ? '' : 'Missão: ') + this.m.titulo; $('i-resumo').textContent = this.m.resumo; $('i-aviso').textContent = this.m.aviso;
      const b = $('i-jogar'); b.textContent = comecou ? 'Continuar' : 'Jogar'; b.onclick = () => this.comecar();
      const r = $('i-recomecar'); r.hidden = !comecou || !this.podeRecomecar; r.onclick = () => this.confirmarRecomeco();
      $('i-perfil-nome').textContent = `${this.perfil.apelido}, ${this.perfil.turma}`; $('i-perfil').onclick = () => this.perfis();
    }
    comecar() {
      $('inicio').hidden = true; document.body.classList.add('jogando'); this.jogando = true; this.controles.ativo = true; iC.som.tocar('certo');
      const novo = !this.d.iniciado; this.d.iniciado = true; this.perfil.ondeParou = this.m.id; this.pintarHud();
      if (this.controles.toque && document.documentElement.requestFullscreen) {
        try { const p = document.documentElement.requestFullscreen(); if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); } catch (e) { /* tela cheia é opcional */ }
      }
      if (novo) ui.painel(`<h2>Como jogar</h2><ul class="lista so-toque"><li><b>Andar:</b> direcional à esquerda.</li><li><b>Olhar em volta:</b> arraste o dedo no lado direito da tela.</li><li><b>Pular e interagir:</b> botões grandes à direita.</li></ul><ul class="lista so-teclado"><li><b>Andar:</b> W A S D ou setas.</li><li><b>Olhar em volta:</b> clique na tela e mova o mouse. Esc solta o mouse.</li><li><b>Pular:</b> espaço. <b>Interagir:</b> E. <b>Mochila:</b> I.</li></ul><p>A luz amarela mostra o próximo objetivo.</p><div class="pe"><button class="btn" data-foco>Começar</button></div>`, { '.btn': () => ui.fechar() });
      this.salvar();
    }
    // perfis fictícios; na migração, esta tela dá lugar ao login
    async perfis() {
      const l = await iC.dados.listarPerfis();
      ui.painel(`<button class="x" aria-label="Fechar">${ui.IC.fechar}</button><h2>Perfis de teste</h2><p>São estudantes fictícios. Cada um tem o próprio progresso neste aparelho.</p><div class="perfis">${l.map((p, i) => `<button class="opcao${p.id === this.perfil.id ? ' marcada' : ''}" id="pf-${i}"><span class="letra">${i + 1}</span><span><strong>${esc(p.apelido)}</strong><br>${esc(p.turma)}, ${p.id === this.perfil.id ? this.xpTotal : p.xp} XP${p.id === this.perfil.id ? ' (em uso)' : ''}</span></button>`).join('')}</div>`,
        Object.assign({ '.x': () => ui.fechar() }, ...l.map((p, i) => ({ ['#pf-' + i]: () => this.trocarPerfil(p.id) }))));
    }
    async trocarPerfil(id) {
      ui.fechar(); if (id === this.perfil.id) return;
      this.salvar(); this.jogando = false; this.controles.ativo = false; this.perto = null;
      await this.fila; await iC.dados.ativarPerfil(id);
      const l = await lerPerfil(); if (this.encerrado) return;
      Object.assign(this, l); this.abrirOnde(this.perfil.ondeParou || this.principal);
    }
    abrirOnde(id) {
      this.m = iC.missoes[id] || iC.missoes[this.principal]; this.d = this.dados[this.m.id]; this.lerMissoes(); const i = this.m.inicio;
      this.abrirMapa(this.d.mapa || i.mapa, this.d.pos || i.pos, this.d.pos ? this.d.yaw : i.yaw); this.telaInicial();
    }
    async recomecar(tudo) {
      ui.fechar(); this.jogando = false; this.controles.ativo = false; this.perto = null; this.mudou = false; await this.fila;
      for (const k of tudo ? Object.keys(iC.missoes) : [this.m.id]) {
        this.dados[k] = iC.estado.novo(); if (!iC.missoes[k].sala) this.dados[k].rodada = await iC.dados.recomecarMissao(this.perfil.id, k);
      }
      this.d = this.dados[this.m.id]; this.lerMissoes(); this.perfil.xp = this.xpTotal; if (tudo) this.perfil.ondeParou = null;
      await iC.dados.salvarPerfil(this.perfil); if (!this.encerrado) this.abrirOnde(this.m.id);
    }
    // na praça, recomeça tudo; em uma missão, só ela. As salas não têm progresso para apagar
    get podeRecomecar() { return !this.m.sala || this.m.principal; }
    confirmarRecomeco() {
      const volta = () => { ui.fechar(); };
      const tudo = this.m.principal;
      ui.painel(`<h2>${tudo ? 'Recomeçar o iChamps?' : 'Recomeçar a missão?'}</h2><p>${tudo ? 'O progresso deste perfil em todas as missões será apagado' : 'Seu progresso nesta missão será apagado'}: itens, XP, insígnias e segredos. As respostas já dadas aos desafios continuam registradas.</p><div class="pe"><button class="btn claro" data-foco>Voltar</button><button class="btn perigo">Apagar e recomeçar</button></div>`, {
        '.claro': volta,
        '.perigo': () => this.recomecar(tudo)
      });
    }
    conquistas() { // na praça e nas salas, a mochila mostra as conquistas de todas as missões
      const partes = Object.values(iC.missoes).filter((m) => !m.sala).map((m) => {
        const d = this.dados[m.id], seg = Object.keys(m.segredos), sit = { nova: 'ainda não começou', comecada: 'em andamento', concluida: 'concluída' }[this.situacao[m.id]];
        return `<h3>${esc(m.titulo)}: ${sit}</h3><p>${d.xp} XP e ${seg.filter((k) => d.marcas['segredo:' + k]).length} de ${seg.length} segredos</p>${this.listaInsignias(m, d)}`;
      });
      ui.painel(`<button class="x" aria-label="Fechar">${ui.IC.fechar}</button><h2>Suas conquistas</h2><p>Nível ${iC.nivel(this.xpTotal).n}, com ${this.xpTotal} XP somando todas as missões.</p>${partes.join('')}`, { '.x': () => ui.fechar() });
    }
    listaInsignias(m, d) { return `<ul class="insignias">${Object.entries(m.insignias).map(([k, i]) => `<li class="${d.insignias.includes(k) ? 'tem' : ''}"><i></i><span><strong>${esc(i.nome)}</strong>${esc(i.texto)}</span></li>`).join('')}</ul>`; }
    mochila() {
      if (this.ocupado) return;
      if (this.m.sala) return this.conquistas();
      const it = Object.entries(this.m.itens).filter(([k]) => this.d.itens[k] > 0);
      const seg = Object.entries(this.m.segredos), ach = seg.filter(([k]) => this.d.marcas['segredo:' + k]);
      ui.painel(`<button class="x" aria-label="Fechar">${ui.IC.fechar}</button><h2>Mochila</h2>${it.length ? `<ul class="itens-lista">${it.map(([k, i]) => `<li><span class="ic">${iC.iconeItem(i)}</span><span><strong>${this.d.itens[k]} ${esc(this.d.itens[k] > 1 ? i.plural : i.nome)}${i.formula ? ` <em>${esc(i.formula)}</em>` : ''}</strong>${esc(i.descricao)}</span></li>`).join('')}</ul>` : '<p>Ainda vazia. Explore e pegue o que encontrar.</p>'}<h3>Insígnias</h3>${this.listaInsignias(this.m, this.d)}<h3>Segredos: ${ach.length} de ${seg.length}</h3>${ach.length ? `<ul class="lista">${ach.map(([, s]) => `<li><b>${esc(s.nome)}:</b> ${esc(s.texto)}</li>`).join('')}</ul>` : '<p>Procure anéis girando fora do caminho principal.</p>'}`, { '.x': () => ui.fechar() });
    }
    menu() {
      if (this.ocupado) return;
      const liga = (v) => (v ? 'ligado' : 'desligado'), area = iC.missoes[this.m.area];
      ui.painel(`<button class="x" aria-label="Fechar">${ui.IC.fechar}</button><h2>Pausa</h2><p>${esc(this.m.aviso)}</p><p>${iC.dados.persistente ? 'O progresso fica salvo só neste aparelho.' : 'Este navegador está bloqueando o salvamento: o progresso dura só até você fechar o jogo.'}</p><div class="botoes"><button class="btn" id="n-voltar" data-foco>Voltar ao jogo</button>${area ? `<button class="btn claro" id="n-area">${esc(area.rotuloVolta)}</button>` : ''}${this.m.principal ? '' : `<button class="btn claro" id="n-praca">${esc(iC.missoes[this.principal].rotuloVolta)}</button>`}<button class="btn claro" id="n-som">Som: ${liga(this.op.som)}</button><button class="btn claro" id="n-qual">Qualidade gráfica: ${this.reduzida ? 'reduzida' : 'normal'}</button><button class="btn claro" id="n-fps">Medidor de quadros: ${liga(this.op.fps)}</button><button class="btn claro" id="n-perfil">Trocar perfil</button>${this.podeRecomecar ? '<button class="btn claro" id="n-rec">Recomeçar</button>' : ''}</div>`, {
        '.x': () => ui.fechar(), '#n-voltar': () => ui.fechar(),
        '#n-area': () => { ui.fechar(); this.executar([{ missao: this.m.area }]); },
        '#n-praca': () => { ui.fechar(); this.executar([{ missao: this.principal }]); },
        '#n-som': () => { this.op.som = iC.som.ligado = !this.op.som; iC.dados.salvarOpcoes(this.op); this.menu(); },
        '#n-qual': () => { this.op.qualidade = this.reduzida ? 'normal' : 'reduzida'; iC.dados.salvarOpcoes(this.op); this.aplicarQualidade(); this.menu(); },
        '#n-fps': () => { this.op.fps = !this.op.fps; iC.dados.salvarOpcoes(this.op); document.body.classList.toggle('mede', this.op.fps); this.menu(); },
        '#n-perfil': () => this.perfis(),
        '#n-rec': () => this.confirmarRecomeco()
      });
    }
    final(segue) {
      const ds = Object.values(this.d.desafios), seg = Object.keys(this.m.segredos), n = seg.filter((k) => this.d.marcas['segredo:' + k]).length;
      iC.som.tocar('premio');
      ui.painel(`<h2 class="faixa">Missão concluída</h2><div class="numeros"><div><b>${this.d.itens.atp || 0}</b>ATP de saldo por 1 glicose</div><div><b>${iC.nivel(this.xpTotal).n}</b>nível, com ${this.xpTotal} XP</div><div><b>${ds.filter((x) => x.primeira).length} de ${ds.length}</b>desafios certos de primeira</div><div><b>${n} de ${seg.length}</b>segredos encontrados</div></div><p>${esc(this.m.notaFinal)}</p><p>${this.d.insignias.length} ${this.d.insignias.length === 1 ? 'insígnia conquistada' : 'insígnias conquistadas'}: ${this.d.insignias.map((k) => esc(this.m.insignias[k].nome)).join(', ')}.</p><div class="pe"><button class="btn" data-foco>Continuar explorando</button><button class="btn claro">${esc(iC.missoes[this.m.area || this.principal].rotuloVolta)}</button></div>`, { '.btn': () => { ui.fechar(); segue(); }, '.claro': () => { ui.fechar(); this.executar([{ missao: this.m.area || this.principal }]); } });
    }

    /* ---------- salvamento: fim de etapa, troca de cenário e saída do jogo ---------- */
    guardarPosicao() { if (this.jogando) { const p = this.jogador.seguro; this.d.pos = [p.x, p.y, p.z]; this.d.yaw = this.jogador.cam.yaw; } }
    enfileirar(f) { this.fila = this.fila.then(f).then(() => this.avisarBloqueio(), (e) => { console.error(e); ui.aviso('Progresso não salvo', 'Algo deu errado ao salvar. Tente de novo mais tarde.', 'item'); }); }
    gravar() {
      if (!this.d.iniciado) return;
      this.mudou = false; this.perfil.xp = this.xpTotal; const o = this.objetivo();
      this.enfileirar(iC.estado.preparar(this.perfil, this.m, this.d, o ? o.id : null));
    }
    salvar() { this.guardarPosicao(); this.gravar(); }
    // no meio de uma conversa ou máquina, vale o último salvamento: assim nenhum prêmio fica pela metade
    aoSair() { if (this.jogando && !this.ocupado) this.salvar(); }
    avisarBloqueio() {
      if (iC.dados.persistente || this.avisouBloqueio) return;
      this.avisouBloqueio = true; ui.aviso('Salvamento bloqueado', 'Neste navegador, o progresso dura só até você fechar o jogo.', 'item');
    }
    medir(dt) { // mostra os quadros por segundo e reduz a resolução se o aparelho sofrer
      this.quadros++; this.tq += dt;
      if (this.tq < 1) return;
      this.fps = Math.round(this.quadros / this.tq); this.quadros = 0; this.tq = 0;
      if (this.op.fps) $('fps').textContent = this.fps + ' quadros/s';
      this.ruins = this.fps < 28 && !document.hidden ? this.ruins + 1 : 0;
      if (this.ruins >= 3 && this.qualidade > 0.75) { this.qualidade = Math.max(0.75, this.qualidade - 0.25); this.ruins = 0; this.redimensionar(); }
      else if (this.ruins >= 6 && !this.reduzida && this.jogando && !this.avisouLento) { this.avisouLento = true; ui.aviso('O jogo está lento?', 'Na Pausa, você pode reduzir a qualidade gráfica.', 'item'); }
    }
  }
  iC.Jogador.prototype.desenharParado = function (t, dt) { this.boneco.grupo.position.copy(this.pos); this.boneco.grupo.rotation.y = this.giro; this.boneco.animar(t, dt, {}); this.sombra.position.set(this.pos.x, this.pos.y + 0.03, this.pos.z); };

  // perfil em uso e o estado dele em cada missão
  async function lerPerfil() {
    const perfil = await iC.dados.perfilAtivo(), dados = {};
    for (const [id, m] of Object.entries(iC.missoes)) dados[id] = await iC.estado.carregar(perfil, m);
    return { perfil, dados };
  }

  /* Funções para usar o jogo dentro de outra página, como um componente React:
     iC.iniciar(idDaPraca) abre no lugar em que o estudante parou; iC.encerrar() salva, para tudo e libera a memória.
     Podem ser chamadas em qualquer ordem, mesmo antes de a anterior terminar. */
  let vez = 0, saindo = Promise.resolve();
  iC.iniciar = async function (principal) {
    iC.encerrar(); const minha = vez;
    const falha = (txt) => { $('inicio').hidden = true; $('falha').hidden = false; $('falha-texto').textContent = txt; };
    $('falha').hidden = true;
    try {
      await saindo; if (document.fonts) await Promise.race([document.fonts.load('800 34px Archivo'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
      await iC.dados.iniciar(iC.perfisTeste); await iC.estado.importarAntigo(await iC.dados.perfilAtivo(), Object.values(iC.missoes));
      const l = await lerPerfil(), op = await iC.dados.carregarOpcoes();
      if (minha !== vez) return null; // foi encerrado enquanto abria
      return iC.jogo = new Jogo(iC.missoes[l.perfil.ondeParou] || iC.missoes[principal], principal, { ...l, op });
    } catch (e) {
      console.error(e); if (minha === vez) falha('Este navegador não conseguiu abrir o cenário 3D. Tente atualizar o Chrome ou usar outro aparelho.');
      return null;
    }
  };
  iC.encerrar = function () {
    vez++; const j = iC.jogo; iC.jogo = null;
    if (j) saindo = j.encerrar();
    return saindo;
  };
})(window.iChamps = window.iChamps || {});
