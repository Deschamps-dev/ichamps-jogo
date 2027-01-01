/* Carregador: lê o catálogo de lugares e traz os arquivos de cada um (textos em JSON, modelos e mapas) só quando precisa.
   Na versão em arquivo único, tudo já vem dentro da página, e nada é buscado na internet. */
(function (iC) {
  'use strict';
  const prontos = {}; // pedidos já feitos, para não repetir; o que falha é esquecido e pode ser tentado de novo
  const uma = (chave, f) => prontos[chave] = prontos[chave] || f().catch((e) => { delete prontos[chave]; throw e; });
  const embutido = (caminho) => document.querySelector(`script[data-arquivo="${caminho}"]`);

  async function lerJson(caminho) {
    const el = embutido(caminho); if (el) return JSON.parse(el.textContent);
    const r = await fetch(iC.carregador.base + caminho); if (!r.ok) throw new Error(`${caminho}: ${r.status}`);
    return r.json();
  }
  function rodar(caminho) {
    return new Promise((ok, erro) => {
      const el = embutido(caminho), s = document.createElement('script');
      if (el) { s.textContent = el.textContent; document.head.appendChild(s); s.remove(); return ok(); }
      s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); erro(new Error(caminho + ' não carregou')); };
      s.src = iC.carregador.base + caminho; document.head.appendChild(s);
    });
  }

  iC.missoes = {}; // id -> lugar (praça, sala ou missão)
  iC.carregador = {
    base: '', // pasta em que o jogo está, se não for a da página
    catalogo() {
      return uma('catalogo', async () => { for (const l of (await lerJson('missoes/catalogo.json')).lugares) iC.missoes[l.id] = l; });
    },
    // só os textos: bastam para mostrar conquistas
    textos(id) {
      return uma('textos:' + id, async () => {
        const m = iC.missoes[id]; for (const t of await Promise.all(m.textos.map((f) => lerJson(`missoes/${id}/${f}`)))) Object.assign(m, t);
        m.desafios = m.desafios || {}; return m;
      });
    },
    // tudo o que o lugar precisa para abrir
    lugar(id) {
      return uma('lugar:' + id, async () => {
        const m = iC.missoes[id]; await Promise.all([this.textos(id), ...m.cenario.map((f) => rodar(`missoes/${id}/${f}`))]); return m;
      });
    }
  };
})(window.iChamps = window.iChamps || {});
