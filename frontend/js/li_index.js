/**
 * 姓名：李佳 | 学号：23001011029 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页 canvas 背景动画（粒子连线），不用任何第三方库
 */
(function () {
  const li_canvas = document.getElementById('li_bgCanvas');
  const li_ctx = li_canvas.getContext('2d');

  let li_width = 0;
  let li_height = 0;
  let li_dpr = 1;
  const li_particles = [];
  const li_mouse = { x: -9999, y: -9999 };

  const li_COLORS = ['#fb7299', '#00aeec', '#ffffff'];
  const li_LINK_DISTANCE = 130;
  const li_MOUSE_DISTANCE = 160;

  /** 按屏幕尺寸分配粒子数量 */
  function li_getCount() {
    const li_area = li_width * li_height;
    return Math.min(110, Math.max(40, Math.round(li_area / 16000)));
  }

  /** 初始化画布尺寸 */
  function li_resize() {
    li_dpr = window.devicePixelRatio || 1;
    li_width = window.innerWidth;
    li_height = window.innerHeight;
    li_canvas.width = li_width * li_dpr;
    li_canvas.height = li_height * li_dpr;
    li_ctx.setTransform(li_dpr, 0, 0, li_dpr, 0, 0);
  }

  /** 生成一个粒子 */
  function li_createParticle() {
    return {
      x: Math.random() * li_width,
      y: Math.random() * li_height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 0.8,
      color: li_COLORS[Math.floor(Math.random() * li_COLORS.length)]
    };
  }

  /** 初始化粒子集合 */
  function li_initParticles() {
    li_particles.length = 0;
    const li_count = li_getCount();
    for (let li_i = 0; li_i < li_count; li_i++) {
      li_particles.push(li_createParticle());
    }
  }

  /** 绘制一帧 */
  function li_draw() {
    li_ctx.clearRect(0, 0, li_width, li_height);

    // 粒子移动与边界回弹
    li_particles.forEach(function (li_p) {
      li_p.x += li_p.vx;
      li_p.y += li_p.vy;
      if (li_p.x < 0 || li_p.x > li_width) li_p.vx *= -1;
      if (li_p.y < 0 || li_p.y > li_height) li_p.vy *= -1;

      li_ctx.beginPath();
      li_ctx.arc(li_p.x, li_p.y, li_p.r, 0, Math.PI * 2);
      li_ctx.fillStyle = li_p.color;
      li_ctx.globalAlpha = 0.75;
      li_ctx.fill();
    });

    // 粒子之间连线
    for (let li_i = 0; li_i < li_particles.length; li_i++) {
      for (let li_j = li_i + 1; li_j < li_particles.length; li_j++) {
        const li_a = li_particles[li_i];
        const li_b = li_particles[li_j];
        const li_dist = Math.hypot(li_a.x - li_b.x, li_a.y - li_b.y);
        if (li_dist < li_LINK_DISTANCE) {
          li_ctx.beginPath();
          li_ctx.moveTo(li_a.x, li_a.y);
          li_ctx.lineTo(li_b.x, li_b.y);
          li_ctx.strokeStyle = 'rgba(251, 114, 153, 0.35)';
          li_ctx.globalAlpha = 1 - li_dist / li_LINK_DISTANCE;
          li_ctx.lineWidth = 0.6;
          li_ctx.stroke();
        }
      }
    }

    // 鼠标附近高亮连线
    li_particles.forEach(function (li_p) {
      const li_md = Math.hypot(li_p.x - li_mouse.x, li_p.y - li_mouse.y);
      if (li_md < li_MOUSE_DISTANCE) {
        li_ctx.beginPath();
        li_ctx.moveTo(li_p.x, li_p.y);
        li_ctx.lineTo(li_mouse.x, li_mouse.y);
        li_ctx.strokeStyle = 'rgba(0, 174, 236, 0.45)';
        li_ctx.globalAlpha = 1 - li_md / li_MOUSE_DISTANCE;
        li_ctx.lineWidth = 0.7;
        li_ctx.stroke();
      }
    });

    li_ctx.globalAlpha = 1;
    window.requestAnimationFrame(li_draw);
  }

  li_resize();
  li_initParticles();
  li_draw();

  window.addEventListener('resize', function () {
    li_resize();
    li_initParticles();
  });

  window.addEventListener('mousemove', function (li_e) {
    li_mouse.x = li_e.clientX;
    li_mouse.y = li_e.clientY;
  });

  window.addEventListener('mouseleave', function () {
    li_mouse.x = -9999;
    li_mouse.y = -9999;
  });

  console.log('首页加载完成：bilibili 模仿站 | 23001011029 李佳');
})();
