/* Textos da praça do Marco Zero, a sala principal do iChamps. */
(function (iC) {
  'use strict';
  iC.missoes = iC.missoes || {};
  const M = iC.missoes['marco-zero'] = iC.missoes['marco-zero'] || {};
  Object.assign(M, {
    id: 'marco-zero',
    sala: true, // é um lugar de passagem, sem progresso próprio
    principal: true, // é a sala principal, onde o jogo começa
    titulo: 'Marco Zero',
    rotuloVolta: 'Ir para o Marco Zero',
    resumo: 'Todas as missões começam aqui, na praça do Marco Zero, no Recife. Cada portal leva a uma área da Biologia.',
    aviso: 'A praça é uma versão em blocos inspirada no Marco Zero do Recife, sem escala real.',
    inicio: { mapa: 'praca', pos: [48, 2, 68], yaw: 0 },
    nomes: { caju: 'Caju, robô guia', passista: 'Passista', placa: 'Placa', barao: 'Estátua', portal: 'Portal' },
    itens: {}, maquinas: {}, desafios: {}, sinteses: {}, insignias: {}, segredos: {},

    // Uma fala por balão, com no máximo 3 frases: [quem fala, texto]
    falas: {
      cajuInicio: [['caju', 'Bip! Que bom ver você no Marco Zero. Eu sou o Caju, seu robô guia.'], ['caju', 'Cada portal em volta da rosa dos ventos leva a uma área da Biologia. O de Bioenergética, com um raio no alto, já está aberto.']],
      cajuVolta: [['caju', 'Sua missão ficou guardada no ponto em que você parou. Atravesse o portal Bioenergética para continuar.']],
      cajuConcluida: [['caju', 'Você concluiu Energia em movimento! Se quiser, volte pela sala de Bioenergética para procurar segredos.'], ['caju', 'Os outros portais ainda estão sendo preparados.']],
      passista: [['passista', 'Ô, visse? Aqui no Recife, até a espera pelo portal vira frevo!']],
      marco: [['placa', 'Marco Zero do Recife. Deste disco de bronze partem as distâncias para todas as terras de Pernambuco.']],
      barao: [['barao', 'Barão do Rio Branco. Ele dá nome oficial a esta praça.']],
      rosa: [['placa', 'O desenho deste piso é inspirado na rosa dos ventos que o pintor pernambucano Cícero Dias criou para a praça. No centro dela fica o Marco Zero.']],
      mirante: [['placa', 'Do outro lado da água, sobre o arrecife, fica o Parque das Esculturas, com obras de Francisco Brennand. A torre mais alta é a Coluna de Cristal.']],
      portalFechado: [['portal', 'Este portal está reservado para outra área da Biologia. Em breve, ele vai se abrir.']]
    },

    // O primeiro objetivo cuja condição vale é o que aparece na tela
    objetivos: [
      { texto: 'Missão concluída! Explore a praça ou volte à Bioenergética', quando: { missao: ['energia-em-movimento', 'concluida'] } },
      { texto: 'Atravesse o portal Bioenergética para continuar a missão', quando: { missao: ['energia-em-movimento', 'comecada'] }, mapa: 'praca', alvos: ['portal-bioenergetica'] },
      { texto: 'Atravesse o portal Bioenergética', mapa: 'praca', alvos: ['portal-bioenergetica'] }
    ]
  });
})(window.iChamps = window.iChamps || {});
