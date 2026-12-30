/* Mapas da missão "Energia em movimento": cenário em blocos e tudo o que está nele.
   Posições: [x, y, z]. O chão fica em y = 2. Cada número vale um bloco. */
(function (iC) {
  'use strict';
  iC.missoes = iC.missoes || {};
  const M = iC.missoes['energia-em-movimento'] = iC.missoes['energia-em-movimento'] || {};

  // Uma família de cores por lugar, para o estudante se localizar:
  // citosol = azul-água; glicogênio = mel; núcleo = violeta; retículo = azul; membrana da célula = amarelo;
  // mitocôndria = laranja e coral; área de esforço (pouco O₂) = vinho.
  M.tintas = {
    grama: '#7CBF5A', grama2: '#6FB24F', areia: '#F0DDB0', mar: '#2F9BD0', mar2: '#48ADDC', pista: '#C9583F', pista2: '#D2654B', linha: '#FFF8EC', preto: '#3A3A44',
    pedra: '#E2DACB', pedra2: '#CFC5B3', branco: '#FFFDF7',
    casaAmarela: '#F4C24E', casaRosa: '#EE8E96', casaAzul: '#5FA8DC', casaVerde: '#67BFA3', casaCoral: '#EC7F5B', casaCreme: '#F5E6C8', casaLilas: '#A992D6', janela: '#3F5673',
    banco: '#4F8FCB', banco2: '#6BA4D8', cobertura: '#2F5F94', faixaCobertura: '#F4C24E',
    citosol: '#A9DCE3', citosol2: '#9CD3DC', trilha: '#F7F1DF', membrana: '#F7D88C', membrana2: '#FAE6B4', cabeca: '#EFBC5C', reticulo: '#5E9FD6',
    glicogenio: '#FFE9B0', glicogenio2: '#F8D685', nucleo: '#8A63C9', nucleo2: '#936DD0', nucleoTopo: '#B89AE6',
    espaco: '#FBD9BF', memExterna: '#F49A5E', memExterna2: '#F19152', memInterna: '#E97F5F', memInterna2: '#E57757', crista: '#F9BE9F', matriz: '#FBE3C6', matriz2: '#F7D9B6', trilhaMito: '#FFF6E6', degrau: '#F2A07A',
    esforco: '#8E4A68', esforco2: '#85435F', muro: '#6E3450', pedraEsforco: '#C487A0', plataforma: '#FFFDF7'
  };

  const casa = (x, l, a, cor) => [
    { peca: 'caixa', de: [x, 1, 1], ate: [x + l - 1, a, 3], cor },
    { peca: 'caixa', de: [x + 1, a + 1, 1], ate: [x + l - 2, a + 1, 3], cor },
    { peca: 'caixa', de: [x + Math.floor(l / 2), a + 2, 1], ate: [x + Math.floor((l) / 2), a + 2, 3], cor: 'branco' },
    ...Array.from({ length: Math.floor((a - 1) / 3) }, (_, k) => [1, l - 2].map((dx) => ({ peca: 'caixa', de: [x + dx, 3 + k * 3, 3], ate: [x + dx, 4 + k * 3, 3], cor: 'janela' }))).flat()
  ];
  const degraus = [0, 1, 2, 3].map((k) => ({ peca: 'caixa', de: [17, 2, 41 + k], ate: [43, 2 + k, 41 + k], cor: k % 2 ? 'banco2' : 'banco' }));

  M.mapas = {
    pista: {
      tamanho: [60, 16, 50], ceu: ['#3E9BE0', '#DDF1FA'], neblina: [45, 95],
      vista: { centro: [30, 3, 24], raio: 21, altura: 10 },
      construcao: [
        { peca: 'caixa', de: [0, 0, 0], ate: [59, 0, 49], cor: 'grama' },
        { peca: 'caixa', de: [0, 1, 9], ate: [59, 1, 49], cor: 'grama' },
        { peca: 'salpicar', de: [0, 9], ate: [59, 49], nivel: 1, sobre: 'grama', cor: 'grama2', chance: 0.42 },
        { peca: 'caixa', de: [0, 0, 4], ate: [59, 0, 8], cor: 'mar' },
        { peca: 'salpicar', de: [0, 4], ate: [59, 8], nivel: 0, sobre: 'mar', cor: 'mar2', chance: 0.35 },
        { peca: 'caixa', de: [0, 1, 9], ate: [59, 1, 10], cor: 'areia' },
        { peca: 'caixa', de: [0, 1, 0], ate: [59, 1, 3], cor: 'pedra' },
        // pista oval
        { peca: 'arredondado', de: [7, 12], ate: [52, 38], raio: 12, y: [1, 1], espessura: 6, cor: 'pista' },
        { peca: 'arredondado', de: [7, 12], ate: [52, 38], raio: 12, y: [1, 1], espessura: 1, cor: 'linha' },
        { peca: 'arredondado', de: [10, 15], ate: [49, 35], raio: 9, y: [1, 1], espessura: 1, cor: 'pista2' },
        { peca: 'arredondado', de: [12, 17], ate: [47, 33], raio: 7, y: [1, 1], espessura: 1, cor: 'linha' },
        { peca: 'caixa', de: [30, 1, 33], ate: [30, 1, 38], cor: ['linha', 'preto'] },
        { peca: 'caixa', de: [31, 1, 33], ate: [31, 1, 38], cor: ['preto', 'linha'] },
        { peca: 'caixa', de: [35, 1, 20], ate: [41, 1, 26], cor: 'pedra' },
        ...degraus,
        { peca: 'caixa', de: [17, 2, 45], ate: [43, 7, 45], cor: 'casaCreme' },
        { peca: 'caixa', de: [17, 7, 42], ate: [43, 7, 45], cor: 'cobertura' },
        { peca: 'caixa', de: [17, 6, 45], ate: [43, 6, 45], cor: 'faixaCobertura' },
        // sobrados do Recife, do outro lado da água
        ...casa(2, 6, 7, 'casaAmarela'), ...casa(8, 5, 9, 'casaAzul'), ...casa(13, 6, 7, 'casaCoral'), ...casa(19, 5, 10, 'casaCreme'), ...casa(24, 6, 8, 'casaVerde'),
        ...casa(30, 5, 9, 'casaRosa'), ...casa(35, 6, 7, 'casaAmarela'), ...casa(41, 5, 10, 'casaAzul'), ...casa(46, 6, 8, 'casaLilas'), ...casa(52, 6, 7, 'casaCoral'),
        // mureta
        { peca: 'caixa', de: [0, 2, 49], ate: [59, 3, 49], cor: 'pedra2' },
        { peca: 'caixa', de: [0, 2, 11], ate: [0, 3, 49], cor: 'pedra2' },
        { peca: 'caixa', de: [59, 2, 11], ate: [59, 3, 49], cor: 'pedra2' }
      ]
    },

    celula: {
      tamanho: [108, 18, 66], ceu: ['#1F6FA8', '#8FD0E0'], neblina: [28, 78],
      vista: { centro: [30, 4, 30], raio: 20, altura: 12 },
      particulas: { n: 90, cor: '#FFFFFF' },
      construcao: [
        // chão do citosol e membrana da célula (dupla camada)
        { peca: 'arredondado', de: [0, 0], ate: [107, 65], raio: 14, y: [0, 1], cor: 'citosol' },
        { peca: 'salpicar', de: [0, 0], ate: [107, 65], nivel: 1, sobre: 'citosol', cor: 'citosol2', chance: 0.45 },
        { peca: 'arredondado', de: [0, 0], ate: [107, 65], raio: 14, y: [2, 6], espessura: 3, cor: 'membrana2' },
        { peca: 'arredondado', de: [0, 0], ate: [107, 65], raio: 14, y: [7, 7], espessura: 3, cor: ['membrana', 'cabeca'] },
        { peca: 'arredondado', de: [2, 2], ate: [105, 63], raio: 12, y: [2, 6], espessura: 1, cor: 'membrana' },
        // trilha principal
        { peca: 'caixa', de: [5, 1, 30], ate: [58, 1, 34], cor: 'trilha' },
        { peca: 'caixa', de: [22, 1, 20], ate: [25, 1, 30], cor: 'trilha' },
        { peca: 'caixa', de: [32, 1, 35], ate: [34, 1, 46], cor: 'trilha' },
        { peca: 'arredondado', de: [33, 27], ate: [43, 37], raio: 5, y: [1, 1], cor: 'trilha' },
        // grão de glicogênio (reserva de glicose)
        { peca: 'arredondado', de: [17, 7], ate: [30, 20], raio: 6, y: [2, 2], cor: ['glicogenio', 'glicogenio2'] },
        { peca: 'arredondado', de: [19, 9], ate: [28, 18], raio: 4, y: [3, 3], cor: ['glicogenio', 'glicogenio2'] },
        { peca: 'arredondado', de: [21, 11], ate: [26, 16], raio: 2, y: [4, 4], cor: ['glicogenio', 'glicogenio2'] },
        // salto até o núcleo: vão com plataformas
        { peca: 'caixa', de: [31, 1, 4], ate: [42, 1, 20], cor: 'reticulo' }, // borda do vão, para ele ser visto de longe
        { peca: 'caixa', de: [32, 0, 4], ate: [41, 1, 19], cor: null },
        { peca: 'caixa', de: [32, 3, 12], ate: [33, 3, 13], cor: 'plataforma' },
        { peca: 'caixa', de: [35, 4, 10], ate: [37, 4, 11], cor: 'plataforma' },
        { peca: 'caixa', de: [39, 5, 11], ate: [40, 5, 12], cor: 'plataforma' },
        { peca: 'esfera', centro: [48, 1, 11], raio: 6, yMin: 2, cor: ['nucleo', 'nucleo2'] },
        { peca: 'arredondado', de: [46, 9], ate: [50, 13], raio: 2, y: [7, 7], cor: 'nucleoTopo' },
        // retículo: arcos e paredes baixas para passear entre eles
        { peca: 'caixa', de: [8, 2, 44], ate: [9, 4, 54], cor: 'reticulo' }, { peca: 'caixa', de: [13, 2, 42], ate: [14, 4, 52], cor: 'reticulo' },
        { peca: 'caixa', de: [8, 2, 14], ate: [13, 3, 15], cor: 'reticulo' }, { peca: 'caixa', de: [12, 2, 16], ate: [13, 3, 21], cor: 'reticulo' },
        { peca: 'caixa', de: [47, 2, 40], ate: [48, 4, 50], cor: 'reticulo' }, { peca: 'caixa', de: [51, 2, 43], ate: [52, 4, 53], cor: 'reticulo' },
        // área opcional: fibra em esforço máximo
        { peca: 'arredondado', de: [20, 45], ate: [44, 60], raio: 5, y: [1, 1], cor: 'esforco' },
        { peca: 'salpicar', de: [20, 45], ate: [44, 60], nivel: 1, sobre: 'esforco', cor: 'esforco2', chance: 0.45 },
        { peca: 'arredondado', de: [20, 45], ate: [44, 60], raio: 5, y: [2, 4], espessura: 1, cor: 'muro' },
        { peca: 'caixa', de: [31, 2, 45], ate: [35, 4, 45], cor: null },
        { peca: 'caixa', de: [23, 2, 55], ate: [25, 2, 57], cor: 'pedraEsforco' }, { peca: 'caixa', de: [23, 3, 56], ate: [24, 3, 57], cor: 'pedraEsforco' },
        // mitocôndria: membrana externa, espaço entre as membranas, membrana interna e matriz
        { peca: 'arredondado', de: [58, 16], ate: [101, 48], raio: 14, y: [1, 1], cor: 'espaco' },
        { peca: 'arredondado', de: [58, 16], ate: [101, 48], raio: 14, y: [2, 8], espessura: 1, cor: ['memExterna', 'memExterna2'] },
        { peca: 'arredondado', de: [62, 20], ate: [97, 44], raio: 10, y: [1, 1], cor: 'matriz' },
        { peca: 'salpicar', de: [62, 20], ate: [97, 44], nivel: 1, sobre: 'matriz', cor: 'matriz2', chance: 0.45 },
        { peca: 'arredondado', de: [62, 20], ate: [97, 44], raio: 10, y: [2, 7], espessura: 1, cor: ['memInterna', 'memInterna2'] },
        { peca: 'caixa', de: [58, 2, 31], ate: [59, 5, 33], cor: null }, { peca: 'caixa', de: [62, 2, 31], ate: [63, 5, 33], cor: null },
        { peca: 'caixa', de: [58, 1, 31], ate: [80, 1, 33], cor: 'trilhaMito' },
        // cristas: dobras da membrana interna
        ...[[70, 21, 28], [84, 21, 27], [77, 36, 43], [89, 37, 43]].flatMap(([x, z0, z1]) => [
          { peca: 'caixa', de: [x, 2, z0], ate: [x + 1, 5, z1], cor: ['memInterna', 'memInterna2'] }, { peca: 'caixa', de: [x, 6, z0], ate: [x + 1, 6, z1], cor: 'crista' }]),
        { peca: 'caixa', de: [66, 2, 37], ate: [68, 2, 39], cor: 'degrau' }, { peca: 'caixa', de: [66, 3, 39], ate: [68, 3, 40], cor: 'degrau' },
        { peca: 'caixa', de: [87, 2, 23], ate: [89, 2, 25], cor: 'degrau' }
      ]
    }
  };

  const O2 = (id, x, y, z) => ({ id, mapa: 'celula', pos: [x, y, z], coleta: { item: 'o2' } });
  const coqueiro = (i, x, z, g) => ({ id: 'coq' + i, mapa: 'pista', modelo: 'coqueiro', pos: [x, 2, z], giro: g, solido: [0.6, 5, 0.6], sempre: true });

  M.entidades = [
    /* ---- Pista ---- */
    { id: 'luana', mapa: 'pista', modelo: 'luana', pos: [28.5, 2, 27.5], giro: Math.PI, etiqueta: 'Luana', solido: [0.7, 1.7, 0.7], alcance: 3, acoes: [
      { se: { sem: ['conheceuLuana'] }, rotulo: 'Conversar', faz: [{ falar: 'luanaInicio' }, { desafio: 'D1', quem: 'luana' }, { falar: 'luanaDepoisD1' }, { marcar: 'conheceuLuana' }, { xp: 20, motivo: 'Você conheceu a Luana' }, { falar: 'cajuConvite' }] },
      { se: { marcas: ['cadeia'], sem: ['concluida'] }, rotulo: 'Explicar para Luana', faz: [{ falar: 'luanaVolta' }, { ordenar: 'explicacao' }, { falar: 'luanaFim' }, { marcar: 'concluida' }, { xp: 80, motivo: 'Missão concluída' }, { insignia: 'fisiologista' }, { final: true }] },
      { se: { marcas: ['concluida'] }, rotulo: 'Conversar', faz: [{ falar: 'luanaTchau' }] },
      { rotulo: 'Conversar', faz: [{ falar: 'luanaEspera' }] }] },
    { id: 'cajuPista', mapa: 'pista', modelo: 'caju', pos: [34.5, 2, 26], giro: Math.PI, etiqueta: 'Caju', alturaEtiqueta: 2.2, acoes: [
      { se: { sem: ['conheceuLuana'] }, rotulo: 'Conversar', faz: [{ falar: 'cajuPista' }] }, { rotulo: 'Conversar', faz: [{ falar: 'cajuConvite' }] }] },
    { id: 'capsula', mapa: 'pista', modelo: 'capsula', pos: [38.5, 2, 23.5], etiqueta: 'Encolhedora', alturaEtiqueta: 3.8, alturaMarca: 4.2, prontaQuando: { marcas: ['conheceuLuana'] }, alcance: 3.2, acoes: [
      { se: { sem: ['conheceuLuana'] }, rotulo: 'Olhar a cápsula', faz: [{ falar: 'capsulaFechada' }] },
      { se: { sem: ['entrou'] }, rotulo: 'Encolher', faz: [{ mapa: 'celula', pos: [9, 2, 32.5], yaw: -Math.PI / 2 }, { marcar: 'entrou' }, { falar: 'cajuChegada' }, { dar: { atp: 2 } }] },
      { rotulo: 'Entrar na célula', faz: [{ mapa: 'celula', pos: [9, 2, 32.5], yaw: -Math.PI / 2 }] }] },
    { id: 'portalSala', mapa: 'pista', modelo: 'portal', pos: [36.5, 2, 38.6], cor: '#3815E8', cor2: '#3EFFB6', simbolo: 'raio', aberto: true, atravessa: true, etiqueta: 'Bioenergética', alturaEtiqueta: 7.4, escalaEtiqueta: 1.4, alturaMarca: 8.3, alcance: 3.4,
      solidos: [[34.3, 2, 38.6, 0.9, 5, 0.9], [38.7, 2, 38.6, 0.9, 5, 0.9]], acoes: [{ rotulo: 'Voltar à sala', faz: [{ missao: 'bioenergetica', volta: { pos: [36.5, 2, 34.5], yaw: 0 } }] }] },
    { id: 'placaPista', mapa: 'pista', modelo: 'placa', pos: [24.5, 2, 34.5], giro: Math.PI, acoes: [{ rotulo: 'Ler', faz: [{ falar: 'placaPista' }] }] },
    { id: 'seg-expiracao', mapa: 'pista', segredo: 'expiracao', pos: [30.5, 2, 47.5] },
    coqueiro(1, 5.5, 13.5, 0), coqueiro(2, 54.5, 12.5, 2), coqueiro(3, 20.5, 22.5, 1), coqueiro(4, 4.5, 40.5, 4), coqueiro(5, 55.5, 41.5, 3), coqueiro(6, 47.5, 11.5, 5), coqueiro(7, 14.5, 11.5, 2.4),

    /* ---- Citosol ---- */
    { id: 'cajuCelula', mapa: 'celula', modelo: 'caju', pos: [14.5, 2, 29.5], giro: Math.PI / 2, etiqueta: 'Caju', alturaEtiqueta: 2.2, acoes: [
      { se: { marcas: ['cadeia'] }, rotulo: 'Conversar', faz: [{ falar: 'cajuDica4' }] },
      { se: { marcas: ['glicolise'] }, rotulo: 'Conversar', faz: [{ falar: 'cajuDica3' }] },
      { se: { itens: { glicose: 1 } }, rotulo: 'Conversar', faz: [{ falar: 'cajuDica2' }] },
      { rotulo: 'Conversar', faz: [{ falar: 'cajuDica1' }] }] },
    { id: 'saida', mapa: 'celula', modelo: 'capsula', pos: [8.5, 2, 26.5], etiqueta: 'Voltar à pista', alturaEtiqueta: 3.8, alturaMarca: 4.2, alcance: 3.2, acoes: [{ rotulo: 'Voltar à pista', faz: [{ mapa: 'pista', pos: [36, 2, 28.5], yaw: 0.9 }] }] },
    { id: 'glicose1', mapa: 'celula', pos: [24, 5, 14], coleta: { item: 'glicose' } },
    { id: 'placaGlicogenio', mapa: 'celula', modelo: 'placa', pos: [26.5, 2, 24.5], giro: Math.PI, acoes: [{ rotulo: 'Ler', faz: [{ falar: 'placaGlicogenio' }] }] },
    { id: 'mGlicolise', mapa: 'celula', modelo: 'maquinaGlicolise', pos: [38.5, 2, 29], giro: Math.PI, etiqueta: 'Glicólise', alturaEtiqueta: 3.7, alturaMarca: 4, solido: [3.6, 3.2, 2.2], alcance: 4.2, ligadaQuando: 'glicolise', acoes: [
      { se: { sem: ['glicolise'] }, rotulo: 'Usar a máquina', faz: [{ maquina: 'glicolise' }] },
      { se: { sem: ['feitoD2'] }, rotulo: 'Continuar', faz: [{ desafio: 'D2', quem: 'mGlicolise' }, { marcar: 'feitoD2' }, { falar: 'depoisD2' }] },
      { rotulo: 'Rever', faz: [{ falar: 'reverGlicolise' }] }] },
    { id: 'guardia', mapa: 'celula', modelo: 'guardia', pos: [55, 2, 28.5], giro: Math.PI / 2 + 0.4, etiqueta: 'Guardiã Mitra', alturaEtiqueta: 2.8, alcance: 4, solido: [1, 2, 1], acoes: [
      { se: { sem: ['feitoD2'] }, rotulo: 'Conversar', faz: [{ falar: 'guardiaEspera' }] },
      { se: { sem: ['portaAberta'] }, rotulo: 'Conversar', faz: [{ falar: 'guardiaInicio' }, { desafio: 'D6', quem: 'guardia' }, { falar: 'guardiaAbre' }, { marcar: 'portaAberta' }, { xp: 30, motivo: 'Mitocôndria aberta' }] },
      { rotulo: 'Conversar', faz: [{ falar: 'guardiaDepois' }] }] },
    { id: 'vaso', mapa: 'celula', modelo: 'vaso', pos: [55, 2, 26.5], solido: [0.7, 1, 0.7] },
    { id: 'porta', mapa: 'celula', modelo: 'porta', pos: [58.5, 2, 32.5], existe: { sem: ['portaAberta'] }, solido: [0.8, 4, 3], alcance: 2.6, acoes: [{ rotulo: 'Olhar a porta', faz: [{ falar: 'portaFechada' }] }] },
    { id: 'seg-nucleos', mapa: 'celula', segredo: 'nucleos', pos: [48.5, 8, 11.5] },
    { id: 'seg-mioglobina', mapa: 'celula', segredo: 'mioglobina', pos: [84.5, 2, 56.5] },
    { id: 'mioglobina', mapa: 'celula', modelo: 'mioglobina', pos: [87.5, 2, 56], giro: Math.PI / 2, etiqueta: 'Mioglobina', alturaEtiqueta: 2.3, solido: [1, 1.5, 1], acoes: [{ rotulo: 'Conversar', faz: [{ falar: 'mioglobina' }] }] },
    { id: 'fibra1', mapa: 'celula', modelo: 'miofibrila', partes: 22, pos: [46, 12, 24], ligadaQuando: 'cadeia', sempre: true },
    { id: 'fibra2', mapa: 'celula', modelo: 'miofibrila', partes: 30, pos: [54, 14, 6], ligadaQuando: 'cadeia', sempre: true },
    { id: 'fibra3', mapa: 'celula', modelo: 'miofibrila', partes: 30, pos: [54, 13, 56], ligadaQuando: 'cadeia', sempre: true },

    /* ---- Área opcional: fermentação lática ---- */
    { id: 'placaEsforco', mapa: 'celula', modelo: 'placa', pos: [36.5, 2, 42.5], giro: Math.PI, etiqueta: 'Área opcional', alturaEtiqueta: 2.1, acoes: [{ rotulo: 'Ler', faz: [{ falar: 'placaEsforco' }] }] },
    { id: 'glicoseF', mapa: 'celula', pos: [24.5, 4, 57], coleta: { item: 'glicoseF' } },
    { id: 'mFermentacao', mapa: 'celula', modelo: 'fermentador', pos: [33.5, 2, 56], giro: 0, etiqueta: 'Fermentação lática', alturaEtiqueta: 3.4, solido: [3, 3, 2], alcance: 4.2, ligadaQuando: 'fermentacao', acoes: [
      { se: { sem: ['fermentacao'] }, rotulo: 'Usar a máquina', faz: [{ maquina: 'fermentacao' }] }, { rotulo: 'Rever', faz: [{ falar: 'reverFermentacao' }] }] },
    { id: 'seg-iogurte', mapa: 'celula', segredo: 'iogurte', pos: [41.5, 2, 56.5] },

    /* ---- Mitocôndria ---- */
    O2('o2a', 60.9, 2, 38.5), O2('o2b', 67.5, 4, 40.5), O2('o2c', 66.5, 2, 25.5), O2('o2d', 73.5, 2, 38.5), O2('o2e', 81.5, 2, 40), O2('o2f', 88.5, 3, 24.5), O2('o2g', 92.5, 2, 39.5), O2('o2h', 99.5, 2, 32.5), O2('o2i', 86, 2, 58.5), O2('o2j', 89.5, 2, 57.5),
    { id: 'mKrebs', mapa: 'celula', modelo: 'rodaKrebs', pos: [77.5, 2, 26], giro: Math.PI, etiqueta: 'Ciclo de Krebs', alturaEtiqueta: 4.7, alturaMarca: 5, solido: [3.2, 4, 1.8], alcance: 4.2, ligadaQuando: 'krebs', acoes: [
      { se: { sem: ['krebs'] }, rotulo: 'Usar a máquina', faz: [{ maquina: 'krebs' }] }, { rotulo: 'Rever', faz: [{ falar: 'reverKrebs' }] }] },
    { id: 'gasCO2', mapa: 'celula', modelo: 'bolhas', itemModelo: 'co2', pos: [77.5, 2, 26], existe: { marcas: ['krebs'] } },
    { id: 'mCadeia', mapa: 'celula', modelo: 'cadeiaRespiratoria', pos: [94.5, 2, 32], giro: Math.PI / 2, etiqueta: 'Cadeia respiratória', alturaEtiqueta: 4.2, alturaMarca: 4.4, solido: [1.8, 3, 6.4], alcance: 4.2, ligadaQuando: 'cadeia', acoes: [
      { se: { sem: ['cadeia'] }, rotulo: 'Usar a máquina', faz: [{ maquina: 'cadeia' }] }, { rotulo: 'Rever', faz: [{ falar: 'reverCadeia' }] }] },
    { id: 'saida2', mapa: 'celula', modelo: 'capsula', pos: [90.5, 2, 27], etiqueta: 'Voltar à pista', alturaEtiqueta: 3.8, alturaMarca: 4.2, alcance: 3.2, existe: { marcas: ['cadeia'] }, acoes: [{ rotulo: 'Voltar à pista', faz: [{ mapa: 'pista', pos: [30, 2, 30.5], yaw: 0.3 }] }] },
    { id: 'seg-dna', mapa: 'celula', segredo: 'dna', pos: [94, 2, 24.5] }
  ];
})(window.iChamps = window.iChamps || {});
