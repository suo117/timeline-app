# SSH 认证 → GitHub 推送 → Vercel 部署

本文档记录 **世说蓝语（shishuolanyu）** 项目从本机配置 SSH、推送到 GitHub，再到 Vercel 线上部署的完整流程。

| 项目 | 说明 |
|------|------|
| GitHub 仓库 | https://github.com/Bruce28401/shishuolanyu |
| SSH 地址 | `git@github.com:Bruce28401/shishuolanyu.git` |
| 框架 | Next.js 14（App Router） |
| 默认分支 | `main` |

> 本地文件夹名可能是 `shishualanyu`，与远程仓库名 `shishuolanyu` 拼写不同，不影响 Git 使用。

---

## 流程总览

```mermaid
flowchart LR
  A[生成 SSH 密钥] --> B[公钥添加到 GitHub]
  B --> C[ssh -T 测试]
  C --> D[git remote 使用 SSH]
  D --> E[git push 到 GitHub]
  E --> F[Vercel 导入仓库]
  F --> G[配置环境变量]
  G --> H[Deploy 上线]
```

---

## 一、配置 SSH 并认证 GitHub

SSH 用于 `git push` / `git pull`，无需每次输入 HTTPS Token。每台电脑需单独配置一对密钥。

### 1.1 macOS / Linux

**1）检查是否已有密钥**

```bash
ls ~/.ssh
```

若已有 `id_ed25519.pub` 或 `id_rsa.pub`，可跳到「添加公钥」。

**2）生成新密钥**

```bash
ssh-keygen -t ed25519 -C "你的GitHub邮箱@example.com"
```

一路回车则默认保存在 `~/.ssh/id_ed25519`；建议设置 passphrase。

**3）启动 agent 并加载私钥**

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

**4）复制公钥**

```bash
pbcopy < ~/.ssh/id_ed25519.pub   # macOS
# Linux: cat ~/.ssh/id_ed25519.pub
```

**5）添加到 GitHub**

1. 打开 https://github.com/settings/keys  
2. **New SSH key** → 粘贴公钥 → **Add SSH key**

**6）测试连接**

```bash
ssh -T git@github.com
```

成功示例：

```text
Hi Bruce28401! You've successfully authenticated, but GitHub does not provide shell access.
```

> 出现 `Operation not permitted` 或连接超时，见本文「常见问题」。

---

### 1.2 Windows（PowerShell）

**1）生成密钥**

```powershell
ssh-keygen -t ed25519 -C "你的GitHub邮箱@example.com"
```

默认路径：`C:\Users\你的用户名\.ssh\id_ed25519`

**2）启动 ssh-agent 并添加私钥**

```powershell
Get-Service ssh-agent | Set-Service -StartupType Manual
Start-Service ssh-agent
ssh-add $env:USERPROFILE\.ssh\id_ed25519
```

若提示没有 `ssh-keygen`，在：**设置 → 应用 → 可选功能** 中安装 **OpenSSH 客户端**。

**3）复制公钥**

```powershell
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub | Set-Clipboard
```

**4）添加到 GitHub**（同 macOS 第 5 步）

**5）测试**

```powershell
ssh -T git@github.com
```

**公司网络封 22 端口时**，创建 `C:\Users\你的用户名\.ssh\config`：

```text
Host github.com
  HostName ssh.github.com
  Port 443
  User git
```

---

## 二、将代码推送到 GitHub

### 2.1 首次推送（本地尚无 Git）

在项目根目录执行：

```bash
cd /path/to/shishualanyu   # 或你的本地目录名

git init -b main
git add -A
git commit -m "Initial commit"

git remote add origin git@github.com:Bruce28401/shishuolanyu.git
git push -u origin main
```

`.gitignore` 已排除 `node_modules`、`.next`、`.env*` 等，**不要把密钥提交到 Git**。

### 2.2 克隆已有仓库（新电脑）

```bash
git clone git@github.com:Bruce28401/shishuolanyu.git
cd shishuolanyu
npm install
```

复制本地 `.env.local`（不要提交），参见第三节环境变量。

### 2.3 日常更新

```bash
git add .
git commit -m "描述本次修改"
git push
```

### 2.4 HTTPS 远程改为 SSH

若 `origin` 仍是 HTTPS：

```bash
git remote -v
git remote set-url origin git@github.com:Bruce28401/shishuolanyu.git
git remote -v
git push
```

### 2.5 配置 Git 提交者信息（可选）

避免 GitHub 贡献图不显示：

```bash
git config --global user.name "Bruce28401"
git config --global user.email "你的GitHub邮箱"
```

---

## 三、在 Vercel 部署

