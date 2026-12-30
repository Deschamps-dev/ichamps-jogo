/* Os 3 desafios da missão. Cada um: 4 alternativas, 1 com "correta": true, e um feedback por alternativa.
   "explicacao" aparece depois do segundo erro. "conteudo" é o assunto de Biologia, usado para agrupar as respostas. "dificuldade" é o código do catálogo de dificuldades conceituais. */
(function (iC) {
  'use strict';
  iC.missoes = iC.missoes || {};
  const M = iC.missoes['energia-em-movimento'] = iC.missoes['energia-em-movimento'] || {};
  M.desafios = {
    "D1": {
      "titulo": "Respirar é tudo igual?",
      "conteudo": "Respiração pulmonar e respiração celular",
      "enunciado": "No meio do treino, Luana está ofegante e diz: \"Estou respirando mais rápido porque meus pulmões precisam fazer mais respiração celular.\" Qual explicação descreve melhor o que acontece?",
      "alternativas": [
        {
          "letra": "A",
          "texto": "Os pulmões fazem as trocas gasosas; a respiração celular acontece nas células do corpo, como as musculares, que usam O₂ para obter energia da glicose.",
          "feedback": "Isso. Respirar mais rápido aumenta a entrada de O₂ e a saída de CO₂, mas quem usa esse O₂ são as células, principalmente as musculares, que estão trabalhando mais.",
          "correta": true
        },
        {
          "letra": "B",
          "texto": "A respiração celular acontece só nos pulmões, que produzem a energia e a enviam ao corpo pelo sangue.",
          "feedback": "Os pulmões trocam gases com o sangue, mas não produzem energia para o corpo. Cada célula faz sua própria respiração celular. Se a energia viesse dos pulmões, como ela chegaria até o músculo da perna?",
          "dificuldade": "RC-01"
        },
        {
          "letra": "C",
          "texto": "Respiração celular e respiração pulmonar são o mesmo processo, com nomes diferentes.",
          "feedback": "Os dois estão ligados, mas são processos distintos. A respiração pulmonar movimenta gases; a respiração celular é um conjunto de reações químicas dentro das células. Uma planta não tem pulmões: ela faz respiração celular?",
          "dificuldade": "RC-01"
        },
        {
          "letra": "D",
          "texto": "A respiração celular só acontece nos músculos, e apenas durante o exercício.",
          "feedback": "Os músculos de Luana aumentam muito a respiração celular durante o treino, mas ela ocorre o tempo todo em praticamente todas as células, inclusive enquanto Luana dorme. Por que o cérebro precisaria de energia mesmo em repouso?",
          "dificuldade": "RC-05"
        }
      ],
      "explicacao": "Respirar mais rápido aumenta a entrada de O₂ e a saída de CO₂, mas quem usa esse O₂ são as células, principalmente as musculares, que estão trabalhando mais."
    },
    "D2": {
      "titulo": "Para que serve a respiração celular?",
      "conteudo": "Função da respiração celular",
      "enunciado": "Luana tomou café da manhã com cuscuz antes do treino. O amido do cuscuz é digerido em glicose, que chega às células musculares. Qual é a função principal da respiração celular nessas células?",
      "alternativas": [
        {
          "letra": "A",
          "texto": "Produzir energia nova para o músculo.",
          "feedback": "A energia não é criada: ela é transformada. A energia usada pelo músculo já estava armazenada nas ligações químicas da glicose. Se a célula criasse energia, por que Luana precisaria comer?",
          "dificuldade": "RC-07"
        },
        {
          "letra": "B",
          "texto": "Transferir a energia química da glicose para moléculas de ATP, liberando parte dela como calor.",
          "feedback": "Exatamente. O ATP é a \"moeda\" que a célula usa para a contração muscular. A parte que vira calor explica por que Luana esquenta durante a corrida.",
          "correta": true
        },
        {
          "letra": "C",
          "texto": "Transformar a glicose em oxigênio para o músculo usar.",
          "feedback": "Na respiração celular, o O₂ é consumido, não produzido. A glicose é transformada em CO₂ e água. Que processo, em outro tipo de ser vivo, libera O₂?",
          "dificuldade": "RC-04"
        },
        {
          "letra": "D",
          "texto": "Eliminar o gás carbônico do sangue.",
          "feedback": "Eliminar CO₂ é papel da respiração pulmonar. O CO₂ é um produto da respiração celular, não a sua finalidade. Se o CO₂ é um resto, o que a célula ganha com o processo?",
          "dificuldade": "RC-01"
        }
      ],
      "explicacao": "O ATP é a \"moeda\" que a célula usa para a contração muscular. A parte que vira calor explica por que Luana esquenta durante a corrida."
    },
    "D6": {
      "titulo": "E as plantas?",
      "conteudo": "Respiração celular nas plantas",
      "enunciado": "Luana colocou um vaso de manjericão no quarto, e a tia disse que é perigoso porque \"planta só respira à noite\". Na escola, a turma deixou um manjericão numa câmara fechada com sensor de CO₂. No escuro, o CO₂ subiu. Sob luz forte, o CO₂ caiu. Qual é a melhor interpretação?",
      "alternativas": [
        {
          "letra": "A",
          "texto": "A planta respira o tempo todo; sob luz forte, a fotossíntese consome mais CO₂ do que a respiração libera.",
          "feedback": "Isso. O sensor mede o saldo entre os dois processos. A quantidade de O₂ que um vaso consome à noite é muito pequena e não representa risco para Luana.",
          "correta": true
        },
        {
          "letra": "B",
          "texto": "A planta só respira no escuro; na luz, ela só faz fotossíntese.",
          "feedback": "As células da planta precisam de ATP o tempo todo, então respiram de dia e de noite. Na luz, a fotossíntese \"esconde\" a respiração no sensor porque consome mais CO₂ do que ela libera.",
          "dificuldade": "RC-03"
        },
        {
          "letra": "C",
          "texto": "Plantas não fazem respiração celular; a fotossíntese é a respiração delas.",
          "feedback": "A fotossíntese produz glicose; a respiração celular usa a glicose para fazer ATP. As plantas fazem os dois. Se a planta não respirasse, por que o CO₂ subiria no escuro?",
          "dificuldade": "RC-02"
        },
        {
          "letra": "D",
          "texto": "Na luz, a planta faz a respiração \"ao contrário\", transformando CO₂ em O₂.",
          "feedback": "As equações gerais parecem inversas, mas são processos diferentes, com etapas, enzimas e organelas próprias (cloroplasto e mitocôndria). Na luz, os dois acontecem ao mesmo tempo.",
          "dificuldade": "RC-12"
        }
      ],
      "explicacao": "O sensor mede o saldo entre os dois processos. A quantidade de O₂ que um vaso consome à noite é muito pequena e não representa risco para Luana."
    }
  };
})(window.iChamps = window.iChamps || {});
