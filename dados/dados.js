/* Camada de dados: o único arquivo que acessa o armazenamento.
   Na migração, só o miolo destas funções muda (de armazenamento local para banco de dados); nomes, parâmetros e respostas ficam.
   Cada "tabela" é uma lista de linhas simples, como será no PostgreSQL. Se o navegador bloquear o armazenamento, tudo segue em memória. */
(function (iC) {
  'use strict';
  const PREFIXO = 'ichamps.v2.', ANTIGO = 'ichamps.v1.';
  const memoria = {};
  const copia = (v) => JSON.parse(JSON.stringify(v));
  let persistente = true; // vira false na primeira falha e assim fica até a página ser recarregada

  function ler(tabela, padrao) {
    if (persistente) {
      try {
        const t = localStorage.getItem(PREFIXO + tabela);
        if (t) { try { memoria[tabela] = JSON.parse(t); } catch (e) { /* conteúdo estragado: vale o que está em memória */ } }
      } catch (e) { persistente = false; }
    }
    return copia(memoria[tabela] === undefined ? padrao : memoria[tabela]);
  }
  function gravar(tabela, valor) {
    memoria[tabela] = copia(valor);
    if (!persistente) return;
    try { localStorage.setItem(PREFIXO + tabela, JSON.stringify(valor)); } catch (e) { persistente = false; }
  }
  // troca a linha que tem as mesmas chaves ou acrescenta uma nova
  function guardarLinha(tabela, chaves, linha) {
    const l = ler(tabela, []), i = l.findIndex((x) => chaves.every((k) => x[k] === linha[k]));
    if (i < 0) l.push(linha); else l[i] = linha;
    gravar(tabela, l);
  }
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  iC.dados = {
    // false quando o navegador bloqueia o armazenamento: o progresso dura só até fechar o jogo
    get persistente() { return persistente; },

    async iniciar(perfisIniciais) {
      gravar('teste', 1); // descobre logo se dá para gravar
      if (!ler('perfis', []).length) gravar('perfis', perfisIniciais);
    },

    /* perfil: id, apelido, turma, aparencia, xp, ondeParou */
    async listarPerfis() { return ler('perfis', []); },
    async carregarPerfil(id) { return ler('perfis', []).find((p) => p.id === id) || null; },
    async salvarPerfil(perfil) { guardarLinha('perfis', ['id'], perfil); },
    async perfilAtivo() { const l = ler('perfis', []), id = ler('ativo', null); return l.find((p) => p.id === id) || l[0]; },
    async ativarPerfil(id) { gravar('ativo', id); },

    /* progresso: perfilId, missaoId, etapa, status, concluidaEm, xp, rodada, estado */
    async carregarProgresso(perfilId, missaoId) { return ler('progresso', []).find((p) => p.perfilId === perfilId && p.missaoId === missaoId) || null; },
    async salvarProgresso(progresso) { guardarLinha('progresso', ['perfilId', 'missaoId'], progresso); },

    /* itens: perfilId, missaoId, itemId, tipo ("item" ou "segredo"), quantidade */
    async carregarItens(perfilId, missaoId) { return ler('itens', []).filter((i) => i.perfilId === perfilId && i.missaoId === missaoId); },
    async salvarItens(perfilId, missaoId, lista) {
      const outros = ler('itens', []).filter((i) => i.perfilId !== perfilId || i.missaoId !== missaoId);
      gravar('itens', outros.concat(lista.map((i) => ({ perfilId, missaoId, itemId: i.itemId, tipo: i.tipo, quantidade: i.quantidade }))));
    },

    /* insignias: perfilId, insigniaId ("missao/insignia"), data */
    async listarInsignias(perfilId) { return ler('insignias', []).filter((i) => i.perfilId === perfilId); },
    async concederInsignia(perfilId, insigniaId, data) {
      const l = ler('insignias', []);
      if (l.some((i) => i.perfilId === perfilId && i.insigniaId === insigniaId)) return;
      l.push({ perfilId, insigniaId, data: data === undefined ? new Date().toISOString() : data }); gravar('insignias', l);
    },

    /* respostas: id, perfilId, missaoId, rodada, desafioId, conteudo, alternativa, acertou, dificuldade, tentativa, data.
       Só acrescenta: nenhuma resposta é alterada ou apagada, nem ao recomeçar. */
    async registrarResposta(r) {
      const l = ler('respostas', []);
      const tentativa = 1 + l.filter((x) => ['perfilId', 'missaoId', 'rodada', 'desafioId'].every((k) => x[k] === r[k])).length;
      const linha = { id: novoId(), perfilId: r.perfilId, missaoId: r.missaoId, rodada: r.rodada, desafioId: r.desafioId, conteudo: r.conteudo, alternativa: r.alternativa, acertou: r.acertou, dificuldade: r.dificuldade || null, tentativa, data: new Date().toISOString() };
      l.push(linha); gravar('respostas', l); return linha;
    },
    async listarRespostas(perfilId) { return ler('respostas', []).filter((r) => r.perfilId === perfilId); },

    // zera progresso, itens e insígnias de uma missão; as respostas ficam, e a próxima rodada ganha outro número
    async recomecarMissao(perfilId, missaoId) {
      const p = ler('progresso', []).find((x) => x.perfilId === perfilId && x.missaoId === missaoId), rodada = p ? p.rodada + 1 : 1;
      if (p) guardarLinha('progresso', ['perfilId', 'missaoId'], { perfilId, missaoId, etapa: null, status: 'nova', concluidaEm: null, xp: 0, rodada, estado: null });
      await this.salvarItens(perfilId, missaoId, []);
      gravar('insignias', ler('insignias', []).filter((i) => i.perfilId !== perfilId || !i.insigniaId.startsWith(missaoId + '/')));
      return rodada;
    },

    /* opções do aparelho (som, qualidade gráfica, medidor), iguais para todos os perfis */
    async carregarOpcoes() { return ler('opcoes', {}); },
    async salvarOpcoes(o) { gravar('opcoes', o); },

    // progresso do primeiro protótipo, entregue uma única vez; o original não é apagado
    async retirarVersaoAntiga(missaoId) {
      const feitas = ler('importadas', []); if (feitas.includes(missaoId) || !persistente) return null;
      try {
        const d = JSON.parse(localStorage.getItem(ANTIGO + missaoId)); if (!d || d.versao !== 1) return null;
        gravar('importadas', feitas.concat(missaoId)); return d;
      } catch (e) { return null; }
    }
  };
})(window.iChamps = window.iChamps || {});
