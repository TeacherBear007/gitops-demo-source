# Source repo – gitops-demo

Ứng dụng demo Node.js / Express, được làm gọn theo phong cách tổ chức backend của dự án WatchStore bạn đã cung cấp. Đây **không phải bản WatchStore đầy đủ**: frontend, nghiệp vụ cửa hàng và MongoDB được lược bỏ để tập trung thực hành Kubernetes / GitOps.

## 1. Endpoint

| Method | Endpoint | Kết quả |
|---|---|---|
| GET | `/` | Trang chủ HTML, hiển thị phiên bản |
| GET | `/health` | `{"status":"ok"}` |
| GET | `/api/info` | `{"app":"gitops-demo","version":"v1"}` |

Ứng dụng chạy ở cổng `3000`. Không cần MongoDB hoặc file `.env`.

## 2. Chạy thử trên máy

Yêu cầu Node.js 22 trở lên.

```bash
npm install
npm test
npm start
```

Mở `http://localhost:3000`, `http://localhost:3000/health` và `http://localhost:3000/api/info`.

## 3. Build Docker image thủ công

Thay `<github-username>` bằng tên tài khoản GitHub viết thường.

```bash
docker build -t ghcr.io/<github-username>/gitops-demo:v1 .
docker run --rm -p 3000:3000 ghcr.io/<github-username>/gitops-demo:v1
```

Kiểm tra:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/info
```

## 4. Đẩy source lên GitHub và tự động build image bằng GitHub Actions

Tạo repository GitHub rỗng tên `gitops-demo-source` (không khởi tạo README trên GitHub), rồi chạy tại thư mục này:

```bash
git init
git add .
git commit -m "initial gitops demo source"
git branch -M main
git remote add origin https://github.com/<github-username>/gitops-demo-source.git
git push -u origin main
```

Workflow `.github/workflows/docker-publish.yml` chỉ chạy khi bạn đẩy Git tag bắt đầu bằng `v`:

```bash
git tag v1
git push origin v1
```

GitHub Actions sẽ chạy test, build image và push lên GitHub Container Registry (GHCR) với tag `v1` và tag commit SHA.

**Lưu ý GHCR:** Sau lần push đầu tiên, vào GitHub Profile → Packages → `gitops-demo` → Package settings. Đặt package thành **Public** để Kubernetes có thể pull image mà không cần `imagePullSecret`. Không đưa PAT/token vào source code.

## 5. Tạo phiên bản v2

Sửa `src/version.js`:

```js
module.exports = {
  version: 'v2'
};
```

Commit source và đẩy tag mới:

```bash
git add src/version.js
git commit -m "release app v2"
git push origin main
git tag v2
git push origin v2
```

Sau khi GitHub Actions chạy thành công, GHCR có image `ghcr.io/<github-username>/gitops-demo:v2`. Tiếp theo sửa image trong `deployment.yaml` của **manifest repo** từ `:v1` thành `:v2`, commit/push manifest và Sync Argo CD.

## 6. Cấu trúc

```text
01-source-repo/
├── .github/workflows/docker-publish.yml
├── src/
│   ├── app.js
│   ├── app.test.js
│   ├── server.js
│   └── version.js
├── .dockerignore
├── .gitignore
├── Dockerfile
├── package.json
└── README.md
```

## 7. Ghi chú

- Docker image được build từ thư mục gốc của source repo.
- GHCR là registry; GitHub repository lưu mã nguồn, còn GHCR lưu image.
- Argo CD không build source và không push image. Argo CD chỉ đọc manifest repo và đồng bộ tài nguyên Kubernetes.
- Workflow cần GitHub Actions được bật và quyền `packages: write` (đã khai báo trong YAML).
