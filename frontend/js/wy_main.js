/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
(function () {
  'use strict';

  /* ========== 一、页面导航（新建页面后在此数组追加一项） ========== */
  var wy_pages = [
    {
      wy_title: '首页',
      wy_desc: '项目入口，展示项目信息与全部页面导航',
      wy_url: 'index.html'
    },
    {
      wy_title: '数据库连接',
      wy_desc: '输入 MySQL 用户名与密码，测试数据库能否成功连接',
      wy_url: 'database.html'
    },
    {
      wy_title: '科技新闻',
      wy_desc: '从数据库读取科技新闻，展示后端接口地址与新闻列表',
      wy_url: 'news.html'
    },
    {
      wy_title: '科技图文',
      wy_desc: '图片与文字组合的科技图文列表，数据来自 wy_gallery 表',
      wy_url: 'gallery.html'
    },
    {
      wy_title: '在线客服',
      wy_desc: '硅基流动 / 七牛双平台热切换，中华美食街客服人设，支持多轮对话',
      wy_url: 'chat.html'
    },
    {
      wy_title: 'LLM 实践操作痕迹展示',
      wy_desc: 'AI 客服多平台切换、知识库问答（RAG）、图像识别、语音识别',
      wy_url: 'llm-lab.html'
    }
  ];

  var wy_page_list = document.getElementById('wy_page_list');

  function wy_renderPages() {
    wy_pages.forEach(function (wy_page, wy_index) {
      var wy_link = document.createElement('a');
      wy_link.className = 'wy_card';
      wy_link.href = wy_page.wy_url;

      var wy_no = document.createElement('span');
      wy_no.className = 'wy_card__index';
      wy_no.textContent = 'PAGE ' + (wy_index + 1 < 10 ? '0' : '') + (wy_index + 1);

      var wy_title = document.createElement('h3');
      wy_title.className = 'wy_card__title';
      wy_title.textContent = wy_page.wy_title;

      var wy_desc = document.createElement('p');
      wy_desc.className = 'wy_card__desc';
      wy_desc.textContent = wy_page.wy_desc;

      var wy_arrow = document.createElement('span');
      wy_arrow.className = 'wy_card__arrow';
      wy_arrow.textContent = '进入页面 →';

      wy_link.appendChild(wy_no);
      wy_link.appendChild(wy_title);
      wy_link.appendChild(wy_desc);
      wy_link.appendChild(wy_arrow);
      wy_page_list.appendChild(wy_link);
    });

    var wy_empty = document.createElement('div');
    wy_empty.className = 'wy_card wy_card--empty';

    var wy_empty_no = document.createElement('span');
    wy_empty_no.className = 'wy_card__index';
    wy_empty_no.textContent = 'TODO';

    var wy_empty_title = document.createElement('h3');
    wy_empty_title.className = 'wy_card__title';
    wy_empty_title.textContent = '更多页面开发中';

    var wy_empty_desc = document.createElement('p');
    wy_empty_desc.className = 'wy_card__desc';
    wy_empty_desc.textContent = '新页面完成后会自动出现在这里';

    wy_empty.appendChild(wy_empty_no);
    wy_empty.appendChild(wy_empty_title);
    wy_empty.appendChild(wy_empty_desc);
    wy_page_list.appendChild(wy_empty);
  }

  /* ========== 二、canvas 背景粒子动画 ========== */
  var wy_canvas = document.getElementById('wy_canvas');
  var wy_ctx = wy_canvas.getContext('2d');
  var wy_particles = [];
  var wy_width = 0;
  var wy_height = 0;
  var wy_mouse = { wy_x: -9999, wy_y: -9999 };

  function wy_resizeCanvas() {
    var wy_dpr = window.devicePixelRatio || 1;
    wy_width = window.innerWidth;
    wy_height = window.innerHeight;
    wy_canvas.width = wy_width * wy_dpr;
    wy_canvas.height = wy_height * wy_dpr;
    wy_ctx.setTransform(wy_dpr, 0, 0, wy_dpr, 0, 0);
    wy_createParticles();
  }

  function wy_createParticles() {
    var wy_count = Math.min(110, Math.floor((wy_width * wy_height) / 16000));
    wy_particles = [];
    for (var wy_i = 0; wy_i < wy_count; wy_i++) {
      wy_particles.push({
        wy_x: Math.random() * wy_width,
        wy_y: Math.random() * wy_height,
        wy_vx: (Math.random() - 0.5) * 0.45,
        wy_vy: (Math.random() - 0.5) * 0.45,
        wy_r: Math.random() * 1.6 + 0.8
      });
    }
  }

  function wy_drawParticle(wy_p) {
    wy_ctx.beginPath();
    wy_ctx.arc(wy_p.wy_x, wy_p.wy_y, wy_p.wy_r, 0, Math.PI * 2);
    wy_ctx.fillStyle = 'rgba(127, 212, 255, 0.75)';
    wy_ctx.fill();
  }

  function wy_drawLink(wy_a, wy_b, wy_dist, wy_max) {
    var wy_alpha = (1 - wy_dist / wy_max) * 0.35;
    wy_ctx.beginPath();
    wy_ctx.moveTo(wy_a.wy_x, wy_a.wy_y);
    wy_ctx.lineTo(wy_b.wy_x, wy_b.wy_y);
    wy_ctx.strokeStyle = 'rgba(110, 160, 255, ' + wy_alpha.toFixed(3) + ')';
    wy_ctx.lineWidth = 1;
    wy_ctx.stroke();
  }

  function wy_animate() {
    wy_ctx.clearRect(0, 0, wy_width, wy_height);
    var wy_link_dist = 130;

    for (var wy_i = 0; wy_i < wy_particles.length; wy_i++) {
      var wy_p = wy_particles[wy_i];

      wy_p.wy_x += wy_p.wy_vx;
      wy_p.wy_y += wy_p.wy_vy;

      if (wy_p.wy_x < 0 || wy_p.wy_x > wy_width) {
        wy_p.wy_vx = -wy_p.wy_vx;
      }
      if (wy_p.wy_y < 0 || wy_p.wy_y > wy_height) {
        wy_p.wy_vy = -wy_p.wy_vy;
      }

      wy_drawParticle(wy_p);

      for (var wy_j = wy_i + 1; wy_j < wy_particles.length; wy_j++) {
        var wy_q = wy_particles[wy_j];
        var wy_dx = wy_p.wy_x - wy_q.wy_x;
        var wy_dy = wy_p.wy_y - wy_q.wy_y;
        var wy_dist = Math.sqrt(wy_dx * wy_dx + wy_dy * wy_dy);
        if (wy_dist < wy_link_dist) {
          wy_drawLink(wy_p, wy_q, wy_dist, wy_link_dist);
        }
      }

      // 鼠标附近的点会轻微散开，增加交互感
      var wy_mdx = wy_p.wy_x - wy_mouse.wy_x;
      var wy_mdy = wy_p.wy_y - wy_mouse.wy_y;
      var wy_mdist = Math.sqrt(wy_mdx * wy_mdx + wy_mdy * wy_mdy);
      if (wy_mdist < 110 && wy_mdist > 0.01) {
        wy_p.wy_x += (wy_mdx / wy_mdist) * 0.6;
        wy_p.wy_y += (wy_mdy / wy_mdist) * 0.6;
        wy_ctx.beginPath();
        wy_ctx.moveTo(wy_p.wy_x, wy_p.wy_y);
        wy_ctx.lineTo(wy_mouse.wy_x, wy_mouse.wy_y);
        wy_ctx.strokeStyle = 'rgba(127, 212, 255, 0.22)';
        wy_ctx.lineWidth = 1;
        wy_ctx.stroke();
      }
    }

    requestAnimationFrame(wy_animate);
  }

  /* ========== 三、初始化 ========== */
  wy_renderPages();
  wy_resizeCanvas();
  wy_animate();

  window.addEventListener('resize', wy_resizeCanvas);
  window.addEventListener('mousemove', function (wy_event) {
    wy_mouse.wy_x = wy_event.clientX;
    wy_mouse.wy_y = wy_event.clientY;
  });
  window.addEventListener('mouseout', function () {
    wy_mouse.wy_x = -9999;
    wy_mouse.wy_y = -9999;
  });
})();
