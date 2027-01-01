/* Modelos da sala de Bioenergética. Carregados só quando o estudante entra. Frente = -z. */
(function (iC) {
  'use strict';
  const T = window.THREE, M = iC.modelos, C = M.CORES, parte = M.parte;
  const PEDRA = '#D8CCB8', PEDRA2 = '#C4B69E';

  Object.assign(M, {
    esculturaAtp() { // adenosina (bloco escuro) e três fosfatos, girando sobre um pedestal
      const g = new T.Group(), CARB = '#3F3A4A', FOSF = '#F2913D', LIGA = '#FFF8EC';
      parte(g, [[0, 0.2, 0, 2.4, 0.4, 2.4, PEDRA2], [0, 0.75, 0, 1.6, 0.7, 1.6, PEDRA], [0, 1.15, 0, 1.8, 0.14, 1.8, '#E8B42E']]);
      const m = parte(g, [[-1.15, 0, 0, 0.95, 0.95, 0.7, CARB], [-0.5, 0, 0, 0.5, 0.16, 0.16, LIGA], [0, 0, 0, 0.6, 0.6, 0.6, FOSF], [0.42, 0, 0, 0.3, 0.16, 0.16, LIGA], [0.84, 0, 0, 0.6, 0.6, 0.6, FOSF], [1.26, 0, 0, 0.3, 0.16, 0.16, LIGA], [1.68, 0, 0, 0.6, 0.6, 0.6, FOSF]], 0, 2.6, 0);
      return { grupo: g, animar(t) { m.rotation.y = t * 0.5; m.position.y = 2.6 + Math.sin(t * 1.3) * 0.12; } };
    }
  });
})(window.iChamps = window.iChamps || {});
