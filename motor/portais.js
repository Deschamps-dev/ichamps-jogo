/* Portais em arco: serve para a praça e para as salas de cada área da Biologia.
   Cada item da lista: { id, destino, nome, rotulo, angulo, cor, cor2, simbolo }.
   "destino" é o id da missão ou da sala; null deixa o portal fechado. Sem "nome", o portal fechado mostra só "Em breve".
   "angulo" em graus: 0 = em frente (z menor), positivo = direita, 180 = atrás. */
(function (iC) {
  'use strict';
  const AFASTA = 8; // distância entre o portal e o lugar em que o estudante aparece ao voltar por ele
  iC.portaisEmArco = function (M, { mapa, centro: [cx, cz], raio }, lista) {
    M.chegadas = M.chegadas || {};
    return lista.map((p) => {
      const a = p.angulo * Math.PI / 180, x = cx + Math.sin(a) * raio, z = cz - Math.cos(a) * raio, giro = Math.PI - a;
      const pilar = (s) => [x + Math.cos(giro) * s, 2, z - Math.sin(giro) * s, 0.9, 5, 0.9];
      const e = { id: 'portal-' + p.id, mapa, modelo: 'portal', pos: [x, 2, z], giro, cor: p.cor, cor2: p.cor2, simbolo: p.simbolo, aberto: !!p.destino, sempre: true,
        etiqueta: p.destino ? p.nome : p.nome ? p.nome + ' · em breve' : 'Em breve', alturaEtiqueta: 7.4, escalaEtiqueta: 1.9, alturaMarca: 8.3, alcance: 4.2, solidos: [pilar(-2.2), pilar(2.2)] };
      if (p.destino) {
        M.chegadas[p.destino] = { pos: [cx + Math.sin(a) * (raio - AFASTA), 2, cz - Math.cos(a) * (raio - AFASTA)], yaw: Math.atan2(Math.sin(a), -Math.cos(a)) };
        const faz = [{ missao: p.destino }];
        Object.assign(e, { atravessa: true, missao: p.destino, acoes: p.rotulo ? [{ rotulo: p.rotulo, faz }] : [
          { se: { missao: [p.destino, 'nova'] }, rotulo: 'Entrar na missão', faz }, { se: { missao: [p.destino, 'comecada'] }, rotulo: 'Continuar a missão', faz }, { rotulo: 'Visitar de novo', faz }] });
      } else {
        e.solidos.push([x, 2, z, 1.8, 5, 1.8], pilar(-1.2), pilar(1.2));
        e.acoes = [{ rotulo: 'Olhar o portal', faz: [{ falar: 'portalFechado' }] }];
      }
      return e;
    });
  };
})(window.iChamps = window.iChamps || {});
