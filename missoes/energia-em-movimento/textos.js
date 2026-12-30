/* Textos, itens, máquinas, segredos, insígnias e objetivos da missão "Energia em movimento". */
(function (iC) {
  'use strict';
  iC.missoes = iC.missoes || {};
  const M = iC.missoes['energia-em-movimento'] = iC.missoes['energia-em-movimento'] || {};
  // cores usuais dos modelos moleculares: carbono grafite, oxigênio vermelho, hidrogênio branco, fosfato laranja
  const C = '#3C404A', O = '#E5484D', H = '#FFFFFF', P = '#F59A23', E = '#FFD23F', N = '#5B7FE0'; // E = elétrons, N = transportador

  Object.assign(M, {
    id: 'energia-em-movimento',
    titulo: 'Energia em movimento',
    resumo: 'Luana está perdendo o fôlego no treino. Encolha, entre em uma célula muscular dela e descubra como a célula obtém energia.',
    aviso: 'O cenário é uma representação: tamanhos, cores e distâncias não estão em escala real.',
    notaFinal: 'O valor de 36 ATP por glicose é uma estimativa. O número varia conforme a fonte e as condições da célula.',
    inicio: { mapa: 'pista', pos: [28.5, 2, 35], yaw: 0 },
    area: 'bioenergetica', // sala de onde a missão sai e para onde ela volta
    insigniaSegredos: 'curiosidade',
    nomes: { luana: 'Luana', caju: 'Caju, robô guia', guardia: 'Guardiã Mitra', mGlicolise: 'Máquina da glicólise', mioglobina: 'Mioglobina', placa: 'Placa' },

    itens: {
      atp: { nome: 'ATP', plural: 'ATP', formula: '', descricao: 'Molécula que a célula usa para mover, transportar e construir. Não é ponto: é a energia pronta para uso.', atomos: [[-0.4, 0, 0, C, 0.42], [-0.05, 0, 0, P, 0.3], [0.25, 0.08, 0, P, 0.3], [0.55, 0, 0, P, 0.3]] },
      glicose: { nome: 'Glicose', plural: 'glicoses', formula: 'C₆H₁₂O₆', descricao: 'Açúcar com 6 carbonos. Vem do alimento e guarda energia química.', atomos: [[0.45, 0, 0, C], [0.22, 0, 0.4, C], [-0.22, 0, 0.4, C], [-0.45, 0, 0, C], [-0.22, 0, -0.4, C], [0.22, 0, -0.4, O], [0.75, 0.12, 0.05, O, 0.24], [-0.75, 0.12, 0.05, O, 0.24], [-0.4, 0.2, -0.65, C, 0.3], [0.35, 0.25, 0.65, H, 0.18], [-0.35, 0.25, 0.65, H, 0.18]] },
      glicoseF: { nome: 'Glicose da fibra em esforço', plural: 'glicoses da fibra em esforço', formula: 'C₆H₁₂O₆', descricao: 'Esta glicose está em uma região onde falta oxigênio para a demanda da célula.', atomos: [[0.45, 0, 0, C], [0.22, 0, 0.4, C], [-0.22, 0, 0.4, C], [-0.45, 0, 0, C], [-0.22, 0, -0.4, C], [0.22, 0, -0.4, O], [0.75, 0.12, 0.05, O, 0.24], [-0.75, 0.12, 0.05, O, 0.24], [-0.4, 0.2, -0.65, C, 0.3]] },
      piruvato: { nome: 'Piruvato', plural: 'piruvatos', formula: '3 carbonos', descricao: 'Metade da glicose: tem 3 carbonos. Ainda guarda muita energia química.', atomos: [[-0.4, 0, 0, C], [0, 0.12, 0, C], [0.4, 0, 0, C], [0, 0.46, 0, O, 0.26], [0.62, 0.28, 0, O, 0.26], [0.62, -0.26, 0, O, 0.26]] },
      o2: { nome: 'Oxigênio', plural: 'moléculas de O₂', formula: 'O₂', descricao: 'Entrou pelos pulmões e veio pelo sangue até a célula.', atomos: [[-0.2, 0, 0, O, 0.42], [0.2, 0, 0, O, 0.42]] },
      eletrons: { nome: 'Carga de elétrons', plural: 'cargas de elétrons', formula: 'NADH e FADH₂', descricao: 'Moléculas que carregam elétrons ricos em energia, vindos da glicose, até a cadeia respiratória.', atomos: [[0, 0, 0, N, 0.46], [0.36, 0.3, 0, E, 0.18], [-0.36, 0.3, 0, E, 0.18], [0, -0.42, 0, E, 0.18]] },
      co2: { nome: 'Gás carbônico', plural: 'moléculas de CO₂', formula: 'CO₂', naoGuarda: true, descricao: 'Leva embora os carbonos que eram da glicose.', atomos: [[0, 0, 0, C, 0.34], [-0.36, 0, 0, O, 0.34], [0.36, 0, 0, O, 0.34]] },
      agua: { nome: 'Água', plural: 'moléculas de H₂O', formula: 'H₂O', naoGuarda: true, descricao: 'Forma-se quando o O₂ recebe os elétrons e se junta a íons H⁺.', atomos: [[0, 0, 0, O, 0.42], [-0.3, -0.24, 0, H, 0.24], [0.3, -0.24, 0, H, 0.24]] },
      lactato: { nome: 'Lactato', plural: 'lactatos', formula: '3 carbonos', descricao: 'Vem do piruvato. Ainda guarda energia e pode ser usado depois, por exemplo, pelo coração.', atomos: [[-0.4, 0, 0, C], [0, 0.12, 0, C], [0.4, 0, 0, C], [0, 0.46, 0, O, 0.26], [0.62, 0.28, 0, O, 0.26], [-0.15, 0.55, 0.2, H, 0.18]] }
    },

    maquinas: {
      glicolise: {
        nome: 'Glicólise', local: 'Citosol', botao: 'Ligar a glicólise',
        texto: 'A glicose, com 6 carbonos, é transformada em 2 piruvatos, com 3 carbonos cada. Para começar, a célula investe 2 ATP. Esta etapa não usa oxigênio.',
        nota: 'Saldo: 4 formados − 2 investidos = 2 ATP.',
        entra: { glicose: 1, atp: 2 }, sai: { piruvato: 2, atp: 4 }, devolve: { atp: 2 },
        faltando: { glicose: 'semGlicose', atp: 'semAtp' },
        depois: [{ falar: 'depoisGlicolise' }, { xp: 40, motivo: 'Glicólise realizada' }, { insignia: 'citosol' }, { desafio: 'D2', quem: 'mGlicolise' }, { marcar: 'feitoD2' }, { falar: 'depoisD2' }]
      },
      krebs: {
        nome: 'Oxidação do piruvato e ciclo de Krebs', local: 'Matriz da mitocôndria', botao: 'Girar o ciclo',
        texto: 'Os piruvatos são desmontados aos poucos. Os carbonos saem como CO₂, e os elétrons ricos em energia seguem com moléculas transportadoras.',
        nota: 'Os elétrons da glicólise também entram nesta carga.',
        entra: { piruvato: 2 }, sai: { co2: 6, atp: 2, eletrons: 1 }, faltando: { piruvato: 'semPiruvato' },
        depois: [{ falar: 'depoisKrebs' }, { xp: 40, motivo: 'Ciclo de Krebs realizado' }]
      },
      cadeia: {
        nome: 'Cadeia respiratória', local: 'Membrana interna da mitocôndria', botao: 'Ligar a cadeia',
        texto: 'Os elétrons passam de proteína em proteína e a energia deles é usada para formar ATP. No final, o O₂ recebe os elétrons e forma água.',
        nota: 'Cerca de 32 ATP: a maior parte do total.',
        entra: { eletrons: 1, o2: 6 }, sai: { agua: 6, atp: 32 }, faltando: { eletrons: 'semEletrons', o2: 'semO2' },
        depois: [{ falar: 'depoisCadeia' }, { xp: 60, motivo: 'Cadeia respiratória ligada' }, { insignia: 'usina' }]
      },
      fermentacao: {
        nome: 'Fermentação lática', local: 'Citosol, sem oxigênio suficiente', botao: 'Fermentar',
        texto: 'A glicólise acontece igual, mas falta O₂ para a demanda da célula. O piruvato vira lactato, e isso libera o NAD⁺ de que a glicólise precisa para continuar.',
        nota: 'Saldo: só os 2 ATP da glicólise. Eles são gastos aqui mesmo, nesta fibra.',
        entra: { glicoseF: 1 }, sai: { lactato: 2 }, faltando: { glicoseF: 'semGlicoseF' },
        depois: [{ falar: 'depoisFermentacao' }, { xp: 40, motivo: 'Fermentação lática realizada' }, { insignia: 'planoB' }]
      }
    },

    // Uma fala por balão, com no máximo 3 frases: [quem fala, texto]
    falas: {
      luanaInicio: [['luana', 'Oi! Eu sou a Luana. Treino para uma corrida de 5 km, mas hoje o fôlego sumiu na metade.'], ['luana', 'Estou respirando rápido, e minhas pernas pedem mais energia. Acho que é tudo culpa dos meus pulmões...'], ['luana', 'Você me ajuda a entender?']],
      luanaDepoisD1: [['luana', 'Então os pulmões trocam os gases, e a respiração celular acontece dentro das minhas células. Mas como uma célula faz isso?']],
      cajuConvite: [['caju', 'Bip! Eu sou o Caju. Aquela cápsula encolhe você até caber dentro de uma célula muscular da Luana.'], ['caju', 'Entre na Encolhedora quando quiser. Se preferir, explore a pista antes.']],
      cajuPista: [['caju', 'Bip! Eu sou o Caju, robô guia. Converse primeiro com a Luana, ali na grama: ela precisa de ajuda.']],
      capsulaFechada: [['caju', 'A Encolhedora ainda está desligada. Fale com a Luana antes de entrar.']],
      luanaEspera: [['luana', 'Vou recuperar o fôlego aqui. Depois me conta o que você viu dentro da minha célula!']],
      placaPista: [['placa', 'Pista da Beira-Rio, Recife. Dizem que há algo escondido atrás da arquibancada.']],

      cajuChegada: [['caju', 'Chegamos ao citosol, o líquido que preenche a célula. Lembre: isto é uma representação, sem escala real.'], ['caju', 'Para começar, a célula empresta 2 ATP a você. O ATP é a molécula que ela usa quando precisa de energia.'], ['caju', 'Primeiro, encontre uma glicose. Siga a luz: ela está no alto do grão de glicogênio, a reserva do músculo.']],
      cajuDica1: [['caju', 'Procure a glicose no alto do grão de glicogênio, seguindo a trilha clara. Depois, leve-a à máquina da glicólise.']],
      cajuDica2: [['caju', 'Você já tem glicose! A máquina da glicólise fica no centro da trilha, aqui mesmo no citosol.']],
      cajuDica3: [['caju', 'O caminho agora é a mitocôndria, no fim da trilha. Lá dentro você vai precisar de piruvato, elétrons e O₂.'], ['caju', 'Se quiser explorar, há uma área opcional ao sul, onde uma fibra trabalha sem oxigênio suficiente.']],
      cajuDica4: [['caju', 'Olhe para cima: as fibras estão contraindo! Quando quiser, volte à pista e conte tudo para a Luana.']],
      placaGlicogenio: [['placa', 'Glicogênio: muitas glicoses ligadas entre si. É assim que o músculo guarda glicose para usar no exercício.']],
      semGlicose: [['mGlicolise', 'Falta a glicose. Sem ela, não há o que transformar: a energia não surge do nada.']],
      semAtp: [['mGlicolise', 'Faltam 2 ATP para dar a partida.']],
      depoisGlicolise: [['mGlicolise', 'Pronto! A glicose virou 2 piruvatos. A etapa formou 4 ATP e gastou 2, então o saldo é de 2 ATP.'], ['caju', 'Os 2 ATP emprestados já foram devolvidos à célula. Os 2 ATP que você tem agora são o saldo da glicólise.']],
      depoisD2: [['caju', 'Repare: quase toda a energia da glicose ainda está nos piruvatos. Leve os dois até a mitocôndria, no fim da trilha.']],
      reverGlicolise: [['mGlicolise', 'Aqui, no citosol, 1 glicose vira 2 piruvatos, com saldo de 2 ATP e sem usar O₂.']],

      guardiaEspera: [['guardia', 'A mitocôndria não recebe glicose inteira. Volte quando a glicólise tiver formado os piruvatos.']],
      portaFechada: [['guardia', 'A passagem está fechada. Fale comigo, aqui ao lado.']],
      guardiaInicio: [['guardia', 'Vejo que você traz 2 piruvatos. Muito bem: é assim que a glicose chega até aqui, já transformada.'], ['guardia', 'Este manjericão também tem mitocôndrias. Antes de abrir, quero saber o que você pensa sobre isso.']],
      guardiaAbre: [['guardia', 'Plantas, animais, fungos: em quase todos eles, há mitocôndrias trabalhando dia e noite.'], ['guardia', 'A passagem está aberta. No centro fica o ciclo de Krebs. Ao fundo, na membrana interna, a cadeia respiratória.']],
      guardiaDepois: [['guardia', 'A membrana interna é cheia de dobras, as cristas. Elas aumentam a área onde a cadeia respiratória funciona.']],
      semPiruvato: [['caju', 'O ciclo só começa com os piruvatos que vêm da glicólise.']],
      depoisKrebs: [['caju', 'Os 6 carbonos da glicose saíram em 6 CO₂. Esse gás vai para o sangue, chega aos pulmões e sai quando a Luana expira.'], ['caju', 'Formaram-se 2 ATP, e você recebeu uma carga de elétrons. Agora leve os elétrons e 6 O₂ até a cadeia respiratória.']],
      reverKrebs: [['caju', 'Na matriz, os piruvatos são oxidados: saem 6 CO₂, 2 ATP e os elétrons que seguem para a cadeia.']],
      semEletrons: [['caju', 'A cadeia precisa dos elétrons que vêm das etapas anteriores. Passe antes pelo ciclo de Krebs.']],
      semO2: [['caju', 'A cadeia parou! No final dela, é o O₂ que recebe os elétrons e forma água.'], ['caju', 'Sem O₂ suficiente, os elétrons não têm para onde ir, e quase não se forma ATP. Junte 6 O₂: eles estão entre as dobras.']],
      depoisCadeia: [['caju', 'Funcionou! O O₂ recebeu os elétrons e formou água, e a energia deles permitiu formar cerca de 32 ATP.'], ['caju', 'Somando tudo: 2 da glicólise, 2 do ciclo de Krebs e 32 daqui. São 36 ATP por glicose, uma estimativa que varia conforme a fonte.'], ['caju', 'Olhe para cima: com ATP, as fibras do músculo contraem! Volte pela cápsula e explique tudo para a Luana.']],
      reverCadeia: [['caju', 'Na membrana interna, os elétrons chegam ao O₂, forma-se água, e a célula obtém a maior parte do ATP.']],

      placaEsforco: [['placa', 'Área opcional: fibra em esforço máximo. Aqui a célula gasta ATP tão depressa que o O₂ que chega não basta.']],
      semGlicoseF: [['caju', 'Aqui também é preciso glicose. Há uma nesta área, em cima dos blocos do canto.']],
      depoisFermentacao: [['caju', 'O piruvato virou lactato aqui mesmo, no citosol. O saldo foi de 2 ATP, contra cerca de 36 quando a respiração celular se completa.'], ['caju', 'Rende pouco, mas é rápido. Por isso ajuda em um tiro de velocidade, e não em uma corrida longa.'], ['caju', 'A fermentação não cria energia extra: a maior parte continua guardada no lactato.']],
      reverFermentacao: [['caju', 'Fermentação lática: no citosol, o piruvato vira lactato, e o saldo é de 2 ATP por glicose.']],
      mioglobina: [['mioglobina', 'Psiu! Eu guardo oxigênio dentro do músculo. Pode levar os que estão flutuando por aqui.']],

      luanaVolta: [['luana', 'Você voltou! E aí, o que acontece dentro da minha célula?'], ['luana', 'Conta na ordem, que eu quero entender o caminho inteiro.']],
      luanaFim: [['luana', 'Agora faz sentido! O cuscuz do café da manhã vira glicose, e minhas células transferem a energia dela para o ATP.'], ['luana', 'Eu ofego porque o corpo precisa levar mais O₂ às células e eliminar mais CO₂. Os pulmões ajudam, mas a respiração celular é nas células.'], ['luana', 'Vou começar mais devagar e treinar aos poucos. Com o treino, meus músculos podem até formar mais mitocôndrias. Valeu!']],
      luanaTchau: [['luana', 'Bora correr! Se quiser, volte à célula: ainda pode haver segredos por lá.']]
    },

    desafiosOrdem: ['D1', 'D2', 'D6'],

    sinteses: {
      explicacao: {
        quem: 'Explique para Luana',
        rodadas: [
          { titulo: 'O caminho da energia', conteudo: 'Etapas da respiração celular', instrucao: 'Toque nos cartões na ordem em que as coisas acontecem.', certo: 'Isso! A energia estava na glicose, passou para o ATP e virou movimento e calor. Em nenhum momento ela foi criada.',
            cartoes: [
              { texto: 'A digestão do cuscuz libera glicose, que vai pelo sangue até o músculo.', dica: 'tudo começa com o alimento.' },
              { texto: 'No citosol, a glicólise transforma a glicose em 2 piruvatos.', dica: 'pense na primeira máquina que você ligou, ainda fora da mitocôndria.' },
              { texto: 'Na matriz da mitocôndria, o piruvato é oxidado e libera CO₂ e elétrons.', dica: 'qual foi a primeira máquina dentro da mitocôndria?' },
              { texto: 'Na membrana interna, o O₂ recebe os elétrons, e forma-se a maior parte do ATP.', dica: 'os elétrons precisam chegar a algum lugar antes de haver tanto ATP.' },
              { texto: 'O ATP é usado na contração do músculo, e Luana corre.', dica: 'para que a célula usa o ATP?' }] },
          { titulo: 'A saída do CO₂', conteudo: 'Transporte e eliminação do CO₂', instrucao: 'E o gás carbônico? Toque nos cartões na ordem do caminho dele.', certo: 'Perfeito! Os carbonos que Luana expira vieram da glicose. É assim que a respiração celular e a pulmonar se conectam.',
            cartoes: [
              { texto: 'O CO₂ se forma na mitocôndria.', dica: 'onde você viu as bolhas de CO₂ aparecerem?' },
              { texto: 'O CO₂ sai da célula e vai para o sangue.', dica: 'para chegar longe, ele precisa de um transporte.' },
              { texto: 'O sangue leva o CO₂ até os pulmões.', dica: 'qual órgão troca gases com o ar?' },
              { texto: 'Luana expira, e o CO₂ sai para o ar.', dica: 'esse é o último passo.' }] }
        ]
      }
    },

    insignias: {
      citosol: { nome: 'Primeiro saldo', texto: 'Realizou a glicólise no citosol.' },
      usina: { nome: 'Mitocôndria a todo vapor', texto: 'Completou as etapas da respiração celular.' },
      planoB: { nome: 'Plano B da célula', texto: 'Descobriu a fermentação lática na área opcional.' },
      curiosidade: { nome: 'Olhar curioso', texto: 'Encontrou todos os segredos.' },
      fisiologista: { nome: 'Fisiologista da corrida', texto: 'Explicou para Luana de onde vem a energia do movimento.' }
    },

    segredos: {
      expiracao: { nome: 'Gordura que vira ar', texto: 'Quando o corpo usa gordura como combustível, cerca de 84% da massa dela sai como CO₂, pela expiração. O resto sai como água.' },
      nucleos: { nome: 'Muitos núcleos', texto: 'Uma fibra muscular esquelética é uma célula com muitos núcleos. Ela se forma pela união de várias células menores.' },
      mioglobina: { nome: 'Reserva de oxigênio', texto: 'A mioglobina é uma proteína que guarda O₂ no músculo. Baleias e focas têm muita, o que ajuda nos mergulhos longos.' },
      iogurte: { nome: 'Fermentação na geladeira', texto: 'Bactérias também fazem fermentação lática. É assim que o leite vira iogurte e coalhada.' },
      dna: { nome: 'DNA próprio', texto: 'A mitocôndria tem o próprio DNA. Em humanos, ele é herdado quase sempre da mãe.' }
    },

    // O primeiro objetivo cuja condição vale é o que aparece na tela; o id dele é a etapa salva no progresso
    objetivos: [
      { id: 'concluida', texto: 'Missão concluída. O portal leva à sala de Bioenergética', quando: { marcas: ['concluida'] }, mapa: 'pista', alvos: ['portalSala'] },
      { id: 'explicar', texto: 'Explique para Luana o que você descobriu', quando: { marcas: ['cadeia'] }, mapa: 'pista', alvos: ['luana'], },
      { id: 'conhecer-luana', texto: 'Conheça a Luana, na pista', quando: { sem: ['conheceuLuana'] }, mapa: 'pista', alvos: ['luana'] },
      { id: 'encolher', texto: 'Entre na Encolhedora', quando: { sem: ['entrou'] }, mapa: 'pista', alvos: ['capsula'] },
      { id: 'pegar-glicose', texto: 'Pegue uma glicose no grão de glicogênio', quando: { sem: ['glicolise'], faltaItem: { glicose: 1 } }, mapa: 'celula', alvos: ['glicose1'] },
      { id: 'glicolise', texto: 'Leve a glicose à máquina da glicólise', quando: { sem: ['glicolise'] }, mapa: 'celula', alvos: ['mGlicolise'] },
      { id: 'desafio-glicolise', texto: 'Responda à máquina da glicólise', quando: { sem: ['feitoD2'] }, mapa: 'celula', alvos: ['mGlicolise'] },
      { id: 'abrir-mitocondria', texto: 'Leve os piruvatos à guardiã da mitocôndria', quando: { sem: ['portaAberta'] }, mapa: 'celula', alvos: ['guardia'] },
      { id: 'krebs', texto: 'Use os piruvatos no ciclo de Krebs', quando: { sem: ['krebs'] }, mapa: 'celula', alvos: ['mKrebs'] },
      { id: 'juntar-o2', texto: 'Junte 6 O₂ para a cadeia respiratória', quando: { sem: ['cadeia'], faltaItem: { o2: 6 } }, mapa: 'celula', alvos: ['o2a', 'o2b', 'o2c', 'o2d', 'o2e', 'o2f', 'o2g', 'o2h', 'o2i', 'o2j'] },
      { id: 'cadeia', texto: 'Ligue a cadeia respiratória', quando: { sem: ['cadeia'] }, mapa: 'celula', alvos: ['mCadeia'] }
    ]
  });
})(window.iChamps = window.iChamps || {});
