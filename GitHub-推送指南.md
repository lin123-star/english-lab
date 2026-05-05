# English Lab 项目推送到 GitHub 指南

本文档用于把当前 `english-lab` 项目代码推送到 GitHub，包含 GitHub 网页端操作和本地命令行操作（Windows PowerShell）。

## 1. 推送前准备

1. 安装 Git（若未安装）
- 官网：https://git-scm.com/
- 安装完成后在 PowerShell 执行：

```powershell
git --version
```

2. 配置 Git 用户信息（首次使用必做）

```powershell
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

3. 进入项目根目录

```powershell
cd D:\english-lab
```

## 2. GitHub 网页端操作

1. 登录 GitHub：https://github.com
2. 点击右上角 `+` -> `New repository`
3. Repository name 填写：`english-lab`（也可自定义）
4. 选择可见性：`Private` 或 `Public`
5. 不要勾选 `Add a README file`、`Add .gitignore`、`Choose a license`
- 原因：本地项目已经有代码，避免首次 push 产生不必要冲突。
6. 点击 `Create repository`
7. 创建后会看到仓库地址，记下以下任一地址：
- HTTPS: `https://github.com/<你的用户名>/english-lab.git`
- SSH: `git@github.com:<你的用户名>/english-lab.git`

## 3. 建议先添加 .gitignore

为避免把虚拟环境、Node 依赖和密钥推送到 GitHub，建议在项目根目录创建 `.gitignore`。

示例内容：

```gitignore
# Python
backend/venv/
backend/__pycache__/
backend/*.db
*.pyc

# Env
backend/.env

# Frontend
frontend/node_modules/
frontend/dist/

# OS / IDE
.DS_Store
.vscode/
```

如果你还没有 `.gitignore`，先创建后再执行后续步骤。

## 4. 本地初始化并首次推送

在 `D:\english-lab` 目录执行：

```powershell
# 1) 初始化 Git 仓库
git init

# 2) 添加所有文件到暂存区
git add .

# 3) 首次提交
git commit -m "chore: initial commit"

# 4) 将默认分支改为 main（可选但推荐）
git branch -M main

# 5) 添加远程仓库地址（替换为你的仓库地址）
git remote add origin https://github.com/<你的用户名>/english-lab.git

# 6) 推送到 GitHub
git push -u origin main
```

## 5. 后续日常提交流程

每次开发完成后执行：

```powershell
cd D:\english-lab
git status
git add .
git commit -m "feat: 简述本次改动"
git push
```

## 6. 身份认证说明（HTTPS / SSH）

### 6.1 HTTPS 方式

GitHub 已不支持账号密码直接 push，需要使用 Personal Access Token（PAT）。

创建 PAT 路径：
- GitHub 右上角头像 -> `Settings`
- `Developer settings` -> `Personal access tokens` -> `Tokens (classic)`
- `Generate new token`
- 建议至少勾选 `repo` 权限

推送时：
- Username: 你的 GitHub 用户名
- Password: 填写 PAT（不是 GitHub 登录密码）

### 6.2 SSH 方式（推荐长期使用）

1. 生成密钥：

```powershell
ssh-keygen -t ed25519 -C "你的邮箱"
```

2. 启动 ssh-agent 并添加密钥：

```powershell
Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent
ssh-add $env:USERPROFILE\.ssh\id_ed25519
```

3. 复制公钥内容并添加到 GitHub：

```powershell
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub
```

GitHub 路径：
- 头像 -> `Settings` -> `SSH and GPG keys` -> `New SSH key`

4. 测试连接：

```powershell
ssh -T git@github.com
```

5. 把远程地址改为 SSH（如果之前是 HTTPS）：

```powershell
git remote set-url origin git@github.com:<你的用户名>/english-lab.git
```

## 7. 常见问题排查

1. `remote origin already exists`
- 说明远程仓库已设置，执行：

```powershell
git remote -v
git remote set-url origin https://github.com/<你的用户名>/english-lab.git
```

2. `rejected` / `fetch first`
- 远程有你本地没有的提交，先拉取再推送：

```powershell
git pull --rebase origin main
git push
```

3. 不小心提交了 `.env`
- 先从 Git 追踪中移除并重新提交：

```powershell
git rm --cached backend/.env
git commit -m "chore: stop tracking env"
git push
```

- 同时确保 `.gitignore` 里已有 `backend/.env`。

## 8. 推送成功的验证

1. 打开你的 GitHub 仓库页面
2. 确认出现 `backend/`、`frontend/`、`README.md`
3. 查看 `Commits`，确认最新提交信息与本地一致

---

如果你希望，我还可以再给你一份“团队协作版”文档（包含分支命名规范、PR 流程和 Code Review 约定）。
