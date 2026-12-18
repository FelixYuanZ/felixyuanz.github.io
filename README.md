# 个人学术主页（Jekyll + GitHub Pages）

一个给**还没有科研成果的本科生**用的学术型个人主页脚手架。架构照抄了 kevinhyj.github.io 那类研究者的做法：Jekyll 静态站、内容按类型分 collection、GitHub Actions 云端构建、手写 CSS、完整的 SEO 元数据。

线上部署之后地址就是 `https://felixyuanz.github.io`，免费、永久、无需服务器。

---

## 1. 还需要你本人填的地方

姓名、邮箱、仓库名、链接、头像都已经填成真实值了。剩下的是**只有你自己知道的信息**，共 4 处：

| # | 文件 | 改什么 | 不改会怎样 |
|---|---|---|---|
| 1 | `_data/settings.yml` 的 `interests` + `hero` | 那五个方向标签和首页两句大字，是不是你真的想写的东西 | 别人搜到的关键词不是你的 |
| 2 | `assets/images/og-default.png` | 换成 1200×630 的真实图片 | 微信/Twitter 分享出去没有预览图 |
| 3 | `cv.md` | "专业名称"、课程、GPA、活动那一节的所有 `<!-- TODO -->` | 招生老师一眼看出是模板 |
| 4 | `now.md` | 时间、学校、方向 + 那个 TODO | 同上 |

首页照片：`assets/images/portrait.jpg`（1100×1203，从 1248×1365 的原图等比缩小转成 JPEG，**整张照片不裁切**），在 hero 左边以圆角矩形显示，右边是放大加粗的标题 —— 布局参考了 Yanjie Huang 那类研究者的主页。`assets/images/avatar.png`（180×180，同一张图裁出的头部正方形）给 iOS 的 apple-touch-icon 用。要换照片：把新图存成 `portrait.jpg` 覆盖即可，宽高比不限（宽度 1200px 上下最合适），不用改代码；`_data/settings.yml` 的 `author.photo` 指向它。

**最省事的做法**：在编辑器里全局搜索 `TODO` 和 `（示例）`，逐个确认。已经替你替换掉的占位符：`your-username` → `FelixYuanZ` / `felixyuanz.github.io`；`Eugene` → `徐元哲` / `Felix Xu`；`change-me@example.com` → `2387242844@sjtu.edu.cn`（现在只在 `_data/settings.yml` 里出现两行，其余页面都通过 `{% include em.html %}` 读它，见 1.1）。

> 拉丁名我按"徐 → Xu"写成 `Felix Xu`。如果你以后要投稿、申请、进实验室，学术界更常用护照拼法 **Yuanzhe Xu**，那就把 `_data/settings.yml` 的 `author.name` 改掉（这一行会同时影响页脚和搜索引擎读到的 JSON-LD），站点显示名 `title` 保持"徐元哲 Felix"没问题。

### 1.1 邮箱是怎么防爬虫的

邮箱在**源码里只有一处明文**（`_data/settings.yml` 的 `contact.email`），页面上所有出现它的地方（页脚、首页社交条、`/contact/`、`/cv/`）都走 `_includes/em.html`。这个 include 输出的 HTML 长这样：

```html
<a class="em" data-u="2387242844" data-h="sjtu,edu,cn" href="#">2387242844 at sjtu dot edu dot cn</a>
```

浏览器加载后由 `assets/js/theme.js` 把 `data-h` 按逗号还原成点、和 `data-u` 拼成完整地址，写进链接文字和 `mailto:`，然后**把这两个属性从 DOM 上删掉**。

- **挡得住**：正则型邮箱收割脚本（`[\w.+-]+@[\w-]+\.[\w.]+` 在下载的 HTML 里匹配不到任何东西）、`curl` 类只取源码不执行 JS 的抓取器、以及搜索引擎对邮箱地址的索引。
- **挡不住**：会执行 JavaScript 的抓取器（无头浏览器，成本高，只有专门针对你的人才会用）；**还有你仓库的源码** —— `settings.yml` 里那行永远是明文，任何点开仓库的人都能看到。所以这不是隐私，是**把自动收割的成本抬高**。
- **关掉这个机制**：把模板里的 `{% include em.html %}` 换回 `<a href="mailto:{{ site.data.settings.contact.email }}">…</a>` 就行，JS 找不到 `[data-u]` 会安静地什么都不做。
- **换邮箱**：只改 `_data/settings.yml` 的 `contact.email` 一行，再把 `social` 里那条 `mailto:` 的地址跟着改。别改模板。

