/* Janelas e painéis: falas, desafios, máquinas, cartões, mochila e avisos. */
(function (iC) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IC = {
    certo: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg>',
    erro: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v6M12 17v.01M12 3l10 18H2z"/></svg>',
    fechar: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  function embaralhar(l) {
    const a = l.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const ui = {
    aberta: false, aoAbrir() {}, aoFechar() {}, _aviso: null, _fila: [],
    _abrir(html, classe) {
      if (!this.aberta) { this.aberta = true; this.aoAbrir(); }
      const j = $('janela'); j.className = classe || ''; j.innerHTML = html; j.hidden = false;
      const f = j.querySelector('[data-foco]'); if (f) f.focus({ preventScroll: true });
      return j;
    },
    fechar() { const j = $('janela'); j.hidden = true; j.innerHTML = ''; this.aberta = false; this.aoFechar(); },

    // volta ao estado de quando a página abriu
    encerrar() {
      clearTimeout(this._aviso); this._aviso = null; this._fila = []; this.aberta = false; this.aoAbrir = this.aoFechar = () => {};
      const j = $('janela'), a = $('aviso'); if (j) { j.hidden = true; j.innerHTML = ''; } if (a) { a.className = ''; a.innerHTML = ''; }
    },

    // Falas curtas, uma por balão
    falar(falas, nomes, fim) {
      let i = 0;
      const mostrar = () => {
        const [quem, texto] = falas[i];
        iC.som.tocar('falar');
        const j = this._abrir(`<div class="fala" role="dialog" aria-label="Conversa"><p class="quem">${esc(nomes[quem] || quem)}</p><p class="texto">${esc(texto)}</p><button class="btn" data-foco>${i < falas.length - 1 ? 'Continuar' : 'Entendi'}</button><span class="conta">${i + 1}/${falas.length}</span></div>`, 'baixo');
        const avancar = (ev) => { if (ev) ev.stopPropagation(); if (++i < falas.length) mostrar(); else { this.fechar(); fim && fim(); } };
        j.querySelector('button').onclick = avancar;
      };
      mostrar();
    },

    // Desafio: 4 alternativas, 2 tentativas, um feedback para cada alternativa
    desafio(d, estado, quem, aoResponder, fim) {
      const ordem = embaralhar(d.alternativas), LETRA = ['A', 'B', 'C', 'D'];
      let marcada = null, travado = false;
      const j = this._abrir(`<div class="cartao desafio" role="dialog" aria-labelledby="d-tit"><div class="lado"><p class="quem">${esc(quem)}</p><h2 id="d-tit">${esc(d.titulo)}</h2><p class="enunciado">${esc(d.enunciado)}</p><div class="retorno" aria-live="polite"></div></div><div class="opcoes" role="radiogroup" aria-label="Alternativas"></div><div class="pe"><span class="tent"></span><button class="btn" id="d-ok" disabled>Responder</button></div></div>`, 'cheio');
      const ops = j.querySelector('.opcoes'), ret = j.querySelector('.retorno'), cartao = j.querySelector('.cartao'), ok = $('d-ok'), tent = j.querySelector('.tent');
      const contar = () => { const r = 2 - estado.escolhas.length; tent.textContent = estado.fim ? '' : r === 2 ? '2 tentativas' : 'Última tentativa'; };
      ordem.forEach((a, k) => {
        const b = document.createElement('button');
        b.className = 'opcao'; b.dataset.letra = a.letra; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
        b.innerHTML = `<span class="letra">${LETRA[k]}</span><span>${esc(a.texto)}</span>`;
        if (estado.escolhas.includes(a.letra)) { b.disabled = true; b.classList.add('errada'); }
        b.onclick = () => {
          if (travado) return;
          marcada = a; iC.som.tocar('clique'); ok.disabled = false; ret.innerHTML = ''; cartao.classList.remove('respondeu');
          ops.querySelectorAll('.opcao').forEach((o) => { const m = o === b; o.classList.toggle('marcada', m); o.setAttribute('aria-checked', m); });
        };
        ops.appendChild(b);
      });
      contar();
      const botao = (l) => ops.querySelector(`[data-letra="${l}"]`);
      ok.onclick = () => {
        if (travado) { this.fechar(); fim(estado); return; }
        if (!marcada) return;
        const a = marcada, b = botao(a.letra); marcada = null;
        estado.escolhas.push(a.letra); b.classList.remove('marcada'); b.setAttribute('aria-checked', 'false');
        const correta = d.alternativas.find((x) => x.correta);
        if (a.correta) {
          estado.fim = true; estado.acertou = true; estado.primeira = estado.escolhas.length === 1;
          b.classList.add('certa'); iC.som.tocar('certo');
          ret.innerHTML = `<div class="caixa certo">${IC.certo}<p>${esc(a.feedback)}</p></div>`;
        } else {
          b.classList.add('errada'); b.disabled = true; iC.som.tocar('errado');
          ret.innerHTML = `<div class="caixa erro">${IC.erro}<p>${esc(a.feedback)}</p></div>`;
          if (estado.escolhas.length >= 2) {
            estado.fim = true; estado.acertou = false; botao(correta.letra).classList.add('certa');
            ret.innerHTML += `<div class="caixa certo">${IC.certo}<p><strong>A resposta é: ${esc(correta.texto)}</strong><br>${esc(d.explicacao)}</p></div>`;
          }
        }
        contar();
        if (estado.fim) {
          travado = true; ops.querySelectorAll('.opcao').forEach((o) => { o.disabled = true; });
          ok.textContent = 'Seguir viagem'; ok.focus({ preventScroll: true });
        } else ok.disabled = true;
        cartao.classList.add('respondeu'); cartao.classList.toggle('terminou', estado.fim && !estado.acertou); cartao.scrollTop = 0;
        aoResponder(estado);
      };
    },

    // Máquina: mostra o que entra, o que falta e o que sai
    maquina(m, itens, tenho, aoLigar, fechar) {
      const linha = (lista, checar) => Object.entries(lista).map(([id, n]) => {
        const t = tenho[id] || 0, falta = checar && t < n;
        return `<li class="${falta ? 'falta' : ''}"><span class="ic">${iC.iconeItem(itens[id])}</span><span><strong>${n}</strong> ${esc(n > 1 ? itens[id].plural : itens[id].nome)}${checar ? `<small>${falta ? `você tem ${t}` : 'pronto'}</small>` : ''}</span></li>`;
      }).join('');
      const j = this._abrir(`<div class="cartao maquina" role="dialog" aria-labelledby="m-tit"><button class="x" aria-label="Fechar">${IC.fechar}</button><p class="quem">${esc(m.local)}</p><h2 id="m-tit">${esc(m.nome)}</h2><p>${esc(m.texto)}</p><div class="receita"><div><h3>Entra</h3><ul>${linha(m.entra, true)}</ul></div><span class="seta" aria-hidden="true"></span><div><h3>Sai</h3><ul>${linha(m.sai, false)}</ul></div></div><div class="pe"><span class="nota">${esc(m.nota || '')}</span><button class="btn" data-foco>${esc(m.botao)}</button></div></div>`, 'cheio');
      j.querySelector('.x').onclick = () => { this.fechar(); fechar && fechar(); };
      j.querySelector('.btn').onclick = () => { this.fechar(); aoLigar(); };
    },

    // Cartões em ordem: toque na sequência certa. Sem limite de tentativas.
    ordenar(s, aoResponder, fim) {
      let rodada = 0;
      const jogar = () => {
        const r = s.rodadas[rodada], cartas = embaralhar(r.cartoes.map((c, i) => ({ ...c, i })));
        if (cartas.every((c, i) => c.i === i)) cartas.reverse();
        let ordem = [];
        const j = this._abrir(`<div class="cartao ordenar" role="dialog" aria-labelledby="o-tit"><p class="quem">${esc(s.quem)}</p><h2 id="o-tit">${esc(r.titulo)}</h2><p class="instrucao">${esc(r.instrucao)}</p><div class="retorno" aria-live="polite"></div><div class="cartas"></div><div class="pe"><button class="btn claro" id="o-limpar">Limpar</button><button class="btn" id="o-ok" disabled>Conferir</button></div></div>`, 'cheio');
        const area = j.querySelector('.cartas'), ret = j.querySelector('.retorno'), ok = $('o-ok'), els = {};
        let feito = false;
        const pintar = () => { cartas.forEach((c) => { const p = ordem.indexOf(c.i); els[c.i].classList.toggle('posta', p >= 0); els[c.i].querySelector('.letra').textContent = p >= 0 ? p + 1 : ''; }); ok.disabled = !feito && ordem.length < cartas.length; };
        cartas.forEach((c) => {
          const b = document.createElement('button'); b.className = 'opcao'; b.dataset.i = c.i;
          b.innerHTML = `<span class="letra"></span><span>${esc(c.texto)}</span>`;
          b.onclick = () => { if (feito) return; iC.som.tocar('clique'); const p = ordem.indexOf(c.i); if (p >= 0) ordem = ordem.slice(0, p); else ordem.push(c.i); pintar(); };
          els[c.i] = b; area.appendChild(b);
        });
        $('o-limpar').onclick = () => { if (!feito) { ordem = []; pintar(); } };
        ok.onclick = () => {
          if (feito) { if (++rodada < s.rodadas.length) jogar(); else { this.fechar(); fim(); } return; }
          const erro = ordem.findIndex((v, i) => v !== i); aoResponder(rodada, ordem, erro < 0);
          if (erro < 0) {
            feito = true; iC.som.tocar('certo'); ret.innerHTML = `<div class="caixa certo">${IC.certo}<p>${esc(r.certo)}</p></div>`;
            Object.values(els).forEach((e) => { e.classList.add('certa'); e.disabled = true; }); $('o-limpar').hidden = true; ok.textContent = 'Continuar';
          } else {
            iC.som.tocar('errado'); ordem = ordem.slice(0, erro);
            const ini = erro === 0 ? 'O começo ainda não é esse.' : erro === 1 ? 'O 1º cartão está certo.' : `Os ${erro} primeiros cartões estão certos.`;
            ret.innerHTML = `<div class="caixa erro">${IC.erro}<p>${ini} Dica: ${esc(r.cartoes[erro].dica)}</p></div>`;
          }
          pintar(); const k = j.querySelector('.cartao'); k.classList.add('respondeu'); k.scrollTop = 0;
        };
      };
      jogar();
    },

    painel(html, acoes) {
      const j = this._abrir(`<div class="cartao" role="dialog">${html}</div>`, 'cheio');
      Object.entries(acoes || {}).forEach(([sel, f]) => { const e = j.querySelector(sel); if (e) e.onclick = f; });
      return j;
    },

    aviso(titulo, texto, tipo) { // avisos rápidos, em fila, sem parar o jogo
      this._fila.push([titulo, texto, tipo]); if (!this._aviso) this._proximo();
    },
    _proximo() {
      const a = this._fila.shift(), e = $('aviso');
      if (!a) { e.classList.remove('visivel'); this._aviso = null; return; }
      e.className = 'visivel ' + (a[2] || ''); e.innerHTML = `<strong>${esc(a[0])}</strong>${a[1] ? `<span>${esc(a[1])}</span>` : ''}`;
      this._aviso = setTimeout(() => this._proximo(), a[1] && a[1].length > 60 ? 4600 : 2600);
    },
    esc, IC, $
  };
  iC.ui = ui;
})(window.iChamps = window.iChamps || {});
