# GCS Proxy

一个基于 Next.js 的 Google Cloud Storage 代理服务，用于通过公开URL访问GCS文件。

## 功能特性

- 🚀 支持所有 `/api/...` 路径的动态代理
- 📁 自动转发到 GCS 公开存储桶
- 🔄 流式传输文件内容
- 📋 保持原始文件的 MIME 类型和响应头
- ⚡ 内置缓存控制
- 🛠️ 支持 HEAD 请求检查文件存在性

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

复制 `.env.local` 文件并设置您的 GCS bucket 名称：

```bash
# .env.local
GCS_BUCKET_NAME=your-actual-bucket-name
```

### 3. 启动开发服务器

```bash
pnpm dev
```

服务器将在 http://localhost:3000 启动。

## API 使用

### 基本用法

所有以 `/api/` 开头的请求都会被代理到 GCS：

```
GET /api/images/photo.jpg
-> 代理到: https://storage.googleapis.com/{BUCKET_NAME}/images/photo.jpg

GET /api/documents/file.pdf
-> 代理到: https://storage.googleapis.com/{BUCKET_NAME}/documents/file.pdf

GET /api/folder/subfolder/file.txt
-> 代理到: https://storage.googleapis.com/{BUCKET_NAME}/folder/subfolder/file.txt
```

### 支持的HTTP方法

- **GET**: 获取文件内容
- **HEAD**: 检查文件是否存在（返回文件元数据）

### 响应头

代理会转发以下GCS响应头：

- `Content-Type`: 文件MIME类型
- `Content-Length`: 文件大小
- `Last-Modified`: 最后修改时间
- `ETag`: 文件标识符
- `Cache-Control`: 缓存控制（默认1小时）

### 错误处理

- **404**: 文件不存在
- **403**: 访问被拒绝
- **500**: 服务器内部错误

错误响应格式：
```json
{
  "error": "File not found or access denied",
  "status": 404,
  "statusText": "Not Found",
  "path": "images/photo.jpg"
}
```

## 部署

### Vercel 部署

1. 将代码推送到 GitHub
2. 在 Vercel 中导入项目
3. 设置环境变量 `GCS_BUCKET_NAME`
4. 部署

### 其他平台

确保在部署平台设置环境变量：
- `GCS_BUCKET_NAME`: 您的GCS存储桶名称

## 注意事项

1. **公开访问**: 此代理仅适用于公开可访问的GCS存储桶
2. **无认证**: 不支持需要认证的私有存储桶
3. **缓存**: 默认设置1小时缓存，可根据需要调整
4. **安全性**: 建议在生产环境中添加适当的访问控制

## 技术栈

- Next.js 15 (App Router)
- TypeScript
- Node.js Fetch API

## 开发

```bash
# 开发模式
pnpm dev

# 构建
pnpm build

# 生产模式
pnpm start

# 代码检查
pnpm lint
