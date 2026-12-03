/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
(function () {
  'use strict';

  var wy_list_el = document.getElementById('wy_gallery_list');
  var wy_count_el = document.getElementById('wy_count');

  function wy_pad(wy_num) {
    return wy_num < 10 ? '0' + wy_num : String(wy_num);
  }

  function wy_formatTime(wy_value) {
    var wy_date = new Date(wy_value);
    if (isNaN(wy_date.getTime())) {
      return wy_value;
    }
    return wy_date.getFullYear() + '-' + wy_pad(wy_date.getMonth() + 1) + '-' +
      wy_pad(wy_date.getDate()) + ' ' + wy_pad(wy_date.getHours()) + ':' +
      wy_pad(wy_date.getMinutes());
  }

  function wy_createPhotoItem(wy_item) {
    var wy_card = document.createElement('article');
    wy_card.className = 'wy_photo';

    var wy_media = document.createElement('div');
    wy_media.className = 'wy_photo__media';

    var wy_img = document.createElement('img');
    wy_img.className = 'wy_photo__img';
    wy_img.src = wy_item.wy_image_url;
    wy_img.alt = wy_item.wy_title;
    wy_img.loading = 'lazy';

    var wy_tag = document.createElement('span');
    wy_tag.className = 'wy_photo__tag';
    wy_tag.textContent = wy_item.wy_category;

    wy_media.appendChild(wy_img);
    wy_media.appendChild(wy_tag);

    var wy_body = document.createElement('div');
    wy_body.className = 'wy_photo__body';

    var wy_title = document.createElement('h3');
    wy_title.className = 'wy_photo__title';
    wy_title.textContent = wy_item.wy_title;

    var wy_summary = document.createElement('p');
    wy_summary.className = 'wy_photo__summary';
    wy_summary.textContent = wy_item.wy_summary;

    var wy_meta = document.createElement('div');
    wy_meta.className = 'wy_photo__meta';
    [
      '来源：' + wy_item.wy_author,
      wy_formatTime(wy_item.wy_publish_time),
      '浏览 ' + wy_item.wy_views
    ].forEach(function (wy_text) {
      var wy_span = document.createElement('span');
      wy_span.textContent = wy_text;
      wy_meta.appendChild(wy_span);
    });

    wy_body.appendChild(wy_title);
    wy_body.appendChild(wy_summary);
    wy_body.appendChild(wy_meta);

    wy_card.appendChild(wy_media);
    wy_card.appendChild(wy_body);
    return wy_card;
  }

  function wy_showEmpty(wy_text) {
    wy_list_el.textContent = '';
    var wy_empty = document.createElement('p');
    wy_empty.className = 'wy_empty';
    wy_empty.textContent = wy_text;
    wy_list_el.appendChild(wy_empty);
  }

  function wy_loadGallery() {
    fetch('/api/gallery')
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('[科技图文接口返回]', wy_data);
        if (wy_data.code !== 0) {
          wy_count_el.textContent = '加载失败';
          wy_showEmpty(wy_data.msg);
          return;
        }

        wy_count_el.textContent = '共 ' + wy_data.data.wy_total + ' 条图文';
        wy_list_el.textContent = '';

        if (wy_data.data.wy_total === 0) {
          wy_showEmpty('暂无图文数据');
          return;
        }

        wy_data.data.wy_list.forEach(function (wy_item) {
          wy_list_el.appendChild(wy_createPhotoItem(wy_item));
        });
      })
      .catch(function (wy_err) {
        console.error('[请求科技图文失败]', wy_err);
        wy_count_el.textContent = '加载失败';
        wy_showEmpty('请求后端接口失败，请确认服务已在 http://localhost:8601 运行');
      });
  }

  wy_loadGallery();
})();
