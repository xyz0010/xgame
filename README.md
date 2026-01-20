# Phaser 游戏项目

这是一个基于 Phaser 3 的网页游戏。

## 🎮 如何开始游戏

### 方法 1: 在线游玩 (如果已部署)
直接访问部署后的网址。

### 方法 2: 本地运行
由于浏览器安全策略（CORS），你不能直接双击 `index.html` 打开。你需要一个本地服务器。

**推荐方式 (VS Code):**
1. 安装 "Live Server" 插件。
2. 右键点击 `index.html`，选择 "Open with Live Server"。

**使用 Python:**
如果在安装了 Python 的电脑上：
```bash
python -m http.server
```
然后在浏览器访问 `http://localhost:8000`。

## 🚀 如何发布/分享给别人

要让别人通过网址访问你的游戏，你需要将其托管到网络服务器上。以下是几种免费且简单的方法：

### 方案 A: 使用 Vercel (最推荐，最简单)
1. 注册一个 [Vercel](https://vercel.com/) 账号。
2. 安装 Vercel CLI 或直接在网页控制台操作。
3. **网页操作**: 
   - 将整个项目文件夹上传到 GitHub。
   - 在 Vercel 中导入该 GitHub 仓库。
   - 点击部署 (Deploy)。
   - 完成后，你会获得一个 `https://your-project.vercel.app` 的网址，发给朋友即可。

### 方案 B: 使用 GitHub Pages
1. 在 GitHub 上创建一个新仓库。
2. 将项目所有文件上传/推送到该仓库。
3. 进入仓库的 **Settings** -> **Pages**。
4. 在 **Source** 下选择 `main` 分支 (或 `master`)，文件夹选择 `/ (root)`。
5. 点击 Save。
6. 等待几分钟，GitHub 会生成一个链接 (例如 `https://username.github.io/repo-name/`)。

### 方案 C: 使用 Netlify
1. 注册 [Netlify](https://www.netlify.com/)。
2. 登录后，直接将你的项目文件夹**拖拽**到 Netlify 的控制面板中。
3. 它会自动上传并部署，几秒钟后你就会得到一个可访问的网址。

## 📁 文件结构
- `index.html`: 游戏入口网页。
- `demo.js`: 游戏主要逻辑代码。
- `phaser.js`: 游戏引擎库。
- `assets/`: 图片和资源文件夹。
