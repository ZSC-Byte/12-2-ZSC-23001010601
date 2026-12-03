/*
  姓名：邹思成 | 学号：23001010601 |
  时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
*/
const wy_mysql = require('mysql2/promise');

// 把数据库驱动返回的错误转换成可读提示
function wy_describeError(wy_err, wy_host) {
  const wy_code = wy_err.code || '';

  if (wy_code === 'ECONNREFUSED') {
    return '无法连接到 MySQL 服务（' + wy_host + ':3306），请确认 MySQL 服务已启动';
  }
  if (wy_code === 'ER_ACCESS_DENIED_ERROR') {
    return '用户名或密码错误，请重新输入';
  }
  if (wy_code === 'ER_BAD_DB_ERROR') {
    return '指定的数据库不存在';
  }
  if (wy_code === 'ETIMEDOUT' || wy_code === 'PROTOCOL_CONNECTION_LOST') {
    return '连接超时，请检查 MySQL 服务是否可访问';
  }
  return wy_err.message || '连接失败（错误码：' + (wy_code || '未知') + '）';
}

// 使用前端提交的账号密码临时连接一次数据库，验证凭据是否正确
async function wy_testConnection(wy_req, wy_res) {
  const wy_host = process.env.DB_HOST || 'localhost';
  const wy_user = (wy_req.body.wy_user || '').trim();
  const wy_password = wy_req.body.wy_password || '';
  const wy_database = (wy_req.body.wy_database || '').trim();

  if (!wy_user) {
    wy_res.json({ code: 1, msg: '请输入用户名', data: null });
    return;
  }

  let wy_conn = null;
  try {
    wy_conn = await wy_mysql.createConnection({
      host: wy_host,
      port: 3306,
      user: wy_user,
      password: wy_password,
      database: wy_database || undefined,
      connectTimeout: 8000
    });

    const [wy_rows] = await wy_conn.query(
      'SELECT VERSION() AS wy_version, DATABASE() AS wy_current_database'
    );

    wy_res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        wy_version: wy_rows[0].wy_version,
        wy_database: wy_rows[0].wy_current_database || '（未指定数据库）',
        wy_host: wy_host
      }
    });
  } catch (wy_err) {
    const wy_reason = wy_describeError(wy_err, wy_host);
    console.error('[数据库连接失败]', wy_err.code, wy_reason);
    wy_res.json({
      code: 1,
      msg: '数据库连接失败：' + wy_reason,
      data: null
    });
  } finally {
    if (wy_conn) {
      await wy_conn.end().catch(() => {});
    }
  }
}

module.exports = { wy_testConnection };
