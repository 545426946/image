# 流光相册（Netlify 版）

一个可直接部署到 Netlify 的网页相册：

- 用户自己选择本地图片上传
- 图片持久化保存到 Netlify Blobs
- 页面采用现代化卡片瀑布流布局和动态效果

## 本地运行

1. 安装依赖

```bash
npm install
```

2. 登录 Netlify（首次需要）

```bash
npx netlify login
```

3. 启动本地开发

```bash
npm run dev
```

4. 打开本地地址（通常 `http://localhost:8888`）

## 部署到 Netlify

1. 把项目推到 GitHub（可选但推荐）
2. 在 Netlify 新建站点并关联仓库
3. 构建设置：
   - Build command: `npm run build`
   - Publish directory: `.`
4. 部署完成后即可使用上传和云端保存能力

## 说明

- 当前上传方式为前端读取图片为 Base64，再调用函数保存
- 为了页面体验，建议控制单图大小在 6MB 内
