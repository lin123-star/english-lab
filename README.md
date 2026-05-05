# 📖 English Lab — 完整前后端项目

AI驱动的个人英语学习系统 · Gemini 2.5 Flash Lite

---

## 项目结构

```
english-lab/
├── backend/
│   ├── main.py                 FastAPI 入口
│   ├── requirements.txt
│   ├── .env.example            → 复制成 .env 填入 key
│   ├── models/
│   │   └── database.py         SQLAlchemy 数据模型
│   ├── routers/
│   │   ├── ai.py               AI工具接口（5个学习功能）
│   │   └── progress.py         打卡/进度接口
│   └── services/
│       └── gemini.py           Gemini API 封装
│
└── frontend/
    ├── index.html
    ├── vite.config.js           带反向代理到后端
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx              笔记本主框架 + 页签路由
        ├── index.css            纸质笔记本风格
        ├── api/client.js        所有API调用封装
        └── pages/
            ├── Dashboard.jsx    今日任务 + 打卡 + 数据
            ├── Scene.jsx        情境词汇激活器
            ├── Mirror.jsx       说话镜子（三版英文）
            ├── Dissect.jsx      财经新闻解剖台
            ├── Roleplay.jsx     角色扮演对话
            ├── Watch.jsx        视频学习 + AI理解测试
            └── Growth.jsx       成长历史 + 词库
```

---

## 快速启动

### 第一步：配置后端

```bash
cd backend

# 复制环境变量文件
cp .env.example .env

# 编辑 .env，填入你的 Gemini API Key
# GEMINI_API_KEY=your_key_here

# 安装依赖
pip install -r requirements.txt

# 启动后端（端口 8000）
uvicorn main:app --reload --port 8000
```

访问 http://localhost:8000/docs 看到 Swagger 文档说明后端正常。

### 第二步：启动前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器（端口 5173）
npm run dev
```

访问 http://localhost:5173 即可看到网站。

---

## 功能说明

| 页面 | 功能 | 打卡 |
|------|------|------|
| Today | 今日任务清单 + 30天日历 + 统计 | 汇总 |
| Scene | 输入场景 → 生成10个核心词 + 例句 | ✓ |
| Mirror | 中文 → 3种英文版本（正式/口语/地道） | ✓ |
| Dissect | 粘贴财经新闻 → 词汇/句型/简化/含义 | ✓ |
| Roleplay | 选角色→英语对话→实时纠错 | ✓ |
| Watch | 看YouTube视频→AI测验→计入打卡 | ✓ |
| Growth | 词库 + 早期vs近期写作对比分析 | — |

---

## 换模型

只需修改 `.env` 一行：

```env
# Gemini 系列
GEMINI_MODEL=gemini-2.5-flash-lite-preview-06-17
GEMINI_MODEL=gemini-2.5-flash
GEMINI_MODEL=gemini-2.5-pro
```

如需换成 Claude / DeepSeek，修改 `backend/services/gemini.py` 文件中的 `ask()` 和 `chat()` 函数即可，其余代码不变。

---

## 获取 Gemini API Key

1. 访问 https://aistudio.google.com/apikey
2. 创建 API Key（免费额度够用）
3. 填入 `.env` 文件

---

## 生产部署建议

- 后端：Railway / Render / VPS + Nginx
- 前端：`npm run build` → 静态文件托管到 Vercel / Nginx
- 数据库：生产环境建议换 PostgreSQL（修改 DATABASE_URL 即可）

---

## GitHub 代码推送文档

- 详见：`GitHub-推送指南.md`
