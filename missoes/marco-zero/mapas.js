/* Praça do Marco Zero: a sala principal do iChamps. Cada portal leva à sala de uma área da Biologia.
   Inspirada na praça do Recife, sem escala real. O mar fica a leste (z menor), como na praça de verdade.
   Para abrir uma área nova: em PORTAIS, troque "destino: null" pelo id da sala, dê um "nome" e carregue os arquivos dela no index.html. */
(function (iC) {
  'use strict';
  iC.missoes = iC.missoes || {};
  const M = iC.missoes['marco-zero'] = iC.missoes['marco-zero'] || {};

  M.tintas = {
    piso: '#CB937E', piso2: '#C28872', faixa: '#D9AB97', cais: '#B9AD9A', cais2: '#A2978A', rua: '#77757C', rua2: '#706E76', zebra: '#EFEDE6',
    arrecife: '#8A7462', arrecife2: '#6E6053', arrecife3: '#A08F7C', espuma: '#DDEBE2',
    branco: '#FFFDF5', janela: '#3F5673', janela2: '#5D7890', arco: '#2F3E50', porta: '#7A4A32', portaVermelha: '#8E2F2A', portaClara: '#B8722F',
    creme: '#F3E8C8', dourado: '#EDC44F', ocre: '#EBBB4E', ocre2: '#F0C865', marfim: '#E9DFC2', base: '#C9BC9F', baseAzul: '#4C6A70',
    ardosia: '#5F6670', ardosia2: '#555C66', bronze: '#8F7B66', bronze2: '#7F6C59', ouro: '#E8B42E', ouro2: '#DBA626',
    azul: '#8FC1E3', magenta: '#B0466F', lilas: '#A992D6', coral: '#EC7F5B', verde: '#67BFA3', cinza: '#B9B6AE', areia: '#E9D3AE', amarelo: '#F4C24E',
    vidroPreto: '#2C2A33', vidro: '#86A9A8', concreto: '#C9C4B6', torre: '#E6EBEE', torreVidro: '#5C8DB5',
    telha: '#D8703F', telha2: '#CB6335', zinco: '#A5A6A6', zinco2: '#98999A', armazem: '#E9E3D6', armazem2: '#D6CDBC', galpao: '#8E938F', galpao2: '#7D827F'
  };

  /* ---------- prédios ---------- */
  // u = ao longo da fachada, v = para dentro do prédio. "vira" diz para onde a fachada olha.
  const lugar = (o) => (u0, y0, v0, u1, y1, v1, cor) => {
    const p = (u, v) => (o.vira === 'mar' ? [o.x + u, o.z + v] : o.vira === 'direita' ? [o.x - v, o.z + u] : [o.x + v, o.z + u]);
    const a = p(u0, v0), b = p(u1, v1);
    return { peca: 'caixa', de: [Math.min(a[0], b[0]), y0, Math.min(a[1], b[1])], ate: [Math.max(a[0], b[0]), y1, Math.max(a[1], b[1])], cor };
  };
  // torre redonda com cúpula, no canto dos palacetes. forma: 'ponta' (ardósia), 'gomo' (bronze) ou 'mirante' (colunas e cúpula dourada)
  function torre(x, z, topo, cor, forma) {
    const disco = (y0, y1, rr, c) => ({ peca: 'arredondado', de: [x - rr, z - rr], ate: [x + rr, z + rr], raio: rr, y: [y0, y1], cor: c });
    const r = [disco(2, topo, 2, cor), disco(6, 6, 2, 'branco'), disco(topo, topo, 2, 'branco')];
    for (let y = 8; y < topo - 1; y += 4) [-1, 1].forEach((d) => r.push({ peca: 'caixa', de: [x + d, y, z - 2], ate: [x + d, y + 1, z - 2], cor: 'janela' }));
    [-1, 1].forEach((d) => r.push({ peca: 'caixa', de: [x + d, 3, z - 2], ate: [x + d, 4, z - 2], cor: 'arco' }));
    const c = forma === 'ponta' ? ['ardosia', 'ardosia2'] : forma === 'gomo' ? ['bronze', 'bronze2'] : ['ouro', 'ouro2'];
    if (forma === 'ponta') r.push(disco(topo + 1, topo + 2, 2, c), disco(topo + 3, topo + 3, 1, c), { peca: 'caixa', de: [x, topo + 4, z], ate: [x, topo + 5, z], cor: 'ardosia' });
    if (forma === 'gomo') r.push(disco(topo + 1, topo + 1, 2, 'arco'), disco(topo + 2, topo + 2, 2, c), disco(topo + 3, topo + 3, 1, c), { peca: 'caixa', de: [x, topo + 4, z], ate: [x, topo + 5, z], cor: 'bronze2' });
    if (forma === 'mirante') {
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => r.push({ peca: 'caixa', de: [x + a, topo + 1, z + b], ate: [x + a, topo + 3, z + b], cor: 'branco' }));
      r.push(disco(topo + 4, topo + 4, 2, 'branco'), disco(topo + 5, topo + 5, 2, c), disco(topo + 6, topo + 6, 1, c), { peca: 'caixa', de: [x, topo + 7, z], ate: [x, topo + 7, z], cor: 'ouro' });
    }
    return r;
  }
  // corpo de palacete histórico: arcos no térreo, andares de janelas, cornijas e platibanda
  function palacete(o) {
    const c = lugar(o), l = o.l, topo = 1 + o.a, r = [c(0, 2, 0, l - 1, topo, o.p - 1, o.cor), c(0, 2, 0, l - 1, 2, 0, o.base || 'base')];
    for (let u = 1; u < l - 1; u += 2) {
      r.push(c(u, 3, 0, u, 5, 0, 'arco'));
      for (let y = 8; y + 1 < topo; y += 4) r.push(c(u, y, 0, u, y + 1, 0, 'janela'), c(u, y - 1, 0, u, y - 1, 0, 'branco'));
    }
    r.push(c(0, 6, 0, l - 1, 6, 0, 'branco'), c(0, topo, 0, l - 1, topo, o.p - 1, 'branco'));
    for (let u = 0; u < l; u += 2) r.push(c(u, topo + 1, 0, u, topo + 1, 0, o.cor));
    return r;
  }
  const caixa = (x0, y0, z0, x1, y1, z1, cor) => ({ peca: 'caixa', de: [x0, y0, z0], ate: [x1, y1, z1], cor });
  // Associação Comercial: três cúpulas de ardósia, frontão dourado, porta vermelha
  const associacao = [
    ...palacete({ vira: 'mar', x: 40, z: 73, l: 17, p: 10, a: 11, cor: 'creme' }),
    caixa(45, 11, 73, 51, 11, 73, 'dourado'), caixa(44, 2, 73, 52, 5, 73, 'creme'), caixa(44, 7, 73, 52, 10, 73, 'dourado'),
    caixa(46, 2, 73, 50, 4, 73, 'portaVermelha'), caixa(47, 5, 73, 49, 5, 73, 'portaVermelha'), // porta em arco
    caixa(46, 7, 73, 50, 8, 73, 'janela2'), caixa(47, 9, 73, 49, 9, 73, 'janela2'), // janelão
    caixa(43, 6, 71, 53, 6, 72, 'branco'), caixa(45, 2, 72, 51, 2, 72, 'base'), // marquise e degrau
    caixa(44, 13, 73, 52, 13, 74, 'dourado'), caixa(45, 14, 73, 51, 14, 74, 'dourado'), caixa(47, 15, 73, 49, 15, 74, 'dourado'), caixa(48, 14, 73, 48, 14, 73, 'branco'),
    ...torre(42, 74, 14, 'creme', 'ponta'), ...torre(54, 74, 14, 'creme', 'ponta'), ...torre(54, 81, 14, 'creme', 'ponta')
  ];
  // Caixa Cultural: prédio amarelo com duas torres redondas ao lado da entrada
  const caixaCultural = [
    ...palacete({ vira: 'mar', x: 17, z: 73, l: 18, p: 10, a: 12, cor: 'ocre', base: 'baseAzul' }),
    ...torre(23, 74, 15, 'ocre2', 'gomo'), ...torre(29, 74, 15, 'ocre2', 'gomo'),
    caixa(25, 2, 72, 27, 5, 73, 'branco'), caixa(26, 2, 72, 26, 4, 72, 'portaClara'), caixa(25, 6, 72, 27, 6, 73, 'branco'), caixa(26, 8, 73, 26, 9, 73, 'janela')
  ];
  // prédio claro da esquina, com mirante de cúpula dourada
  const mirante = [
    ...palacete({ vira: 'mar', x: 66, z: 73, l: 9, p: 10, a: 13, cor: 'marfim' }),
    ...torre(70, 74, 16, 'marfim', 'mirante'), caixa(70, 2, 72, 70, 4, 72, 'portaClara'), caixa(69, 7, 71, 71, 7, 71, 'arco')
  ];
  // prédio redondo de vidro escuro
  const redondo = Array.from({ length: 17 }, (_, k) => ({ peca: 'arredondado', de: [84, 58], ate: [95, 69], raio: 5, y: [2 + k, 2 + k], cor: k === 16 ? 'concreto' : k % 3 === 2 ? 'vidro' : 'vidroPreto' }));
  // torres modernas ao longe
  const moderno = (x, l, z, a, cor, vidro) => Array.from({ length: a }, (_, k) => caixa(x, 2 + k, z, x + l - 1, 2 + k, 91, k % 3 === 1 ? vidro : cor));

  // sobrado estreito e colorido
  function sobrado(o) {
    const c = lugar(o), l = o.l, topo = 1 + o.a, r = [c(0, 2, 0, l - 1, topo, o.p - 1, o.cor), c(0, topo + 1, 0, l - 1, topo + 1, 0, 'branco'), c(1, topo + 2, 0, l - 2, topo + 2, 0, o.cor), c(0, topo + 1, 1, l - 1, topo + 1, o.p - 1, ['telha', 'telha2'])];
    for (let u = 1; u < l - 1; u += 2) { r.push(c(u, 2, 0, u, 3, 0, 'porta')); for (let y = 6; y < topo; y += 3) r.push(c(u, y, 0, u, y + 1, 0, 'janela')); }
    r.push(c(0, 5, 0, l - 1, 5, 0, 'branco')); return r;
  }
  // armazém do porto: galpão comprido, telhado de duas águas e portões
  function armazem(o) {
    const c = lugar(o), l = o.l, r = [c(0, 2, 0, l - 1, 6, o.p - 1, o.cores[0]), c(0, 2, 0, l - 1, 2, 0, o.cores[1])];
    for (let u = 0; u < l; u += 6) r.push(c(u, 2, 0, u, 6, 0, o.cores[1]));
    for (let k = 0; k * 2 < o.p; k++) r.push(c(0, 7 + k, k, l - 1, 7 + k, o.p - 1 - k, o.telhado));
    o.portoes.forEach((cor, i) => { const u = 2 + i * 6; if (u + 2 < l) r.push(c(u, 2, 0, u + 2, 4, 0, cor), c(u, 5, 0, u + 2, 5, 0, 'branco')); });
    return r;
  }

  const CX = 48, CZ = 49; // centro da rosa dos ventos

  M.mapas = {
    praca: {
      tamanho: [96, 34, 92], ceu: ['#2F8FDB', '#D6EEF6'], neblina: [70, 150], mar: { nivel: 1, cores: ['#4B8C84', '#589A90', '#7AB0A4'] },
      vista: { centro: [48, 5, 46], raio: 27, altura: 13 },
      // paredes invisíveis: ninguém cai no mar nem passa por trás dos prédios
      limites: [[0, 0, 0, 96, 60, 31.2], [0, 0, 0, 12, 60, 92], [84, 0, 0, 96, 60, 92], [0, 0, 82, 96, 60, 92]],
      construcao: [
        caixa(0, 0, 30, 95, 0, 91, 'cais2'), caixa(0, 1, 30, 95, 1, 91, 'piso'),
        { peca: 'salpicar', de: [0, 30], ate: [95, 91], nivel: 1, sobre: 'piso', cor: 'piso2', chance: 0.42 },
        ...[16, 24, 72, 80].map((x) => caixa(x, 1, 32, x, 1, 69, 'faixa')), ...[33, 68].map((z) => caixa(12, 1, z, 83, 1, z, 'faixa')),
        caixa(0, 1, 30, 95, 1, 31, ['cais', 'cais2']),
        // rua em volta da praça, com faixas de pedestre, e as duas ruas que chegam a ela
        caixa(0, 1, 70, 95, 1, 72, ['rua', 'rua2']), caixa(57, 1, 73, 65, 1, 91, ['rua', 'rua2']), caixa(35, 1, 73, 39, 1, 91, ['rua', 'rua2']),
        ...[34, 36, 38, 40, 58, 60, 62, 64].map((x) => caixa(x, 1, 70, x, 1, 72, 'zebra')),
        // fundo da praça, na ordem das fotos (de quem olha do mar: mirante, Associação Comercial, Caixa Cultural)
        ...mirante, ...associacao, ...caixaCultural,
        ...sobrado({ vira: 'mar', x: 12, z: 74, l: 5, p: 9, a: 11, cor: 'azul' }), ...sobrado({ vira: 'mar', x: 75, z: 74, l: 10, p: 9, a: 9, cor: 'cinza' }),
        ...sobrado({ vira: 'mar', x: 35, z: 84, l: 5, p: 4, a: 7, cor: 'areia' }),
        // fundo das ruas, para o mar não aparecer no fim delas
        ...sobrado({ vira: 'mar', x: 28, z: 88, l: 7, p: 4, a: 8, cor: 'lilas' }), ...sobrado({ vira: 'mar', x: 40, z: 88, l: 7, p: 4, a: 8, cor: 'coral' }), ...sobrado({ vira: 'mar', x: 47, z: 88, l: 9, p: 4, a: 9, cor: 'amarelo' }), ...sobrado({ vira: 'mar', x: 67, z: 88, l: 9, p: 4, a: 9, cor: 'magenta' }),
        ...moderno(56, 11, 88, 27, 'torre', 'torreVidro'), ...moderno(20, 8, 88, 23, 'concreto', 'janela2'),
        // lado norte (direita de quem olha do mar): casario colorido e armazém cinza
        ...armazem({ vira: 'direita', x: 11, z: 33, l: 20, p: 9, cores: ['galpao', 'galpao2'], telhado: ['zinco', 'zinco2'], portoes: ['arco', 'arco', 'arco'] }),
        ...sobrado({ vira: 'direita', x: 11, z: 53, l: 6, p: 9, a: 9, cor: 'coral' }), ...sobrado({ vira: 'direita', x: 11, z: 59, l: 5, p: 9, a: 10, cor: 'cinza' }), ...sobrado({ vira: 'direita', x: 11, z: 64, l: 5, p: 9, a: 10, cor: 'magenta' }), ...sobrado({ vira: 'direita', x: 11, z: 69, l: 6, p: 9, a: 11, cor: 'azul' }),
        // lado sul: armazém de telha laranja e o prédio redondo
        ...armazem({ vira: 'esquerda', x: 84, z: 33, l: 20, p: 9, cores: ['armazem', 'armazem2'], telhado: ['telha', 'telha2'], portoes: ['azul', 'amarelo', 'coral'] }),
        ...sobrado({ vira: 'esquerda', x: 84, z: 53, l: 5, p: 9, a: 10, cor: 'verde' }), // fecha a vista do mar entre o armazém e o prédio redondo
        ...redondo, ...sobrado({ vira: 'esquerda', x: 84, z: 70, l: 5, p: 9, a: 8, cor: 'areia' }),
        // arrecife do outro lado da água, com muro baixo e pedras soltas atrás
        caixa(0, 0, 2, 95, 0, 10, 'espuma'), caixa(0, 1, 3, 95, 1, 9, 'arrecife'),
        { peca: 'salpicar', de: [0, 3], ate: [95, 9], nivel: 1, sobre: 'arrecife', cor: 'arrecife2', chance: 0.4 },
        { peca: 'salpicar', de: [0, 3], ate: [95, 9], nivel: 1, sobre: 'arrecife', cor: 'arrecife3', chance: 0.55 },
        caixa(0, 2, 3, 95, 2, 3, ['arrecife2', 'arrecife3', null, 'arrecife', null]), caixa(0, 1, 9, 95, 1, 9, 'arrecife2'),
        caixa(57, 2, 5, 68, 2, 7, 'branco')
      ]
    }
  };

  /* ---------- portais: um para cada área da Biologia, em arco em volta da rosa dos ventos ---------- */
  const PORTAIS = [
    { id: 'bioenergetica', nome: 'Bioenergética', destino: 'bioenergetica', rotulo: 'Entrar na sala', angulo: -38, cor: '#F2913D', cor2: '#FFD23F', simbolo: 'raio' },
    { id: 'reservado1', destino: null, angulo: 38, cor: '#4FA04A', cor2: '#B8E07A', simbolo: 'interrogacao' },
    { id: 'reservado2', destino: null, angulo: -72, cor: '#B8475E', cor2: '#F6B8BE', simbolo: 'interrogacao' },
    { id: 'reservado3', destino: null, angulo: 72, cor: '#1F7E9A', cor2: '#7FD6E0', simbolo: 'interrogacao' }
  ];
  const portais = iC.portaisEmArco(M, { mapa: 'praca', centro: [CX, CZ], raio: 20.5 }, PORTAIS);

  const enfeite = (id, modelo, x, z, o) => Object.assign({ id, mapa: 'praca', modelo, pos: [x, 2, z] }, o);
  const coqueiro = (i, x, z) => enfeite('coq' + i, 'coqueiro', x, z, { giro: i * 1.7, solido: [0.6, 5, 0.6], sempre: true });
  const poste = (i, x, z) => enfeite('poste' + i, 'poste', x, z, { solido: [0.5, 5, 0.5] });
  const banco = (i, x, z, giro) => enfeite('banco' + i, 'banco', x, z, { giro, solido: giro ? [0.9, 0.8, 2.6] : [2.6, 0.8, 0.9] });
  const ler = (falar) => [{ rotulo: 'Ler', faz: [{ falar }] }];

  M.entidades = [
    ...portais,
    enfeite('rosa', 'rosaDosVentos', CX, CZ, { raio: 17, sempre: true }),
    enfeite('caju', 'caju', 51.5, 62.5, { giro: Math.PI + 0.5, etiqueta: 'Caju', alturaEtiqueta: 2.2, alcance: 3, acoes: [
      { se: { missao: ['energia-em-movimento', 'concluida'] }, rotulo: 'Conversar', faz: [{ falar: 'cajuConcluida' }] },
      { se: { missao: ['energia-em-movimento', 'comecada'] }, rotulo: 'Conversar', faz: [{ falar: 'cajuVolta' }] },
      { rotulo: 'Conversar', faz: [{ falar: 'cajuInicio' }] }] }),
    enfeite('passista', 'passista', 39.5, 66.5, { giro: Math.PI - 0.4, etiqueta: 'Passista', alturaEtiqueta: 3.5, solido: [0.7, 1.7, 0.7], alcance: 3, acoes: [{ rotulo: 'Conversar', faz: [{ falar: 'passista' }] }] }),
    enfeite('marco', 'marcoZero', CX, CZ, { alcance: 2.4, acoes: ler('marco') }),
    enfeite('barao', 'estatua', 21.5, 36.5, { giro: Math.PI + 0.7, solido: [2, 6, 2], alcance: 3, acoes: [{ rotulo: 'Olhar a estátua', faz: [{ falar: 'barao' }] }] }),
    enfeite('placaRosa', 'placa', 44, 64.5, { giro: Math.PI, acoes: ler('rosa') }),
    enfeite('placaMirante', 'placa', 52.5, 33, { giro: Math.PI, acoes: ler('mirante') }),
    enfeite('guardaCais', 'guardaCais', 12, 31, { comprimento: 72, sempre: true }),
    enfeite('sombrinhas', 'sombrinhas', 61.5, 74, { largura: 9, sempre: true }),
    // Parque das Esculturas, do outro lado da água
    enfeite('coluna', 'colunaDeCristal', 48.5, 6.5, { sempre: true }),
    ...[9, 17, 25, 74, 82, 90].map((x, i) => enfeite('prisma' + i, 'prisma', x, 6, { sempre: true })),
    enfeite('pinaculos', 'pinaculos', 63, 6.5, { pos: [63, 3, 6.5], sempre: true }),
    ...[[30, 0], [34, 1], [38.5, 2], [42.5, 0], [54, 1], [71, 2], [78, 0]].map(([x, tipo], i) => enfeite('esc' + i, 'escultura', x, 6.5, { tipo, giro: Math.PI, sempre: true })),
    // barquinhos a remo no cais, barco de passeio e veleiros
    ...[[22, '#C8452F', 1.5], [27, '#2F6FC4', 1.62], [62, '#C8452F', 1.5], [67.5, '#F2B632', 1.7], [73, '#2F6FC4', 1.5]].map(([x, cor, giro], i) => enfeite('bote' + i, 'bote', x, 28, { pos: [x, 1, 28], cor, giro, sempre: true })),
    enfeite('passeio', 'barcoDePasseio', 76, 24, { pos: [76, 1, 23], giro: Math.PI / 2, sempre: true }),
    ...[[31, 19, 0.3], [59, 16, -0.4], [14, 15, 0.8]].map(([x, z, giro], i) => enfeite('veleiro' + i, 'veleiro', x, z, { pos: [x, 1, z], giro, sempre: true })),
    poste(1, 26, 34), poste(2, 70, 34), poste(3, 26, 65), poste(4, 70, 65), poste(5, 42, 69), poste(6, 55, 69), poste(7, 15, 47), poste(8, 81, 47),
    ...[[18, 34.5], [15, 38], [18, 41], [15, 44.5], [15, 58], [78, 34.5], [81, 38], [78, 41], [81, 44.5], [81, 58]].map(([x, z], i) => coqueiro(i + 1, x, z)),
    ...[[59, 74.5], [64, 77.5], [59, 81], [56.5, 70.5], [37, 81]].map(([x, z], i) => enfeite('arvore' + i, 'arvore', x, z, { giro: i * 1.3, solido: [0.8, 5, 0.8], sempre: true })),
    banco(1, 19.5, 47, 1.5708), banco(2, 19.5, 53, 1.5708), banco(3, 76.5, 47, -1.5708), banco(4, 76.5, 53, -1.5708)
  ];
})(window.iChamps = window.iChamps || {});