> **不要用 Cloudflare 的邮箱混淆**（网上教程里最常见的方案，`data-cfemail` + `/cdn-cgi/l/email-protection`）。它要求站点经过 Cloudflare 的边缘节点，而 `*.github.io` 不经过，Cloudflare 的重写脚本永远不会运行，结果只是链接坏掉。同理，HTML 实体编码（`&#64;`）对任何像样的爬虫都无效 —— 解析器会先还原实体。

> 想更彻底只有两条路：① **公开一个可丢弃的转发地址**（Gmail/Outlook 别名转发到交大邮箱，被刷屏了就换别名，主邮箱不动）—— 性价比最高，且不用改代码；② **改成表单**（Cloudflare Worker + Turnstile，或 Formspree 免费额度）—— 彻底不公开地址，代价是别人不能直接用邮件客户端回复，还要维护一个第三方。现在这个方案够用了，真收到大量垃圾邮件再上 ①。

---

## 2. 部署（一次性，约 15 分钟）

### 2.1 在 GitHub 上建仓库

1. 打开 <https://github.com/new>
2. Repository name 填 **`felixyuanz.github.io`（全小写）**。
   GitHub 官方文档明确规定：用户名里含大写字母时，仓库名必须把字母**全部小写**（"If your user or organization name contains uppercase letters, you must lowercase the letters."）。
   名字错了或大小写不对，地址就变成 `/仓库名/` 子路径，`_config.yml` 里的 url 和 baseurl 都得跟着改。
3. 选 **Public**。
4. **不要**勾选 "Add a README"、不要选 .gitignore、不要选 license —— 本地已经有文件了，勾了会产生冲突。
5. Create repository。

### 2.2 从本机推上去

在 **Git Bash**（不是 PowerShell，Windows 的 PowerShell 里 `cd` 到中文/带空格路径的规则不同）里逐行执行：

```sh
cd D:/A/qoder-default/personal-site
git init
git add -A
git commit -m "个人主页第一版：Jekyll + GitHub Pages"
git branch -M main
git remote add origin https://github.com/FelixYuanZ/felixyuanz.github.io.git
git push -u origin main
```

第一次 push 会弹出浏览器让你登录 GitHub 授权，授权完自动继续。如果弹浏览器失败，用 `git config --global credential.helper manager` 之后再 push。

### 2.3 打开 Pages（这一步最容易漏）

GitHub Pages 有两条构建路径，**二选一**，本站两条都能跑通（A 条我已在线上实测过：首页、`/work/minishell/`、`/blog/`、`/cv/`、`/assets/css/main.css`、`/sitemap.xml`、`/404.html` 全部 200，链接和 permalink 都正确）。

**A. Deploy from a branch —— 最省事，开箱即用**

仓库页面 → **Settings** → 左侧 **Pages** → **Build and deployment** → **Source** 选 **Deploy from a branch** → **Branch** 选 `main` + `/ (root)` → **Save**。

这条路径用的是 GitHub **内置的** `github-pages` gem（截至 2026-11 是 233 版，里面锁的是 Jekyll **3.10.0**），**仓库里的 `Gemfile` 会被整个忽略**，插件只能用官方白名单。本站只依赖 `jekyll-paginate` 和 `jekyll-sitemap`，两个都在白名单里，所以什么都不用配。

**B. GitHub Actions —— 版本可控，报错能看**

Source 选 **GitHub Actions**，其余不用填。然后仓库顶部标签栏点 **Actions**，能看到 "Deploy Jekyll site to Pages" 正在跑，绿色 ✓ 之后访问 `https://felixyuanz.github.io`。

这条走的是 `.github/workflows/pages.yml`：Ruby 3.3 → `bundle install` → `JEKYLL_ENV=production bundle exec jekyll build`，用的就是 `Gemfile` 里写的 **Jekyll 4.3**，和将来你在别的环境里构建结果一致。

> 如果 Actions 里那条工作流根本没出现：说明 `.github/workflows/pages.yml` 没被推上去，检查 `git status` 有没有未提交的改动。

**怎么选**

| | Deploy from a branch | GitHub Actions |
|---|---|---|
| 配置成本 | 三次点击 | 已经配好了，改个下拉框 |
| Jekyll 版本 | GitHub 锁死（现为 3.10），忽略你的 `Gemfile` | `Gemfile` 说了算（本站写的是 4.3） |
| 插件 | 只有官方白名单，`_plugins/` 自定义 Ruby 插件**禁止** | 白名单外的 gem、`_plugins/` 随便用 |
| 构建失败时 | 只发一封邮件，日志基本看不到，线上继续挂旧版本 | Actions 页面有完整日志，红叉一眼看到 |
| 速度 | 排队，几十秒到几分钟 | 公开仓库不限分钟数，一般 40–70 秒 |
| 以后加东西（图片压缩、自动测试、更多 gem） | 加不了 | 往 workflow 里加一步就行 |

