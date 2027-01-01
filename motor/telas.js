/* Telas: painel de jogo, tela inicial e menus. Só mostram o estado das regras e repassam os toques ao jogo.
   No React, cada função daqui vira um componente. */
(function (iC) {
  'use strict';
  const ui = iC.ui, $ = ui.$, esc = ui.esc;
  const listaInsignias = (m, d) => `<ul class="insignias">${Object.entries(m.insignias).map(([k, i]) => `<li class="${d.insignias.includes(k) ? 'tem' : ''}"><i></i><span><strong>${esc(i.nome)}</strong>${esc(i.texto)}</span></li>`).join('')}</ul>`;
  const BOTOES = ['b-mochila', 'b-menu', 'i-jogar', 'i-recomecar', 'i-perfil'];

  class Telas {
    constructor(jogo) {
      this.jogo = jogo; $('b-mochila').onclick = () => this.mochila(); $('b-menu').onclick = () => this.pausa();
      document.body.classList.toggle('mede', jogo.op.fps);
    }
    encerrar() {
      BOTOES.forEach((id) => { const b = $(id); if (b) b.onclick = null; }); ui.encerrar();
      document.body.classList.remove('jogando', 'com-janela', 'mede', 'toque', 'em-pe'); this.viagem(false); this.seta(null);
    }

    /* ---------- durante o jogo ---------- */
    painel() {
      const g = this.jogo.regras, o = this.jogo.obj, n = iC.nivel(g.xpTotal), q = g.m.destaque; // destaque: item com contador próprio
      $('objetivo-texto').textContent = o ? o.texto : '';
      $('nivel').textContent = 'Nível ' + n.n; $('xp-barra').style.width = n.parte * 100 + '%';
      $('atp-caixa').hidden = !q || !g.d.marcas['viu:' + q.item]; if (q) { $('atp').textContent = g.d.itens[q.item] || 0; $('atp-nome').textContent = q.nome; }
      $('itens').innerHTML = Object.entries(g.d.itens).filter(([k, v]) => v > 0 && !(q && k === q.item)).map(([k, v]) => `<span title="${esc(g.m.itens[k].nome)}">${iC.iconeItem(g.m.itens[k])}<b>${v}</b></span>`).join('');
      this.botaoInteragir(null);
    }
    botaoInteragir(rotulo) { $('b-interagir').classList.toggle('visivel', !!rotulo); if (rotulo) $('interagir-texto').textContent = rotulo; }
    seta(p) { const s = $('seta'); s.hidden = !p || ui.aberta; if (p) s.style.transform = `translate(${p.x - 20}px,${p.y - 20}px) rotate(${p.giro}rad)`; }
    viagem(sim, demora) { $('viagem').classList.toggle('ativa', sim); $('demora').hidden = !demora; }
    quadros(n) { if (this.jogo.op.fps) $('fps').textContent = n + ' quadros/s'; }
    emPe(sim) { document.body.classList.toggle('em-pe', sim); }

    /* ---------- tela inicial ---------- */
    inicial() {
      const jogo = this.jogo, { m, d, perfil, podeRecomecar } = jogo.regras;
      $('inicio').hidden = false; document.body.classList.remove('jogando');
      $('i-missao').textContent = (m.sala ? '' : 'Missão: ') + m.titulo; $('i-resumo').textContent = m.resumo; $('i-aviso').textContent = m.aviso;
      $('i-jogar').textContent = d.iniciado ? 'Continuar' : 'Jogar'; $('i-jogar').onclick = () => jogo.comecar();
      $('i-recomecar').hidden = !d.iniciado || !podeRecomecar; $('i-recomecar').onclick = () => this.recomeco();
      $('i-perfil-nome').textContent = `${perfil.apelido}, ${perfil.turma}`; $('i-perfil').onclick = () => this.perfis();
    }
    jogando() { $('inicio').hidden = true; document.body.classList.add('jogando'); }
    comoJogar() {
      ui.painel(`<h2>Como jogar</h2><ul class="lista so-toque"><li><b>Andar:</b> direcional à esquerda.</li><li><b>Olhar em volta:</b> arraste o dedo no lado direito da tela.</li><li><b>Pular e interagir:</b> botões grandes à direita.</li></ul><ul class="lista so-teclado"><li><b>Andar:</b> W A S D ou setas.</li><li><b>Olhar em volta:</b> clique na tela e mova o mouse. Esc solta o mouse.</li><li><b>Pular:</b> espaço. <b>Interagir:</b> E. <b>Mochila:</b> I.</li></ul><p>A luz amarela mostra o próximo objetivo.</p><div class="pe"><button class="btn" data-foco>Começar</button></div>`, { '.btn': () => ui.fechar() });
    }
    // perfis fictícios; na migração, esta tela dá lugar ao login
    async perfis() {
      const jogo = this.jogo, g = jogo.regras, l = await iC.dados.listarPerfis();
      ui.painel(`<button class="x" aria-label="Fechar">${ui.IC.fechar}</button><h2>Perfis de teste</h2><p>São estudantes fictícios. Cada um tem o próprio progresso neste aparelho.</p><div class="perfis">${l.map((p, i) => `<button class="opcao${p.id === g.perfil.id ? ' marcada' : ''}" id="pf-${i}"><span class="letra">${i + 1}</span><span><strong>${esc(p.apelido)}</strong><br>${esc(p.turma)}, ${p.id === g.perfil.id ? g.xpTotal : p.xp} XP${p.id === g.perfil.id ? ' (em uso)' : ''}</span></button>`).join('')}</div>`,
        Object.assign({ '.x': () => ui.fechar() }, ...l.map((p, i) => ({ ['#pf-' + i]: () => jogo.trocarPerfil(p.id) }))));
    }
    recomeco() {
      const jogo = this.jogo, tudo = jogo.regras.m.principal;
      ui.painel(`<h2>${tudo ? 'Recomeçar o iChamps?' : 'Recomeçar a missão?'}</h2><p>${tudo ? 'O progresso deste perfil em todas as missões será apagado' : 'Seu progresso nesta missão será apagado'}: itens, XP, insígnias e segredos. As respostas já dadas aos desafios continuam registradas.</p><div class="pe"><button class="btn claro" data-foco>Voltar</button><button class="btn perigo">Apagar e recomeçar</button></div>`, {
        '.claro': () => ui.fechar(),
        '.perigo': () => jogo.recomecar()
      });
    }

    /* ---------- mochila, pausa e fim ---------- */
    async mochila() {
      if (this.jogo.ocupado) return;
      const g = this.jogo.regras; if (g.m.sala) return this.conquistas();
      const it = Object.entries(g.m.itens).filter(([k]) => g.d.itens[k] > 0);
      const seg = g.segredos();
      ui.painel(`<button class="x" aria-label="Fechar">${ui.IC.fechar}</button><h2>Mochila</h2>${it.length ? `<ul class="itens-lista">${it.map(([k, i]) => `<li><span class="ic">${iC.iconeItem(i)}</span><span><strong>${g.d.itens[k]} ${esc(g.d.itens[k] > 1 ? i.plural : i.nome)}${i.formula ? ` <em>${esc(i.formula)}</em>` : ''}</strong>${esc(i.descricao)}</span></li>`).join('')}</ul>` : '<p>Ainda vazia. Explore e pegue o que encontrar.</p>'}<h3>Insígnias</h3>${listaInsignias(g.m, g.d)}<h3>Segredos: ${seg.achados.length} de ${seg.total}</h3>${seg.achados.length ? `<ul class="lista">${seg.achados.map((k) => g.m.segredos[k]).map((s) => `<li><b>${esc(s.nome)}:</b> ${esc(s.texto)}</li>`).join('')}</ul>` : '<p>Procure anéis girando fora do caminho principal.</p>'}`, { '.x': () => ui.fechar() });
    }
    async conquistas() { // na praça e nas salas, a mochila mostra as conquistas de todas as missões
      const g = this.jogo.regras;
      try { await Promise.all(Object.values(iC.missoes).filter((m) => !m.sala).map((m) => iC.carregador.textos(m.id))); } catch (e) { return ui.aviso('Sem conexão', 'Não deu para abrir suas conquistas agora. Tente de novo.', 'item'); }
      if (this.jogo.encerrado || this.jogo.ocupado || ui.aberta) return;
      const partes = Object.values(iC.missoes).filter((m) => !m.sala).map((m) => {
        const d = g.dados[m.id], seg = g.segredos(m, d), sit = { nova: 'ainda não começou', comecada: 'em andamento', concluida: 'concluída' }[g.situacao[m.id]];
        return `<h3>${esc(m.titulo)}: ${sit}</h3><p>${d.xp} XP e ${seg.achados.length} de ${seg.total} segredos</p>${listaInsignias(m, d)}`;
      });
      ui.painel(`<button class="x" aria-label="Fechar">${ui.IC.fechar}</button><h2>Suas conquistas</h2><p>Nível ${iC.nivel(g.xpTotal).n}, com ${g.xpTotal} XP somando todas as missões.</p>${partes.join('')}`, { '.x': () => ui.fechar() });
    }
    pausa() {
      const jogo = this.jogo, g = jogo.regras; if (jogo.ocupado) return;
      const liga = (v) => (v ? 'ligado' : 'desligado'), area = iC.missoes[g.m.area];
      ui.painel(`<button class="x" aria-label="Fechar">${ui.IC.fechar}</button><h2>Pausa</h2><p>${esc(g.m.aviso)}</p><p>${iC.dados.persistente ? 'O progresso fica salvo só neste aparelho.' : 'Este navegador está bloqueando o salvamento: o progresso dura só até você fechar o jogo.'}</p><div class="botoes"><button class="btn" id="n-voltar" data-foco>Voltar ao jogo</button>${area ? `<button class="btn claro" id="n-area">${esc(area.rotuloVolta)}</button>` : ''}${g.m.principal ? '' : `<button class="btn claro" id="n-praca">${esc(iC.missoes[jogo.principal].rotuloVolta)}</button>`}<button class="btn claro" id="n-som">Som: ${liga(jogo.op.som)}</button><button class="btn claro" id="n-qual">Qualidade gráfica: ${jogo.cena.reduzida ? 'reduzida' : 'normal'}</button><button class="btn claro" id="n-fps">Medidor de quadros: ${liga(jogo.op.fps)}</button><button class="btn claro" id="n-perfil">Trocar perfil</button>${g.podeRecomecar ? '<button class="btn claro" id="n-rec">Recomeçar</button>' : ''}</div>`, {
        '.x': () => ui.fechar(), '#n-voltar': () => ui.fechar(),
        '#n-area': () => { ui.fechar(); jogo.executar([{ missao: g.m.area }]); },
        '#n-praca': () => { ui.fechar(); jogo.executar([{ missao: jogo.principal }]); },
        '#n-som': () => { jogo.op.som = iC.som.ligado = !jogo.op.som; iC.dados.salvarOpcoes(jogo.op); this.pausa(); },
        '#n-qual': () => { jogo.mudarQualidade(); this.pausa(); },
        '#n-fps': () => { jogo.op.fps = !jogo.op.fps; iC.dados.salvarOpcoes(jogo.op); document.body.classList.toggle('mede', jogo.op.fps); this.pausa(); },
        '#n-perfil': () => this.perfis(),
        '#n-rec': () => this.recomeco()
      });
    }
    final(segue) {
      const jogo = this.jogo, g = jogo.regras;
      const ds = Object.values(g.d.desafios), seg = g.segredos(), f = g.m.final, volta = g.m.area || jogo.principal;
      iC.som.tocar('premio');
      ui.painel(`<h2 class="faixa">Missão concluída</h2><div class="numeros">${f ? `<div><b>${g.d.itens[f.item] || 0}</b>${esc(f.rotulo)}</div>` : ''}<div><b>${iC.nivel(g.xpTotal).n}</b>nível, com ${g.xpTotal} XP</div><div><b>${ds.filter((x) => x.primeira).length} de ${ds.length}</b>desafios certos de primeira</div><div><b>${seg.achados.length} de ${seg.total}</b>segredos encontrados</div></div><p>${esc(g.m.notaFinal)}</p><p>${g.d.insignias.length} ${g.d.insignias.length === 1 ? 'insígnia conquistada' : 'insígnias conquistadas'}: ${g.d.insignias.map((k) => esc(g.m.insignias[k].nome)).join(', ')}.</p><div class="pe"><button class="btn" data-foco>Continuar explorando</button><button class="btn claro">${esc(iC.missoes[volta].rotuloVolta)}</button></div>`, { '.btn': () => { ui.fechar(); segue(); }, '.claro': () => { ui.fechar(); jogo.executar([{ missao: volta }]); } });
    }
  }
  iC.Telas = Telas;
})(window.iChamps = window.iChamps || {});
