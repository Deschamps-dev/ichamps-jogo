/* Jogador: movimento, pulo, colisão e câmera em terceira pessoa. */
(function (iC) {
  'use strict';
  const T = window.THREE;
  const RAIO = 0.32, ALTURA = 1.6, VEL = 5.4, GRAV = 26, PULO = 10.6;

  class Jogador {
    constructor(cena) {
      this.pos = new T.Vector3(); this.vy = 0; this.noChao = false;
      this.giro = 0; this.andando = 0; this.degrau = 0; this.seguro = new T.Vector3();
      this.boneco = iC.modelos.explorador();
      cena.add(this.boneco.grupo);
      this.sombra = new T.Mesh(new T.CircleGeometry(0.45, 16).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: 0x141414, transparent: true, opacity: 0.28, depthWrite: false }));
      cena.add(this.sombra);
      this.cam = { yaw: 0, pitch: 0.38, dist: 6.5, atual: 6.5 };
    }
    colocar(p, yaw) {
      this.pos.set(p[0], p[1], p[2]); this.seguro.copy(this.pos);
      this.vy = 0; this.degrau = 0; this.giro = yaw; this.cam.yaw = yaw;
    }
    atualizar(dt, ctrl, mundo) {
      const m = Math.hypot(ctrl.x, ctrl.y), forca = Math.min(1, m);
      let vx = 0, vz = 0;
      if (m > 0.08) {
        const s = Math.sin(this.cam.yaw), c = Math.cos(this.cam.yaw), nx = ctrl.x / m, ny = ctrl.y / m;
        // câmera olha para -z quando yaw = 0
        vx = (nx * c - ny * s) * VEL * forca; vz = (-nx * s - ny * c) * VEL * forca;
        const alvo = Math.atan2(-vx, -vz);
        let d = alvo - this.giro; d = Math.atan2(Math.sin(d), Math.cos(d));
        this.giro += d * Math.min(1, dt * 14);
        if (ctrl.toque) this.cam.yaw -= nx * forca * dt * 0.8; // a câmera acompanha as curvas no celular
      }
      // tolerância: vale pular um instante depois da beirada ou um pouco antes de tocar o chão
      this.beirada = this.noChao ? 0.16 : Math.max(0, (this.beirada || 0) - dt);
      this.pedido = ctrl.pulo ? 0.16 : Math.max(0, (this.pedido || 0) - dt);
      if (this.pedido > 0 && this.beirada > 0) { this.vy = PULO; this.noChao = false; this.beirada = this.pedido = 0; iC.som.tocar('pulo'); }
      ctrl.pulo = false;
      const passos = Math.max(1, Math.ceil(dt / 0.017));
      const h = dt / passos;
      for (let k = 0; k < passos; k++) {
        this.mover(vx * h, 0, mundo); this.mover(0, vz * h, mundo);
        this.vy = Math.max(-22, this.vy - GRAV * h);
        const ny = this.pos.y + this.vy * h;
        if (!mundo.colide(this.pos.x, ny, this.pos.z, RAIO, ALTURA)) { this.pos.y = ny; this.noChao = false; }
        else {
          if (this.vy < 0) {
            this.noChao = true;
            const topo = Math.floor(ny) + 1;
            if (topo - this.pos.y <= 0.001 && !mundo.colide(this.pos.x, topo, this.pos.z, RAIO, ALTURA)) this.pos.y = topo;
          }
          this.vy = 0;
        }
      }
      if (this.noChao) {
        const x = Math.floor(this.pos.x), y = Math.floor(this.pos.y + 0.01) - 1, z = Math.floor(this.pos.z);
        let firme = true;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) firme = firme && mundo.tem(x + a, y, z + b);
        if (firme) this.seguro.copy(this.pos);
      }
      let caiu = false;
      if (this.pos.y < -7) { this.pos.copy(this.seguro); this.vy = 0; caiu = true; }
      this.degrau *= Math.pow(0.0005, dt);
      this.andando = m > 0.08 && this.noChao ? forca : 0;
      return caiu;
    }
    mover(dx, dz, mundo) {
      if (!dx && !dz) return;
      const x = this.pos.x + dx, z = this.pos.z + dz, y = this.pos.y;
      const bate = mundo.colide(x, y, z, RAIO, ALTURA);
      if (!bate) { this.pos.x = x; this.pos.z = z; return; }
      // sobe sozinho degraus de um bloco, o que ajuda muito no celular
      if (bate === 'bloco' && this.noChao) {
        const topo = Math.floor(y + 0.01) + 1;
        if (!mundo.colide(x, topo, z, RAIO, ALTURA) && !mundo.colide(this.pos.x, topo, this.pos.z, RAIO, ALTURA)) {
          this.degrau += y - topo; this.pos.set(x, topo, z);
        }
      }
    }
    desenharParado(t, dt) { // na tela inicial
      this.boneco.grupo.position.copy(this.pos); this.boneco.grupo.rotation.y = this.giro; this.boneco.animar(t, dt, {}); this.sombra.position.set(this.pos.x, this.pos.y + 0.03, this.pos.z);
    }
    desenhar(t, dt, camera, mundo) {
      const g = this.boneco.grupo, y = this.pos.y + this.degrau;
      g.position.set(this.pos.x, y, this.pos.z); g.rotation.y = this.giro;
      this.boneco.animar(t, dt, { andando: this.andando, noAr: !this.noChao });
      let sy = Math.floor(this.pos.y + 0.01);
      const sx = Math.floor(this.pos.x), sz = Math.floor(this.pos.z);
      while (sy > 0 && !mundo.tem(sx, sy - 1, sz)) sy--;
      this.sombra.visible = sy > 0;
      this.sombra.position.set(this.pos.x, sy + 0.03, this.pos.z);
      // câmera: recua até encostar em algo, para não atravessar paredes
      const c = this.cam, cp = Math.cos(c.pitch);
      const dx = Math.sin(c.yaw) * cp, dy = Math.sin(c.pitch), dz = Math.cos(c.yaw) * cp;
      const ax = this.pos.x, ay = y + 1.75, az = this.pos.z;
      let d = 0.4;
      const livre = (r) => {
        const px = ax + dx * r, py = ay + dy * r, pz = az + dz * r;
        for (const ox of [-0.22, 0.22]) for (const oy of [-0.22, 0.22]) for (const oz of [-0.22, 0.22])
          if (mundo.tem(Math.floor(px + ox), Math.floor(py + oy), Math.floor(pz + oz))) return false;
        return py > 0.3;
      };
      while (d < c.dist && livre(d + 0.15)) d += 0.15;
      c.atual = d < c.atual ? d : c.atual + (d - c.atual) * Math.min(1, dt * 5);
      camera.position.set(ax + dx * c.atual, ay + dy * c.atual, az + dz * c.atual);
      camera.rotation.set(-c.pitch, c.yaw, 0, 'YXZ');
      g.visible = c.atual > 1.1;
    }
    girarCamera(dx, dy) {
      this.cam.yaw -= dx; this.cam.pitch = Math.max(-0.35, Math.min(1.25, this.cam.pitch + dy));
    }
  }
  iC.Jogador = Jogador;
})(window.iChamps = window.iChamps || {});