**我的建议：现在能打开就别动它。** 这不是"必须用 Actions"，两条路对当前这个站产出是一样的结果。等到出现下面三种情况之一，再把下拉框切到 GitHub Actions，两分钟的事：

1. 页面没更新，你怀疑构建挂了但看不到原因；
2. 你想用白名单外的 gem，或者写 `_plugins/` 里的自定义插件；
3. 你想加构建步骤（压缩图片、生成 RSS、跑链接检查）。

---

## 3. 目录地图

```
_config.yml              站点骨架：链接规则、collection 定义、插件
_data/settings.yml       所有个人信息 —— 日常只用改这个文件
_includes/               页面片段（head / nav / footer / 卡片 / 列表行 / em 邮箱混淆）
_layouts/                6 种页面模板：default page work note reading post essay
index.html               首页
projects/ notes/ reading/ writing/ blog/   五个列表页
cv.md  now.md  contact.md  404.md  单页
_works/                  项目 → 发布到 /work/xxx/
_notes/                  技术笔记 → /note/xxx/
_reading/                论文笔记 → /paper/xxx/
_writing/                课程论文与长文 → /writing/xxx/
_posts/                  博客 → /blog/xxx/（文件名必须是 YYYY-MM-DD-标题.md）
templates/               五种写作模板（不参与构建，抄了就完事）
assets/css/main.css      全站样式，变量集中在文件开头
assets/images/covers/    项目卡片封面（现在是 SVG 占位图）
```

内容类型的分工很重要，别混：

- `_works/` —— 有代码的东西。规则：**没有能跑通的仓库就别写这一类。**
- `_notes/` —— 你困惑过的问题。规则：不写"XX 用法总结"。
- `_reading/` —— 论文。规则：**原文里的数字不要抄**，写"见表 1，自己核对"。
- `_writing/` —— 成篇的写作：课程论文、英文议论文。规则：**正文照录定稿，不改用词**；标题下配中文导读，说清论点和论证路线。
- `_posts/` —— 生活。规则：不写技术。

---

## 4. 日常写作：加一篇新内容

1. 复制 `templates/note.md`（或 work/reading/essay/post）到对应目录，重命名成 `2026-11-20-一个英文短标题.md`
2. 填 front matter（`title` 和 `summary` 必填，`summary` 会出现在列表页）
3. 写正文
4. `git add . && git commit -m "笔记：标题" && git push`
5. 一分钟后线上就有

> 图片放 `assets/images/`，代码块用三个反引号围栏。需要公式时把 front matter 的 `math` 改成 `true`，然后 `\(E=mc^2\)` 写行内式，`\[ ... \]` 写独立式。

---

## 5. 大一没成果时，能做什么（30 个具体选题）

我按"能做出来的概率 × 对申请/进实验室的边际价值"排过序。前 10 个是我认为这学年就该完成的。

### A. 从零实现系列（项目，最容易写出说服力）

1. `minishell` — fork/exec/pipe/重定向/后台任务（本站已给示例）
2. 光线追踪器 — 只用标准库，输出 PPM（已给示例）
3. 正则表达式引擎 — Thompson NFA，再对比回溯法为什么会指数爆炸
4. JSON 解析器 + 一个 `jq` 风格命令行小工具
5. 线程池 + 并发队列 — 交付物是**一张吞吐随线程数变化的曲线图**
6. 手写哈希表，然后回答"为什么标准库的 unordered_map 在我的数据上更慢"
7. 简版 `malloc`（first-fit + 合并空闲块），测碎片率
8. 一个栈式虚拟机，跑一个自己设计的小语言或 Forth 子集
9. HTTP 服务器 — 单线程 `epoll`/IOCP，测 RPS 并解释瓶颈
10. `nand2tetris` 全程 — 从与非门到玩具编译器，十二篇文章的最佳系列之一

这一类的写作规则：**每一篇都要有一个数字**（多少行、多快、加速比、和朴素做法差多少）。数字是最容易验证、也最难造假的东西。

### B. 课程的东西重新做一遍（成本最低）

11. 把被扣分的作业重做，写"当时错在哪、现在怎么判断"
12. 高数/线代里某个定理，用代码验证一次（比如幂法求特征值）
13. 程序设计课的"错题本"整理成公开笔记
14. 一门课结束时写一篇"这门课教的东西和我原本以为的不一样在哪"

### C. 笔记类（写困惑，不写总结）

15. 系统调用为什么慢 / 一个 `printf` 到底走了多远
16. 内存对齐：为什么结构体换个顺序就小了 25%
17. 链接与符号：`undefined reference` 的四种成因
18. 浮点数：`0.1 + 0.2 != 0.3` 的完整解释，以及它怎么让程序死循环
19. 缓存行与 false sharing，配一个能测出差距的实验
20. vtable 的内存布局，画出来
21. RAII 与"为什么 C++ 里没有 finally"
22. `make` 和 `CMake` 各自到底在解决什么问题
23. 我怎么读 man page（工具类经验最容易被人搜到）

