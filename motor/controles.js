/* Controles: toque (direcional, câmera, botões) e teclado com mouse. */
(function (iC) {
  'use strict';
  class Controles {
    constructor(tela, el, signal) { // signal: desliga todos os ouvintes ao encerrar o jogo
      this.sinal = { signal };
      this.x = 0; this.y = 0; this.pulo = false; this.interagir = false; this.toque = false;
      this.camX = 0; this.camY = 0; this.ativo = false; this.teclas = {};
      this.tela = tela; this.el = el;
      if (matchMedia('(pointer: coarse)').matches) this.usarToque(true);
      this.ligarTeclado(); this.ligarPonteiros();
    }
    usarToque(sim) { this.toque = sim; document.body.classList.toggle('toque', sim); }
    soltar() { // chamado sempre que uma janela abre
      this.x = this.y = this.camX = this.camY = 0; this.teclas = {}; this.pulo = this.interagir = false;
      this.dedoDir = this.dedoCam = null; this.pino(0, 0);
      if (document.pointerLockElement) document.exitPointerLock();
    }
    ligarTeclado() {
      const mapa = { KeyW: 'f', ArrowUp: 'f', KeyS: 't', ArrowDown: 't', KeyA: 'e', ArrowLeft: 'e', KeyD: 'd', ArrowRight: 'd' };
      const eixo = () => {
        if (this.dedoDir != null) return;
        this.x = (this.teclas.d ? 1 : 0) - (this.teclas.e ? 1 : 0);
        this.y = (this.teclas.f ? 1 : 0) - (this.teclas.t ? 1 : 0);
      };
      addEventListener('keydown', (ev) => {
        if (!this.ativo) return;
        if (mapa[ev.code]) { this.usarToque(false); this.teclas[mapa[ev.code]] = true; eixo(); ev.preventDefault(); }
        else if (ev.code === 'Space') { if (!ev.repeat) this.pulo = true; ev.preventDefault(); }
        else if (ev.code === 'KeyE' && !ev.repeat) { this.interagir = true; ev.preventDefault(); }
      }, this.sinal);
      addEventListener('keyup', (ev) => { if (mapa[ev.code]) { this.teclas[mapa[ev.code]] = false; eixo(); } }, this.sinal);
      addEventListener('blur', () => { this.teclas = {}; eixo(); }, this.sinal);
    }
    pino(dx, dy) { this.el.pino.style.transform = `translate(${dx}px,${dy}px)`; }
    ligarPonteiros() {
      const { direcional, pular, interagir } = this.el, R = 46;
      const dir = (ev) => {
        const b = direcional.getBoundingClientRect();
        let dx = ev.clientX - (b.left + b.width / 2), dy = ev.clientY - (b.top + b.height / 2);
        const m = Math.hypot(dx, dy);
        if (m > R) { dx *= R / m; dy *= R / m; }
        this.x = dx / R; this.y = -dy / R; this.pino(dx, dy);
      };
      direcional.addEventListener('pointerdown', (ev) => {
        if (!this.ativo) return;
        this.dedoDir = ev.pointerId; direcional.setPointerCapture(ev.pointerId); dir(ev); ev.preventDefault();
      }, this.sinal);
      direcional.addEventListener('pointermove', (ev) => { if (ev.pointerId === this.dedoDir) dir(ev); }, this.sinal);
      const fimDir = (ev) => { if (ev.pointerId === this.dedoDir) { this.dedoDir = null; this.x = this.y = 0; this.pino(0, 0); } };
      direcional.addEventListener('pointerup', fimDir, this.sinal); direcional.addEventListener('pointercancel', fimDir, this.sinal);

      this.tela.addEventListener('pointerdown', (ev) => {
        if (!this.ativo) return;
        if (ev.pointerType === 'touch') this.usarToque(true);
        else {
          this.usarToque(false);
          // prende o mouse, se o navegador deixar; senão, basta clicar e arrastar
          try { const p = this.tela.requestPointerLock && this.tela.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* segue com arrastar */ }
        }
        if (this.dedoCam == null) { this.dedoCam = ev.pointerId; this.ux = ev.clientX; this.uy = ev.clientY; }
      }, this.sinal);
      addEventListener('pointermove', (ev) => {
        if (!this.ativo) return;
        if (document.pointerLockElement === this.tela) { this.camX += ev.movementX * 0.0026; this.camY += ev.movementY * 0.0022; return; }
        if (ev.pointerId !== this.dedoCam) return;
        const k = ev.pointerType === 'touch' ? 0.0072 : 0.005;
        this.camX += (ev.clientX - this.ux) * k; this.camY += (ev.clientY - this.uy) * k * 0.8;
        this.ux = ev.clientX; this.uy = ev.clientY;
      }, this.sinal);
      const fimCam = (ev) => { if (ev.pointerId === this.dedoCam) this.dedoCam = null; };
      addEventListener('pointerup', fimCam, this.sinal); addEventListener('pointercancel', fimCam, this.sinal);
      pular.addEventListener('pointerdown', (ev) => { if (this.ativo) this.pulo = true; ev.preventDefault(); }, this.sinal);
      interagir.addEventListener('click', () => { if (this.ativo) this.interagir = true; }, this.sinal);
      this.tela.addEventListener('contextmenu', (ev) => ev.preventDefault(), this.sinal);
    }
  }
  iC.Controles = Controles;
})(window.iChamps = window.iChamps || {});
