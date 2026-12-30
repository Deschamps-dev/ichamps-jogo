/* Sala de Bioenergética: fica entre a praça e as missões desta área da Biologia. É um salão redondo com claraboia.
   Para abrir uma missão nova: em PORTAIS, troque "destino: null" pelo id da missão, carregue os arquivos dela no index.html
   e, nos textos dela, escreva area: 'bioenergetica'. */
(function (iC) {
  'use strict';
  iC.missoes = iC.missoes || {};
  const M = iC.missoes.bioenergetica = iC.missoes.bioenergetica || {};

  // Salão claro, em tons de areia; cada portal tem a própria cor na parede e no caminho do piso
  M.tintas = {
    piso: '#EADBBD', piso2: '#E2D0AE', centro: '#FFF6E1', ouro: '#EDC04F', ouro2: '#E3B23F',
    parede: '#F6EBD3', parede2: '#F0E2C5', rodape: '#C9A77C', coluna: '#FFFBF0', janela: '#9AD3EE', janela2: '#B4E0F3', teto: '#C98F5C', teto2: '#BD8250',
    energia: '#F2913D', fotossintese: '#6DB65F', fermentacao: '#C9637A', quimiossintese: '#3C97B0', praca: '#8C7BE8'
  };

  const PORTAIS = [
    { id: 'energia', nome: 'Energia em movimento', destino: 'energia-em-movimento', angulo: -22, cor: '#F2913D', cor2: '#FFD23F', simbolo: 'mitocondria' },
    { id: 'fotossintese', nome: 'Fotossíntese', destino: null, angulo: 22, cor: '#4FA04A', cor2: '#B8E07A', simbolo: 'folha' },
    { id: 'fermentacao', nome: 'Fermentação', destino: null, angulo: -66, cor: '#B8475E', cor2: '#F6B8BE', simbolo: 'pote' },
    { id: 'quimiossintese', nome: 'Quimiossíntese', destino: null, angulo: 66, cor: '#1F7E9A', cor2: '#7FD6E0', simbolo: 'chamine' },
    { id: 'praca', nome: 'Marco Zero', destino: 'marco-zero', rotulo: 'Voltar ao Marco Zero', angulo: 180, cor: '#3815E8', cor2: '#3EFFB6', simbolo: 'rosa' }
  ];

  /* ---------- construção ---------- */
  const C = 24, PAREDE = 18.6, FORA = 20.6, VAO = 14.6, TOPO = 12; // centro, raios da parede e da claraboia, altura do teto
  const coluna = (x, y0, y1, z, cor) => ({ peca: 'caixa', de: [x, y0, z], ate: [x, y1, z], cor });
  function salao() {
    const r = [];
    for (let z = 0; z < 48; z++) for (let x = 0; x < 48; x++) {
      const dx = x + 0.5 - C, dz = z + 0.5 - C, d = Math.hypot(dx, dz); if (d >= FORA) continue;
      const g = Math.atan2(dx, -dz) * 180 / Math.PI;
      let p = null, gp = 999; for (const q of PORTAIS) { const k = Math.abs((g - q.angulo + 540) % 360 - 180); if (k < gp) { gp = k; p = q; } }
      const lado = d * Math.sin(Math.min(gp, 90) * Math.PI / 180); // distância até o eixo do portal mais próximo
      // piso: centro claro, anel dourado e um caminho até cada portal
      r.push(coluna(x, 0, 0, z, 'piso2'), coluna(x, 1, 1, z, d < 4 ? 'centro' : d < 5 ? ['ouro', 'ouro2'] : d < 16.5 && lado < 1.05 ? p.id : mancha(x, z) ? 'piso' : 'piso2'));
      if (d >= PAREDE) {
        r.push(coluna(x, 2, TOPO - 1, z, ['parede', 'parede2']), coluna(x, 2, 2, z, 'rodape'), coluna(x, 10, 10, z, 'coluna'));
        if (gp < 11) r.push(coluna(x, 2, 9, z, p.id)); else if (gp < 14) r.push(coluna(x, 2, 9, z, 'coluna'));
        else if (Math.floor((g + 360) / 6) % 2) r.push(coluna(x, 5, 8, z, ['janela', 'janela2']));
      }
      if (d >= VAO) r.push(coluna(x, TOPO, TOPO, z, d < VAO + 1 ? ['ouro', 'ouro2'] : ['teto', 'teto2']));
    }
    return r;
  }
  const mancha = (x, z) => ((x * 7 + z * 13 + x * z * 3) % 5) > 1; // manchas do piso, sempre iguais

  M.mapas = {
    sala: {
      tamanho: [48, 14, 48], ceu: ['#4FA8E0', '#E3F3F7'], neblina: [50, 110],
      vista: { centro: [C, 4.5, C], raio: 12.5, altura: 7 },
      construcao: salao()
    }
  };

  const no = (id, modelo, x, z, o) => Object.assign({ id, mapa: 'sala', modelo, pos: [x, 2, z] }, o);
  const emVolta = (g, d) => [C + Math.sin(g * Math.PI / 180) * d, C - Math.cos(g * Math.PI / 180) * d];
  const missao = 'energia-em-movimento';

  M.entidades = [
    ...iC.portaisEmArco(M, { mapa: 'sala', centro: [C, C], raio: 15 }, PORTAIS),
    no('atp', 'esculturaAtp', C, C, { solido: [2.4, 5, 2.4], sempre: true }),
    no('placaAtp', 'placa', 26.6, 26.8, { giro: Math.PI, acoes: [{ rotulo: 'Ler', faz: [{ falar: 'atp' }] }] }),
    no('caju', 'caju', 20.4, 27.6, { giro: Math.PI - 0.5, etiqueta: 'Caju', alturaEtiqueta: 2.2, alcance: 3, acoes: [
      { se: { missao: [missao, 'concluida'] }, rotulo: 'Conversar', faz: [{ falar: 'cajuConcluida' }] },
      { se: { missao: [missao, 'comecada'] }, rotulo: 'Conversar', faz: [{ falar: 'cajuVolta' }] },
      { rotulo: 'Conversar', faz: [{ falar: 'cajuInicio' }] }] }),
    ...[0, -44, 44, -105, 105].map((g, i) => { const [x, z] = emVolta(g, 16.6); return no('planta' + i, 'coqueiro', x, z, { giro: i * 1.7, solido: [0.6, 5, 0.6], sempre: true }); }),
    ...[-130, 130].map((g, i) => { const [x, z] = emVolta(g, 16); return no('banco' + i, 'banco', x, z, { giro: Math.PI - g * Math.PI / 180, solido: [2, 0.8, 2] }); })
  ];
})(window.iChamps = window.iChamps || {});
