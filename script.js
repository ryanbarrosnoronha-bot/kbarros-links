/* =============================================================
   K.Barros Residencial Senior — Fundo animado de partículas
   -------------------------------------------------------------
   Desenha partículas douradas flutuantes em um <canvas> fixo.
   As partículas:
     - flutuam lentamente em direções aleatórias;
     - pulsam suavemente de opacidade (efeito "respirar");
     - são repelidas pelo cursor do mouse / toque;
     - reaparecem do lado oposto ao saírem da tela (wrap-around).
   Tudo é encapsulado numa IIFE para não poluir o escopo global.
   ============================================================= */
(function () {
  const canvas = document.getElementById('bg');
  const ctx = canvas.getContext('2d');

  // Dimensões atuais da janela (atualizadas em resize()).
  let W, H;

  // Posição do ponteiro. Começa "fora da tela" para não repelir no início.
  const mouse = { x: -999, y: -999 };

  // Coleção de partículas e quantidade total.
  const particles = [];
  const COUNT = 70;

  // Ajusta o canvas ao tamanho da janela.
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  // (Re)cria as partículas com posição, raio, velocidade e fase aleatórios.
  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * (W || 800),
        y: Math.random() * (H || 600),
        r: Math.random() * 7 + 4,               // raio
        vx: (Math.random() - 0.5) * 0.22,        // velocidade horizontal
        vy: (Math.random() - 0.5) * 0.22,        // velocidade vertical
        alpha: Math.random() * 0.35 + 0.15,      // opacidade base
        pulse: Math.random() * Math.PI * 2       // fase inicial do pulso
      });
    }
  }

  // Loop de animação: limpa, redesenha o fundo e atualiza cada partícula.
  function tick() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fefefe';
    ctx.fillRect(0, 0, W, H);

    particles.forEach(p => {
      // Avança a fase do pulso e calcula a opacidade oscilante.
      p.pulse += 0.015;
      const a = p.alpha * (0.75 + 0.25 * Math.sin(p.pulse));

      // Desenha a partícula (círculo dourado translúcido).
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212,185,140,${a})`;
      ctx.fill();

      // Efeito de repulsão em relação ao mouse:
      // quanto mais perto do cursor, maior o empurrão (até ~100px).
      const mdx = p.x - mouse.x, mdy = p.y - mouse.y;
      const md = Math.sqrt(mdx * mdx + mdy * mdy) || 1;
      const repel = Math.max(0, 1 - md / 100);
      p.x += p.vx + (mdx / md) * repel * 0.5;
      p.y += p.vy + (mdy / md) * repel * 0.5;

      // Wrap-around: reentra pelo lado oposto ao sair da tela.
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;
    });

    requestAnimationFrame(tick);
  }

  // Eventos: rastreia mouse e toque, e reage ao redimensionamento.
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('touchmove', e => {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('resize', resize);

  // Inicialização.
  resize();
  initParticles();
  tick();
})();
