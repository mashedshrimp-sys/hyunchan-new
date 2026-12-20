# HyunChan 粉丝站 · 部署与更新指南（Supabase 版）

本项目是从原 WorkBuddy 云版本**完整独立**出来的副本：数据、后台、图片全部迁移到 Supabase + 静态托管，不再依赖 WorkBuddy。原站 `hyunchan-fansite/` 保持原样继续运行，两者互不影响。

---

## 目录结构

```
hyunchan-fansite-v2/
├── index.html / profiles.html / timeline.html / schedule.html
├── gallery.html / media.html / admin.html
├── assets/
│   ├── js/config.js        ← 唯一需要你填写配置的地方
│   ├── css/style.css
│   └── img/                ← 抠像、Banner、头像、视频封面（已落盘）
├── photos/                 ← 合照（含云端迁移来的 cloud-1）
├── data/
│   ├── seed.sql            ← 一次性导入 Supabase 的建表+数据脚本
│   └── backup/*.json       ← 本地快照（未配置 Supabase 时的降级数据）
└── tools/sync_bili_covers.py ← B站封面补录脚本
```

---

## 第一步：创建 Supabase 项目（约 3 分钟）

1. 打开 https://supabase.com → Sign in（GitHub 账号可直接登录）
2. New project，填写：
   - Name：任意，如 `hyunchan-fansite`
   - Database Password：设置一个强密码并**妥善保存**
   - Region：选离你近的，如 `Southeast Asia (Singapore)` / `East Asia (Tokyo)`
3. 等待项目创建完成（约 1–2 分钟）

## 第二步：导入数据

1. 左侧菜单进入 **SQL Editor** → New query
2. 打开本项目的 `data/seed.sql`，把**全部内容**粘贴进去
3. 点击 **Run**。看到 `Success. No rows returned` 即成功
4. 验证：左侧 **Table Editor**，应能看到 `content / events / photos / videos / settings` 五张表，数据都在

> `seed.sql` 可重复执行（先 drop 再建），但注意：重跑会**清空你在后台新增的数据**。仅在首次迁移或需要重置时执行。

**如果 Table Editor 里一张表都没有**：先回 SQL Editor 看刚才 Run 的结果——只要有红色报错，整批语句就会回滚（Supabase 把整个脚本放在一个事务里）。常见原因：
- 用了旧版 `seed.sql`（旧版开头有 `DROP POLICY IF EXISTS ... ON settings`，首次运行时 `settings` 表还不存在，会报 `relation "settings" does not exist`）。**重新打开本项目最新的 `data/seed.sql`，全选复制再 Run**。
- 粘贴时漏了开头或结尾的语句。
- 退出了项目，进到了另一个 Supabase 项目里。

成功后 SQL Editor 底部会显示 `Success. No rows returned`，刷新 Table Editor 即可看到 5 张表。

**如果前台页面数据为空 / 后台报 401 permission denied**：新版 Supabase 默认不给 `anon` / `authenticated` 角色表权限，仅有 RLS 策略不够。解决：在 SQL Editor 再跑一次 `data/grant-fix.sql`（纯授权，不删表不丢数据）。最新版的 `seed.sql` 末尾已包含这段 GRANT，重跑 seed 也会自动带上。

## 第三步：填写前端配置

打开 `assets/js/config.js`，把顶部两处填空：

```js
const SUPABASE_CONFIG = {
  url: 'https://你的项目ID.supabase.co',
  anonKey: 'sb_publishable_xxx 或 eyJhbGciOi...',
}
```

### 去哪里找这两个值（Supabase 新版控制台）

> Supabase 控制台已改版：旧的 `Project Settings → API` 页面取消了，密钥统一移到 **Settings → API Keys**。如果左侧找不到，先确认你已经**点进了具体项目**，而不是停在项目列表页。

**方法一（最快）：Connect 对话框**

项目页面右上角点 **Connect** 按钮，弹出的对话框里直接显示 **Project URL** 和 **Publishable key**，点旁边的复制图标即可。

**方法二：Settings → API Keys**

左侧最下方 **Project Settings（齿轮图标）→ API Keys**，页面上有两个标签页：

| 标签页 | 找什么 |
|---|---|
| **Publishable and secret API keys**（新） | 若还没有 key，先点 **Create new API keys**，然后复制 **Publishable key**（`sb_publishable_` 开头） |
| **Legacy API keys**（旧） | 复制 **anon key**（`eyJ` 开头的长 JWT 字符串） |

两种 key 本站都支持，推荐用新的 **publishable key**。

**Project URL** 在 Connect 对话框里就有；也可在 **Project Settings → General** 页面顶部找到，形如 `https://abcdefghijklmno.supabase.co`。

- ⚠️ 只复制 **anon / publishable** 这类公开 key；**service_role / secret key 绝不能填**，也不要提交到仓库

## 第四步：配置邮箱验证码登录（后台入口）

后台 `admin.html` 用邮箱 OTP 登录，首次登录的邮箱自动成为管理员。

1. Supabase 左侧 **Authentication → Providers → Email**，确认已启用
2. **Authentication → URL Configuration**：
   - Site URL 填你的正式网址（部署后填 Cloudflare Pages 给的域名）
   - Redirect URLs 加上 `你的域名/admin.html`
