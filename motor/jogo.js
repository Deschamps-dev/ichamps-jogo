/* Jogo: liga as regras (regras.js), a parte 3D (cena.js) e as telas (telas.js), e executa os efeitos escritos nos dados. */
(function (iC) {
  'use strict';
  const ui = iC.ui, $ = ui.$;

  class Jogo {
    constructor(principal, inicio) { // principal = id da praça; inicio = { perfil, dados, op, onde }, já lidos da camada de dados
      this.principal = principal; this.op = Object.assign({ som: true, fps: false, qualidade: 'normal' }, inicio.op); iC.som.ligado = this.op.som;
      this.fim = new AbortController(); this.encerrado = false; this.t = 0; this.jogando = false; this.ocupado = false; const sinal = { signal: this.fim.signal };
      this.criarRegras(inicio);
      this.cena = new iC.Cena($('tela'), { existe: (def) => this.regras.existe(def), estado: (def, est) => this.estadoDe(def, est) }, this.op.qualidade === 'reduzida');
      this.controles = new iC.Controles($('tela'), { direcional: $('direcional'), pino: $('pino'), pular: $('b-pular'), interagir: $('b-interagir') }, this.fim.signal);
      this.telas = new iC.Telas(this);
      ui.aoAbrir = () => { this.controles.ativo = false; this.controles.soltar(); document.body.classList.add('com-janela'); };
      ui.aoFechar = () => { document.body.classList.remove('com-janela'); this.controles.ativo = this.jogando; this.atualizarPainel(); };
      addEventListener('resize', () => this.girouTela(), sinal); this.girouTela();
      addEventListener('visibilitychange', () => { if (document.hidden) this.aoSair(); }, sinal);
      addEventListener('pagehide', () => this.aoSair(), sinal);
      addEventListener('keydown', (e) => { if (e.code === 'KeyI' && this.controles.ativo) this.telas.mochila(); }, sinal);
      this.abrirOnde(inicio.onde);
      this.ultimo = performance.now(); this.pedido = requestAnimationFrame((n) => this.quadro(n));
    }
    criarRegras(inicio) {
      this.regras = new iC.Regras(inicio, { aviso: (...a) => { if (!this.encerrado) ui.aviso(...a); }, som: (n) => iC.som.tocar(n), mudou: () => this.atualizarPainel() });
      this.regras.lerPosicao = () => { if (!this.jogando) return null; const p = this.jogador.seguro; return { pos: [p.x, p.y, p.z], yaw: this.jogador.cam.yaw }; };
    }
    // para tudo e solta a memória; o progresso é salvo antes. Depois disso, o jogo pode ser iniciado de novo na mesma página
    async encerrar() {
      if (this.encerrado) return;
      this.aoSair(); this.encerrado = true; this.jogando = false;
      cancelAnimationFrame(this.pedido); this.fim.abort(); this.controles.soltar(); iC.som.encerrar(); this.telas.encerrar(); this.cena.encerrar();
      await this.regras.fila;
    }
    esperar(f, ms) { setTimeout(() => { if (!this.encerrado) f(); }, ms); }
    get jogador() { return this.cena.jogador; }
    girouTela() { this.cena.redimensionar(); this.deitado = innerWidth >= innerHeight; this.telas.emPe(!this.deitado); }
    mudarQualidade() {
      this.cena.reduzida = !this.cena.reduzida; this.op.qualidade = this.cena.reduzida ? 'reduzida' : 'normal'; iC.dados.salvarOpcoes(this.op); this.cena.aplicarQualidade();
    }
    atualizarPainel() { if (this.encerrado) return; this.obj = this.regras.objetivo(); this.perto = undefined; this.telas.painel(); }
    // no meio de uma conversa ou máquina, vale o último salvamento: assim nenhum prêmio fica pela metade
    aoSair() { if (this.jogando && !this.ocupado) this.regras.salvar(); }

    /* ---------- lugares: praça, salas e missões ---------- */
    abrirMapa(nome, pos, yaw) { this.regras.d.mapa = nome; this.perto = null; this.cena.abrirMapa(this.regras.m, nome, pos, yaw); this.atualizarPainel(); }
    abrirOnde(id) { // abre um lugar já carregado, no ponto em que o estudante parou, e mostra a tela inicial
      this.regras.entrar(id); const { m, d } = this.regras, i = m.inicio;
      this.abrirMapa(d.mapa || i.mapa, d.pos || i.pos, d.pos ? d.yaw : i.yaw); this.telas.inicial();
    }
    comecar() {
      const { m, d, perfil } = this.regras, novo = !d.iniciado;
      this.telas.jogando(); this.jogando = true; this.controles.ativo = true; iC.som.tocar('certo');
      d.iniciado = true; perfil.ondeParou = m.id; this.atualizarPainel();
      if (this.controles.toque && document.documentElement.requestFullscreen) {
        try { const p = document.documentElement.requestFullscreen(); if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); } catch (e) { /* tela cheia é opcional */ }
      }
      if (novo) this.telas.comoJogar();
      this.regras.salvar();
    }
    parar() { ui.fechar(); this.jogando = false; this.controles.ativo = false; this.perto = null; }
    async trocarPerfil(id) {
      ui.fechar(); if (id === this.regras.perfil.id) return;
      this.regras.salvar(); this.parar();
      await this.regras.fila; await iC.dados.ativarPerfil(id);
      let l; try { l = await lerPerfil(this.principal); } catch (e) { iC.iniciar(this.principal); return; } // sem internet: a tela de início explica
      if (this.encerrado) return;
      this.criarRegras(l); this.abrirOnde(l.onde);
    }
    async recomecar() { this.parar(); await this.regras.recomecar(); if (!this.encerrado) this.abrirOnde(this.regras.m.id); }

    async atravessar(id, volta, segue) { // portal: a viagem dura enquanto os arquivos do outro lugar chegam
      const g = this.regras; this.telas.viagem(true); iC.som.tocar('viagem');
      const demora = setTimeout(() => { if (!this.encerrado) this.telas.viagem(true, true); }, 1800);
      try { await Promise.all([iC.carregador.lugar(id), new Promise((r) => setTimeout(r, 650))]); } catch (e) {
        console.warn(e); if (!this.encerrado) { this.telas.viagem(false); this.executar([]); ui.aviso('O portal não abriu', 'Confira a internet e tente atravessar de novo.', 'item'); } return;
      } finally { clearTimeout(demora); }
      if (this.encerrado) return;
      const de = g.m.id; g.guardarPosicao();
      if (volta) Object.assign(g.d, volta); // ao voltar, não reaparece dentro do portal
      g.gravar(); g.entrar(id);
      const { m, d } = g, novo = !d.iniciado, chs = m.chegadas || {}, ch = chs[de] || chs[iC.missoes[de].area], i = m.inicio; d.iniciado = true;
      if (ch) this.abrirMapa(i.mapa, ch.pos, ch.yaw); else if (d.pos) this.abrirMapa(d.mapa, d.pos, d.yaw); else this.abrirMapa(i.mapa, i.pos, i.yaw);
      g.perfil.ondeParou = id; g.salvar();
      this.esperar(() => {
        this.telas.viagem(false); const n = g.segredos().total;
        ui.aviso(m.titulo, novo && n ? `Fora do caminho principal há ${n} segredos.` : '', 'nivel'); segue();
      }, 250);
    }
    viajar(mapa, pos, yaw, segue) { // troca de cenário dentro da mesma missão
      this.telas.viagem(true); iC.som.tocar('viagem');
      this.esperar(() => { this.abrirMapa(mapa, pos, yaw); this.regras.mudou = true; this.esperar(() => { this.telas.viagem(false); segue(); }, 250); }, 650);
    }

    /* ---------- efeitos escritos nos dados ---------- */
    executar(efeitos, i = 0) {
      const g = this.regras;
      if (!efeitos || i >= efeitos.length) { this.ocupado = false; this.atualizarPainel(); if (g.mudou) g.salvar(); return; }
      this.ocupado = true;
      const e = efeitos[i], segue = () => this.executar(efeitos, i + 1);
      if (e.se && !g.vale(e.se)) return segue();
      if (e.falar) return ui.falar(g.m.falas[e.falar], g.m.nomes, segue);
      if (e.dizer) return ui.falar(e.dizer, g.m.nomes, segue);
      if (e.marcar) { g.marcar(e.marcar); return segue(); }
      if (e.dar) { Object.entries(e.dar).forEach(([k, n]) => g.dar(k, n)); return segue(); }
      if (e.xp) { g.ganharXp(e.xp, e.motivo); return segue(); }
      if (e.insignia) { g.insignia(e.insignia); return segue(); }
      if (e.desafio) return this.desafio(e.desafio, e.quem, segue);
      if (e.maquina) return ui.maquina(g.m.maquinas[e.maquina], g.m.itens, g.d.itens, () => this.executar(g.ligarMaquina(e.maquina)), () => { this.ocupado = false; });
      if (e.ordenar) return ui.ordenar(g.m.sinteses[e.ordenar], (r, ordem, certo) => g.respondeuOrdem(e.ordenar, r, ordem, certo), segue);
      if (e.mapa) return this.viajar(e.mapa, e.pos, e.yaw, segue);
      if (e.missao) return this.atravessar(e.missao, e.volta, segue);
      if (e.esperar) return this.esperar(segue, e.esperar * 1000);
      if (e.final) { iC.som.tocar('premio'); return this.telas.final(segue); }
      throw new Error('Efeito desconhecido: ' + JSON.stringify(e));
    }
    desafio(id, quem, segue) {
      const g = this.regras, est = g.estadoDesafio(id); if (est.fim) return segue();
      ui.desafio(g.m.desafios[id], est, g.m.nomes[quem] || quem, () => g.respondeuDesafio(id), () => { g.terminouDesafio(id); segue(); });
    }

    /* ---------- laço principal ---------- */
    quadro(agora) {
      if (this.encerrado) return;
      this.pedido = requestAnimationFrame((n) => this.quadro(n));
      const bruto = (agora - this.ultimo) / 1000, dt = Math.min(0.06, Math.max(0.0001, bruto)); this.ultimo = agora; this.t += dt;
      const c = this.controles, cena = this.cena, j = this.jogador;
      if (cena.medir(bruto)) {
        this.telas.quadros(cena.fps);
        if (cena.lenta && this.jogando && !this.avisouLento) { this.avisouLento = true; ui.aviso('O jogo está lento?', 'Na Pausa, você pode reduzir a qualidade gráfica.', 'item'); }
      }
      if (this.jogando) {
        if (!ui.aberta && !this.ocupado && this.deitado) {
          if (c.camX || c.camY) j.girarCamera(c.camX, c.camY);
          if (j.atualizar(dt, c, cena.mundo)) ui.aviso('Ops!', 'Você voltou para um lugar firme, sem perder nada.', 'item');
          this.tocarEmCoisas();
          if (c.interagir && this.perto) { iC.som.tocar('clique'); this.executar(this.regras.acao(this.perto.def).faz); }
        } else j.atualizar(dt, { x: 0, y: 0 }, cena.mundo);
        c.camX = c.camY = 0; c.interagir = false;
        j.desenhar(this.t, dt, cena.camera, cena.mundo);
      } else cena.passear(this.t, dt);
      const o = this.jogando && this.obj; this.telas.seta(cena.apontar(o && o.alvos && o.mapa === this.regras.d.mapa ? o.alvos : [], this.t));
      cena.desenhar(this.t, dt);
    }
    estadoDe(def, est) { // o que os modelos precisam saber para se animar
      const g = this.regras; est.marcas = g.d.marcas;
      est.ligada = def.ligadaQuando ? !!g.d.marcas[def.ligadaQuando] : false;
      est.pronta = def.prontaQuando ? g.vale(def.prontaQuando) : true;
      est.concluida = g.situacao[def.missao] === 'concluida';
    }
    tocarEmCoisas() {
      const p = this.jogador.pos, g = this.regras; let melhor = null, dm = 1e9;
      for (const e of this.cena.ents) {
        if (!e.visivel) continue;
        const dx = e.pos.x - p.x, dy = e.pos.y - p.y, dz = e.pos.z - p.z, d = Math.hypot(dx, dz);
        if ((e.def.coleta || e.def.segredo) && d < 1.15 && Math.abs(dy) < 1.8 && g.existe(e.def)) { const ef = g.pegar(e.def); if (ef) return this.executar(ef); continue; }
        if (e.def.atravessa) { // só vale depois que o estudante se afasta, para ninguém ser levado de volta ao chegar
          if (d > 1.8) e.armado = true;
          else if (e.armado && d < 0.9 && Math.abs(dy) < 2) { e.armado = false; this.executar(g.acao(e.def).faz); return; }
        }
        if (e.def.acoes && d < (e.def.alcance || 2.6) && Math.abs(dy) < 3 && d < dm && g.acao(e.def)) { dm = d; melhor = e; }
      }
      if (melhor !== this.perto) { this.perto = melhor; this.telas.botaoInteragir(melhor && (g.acao(melhor.def).rotulo || melhor.def.rotulo || 'Interagir')); }
    }
  }

  // perfil em uso, o estado dele em cada lugar e onde parou, já com os arquivos desse lugar
  async function lerPerfil(principal) {
    const perfil = await iC.dados.perfilAtivo(), dados = {};
    for (const [id, m] of Object.entries(iC.missoes)) dados[id] = await iC.estado.carregar(perfil, m);
    const onde = iC.missoes[perfil.ondeParou] ? perfil.ondeParou : principal; await iC.carregador.lugar(onde);
    return { perfil, dados, onde };
  }

  /* Funções para usar o jogo dentro de outra página, como um componente React:
     iC.iniciar(idDaPraca) abre no lugar em que o estudante parou; iC.encerrar() salva, para tudo e libera a memória.
     Podem ser chamadas em qualquer ordem, mesmo antes de a anterior terminar. */
  let vez = 0, saindo = Promise.resolve();
  iC.iniciar = async function (principal) {
    iC.encerrar(); const minha = vez;
    const falha = (txt) => { $('inicio').hidden = true; $('falha').hidden = false; $('falha-texto').textContent = txt; };
    $('falha').hidden = true; let inicio;
    try {
      await saindo; if (document.fonts) await Promise.race([document.fonts.load('800 34px Archivo'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
      await iC.carregador.catalogo(); await iC.dados.iniciar(iC.perfisTeste);
      await iC.estado.importarAntigo(await iC.dados.perfilAtivo(), Object.values(iC.missoes));
      inicio = { ...await lerPerfil(principal), op: await iC.dados.carregarOpcoes() };
    } catch (e) { console.error(e); if (minha === vez) falha(location.protocol === 'file:' ? 'O index.html só funciona pelo site. No computador, abra o arquivo ichamps.html.' : 'Não deu para carregar o jogo. Confira a internet e abra a página de novo.'); return null; }
    if (minha !== vez) return null; // foi encerrado enquanto abria
    try { return iC.jogo = new Jogo(principal, inicio); } catch (e) {
      console.error(e); falha('Este navegador não conseguiu abrir o cenário 3D. Tente atualizar o Chrome ou usar outro aparelho.'); return null;
    }
  };
  iC.encerrar = function () {
    vez++; const j = iC.jogo; iC.jogo = null;
    if (j) saindo = j.encerrar();
    return saindo;
  };
})(window.iChamps = window.iChamps || {});
