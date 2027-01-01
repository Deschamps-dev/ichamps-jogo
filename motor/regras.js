/* Regras do jogo: itens, XP, insígnias, objetivos, condições e momentos de salvar.
   Não conhece a tela nem o 3D. Avisa o que aconteceu pela "saida": { aviso(titulo, texto, tipo), som(nome), mudou() }. */
(function (iC) {
  'use strict';
  class Regras {
    constructor({ perfil, dados }, saida) { // dados: estado do estudante em cada lugar, já lido da camada de dados
      this.perfil = perfil; this.dados = dados; this.saida = saida; this.fila = Promise.resolve(); this.mudou = false;
    }
    entrar(id) { this.m = iC.missoes[id]; this.d = this.dados[id]; this.lerMissoes(); }

    /* ---------- situação geral ---------- */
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
    // na praça, recomeça tudo; em uma missão, só ela. As salas não têm progresso para apagar
    get podeRecomecar() { return !this.m.sala || !!this.m.principal; }
    vale(c) {
      if (!c) return true;
      if (c.missao && this.situacao[c.missao[0]] !== c.missao[1]) return false;
      return iC.valeMarcas(c, this.d);
    }
    objetivo() { return this.m.objetivos.find((o) => this.vale(o.quando)); }
    existe(def) { return !this.d.marcas['pegou:' + def.id] && this.vale(def.existe); }
    acao(def) { return def.acoes && def.acoes.find((a) => this.vale(a.se)); }
    segredos(m = this.m, d = this.d) { const t = Object.keys(m.segredos); return { total: t.length, achados: t.filter((k) => d.marcas['segredo:' + k]) }; }

    /* ---------- o que o estudante ganha ---------- */
    marcar(lista) { [].concat(lista).forEach((k) => { this.d.marcas[k] = true; }); this.mudou = true; }
    dar(id, n) {
      const it = this.m.itens[id], primeira = !this.d.marcas['viu:' + id];
      this.d.itens[id] = (this.d.itens[id] || 0) + n; this.marcar('viu:' + id);
      this.saida.aviso(`+${n} ${n > 1 ? it.plural : it.nome}`, primeira ? it.descricao : '', 'item'); this.saida.mudou();
    }
    ganharXp(n, motivo) {
      const a = iC.nivel(this.xpTotal).n; this.d.xp += n; this.mudou = true; const b = iC.nivel(this.xpTotal).n;
      this.saida.aviso(`+${n} XP`, motivo || '', 'xp');
      if (b > a) { this.saida.som('premio'); this.saida.aviso(`Nível ${b}!`, 'Você subiu de nível.', 'nivel'); }
      this.saida.mudou();
    }
    insignia(id) {
      if (this.d.insignias.includes(id)) return;
      this.d.insignias.push(id); this.mudou = true; this.saida.som('premio');
      this.saida.aviso('Insígnia: ' + this.m.insignias[id].nome, this.m.insignias[id].texto, 'nivel');
    }
    // encostou em um item ou segredo; devolve os efeitos que vêm depois, se houver
    pegar(def) {
      const etapa = this.objetivo(); this.marcar('pegou:' + def.id); this.saida.som('pegar');
      if (def.coleta) {
        const id = def.coleta.item, novo = !this.d.marcas['viu:' + id];
        this.dar(id, def.coleta.n || 1); if (novo) this.ganharXp(10, 'Descoberta nova');
        if (this.objetivo() !== etapa) this.salvar(); // salva quando o objetivo muda, e não a cada item
        return null;
      }
      const s = this.m.segredos[def.segredo]; this.marcar('segredo:' + def.segredo); const { total, achados } = this.segredos();
      const ef = [{ dizer: [['Segredo: ' + s.nome, s.texto]] }, { xp: 30, motivo: `Segredo ${achados.length} de ${total}` }];
      if (achados.length === total) ef.push({ insignia: this.m.insigniaSegredos });
      return ef;
    }

    /* ---------- desafios e máquinas ---------- */
    estadoDesafio(id) { return this.d.desafios[id] = this.d.desafios[id] || { escolhas: [], fim: false }; }
    respondeuDesafio(id) {
      const d = this.m.desafios[id], e = this.d.desafios[id], a = d.alternativas.find((x) => x.letra === e.escolhas[e.escolhas.length - 1]); this.mudou = true;
      this.responder(id, d.conteudo, a.letra, !!a.correta, a.dificuldade);
    }
    terminouDesafio(id) { if (this.d.desafios[id].primeira) this.ganharXp(50, 'Acerto na primeira tentativa'); }
    respondeuOrdem(id, rodada, ordem, certo) { this.responder(`${id}-${rodada + 1}`, this.m.sinteses[id].rodadas[rodada].conteudo, ordem.map((i) => i + 1).join('-'), certo); }
    // cada resposta é registrada na hora, com acerto ou erro
    responder(desafioId, conteudo, alternativa, acertou, dificuldade) {
      const r = { perfilId: this.perfil.id, missaoId: this.m.id, rodada: this.d.rodada, desafioId, conteudo, alternativa, acertou, dificuldade };
      this.enfileirar(() => iC.dados.registrarResposta(r));
    }
    // liga a máquina e devolve os efeitos; se falta algo, devolve a fala que explica por quê
    ligarMaquina(id) {
      const m = this.m.maquinas[id], it = this.d.itens, falta = Object.entries(m.entra).find(([k, n]) => (it[k] || 0) < n);
      if (falta) return [{ falar: m.faltando[falta[0]] }];
      Object.entries(m.entra).forEach(([k, n]) => { it[k] -= n; });
      Object.entries(m.sai).forEach(([k, n]) => { if (!this.m.itens[k].naoGuarda) it[k] = (it[k] || 0) + n; this.marcar('viu:' + k); });
      Object.entries(m.devolve || {}).forEach(([k, n]) => { it[k] -= n; });
      this.marcar(id); this.saida.som('maquina'); this.saida.mudou();
      return [{ esperar: 1.6 }, ...m.depois];
    }

    /* ---------- salvamento: fim de etapa, troca de cenário e saída do jogo ---------- */
    lerPosicao() { return null; } // trocada pelo jogo: devolve { pos, yaw } do personagem, ou null
    guardarPosicao() { Object.assign(this.d, this.lerPosicao()); }
    enfileirar(f) {
      this.fila = this.fila.then(f).then(() => this.avisarBloqueio(), (e) => { console.error(e); this.saida.aviso('Progresso não salvo', 'Algo deu errado ao salvar. Tente de novo mais tarde.', 'item'); });
    }
    gravar() {
      if (!this.d.iniciado) return;
      this.mudou = false; this.perfil.xp = this.xpTotal; const o = this.objetivo();
      this.enfileirar(iC.estado.preparar(this.perfil, this.m, this.d, o ? o.id : null));
    }
    salvar() { this.guardarPosicao(); this.gravar(); }
    avisarBloqueio() {
      if (iC.dados.persistente || this.avisouBloqueio) return;
      this.avisouBloqueio = true; this.saida.aviso('Salvamento bloqueado', 'Neste navegador, o progresso dura só até você fechar o jogo.', 'item');
    }
    async recomecar() { // apaga o progresso da missão ou, na praça, de todas
      const tudo = this.m.principal; this.mudou = false; await this.fila;
      for (const k of tudo ? Object.keys(iC.missoes) : [this.m.id]) {
        this.dados[k] = iC.estado.novo(); if (!iC.missoes[k].sala) this.dados[k].rodada = await iC.dados.recomecarMissao(this.perfil.id, k);
      }
      this.entrar(this.m.id); this.perfil.xp = this.xpTotal; if (tudo) this.perfil.ondeParou = null;
      await iC.dados.salvarPerfil(this.perfil);
    }
  }
  iC.Regras = Regras;
})(window.iChamps = window.iChamps || {});
