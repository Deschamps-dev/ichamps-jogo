/* Estado do estudante em uma missão: o que o jogo usa enquanto roda e como isso vira linhas na camada de dados. */
(function (iC) {
  'use strict';
  const SEG = 'segredo:', agora = () => new Date().toISOString();
  const novo = () => ({ iniciado: false, mapa: null, pos: null, yaw: 0, itens: {}, marcas: {}, desafios: {}, xp: 0, insignias: [], rodada: 1, concluidaEm: null });

  iC.estado = {
    novo,
    async carregar(perfil, m) {
      const d = novo(), D = iC.dados;
      if (m.sala) { d.iniciado = !!perfil.ondeParou; return d; } // a praça e as salas não têm progresso próprio
      const p = await D.carregarProgresso(perfil.id, m.id); if (!p) return d;
      d.rodada = p.rodada; if (p.status === 'nova') return d;
      Object.assign(d, { iniciado: true, xp: p.xp, concluidaEm: p.concluidaEm }, p.estado);
      for (const i of await D.carregarItens(perfil.id, m.id)) if (i.tipo === 'segredo') d.marcas[SEG + i.itemId] = true; else d.itens[i.itemId] = i.quantidade;
      const pre = m.id + '/'; d.insignias = (await D.listarInsignias(perfil.id)).filter((i) => i.insigniaId.startsWith(pre)).map((i) => i.insigniaId.slice(pre.length));
      return d;
    },
    // fotografa o estado na hora em que é chamada; devolve a função que grava
    preparar(perfil, m, d, etapa) {
      if (d.marcas.concluida && !d.concluidaEm) d.concluidaEm = agora();
      const pf = { ...perfil }, foto = JSON.parse(JSON.stringify(d));
      return async () => {
        if (!m.sala && foto.iniciado) {
          const marcas = {}, itens = Object.entries(foto.itens).map(([itemId, quantidade]) => ({ itemId, tipo: 'item', quantidade }));
          for (const k of Object.keys(foto.marcas)) if (k.startsWith(SEG)) itens.push({ itemId: k.slice(SEG.length), tipo: 'segredo', quantidade: 1 }); else marcas[k] = true;
          await iC.dados.salvarItens(pf.id, m.id, itens);
          for (const k of foto.insignias) await iC.dados.concederInsignia(pf.id, m.id + '/' + k);
          await iC.dados.salvarProgresso({ perfilId: pf.id, missaoId: m.id, etapa, status: foto.marcas.concluida ? 'concluida' : 'em_andamento', concluidaEm: foto.concluidaEm, xp: foto.xp, rodada: foto.rodada,
            estado: { mapa: foto.mapa, pos: foto.pos, yaw: foto.yaw, marcas, desafios: foto.desafios } });
        }
        await iC.dados.salvarPerfil(pf);
      };
    },
    // traz o progresso do primeiro protótipo para o perfil, se a missão ainda não começou nele
    async importarAntigo(perfil, missoes) {
      for (const m of missoes) {
        if (m.sala || await iC.dados.carregarProgresso(perfil.id, m.id)) continue;
        const v = await iC.dados.lerVersaoAntiga(m.id); if (!v || !v.iniciado) continue;
        await iC.carregador.textos(m.id); await iC.dados.marcarImportada(m.id); // só marca depois de ter o que precisa para aproveitar
        const d = novo(); for (const k of ['iniciado', 'mapa', 'pos', 'yaw', 'itens', 'marcas', 'desafios', 'xp', 'insignias']) d[k] = v[k];
        for (const k of d.insignias) await iC.dados.concederInsignia(perfil.id, m.id + '/' + k, null); // data desconhecida
        perfil.xp += d.xp; // abre na praça, com a missão pronta para continuar
        const o = m.objetivos.find((x) => !x.quando || iC.valeMarcas(x.quando, d)); await this.preparar(perfil, m, d, o ? o.id : null)();
      }
    }
  };
  // condições escritas nos dados que dependem só do estado da missão
  iC.valeMarcas = (c, d) => !(c.marcas && !c.marcas.every((k) => d.marcas[k])) && !(c.sem && c.sem.some((k) => d.marcas[k]))
    && !(c.itens && !Object.entries(c.itens).every(([k, n]) => (d.itens[k] || 0) >= n)) && !(c.faltaItem && !Object.entries(c.faltaItem).every(([k, n]) => (d.itens[k] || 0) < n));

  const POR_NIVEL = 100;
  iC.nivel = (xp) => ({ n: 1 + Math.floor(xp / POR_NIVEL), parte: (xp % POR_NIVEL) / POR_NIVEL });
})(window.iChamps = window.iChamps || {});