### 3.1 导入 GitHub 仓库

1. 登录 https://vercel.com/dashboard  
2. **Add New…** → **Project**  
3. 选择 **Import** `Bruce28401/shishuolanyu`（需先授权 Vercel 访问 GitHub）  
4. 在 **Configure Project** 页面设置：

| 配置项 | 推荐值 |
|--------|--------|
| **Framework Preset** | **Next.js**（若自动识别为 Other，请手动改为 Next.js） |
| **Root Directory** | `.`（仓库根目录，勿指到子目录） |
| **Build Command** | `npm run build`（Next.js 预设会自动填写） |
| **Output Directory** | **留空** |
| **Install Command** | `npm install` |

5. 配置 **Environment Variables**（见 3.2）  
6. 点击 **Deploy**

推送 `main` 分支后，Vercel 会自动触发**生产环境**部署；其他分支为 **Preview** 预览 URL。

### 3.2 环境变量（必配）

在 Vercel：**Project → Settings → Environment Variables**，为 **Production**（及 Preview，若需要）添加与本地 `.env.local` 一致的变量。

| 变量名 | 说明 | 是否公开 |
|--------|------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL | 是（前端可见） |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 匿名密钥 | 是 |
| `SUPABASE_SERVICE_KEY` | Supabase Service Role（仅服务端） | **否，切勿暴露到前端** |
| `NEXT_PUBLIC_STATIC_ASSET_BASE_URL` | 静态资源 CDN 基址（若使用） | 是 |
| `ADMIN_EMAILS` | 管理员邮箱列表（逗号分隔） | 否 |
| `ENABLE_DEV_ROUTES` | 生产环境建议不设或设为 `false` | 否 |
| `GAME_TEST_SECRET` | 游戏测试密钥（若启用相关功能） | 否 |

本地检查环境变量是否齐全：

```bash
npm run cli:check-env
```

> 旧文档中的 `SUPABASE_SERVICE_ROLE_KEY` 在本项目中应使用 **`SUPABASE_SERVICE_KEY`**（与 `scripts/cli/check-env.js` 一致）。

### 3.3 部署后验证

1. 打开 Vercel 提供的 Production URL  
2. 检查首页、登录、课程/商店等核心页面  
3. **Deployments** 中确认最新构建为 **Ready**  
4. 若 API 报错，优先核对 Supabase 环境变量与 Supabase 控制台 **URL 配置**（Site URL / Redirect URLs 需包含 Vercel 域名）

### 3.4 使用 CLI 部署（可选）

```bash
npm install -g vercel
vercel login
cd /path/to/project
vercel          # 预览
vercel --prod   # 生产
```

CLI 部署同样需要在 Vercel 控制台配置环境变量，或通过 `vercel env pull` 同步。

---

## 四、推荐工作流（多机协作）

| 步骤 | 操作 |
|------|------|
| Mac 开发 | 改代码 → `git push` |
| GitHub | 保存代码、触发 Vercel 构建 |
| Vercel | 自动构建并发布 |
| Windows | `git pull` 拉取最新代码；各自配置 SSH 公钥 |

每台电脑：**独立 SSH 密钥** + **各自 `git config user.email`**。

---

## 五、常见问题

### Q1：`git push` HTTPS 很慢或失败

**处理**：改用 SSH（第二节 2.4）。本仓库已成功使用：

```text
git@github.com:Bruce28401/shishuolanyu.git
```

### Q2：Vercel 自动识别为 **Other**

**处理**：手动选择 **Next.js**；Build 为 `npm run build`，Output **留空**。不要填 `.next` 或 `out`（除非项目配置了 `output: 'export'`）。

### Q3：`ssh -T` 成功但 Vercel 构建失败

1. 查看 Vercel **Build Logs**  
2. 确认环境变量已配置且名称正确  
3. 本地执行 `npm run build` 复现问题  

### Q4：GitHub 网页有代码，但 Vercel 未自动部署

检查：Vercel 项目 **Settings → Git** 是否连到正确仓库与 `main` 分支；GitHub 上是否确实有新 commit。

### Q5：`.env.local` 没有上传

**正常**。密钥只放在 Vercel Environment Variables 和本机 `.env.local`，永不提交 Git。

---

## 六、相关文档

- [部署指南（数据库与优化）](./DEPLOYMENT.md)
- [项目交接摘要](./PROJECT_HANDOVER_SUMMARY.md)
- [当前核心文档索引](./CURRENT_DOCS_INDEX.md)

---

*最后更新：2026-05-18（基于 SSH 推送 GitHub 与 Vercel Next.js 部署实践整理）*
