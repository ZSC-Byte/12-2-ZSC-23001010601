/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
(function () {
  'use strict';

  var wy_form = document.getElementById('wy_db_form');
  var wy_user_input = document.getElementById('wy_user');
  var wy_password_input = document.getElementById('wy_password');
  var wy_database_input = document.getElementById('wy_database');
  var wy_submit = document.getElementById('wy_submit');
  var wy_result = document.getElementById('wy_result');

  function wy_showResult(wy_is_ok, wy_title, wy_items) {
    wy_result.hidden = false;
    wy_result.className = 'wy_result ' + (wy_is_ok ? 'wy_result--ok' : 'wy_result--error');
    wy_result.textContent = '';

    var wy_title_el = document.createElement('span');
    wy_title_el.className = 'wy_result__title';
    wy_title_el.textContent = wy_title;
    wy_result.appendChild(wy_title_el);

    wy_items.forEach(function (wy_text) {
      var wy_item = document.createElement('span');
      wy_item.className = 'wy_result__item';
      wy_item.textContent = wy_text;
      wy_result.appendChild(wy_item);
    });
  }

  function wy_setLoading(wy_is_loading) {
    wy_submit.disabled = wy_is_loading;
    wy_submit.textContent = wy_is_loading ? '连接中…' : '测试连接';
  }

  wy_form.addEventListener('submit', function (wy_event) {
    wy_event.preventDefault();

    wy_setLoading(true);
    wy_showResult(true, '正在连接数据库…', []);

    var wy_body = {
      wy_user: wy_user_input.value.trim(),
      wy_password: wy_password_input.value,
      wy_database: wy_database_input.value.trim()
    };

    fetch('/api/database/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(wy_body)
    })
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[数据库连接结果]', wy_data);
        if (wy_data.code === 0) {
          wy_showResult(true, wy_data.msg, [
            '主机：' + wy_data.data.wy_host,
            '数据库：' + wy_data.data.wy_database,
            'MySQL 版本：' + wy_data.data.wy_version
          ]);
        } else {
          wy_showResult(false, wy_data.msg, ['请检查用户名、密码以及数据库名']);
        }
      })
      .catch(function (wy_err) {
        console.error('[数据库连接请求失败]', wy_err);
        wy_showResult(false, '请求后端失败', ['请确认后端服务已在 http://localhost:8601 运行']);
      })
      .finally(function () {
        wy_setLoading(false);
      });
  });
})();
