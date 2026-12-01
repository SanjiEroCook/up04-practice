/* Дневник практики — фон «линованный лист» + лента журнала */
(function () {
  // ---------- фон: линованная бумага + плавающие фигуры ----------
  var canvas = document.getElementById('stars');
  if (canvas) {
    var ctx = canvas.getContext('2d'), W, H, shapes = [];
    var COLORS = ['30,111,84', '140,47,57', '38,36,29'];
    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      shapes = [];
      var n = Math.min(26, Math.floor(W * H / 60000));
      for (var i = 0; i < n; i++) {
        shapes.push({
          kind: i % 3,                       // 0 круг, 1 квадрат, 2 треугольник
          x: Math.random() * W, y: Math.random() * H,
          r: 8 + Math.random() * 26,
          vx: (Math.random() - .5) * .18,
          vy: (Math.random() - .5) * .14,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - .5) * .004,
          c: COLORS[Math.floor(Math.random() * COLORS.length)],
          a: .05 + Math.random() * .07
        });
      }
    }
    function drawShape(s) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.strokeStyle = 'rgba(' + s.c + ',' + s.a + ')';
      ctx.fillStyle = 'rgba(' + s.c + ',' + (s.a * .6) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (s.kind === 0) { ctx.arc(0, 0, s.r, 0, Math.PI * 2); }
      else if (s.kind === 1) { ctx.rect(-s.r, -s.r, s.r * 2, s.r * 2); }
      else { ctx.moveTo(0, -s.r); ctx.lineTo(s.r, s.r); ctx.lineTo(-s.r, s.r); ctx.closePath(); }
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    function tick() {
      ctx.clearRect(0, 0, W, H);
      // линовка тетради
      ctx.strokeStyle = 'rgba(30,111,84,.07)';
      ctx.lineWidth = 1;
      var step = 34, off = (performance.now() / 160) % step;
      for (var y = -off; y < H + step; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(140,47,57,.08)';
      ctx.beginPath(); ctx.moveTo(70, 0); ctx.lineTo(70, H); ctx.stroke();
      // фигуры
      for (var i = 0; i < shapes.length; i++) {
        var s = shapes[i];
        s.x += s.vx; s.y += s.vy; s.rot += s.vr;
        if (s.x < -60) s.x = W + 60; if (s.x > W + 60) s.x = -60;
        if (s.y < -60) s.y = H + 60; if (s.y > H + 60) s.y = -60;
        drawShape(s);
      }
      requestAnimationFrame(tick);
    }
    window.addEventListener('resize', resize);
    resize(); tick();
  }

  // ---------- лента журнала: записи практик ----------
  var atlas = document.getElementById('atlas');
  if (!atlas || !window.PRACTICES) return;

  var detail = document.getElementById('detail');

  function select(i) {
    entries.forEach(function (el, j) { el.classList.toggle('sel', j === i); });
    var d = window.PRACTICES[i];
    detail.innerHTML =
      '<div class="tag">Запись журнала · практическая работа ' + d.id + '</div>' +
      '<h3>' + d.title + '</h3>' +
      '<p><b>Суть задания:</b> ' + d.task + '</p>' +
      '<p><b>Результат:</b> ' + d.result + '</p>' +
      '<a class="btn" href="practice-' + d.id + '.html">Открыть страницу практики</a> ' +
      '<a class="btn green" href="reports/' + d.file + '" download>Скачать отчёт</a>';
  }

  var entries = window.PRACTICES.map(function (d, i) {
    var el = document.createElement('div');
    el.className = 'entry';
    el.setAttribute('role', 'link');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'Открыть практику ' + d.id + ': ' + d.title);
    el.innerHTML =
      '<div class="num">' + String(d.id).padStart(2, '0') + '</div>' +
      '<div class="name">' + d.title + '</div>' +
      '<div class="go">перейти →</div>';
    el.addEventListener('mouseenter', function () { select(i); });
    el.addEventListener('click', function () { window.open('practice-' + d.id + '.html', '_blank'); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.open('practice-' + d.id + '.html', '_blank'); }
    });
    atlas.appendChild(el);
    return el;
  });

  select(0);
})();
