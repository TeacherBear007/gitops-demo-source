const express = require('express');
const { version } = require('./version');

const app = express();

app.disable('x-powered-by');
app.use(express.json());

// Trang chủ: GET /
app.get('/', (req, res) => {
  res.status(200).type('html').send(`<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>GitOps Demo</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 760px; margin: 48px auto; padding: 0 20px; color: #202938; }
    main { border: 1px solid #d7deea; border-radius: 14px; padding: 28px; }
    code { background: #f1f4f9; padding: 3px 7px; border-radius: 5px; }
    li { margin: 12px 0; }
  </style>
</head>
<body>
  <main>
    <h1>GitOps Mini Production Lab</h1>
    <p>Trang chủ ứng dụng đã chạy thành công trên Node.js / Express.</p>
    <p>Phiên bản hiện tại: <strong>${version}</strong></p>
    <h2>Endpoint kiểm tra</h2>
    <ul>
      <li><code>GET /</code> – Trang chủ</li>
      <li><code>GET /health</code> – Health check</li>
      <li><code>GET /api/info</code> – Thông tin ứng dụng và phiên bản</li>
    </ul>
  </main>
</body>
</html>`);
});

// Kubernetes dùng endpoint này cho readinessProbe và livenessProbe.
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Endpoint giúp kiểm tra phiên bản sau mỗi lần cập nhật image.
app.get('/api/info', (req, res) => {
  res.status(200).json({
    app: 'gitops-demo',
    version
  });
});

module.exports = app;
