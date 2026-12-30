/* Textos da sala de Bioenergética, de onde saem as missões desta área. */
(function (iC) {
  'use strict';
  iC.missoes = iC.missoes || {};
  const M = iC.missoes.bioenergetica = iC.missoes.bioenergetica || {};
  Object.assign(M, {
    id: 'bioenergetica',
    sala: true, // é um lugar de passagem, sem progresso próprio
    titulo: 'Sala de Bioenergética',
    rotuloVolta: 'Voltar à sala de Bioenergética',
    resumo: 'Aqui ficam as missões sobre como os seres vivos obtêm e usam energia. Escolha um portal para começar.',
    aviso: 'A sala é um cenário do jogo. A escultura do ATP é uma representação, sem escala real.',
    inicio: { mapa: 'sala', pos: [24, 2, 31], yaw: 0 },
    nomes: { caju: 'Caju, robô guia', placa: 'Placa', portal: 'Portal' },
    itens: {}, maquinas: {}, desafios: {}, sinteses: {}, insignias: {}, segredos: {},

    // Uma fala por balão, com no máximo 3 frases: [quem fala, texto]
    falas: {
      cajuInicio: [['caju', 'Esta é a sala de Bioenergética. Aqui ficam as missões sobre como os seres vivos obtêm e usam energia.'], ['caju', 'O portal com a mitocôndria no alto já está aberto. A Luana espera ajuda do outro lado.']],
      cajuVolta: [['caju', 'Sua missão ficou guardada no ponto em que você parou. Atravesse o portal com a mitocôndria no alto para continuar.']],
      cajuConcluida: [['caju', 'Você concluiu Energia em movimento! Se quiser, volte lá para procurar segredos.'], ['caju', 'As outras missões desta sala ainda estão sendo preparadas.']],
      atp: [['placa', 'Escultura de uma molécula de ATP. O bloco escuro representa a adenosina, e os três blocos laranja são os fosfatos.'], ['placa', 'As células usam o ATP para transferir energia em muitas atividades, como a contração dos músculos.']],
      portalFechado: [['portal', 'Esta missão ainda está sendo preparada. Em breve, o portal vai se abrir.']]
    },

    // O primeiro objetivo cuja condição vale é o que aparece na tela
    objetivos: [
      { texto: 'Missão concluída! Volte à célula ou ao Marco Zero', quando: { missao: ['energia-em-movimento', 'concluida'] } },
      { texto: 'Atravesse o portal para continuar a missão', quando: { missao: ['energia-em-movimento', 'comecada'] }, mapa: 'sala', alvos: ['portal-energia'] },
      { texto: 'Atravesse o portal Energia em movimento', mapa: 'sala', alvos: ['portal-energia'] }
    ]
  });
})(window.iChamps = window.iChamps || {});