### D. 论文类（每周一次，攒索引）

24. 经典先行：Ritchie & Thompson 的 UNIX、Lamport 的时钟、End-to-End、MapReduce —— 这些没有数学门槛，适合起步
25. 每篇配一个"两小时能做完的小实验"，让笔记有可验证的部分
26. 读完 12 篇之后写一篇总述：我对这个方向的理解变了什么

### E. 只有本科生才写得出的东西（差异化）

27. `/now/` 这一页每季更新（脚手架里已经有了）
28. 访谈三个学长学姐："你大一最后悔没做什么"，写成一篇
29. 我给自己开的大一书单 + 每本读完的两句评价
30. 这台 Windows 上的工具链踩坑记录（本机实测、可复现，是搜索流量最好的一类）

**节奏建议**：一学年 12–15 篇足够。项目 6 篇、笔记 6 篇、论文 4 篇，每两周一篇。比这更高产量的话，质量一定在掉。

---

## 6. 想在本地预览？

Jekyll 需要 Ruby，你这台机器上没有。三条路，按推荐顺序：

1. **不预览，直接 push，看线上。** 个人主页 90% 的改动是文字， Actions 一分钟后就给你结果。这是最省事也最不会出错的用法。
2. **GitHub Codespaces（免费额度够用）**：仓库页面上按 `.` 键或者 Code → Codespaces 开个云端 VS Code，终端里 `bundle install && bundle exec jekyll serve`，它会把端口转成浏览器预览。不用装任何东西。
3. **本机装 Ruby+Devkit**：装完在 MSYS2 里选 `msys2-devel` 和 `rake`/`gcc` 组件，再 `gem install jekyll bundler`。Windows 上这条路坑最多，除非你打算长期改样式，否则不值得。

想加 RSS：`Gemfile` 里加一行 `gem "jekyll-feed"`，`_config.yml` 的 `plugins` 里加 `- jekyll-feed`，再把 `_includes/head.html` 里注释掉的那行 `<link rel="alternate">` 恢复。

---

## 7. 这个脚手架的状态（诚实说明）

- 已校验的部分：结构、YAML 前置数据、Liquid 变量与标签配对、include 引用关系、内部链接、Markdown 渲染（表格/代码块/引用块）。做法是用一个自写的 Jekyll 子集渲染器把整站跑了一遍（20 个页面，无警告、无坏链），再把渲染出的 HTML 用无头 Edge 在 1440px 与 360px 两档宽度下截图，逐页看过明暗两种配色。写作栏目（`/writing/` 与 ENGL1000J 那篇论文）是之后新加的：论文正文、Works Cited 与 docx 原文逐段比对过一字不差，页面同样过了本地渲染和截图，真实 Jekyll 的线上效果还没在线上跑过（下一次 push 后确认）。
- 未校验的部分：真正的 `bundle exec jekyll build` 本机跑不了（没有 Ruby），但**线上已经用真 Jekyll 构建成功**，两条路径都验过了：branch 模式（Jekyll 3.10）和 Actions（Jekyll 4.3）各跑绿一次，我逐个 URL 核对过线上产物 —— 首页、四个列表页、`/work/minishell/`、`/note/…`、`/paper/…`、`/cv/`、`/now/`、`/contact/`、`/404.html`、`/assets/css/main.css`、`/assets/js/theme.js`、两张图片、`/sitemap.xml`（16 条 URL）全部 200，permalink 和绝对路径都对。`/blog/page2/` 和 `/feed.xml` 是 404，属于预期：前者只有一篇博客、没有第二页，后者要按第 6 节启用了 `jekyll-feed` 才有。
- 邮箱混淆单独验过：渲染产物里 `2387242844@sjtu.edu.cn` 出现 0 次（只有拆开的 `data-u` / `data-h`），再用无头 Edge 执行 JS 后 dump DOM，确认三个页面都拼回了 `mailto:`、链接文字正确、且 `data-u` 残留 0 个。**这一步依赖 JavaScript**：浏览器禁用 JS 时看到的是 `2387242844 at sjtu dot edu dot cn`，能看懂但点不动。
- 仍然没人替你看过的：数学公式渲染（站内目前没有页面开 `math: true`）、真机上的暗色模式与窄屏（我只在无头浏览器里截过 1440px / 360px）、以及任何一篇示例内容的**事实正确性**。
- 全站示例内容都带「这是示例条目」的引用块。发布前务必核实事实、替换数字，或者整篇删掉——**留着编造的项目比没有项目更糟**。