3. 免费版默认用 Supabase 自带邮件服务，每小时有发信额度限制；正式使用建议配置自定义 SMTP（**Authentication → Email Templates / SMTP Settings**）

> 首个登录邮箱会成为唯一管理员（写入 `settings.admin_uid`）。请用它来登录后台，其他人登录会被拒绝。

## 第五步：部署到 Cloudflare Pages

### 5.1 推送到 GitHub

> 本地 git 仓库**已初始化并完成首次提交**（分支 `main`，43 个文件）。
> 你只需在 GitHub 建一个 **Public 空仓库**，然后在项目目录执行：

```bash
cd hyunchan-fansite-v2
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

- 若推送时弹出登录窗口，用浏览器 GitHub 账号授权即可（Windows 会弹 Git Credential Manager）
- 建仓库时**不要**勾选 "Add a README / .gitignore / license"，否则会产生冲突；建空仓库即可
- 若提示 remote 已存在，用 `git remote set-url origin https://github.com/你的用户名/仓库名.git` 替换

> 本项目已实际推送完成：仓库 `https://github.com/mashedshrimp-sys/hyunchan-new`，分支 `main`，43 个文件核对无误。以后本地改完代码，用 `git add -A && git commit -m "更新说明" && git push origin main` 即可触发 Cloudflare 自动重新部署。

### 5.2 连接 Cloudflare Pages

1. 登录 https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 授权 GitHub，选择刚建的仓库
3. 构建配置：
   - Framework preset：**None**（纯静态站）
   - Build command：**留空**
   - Build output directory：**`/`（根目录）**
4. 环境变量：无需（配置已写死在 `config.js`；anon key 本身可公开）
5. Save and Deploy，等待约 1 分钟

部署完成后 Cloudflare 会给出网址。**本项目实际网址**：

```
https://hyunchan-new.mashedshrimp.workers.dev
```

> 说明：Cloudflare 给的是 `workers.dev` 域名而非 `pages.dev`，这是新版 Cloudflare 的正常行为，功能完全一样，不影响使用。

### 5.3 回填 Supabase 的 Site URL（重要，后台登录的前提）

在 Supabase 左侧 **Authentication → URL Configuration**：

- **Site URL** 填：`https://hyunchan-new.mashedshrimp.workers.dev`
- **Redirect URLs** 加一条：`https://hyunchan-new.mashedshrimp.workers.dev/admin.html`

⚠️ 这一步**必须做**，否则后台登录邮件里的链接会跳错地方，导致登录失败。

---

## 日常更新方法

网站网址：`https://hyunchan-new.mashedshrimp.workers.dev`

### 最常用：改内容（不用碰代码，不用 git）

打开后台：

```
https://hyunchan-new.mashedshrimp.workers.dev/admin.html
```

用**邮箱验证码**登录后，即可在网页上修改：

| 能改什么 | 位置 |
|---|---|
| 首页文案、人物简介、头像/SKZOO 图 | 后台对应管理区 |
| 合照（上传、标签、删除） | 照片管理 |
| 行程 / 时间线节点 | 行程管理 |
| 视频（合作曲、舞台、综艺、二创、短视频） | 视频管理 |

- 改完**立即生效**，刷新前台即可看到，无需重新部署
- **首次登录的邮箱自动成为管理员**，请牢记这个邮箱；其他人登录会被拒绝
- 后台登录依赖 5.3 步的 URL 配置，若邮件链接跳错地方，先检查那一步

### 较少用：改页面样式 / 结构（需要重新部署）

这种改动要改代码文件，流程是：本地改文件 → 提交 → 推送到 GitHub → Cloudflare 自动重新部署。

⚠️ 你的电脑没装 git，在自己终端敲 `git` 会报错。这类改动**直接告诉我改什么**，我来帮你改文件、提交并推送，你不用操作命令行。

### 特殊情况

| 想做什么 | 怎么做 |
|---|---|
| 补 B 站视频封面 | 告诉我，我本地跑 `python tools/sync_bili_covers.py`，自动抓取真实封面 |
| 重置全部数据（清空后台改动） | 我帮你重跑 `data/seed.sql`，谨慎使用 |
| 数据来源检查 / 连接排查 | 我本地跑 `python tools/_check_config.py` |

**后台无法登录？** 检查：① `config.js` 是否已填 Supabase 配置；② Supabase 的 Site URL 是否匹配当前域名；③ 邮箱额度是否用尽。未配置 Supabase 时，前台会自动显示本地快照数据，但后台不可用——这是预期行为。

---

## 与原站的关系

- **原站** `hyunchan-fansite/`：仍用 WorkBuddy 云，线上地址不变，继续可用
- **本站** `hyunchan-fansite-v2/`：独立 Supabase + Cloudflare Pages，与原站数据完全隔离
- 两边后台改数据互不影响

## 敏感信息清单（已处理）

- 原 `config.js` 里的 WorkBuddy `publishableKey` / `resourceId` / `endpoint`：**已移除**
- 原 `.workbuddy/applications.yaml`、`.genie` 平台标识文件：**已移除**
- `settings.admin_uid`（WorkBuddy 账号标识）：**未迁移**，改用 Supabase 用户 ID
- 4 张 base64 头像、4 张 base64 视频封面、1 张 base64 照片：**已落盘为静态图片**，数据表存相对路径
