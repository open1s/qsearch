<div align="center">

# QSearch

[![smithery badge](https://smithery.ai/badge/@open1s/qsearch)](https://smithery.ai/server/@open1s/qsearch)
![Version](https://img.shields.io/github/v/release/open1s/qsearch)
![License](https://img.shields.io/github/license/open1s/qsearch)
![Issues](https://img.shields.io/github/issues/open1s/qsearch)

**🇨🇳 中文 | [🇺🇸 English](./README.md)**

</div>

`qsearch` 现已同时提供 MCP server、CLI 和本地 daemon，也可以配合 skill 引导的 agent 工作流一起使用，用于联网搜索与内容抓取，无需 API 密钥。

## 赞助商

<div align="center">
  <a href="https://www.swiftproxy.net/?ref=qsearch" rel="sponsored">
    <img src="./docs/assets/sponsors/fa4f0f8f08b622d8487fdb485077d2dd.png" alt="Swiftproxy" width="600">
  </a>
</div>

> [**Swiftproxy**](https://www.swiftproxy.net/?ref=qsearch) 提供高质量静态住宅代理，支持稳定 IP、多账号管理、防关联运营和数据采集，帮助用户打造更安全可靠的自动化环境。静态代理流量有效期 30 天内不限使用，使用优惠码 **`PROXY90`** 可享 **9 折优惠**。


<details>
  <summary><strong style="color: #95cfe4">点击展开查看简单示例效果(deepseek-v3)</strong></summary>

---

### 🧩 示例开始

### prompt: 

> 使用websearch工具查询 《QSearch MCP》，用csdn引擎，查20条记录，告诉我工具返回的engine，以及相关信息，再通过url查询作者是Aasee的文章内容（如果有多篇顺序查询，不要同时查询）。规范输出

---

### assistant: 

我将使用MCP_search工具查询《QSearch MCP》并使用CSDN引擎获取20条记录。



### 查询结果分析

1. **使用的搜索引擎**: CSDN
2. **总记录数**: 20条

### 作者Aasee的文章列表
搜索结果显示有2篇作者是"Aasee."的文章：

1. **文章标题**: "开源 AI 联网搜索工具：QSearch MCP 全新升级，支持多引擎 + 流式响应！"
   **URL**: https://blog.csdn.net/weixin_45801664/article/details/149000138?ops_request_misc=%257B%2522request%255Fid%2522%253A%252203ceec270907178223ab139631d9a81f%2522%252C%2522scm%2522%253A%252220140713.130102334.pc%255Fall.%2522%257D&request_id=03ceec270907178223ab139631d9a81f&biz_id=0&utm_medium=distribute.pc_search_result.none-task-blog-2~all~first_rank_ecpm_v1~rank_v31_ecpm-1-149000138-null-null.142^v102^pc_search_result_base6&utm_term=QSearch%20MCP
   **简介**: 该项目为AI插件开发提供免费、可控的联网搜索能力，支持Bing、百度、CSDN多引擎组合搜索...

2. **文章标题**: "Web Seach 搜索 MCP 启动！"
   **URL**: https://blog.csdn.net/weixin_45801664/article/details/148813614?ops_request_misc=%257B%2522request%255Fid%2522%253A%252203ceec270907178223ab139631d9a81f%2522%252C%2522scm%2522%253A%252220140713.130102334.pc%255Fall.%2522%257D&request_id=03ceec270907178223ab139631d9a81f&biz_id=0&utm_medium=distribute.pc_search_result.none-task-blog-2~all~first_rank_ecpm_v1~rank_v31_ecpm-4-148813614-null-null.142^v102^pc_search_result_base6&utm_term=QSearch%20MCP
   **简介**: 开源Web搜索MCP服务器QSearch上线，解决AI模型无法获取最新网络信息的问题...

### 开始查询第一篇文章内容
我将先查询第一篇文章的全文内容：



# 搜索结果分析

## 工具返回的引擎信息
使用了CSDN搜索引擎进行查询，返回了20条相关记录。

## 作者Aasee的相关文章内容

### 文章1: "开源 AI 联网搜索工具：QSearch MCP 全新升级，支持多引擎 + 流式响应！"
```
🚀 开源 AI 联网搜索工具：QSearch MCP 全新升级，支持多引擎 + 流式响应！

💡「让你的 AI 插件真正能联网」—— 不需要 API Key，搜索结果可控、开箱即用！

项目亮点一览：
✅ 多引擎实时搜索：支持 Bing、百度、CSDN、DuckDuckGo、Exa、Brave
✅ 流式响应(MCP协议)：兼容 Claude 插件(MCP)协议
✅ 文章正文抓取：支持提取 CSDN 博客文章全文
✅ 完全免费 & 无需 API Key
✅ Docker 一键部署

安装方法：
- Git克隆项目: git clone https://github.com/open1s/qsearch
- 或使用Docker: docker run -d --name qsearch -p 3000:3000 -e ENABLE_CORS=true -e CORS_ORIGIN=* ghcr.io/open1s/qsearch:latest

MCP工具支持：
🔍 search：多引擎搜索工具
📄 fetchCsdnArticle：提取 CSDN 文章全文
🧪 fetchLinuxDoArticle：抓取 Linux.do 文章(开发中)

项目地址：
🧩 GitHub: https://github.com/open1s/qsearch
📦 Docker: ghcr.io/open1s/qsearch:latest
```

### 文章2: "Web Seach 搜索 MCP 启动！"
```
开源Web搜索MCP服务器QSearch上线，解决AI模型无法获取最新网络信息的问题。
该项目免费提供百度搜索结果API，支持结构化JSON返回格式，兼容Claude等AI工具的MCP协议。
用户仅需简单安装即可使用，无需API密钥...
```

需要查询其他Aasee作者的文章内容吗？我可以继续为您检索。

### ✅ 示例结束

---
</details>

## 功能特性

- 使用多引擎搜索结果进行网络检索
    - bing
    - baidu
    - ~~linux.do~~ 暂不支持
    - csdn
    - duckduckgo
    - exa
    - brave
    - juejin
    - startpage
    - sogou
    - hackernews
    - keenable
- 支持HTTP代理配置，轻松解决网络访问限制
- 无需API密钥或身份验证
- 返回带标题、URL和描述的结构化结果
- 可配置每次搜索返回的结果数量
- 可自定义默认搜索引擎
- 支持获取单篇文章内容
    - csdn
    - github（README文件）
    - 通用 HTTP(S) 网页 / Markdown 内容

## 选择合适的入口

- `MCP`
  - 适合接入 Claude Desktop、Cherry Studio、Cursor 或其他 MCP 客户端。
- `CLI`
  - 适合一次性本地命令、shell 脚本和终端直用。
- `本地 daemon`
  - 适合需要复用的常驻本地 HTTP 服务，提供 `status`、`GET /health`、`POST /search` 和 `POST /fetch-*`。显式启动命令是 `qsearch serve`，状态检查命令是 `qsearch status`。
- `skill`
  - 适合作为 agent 的引导层，帮助 agent 发现、启用并使用最小可行路径；skill 不替代 MCP、CLI 或本地 daemon，通常推荐与 CLI 和/或本地 daemon 搭配使用。

## 配合 skill 使用

先给 agent 安装 `qsearch` skill：

```bash
npx skills add https://github.com/open1s/qsearch --skill qsearch
```

首次使用时，skill 通常会先检测当前环境里是否已经有可用的 `qsearch` path；如果没有，则先引导安装、启用和验证，确认 capability active 之后，再通过最小可行路径执行搜索或抓取。

如果当前环境里 agent 不能自动完成 setup 或 activation，你也可以明确让它先启动本地 daemon：

```bash
qsearch serve
qsearch status
```

请把安装代理和运行时代理分开理解：

- 安装阶段代理 / 镜像
  - 用于 skill 或 agent 安装 `qsearch`、`playwright` 等 npm 包时。
  - 在受限网络里，npm 自己的代理参数或 npm config 往往比通用 shell 代理变量更稳，例如：

```bash
npm --proxy http://127.0.0.1:7890 --https-proxy http://127.0.0.1:7890 install -g @open1s/qsearch
```

- 运行时代理
  - 用于 daemon 已安装并准备执行联网 `search` / `fetch` 时。
  - 这影响的是 `qsearch serve` 启动后的联网请求，例如：

```bash
USE_PROXY=true PROXY_URL=http://127.0.0.1:7890 qsearch serve
```

如果安装阶段需要 npm 代理，而 daemon 启动后联网 search/fetch 也需要代理，那么这两步要分别处理，不要混成同一种代理设置。

## CLI 与本地 daemon

CLI 用于一次性执行。本地 daemon 是常驻的本地 HTTP 服务，适合重复调用并减少冷启动摩擦。请用 `qsearch serve` 显式启动 daemon，用 `qsearch status` 显式检查状态。

`search`、`fetch-web` 这类 action commands 会在默认本地 daemon 可用时优先尝试走 daemon；如果显式传入 `--daemon-url`，则会固定走该 daemon 路径，并关闭静默回退到 direct execution 的行为。

先构建：

```bash
npm run build
```

启动本地 daemon：

```bash
npm run serve
# 全局安装后：qsearch serve
```

查看状态：

```bash
npm run status -- --json
# 全局安装后：qsearch status --json
```

执行一次性本地 CLI 搜索：

```bash
npm run search:cli -- "open web search" --json
```

说明：
- 裸命令 `qsearch` 走的是 MCP server 兼容入口，不是 agent 自动化里推荐的 daemon 启动方式。
- 做正文提取时，优先先搜索，再对更具体的结果页调用 `fetch-web`。部分首页或重 JS 页面本身就不一定能提取出可读正文。

本地 daemon HTTP API（`serve`、`status`、`GET /health`、`POST /search`、`POST /fetch-*`）请参考 [docs/http-api.md](docs/http-api.md)。

## TODO
- 支持~~Bing~~（已支持）,~~DuckDuckGo~~（已支持）,~~Exa~~（已支持）,~~Brave~~（已支持）,~~Sogou~~（已支持）,~~Hacker News~~（已支持）,Google等搜索引擎
- 支持更多博客论坛、社交软件
- 优化文章内容提取功能，增加更多站点支持
- ~~支持GitHub README获取~~（已支持）

## 安装指南

如果你是把 `qsearch` 当作 MCP server 使用，请继续看下面的 MCP 安装方式。

### NPX 快速启动（推荐）

最快的使用方式：

```bash
# 基本使用
npx @open1s/qsearch@latest

# 带环境变量（Linux/macOS）
DEFAULT_SEARCH_ENGINE=duckduckgo ENABLE_CORS=true npx @open1s/qsearch@latest

# Windows PowerShell
$env:DEFAULT_SEARCH_ENGINE="duckduckgo"; $env:ENABLE_CORS="true"; npx @open1s/qsearch@latest

# Windows CMD
set MODE=stdio && set DEFAULT_SEARCH_ENGINE=duckduckgo && npx @open1s/qsearch@latest

# 跨平台（需要 cross-env，用于本地开发）
# 全局安装
npm install -g @open1s/qsearch
npx cross-env DEFAULT_SEARCH_ENGINE=duckduckgo ENABLE_CORS=true qsearch
```

**环境变量说明：**

| 变量名 | 默认值                     | 可选值 | 说明                                   |
|--------|-------------------------|--------|--------------------------------------|
| `ENABLE_CORS` | `false`                 | `true`, `false` | 启用CORS                               |
| `CORS_ORIGIN` | `*`                     | 任何有效来源 | CORS来源配置                             |
| `DEFAULT_SEARCH_ENGINE` | `bing`                  | `bing`, `duckduckgo`, `exa`, `brave`, `baidu`, `csdn`, `linuxdo`, `juejin`, `startpage`, `sogou`, `hackernews`, `keenable` | 默认搜索引擎                               |
| `USE_PROXY` | `false`                 | `true`, `false` | 启用HTTP代理                             |
| `PROXY_URL` | `http://127.0.0.1:7890` | 任何有效URL | 代理服务器URL                             |
| `FETCH_WEB_INSECURE_TLS` | `false` | `true`, `false` | 仅对 `fetchWebContent` 的请求路径关闭 TLS 校验，不影响 Playwright 浏览器导航。只建议在证书链异常时临时使用 |
| `MODE` | `both`                  | `both`, `http`, `stdio` | 服务器模式：同时支持HTTP+STDIO、仅HTTP或仅STDIO    |
| `PORT` | `3000`                  | 1-65535 | 服务器端口                                |
| `ALLOWED_SEARCH_ENGINES` | 空（全部可用） | 逗号分隔的引擎名称 | 限制可使用的搜索引擎，如默认搜索引擎不在范围，则默认第一个为默认搜索引擎 |
| `SEARCH_MODE` | `auto` | `request`, `auto`, `playwright` | 搜索策略，当前仅对 Bing 生效：强制 HTTP 请求模式（`request`）、强制 Playwright 模式（`playwright`）、或允许 Agent 选择模式（`auto`，默认）。强制模式不向 Agent 暴露 `searchMode` 参数。`auto` 模式下服务端会检查 Playwright 是否真实可用（客户端模块可真实加载，本地启动时还需浏览器二进制真实存在：显式 `PLAYWRIGHT_EXECUTABLE_PATH`、捆绑浏览器或系统 Chrome/Edge）；可用时搜索工具暴露 `searchMode` 参数，并引导 Agent 保持默认 `auto`、仅在 request 结果失败或异常时再重试 `playwright`，不可用时按强制请求模式处理。强制 `playwright` 但不可用时，搜索返回 `browser_unavailable` 错误 |
| `PLAYWRIGHT_PACKAGE` | `auto` | `auto`, `playwright`, `playwright-core` | 启用浏览器模式时优先解析哪种 Playwright 客户端包 |
| `PLAYWRIGHT_MODULE_PATH` | 空 | 绝对路径或相对项目根目录路径 | 复用当前项目外部已经存在的 Playwright 客户端包 |
| `PLAYWRIGHT_EXECUTABLE_PATH` | 空 | 任意有效浏览器二进制路径 | 使用现有 Chromium/Chrome 可执行文件启动浏览器 |
| `PLAYWRIGHT_WS_ENDPOINT` | 空 | 有效的 Playwright `ws://` / `wss://` 地址 | 连接现有远端 Playwright 浏览器服务 |
| `PLAYWRIGHT_CDP_ENDPOINT` | 空 | 有效的 Chromium CDP 地址 | 通过 CDP 连接现有 Chromium 实例 |
| `PLAYWRIGHT_HEADLESS` | `true` | `true`, `false` | Playwright Chromium 是否以无头模式运行 |
| `PLAYWRIGHT_NAVIGATION_TIMEOUT_MS` | `20000` | 正整数 | Playwright 页面导航和 Bing 结果等待超时时间 |
| `QSEARCH_PROFILE_DIR` | `<tmpdir>/qsearch-browser-profiles` | 任意可写目录 | 本地浏览器持久化 profile 的根目录（见下方“浏览器状态说明”） |
| `MCP_TOOL_SEARCH_NAME` | `search` | 有效的MCP工具名称 | 搜索工具的自定义名称；设为 `<disabled>`（bash/zsh 中需引号 `'<disabled>'`，Windows cmd 中需双引号 `"<disabled>"`）可禁用该工具。无效名称会回退到默认值并给出警告
| `MCP_TOOL_FETCH_LINUXDO_NAME` | `fetchLinuxDoArticle` | 有效的MCP工具名称 | Linux.do文章获取工具的自定义名称；设为 `<disabled>`（bash/zsh 中需引号 `'<disabled>'`，Windows cmd 中需双引号 `"<disabled>"`）可禁用该工具。无效名称会回退到默认值并给出警告
| `MCP_TOOL_FETCH_CSDN_NAME` | `fetchCsdnArticle` | 有效的MCP工具名称 | CSDN文章获取工具的自定义名称；设为 `<disabled>`（bash/zsh 中需引号 `'<disabled>'`，Windows cmd 中需双引号 `"<disabled>"`）可禁用该工具。无效名称会回退到默认值并给出警告
| `MCP_TOOL_FETCH_GITHUB_NAME` | `fetchGithubReadme` | 有效的MCP工具名称 | GitHub README获取工具的自定义名称；设为 `<disabled>`（bash/zsh 中需引号 `'<disabled>'`，Windows cmd 中需双引号 `"<disabled>"`）可禁用该工具。无效名称会回退到默认值并给出警告
| `MCP_TOOL_FETCH_JUEJIN_NAME` | `fetchJuejinArticle` | 有效的MCP工具名称 | 掘金文章获取工具的自定义名称；设为 `<disabled>`（bash/zsh 中需引号 `'<disabled>'`，Windows cmd 中需双引号 `"<disabled>"`）可禁用该工具。无效名称会回退到默认值并给出警告
| `MCP_TOOL_FETCH_WEB_NAME` | `fetchWebContent` | 有效的MCP工具名称 | 通用网页/Markdown抓取工具的自定义名称；设为 `<disabled>`（bash/zsh 中需引号 `'<disabled>'`，Windows cmd 中需双引号 `"<disabled>"`）可禁用该工具。无效名称会回退到默认值并给出警告

**常用配置示例：**
```bash
# 启用代理（适用于网络受限地区）
USE_PROXY=true PROXY_URL=http://127.0.0.1:7890 npx @open1s/qsearch@latest

# 仅当目标网站证书链异常时使用
FETCH_WEB_INSECURE_TLS=true npx @open1s/qsearch@latest

# 先走请求，失败后再回退到 Playwright（如果已安装）
SEARCH_MODE=auto npx @open1s/qsearch@latest

# 强制仅使用请求模式
SEARCH_MODE=request npx @open1s/qsearch@latest

# 将搜索工具重命名为 webSearch
MCP_TOOL_SEARCH_NAME=webSearch npx @open1s/qsearch@latest

# 禁用搜索工具
MCP_TOOL_SEARCH_NAME='<disabled>' npx @open1s/qsearch@latest

# 完整配置
DEFAULT_SEARCH_ENGINE=duckduckgo ENABLE_CORS=true USE_PROXY=true PROXY_URL=http://127.0.0.1:7890 PORT=8080 npx @open1s/qsearch@latest
```
> **注意：** `<disabled>` 包含 shell 特殊字符。bash/zsh 中需用单引号 `'<disabled>'`，Windows cmd 中需用双引号 `"<disabled>"`。

浏览器增强 Bing 兜底现在是显式启用，不随发行包默认安装。你可以按下面几种方式手动启用：

1. 本地完整安装 Playwright：
```bash
npm install playwright
npx playwright install chromium
SEARCH_MODE=auto npx @open1s/qsearch@latest
```

2. 只安装精简客户端并复用现有浏览器：
```bash
npm install playwright-core
PLAYWRIGHT_PACKAGE=playwright-core PLAYWRIGHT_EXECUTABLE_PATH=/path/to/chromium SEARCH_MODE=auto npx @open1s/qsearch@latest
```

3. 复用机器上其他位置已经安装好的 Playwright 包：
```bash
PLAYWRIGHT_MODULE_PATH=/absolute/path/to/node_modules/playwright SEARCH_MODE=playwright npx @open1s/qsearch@latest
```

4. 连接现有远端浏览器：
```bash
npm install playwright-core
PLAYWRIGHT_PACKAGE=playwright-core PLAYWRIGHT_WS_ENDPOINT=ws://127.0.0.1:3000/ SEARCH_MODE=auto npx @open1s/qsearch@latest
```

5. 通过 CDP 复用本地 Chrome/Chromium 会话：
```bash
npm install playwright-core

# 先启动带调试端口的 Chrome/Chromium
chrome --remote-debugging-port=9222 --user-data-dir=/tmp/qsearch-chrome

# 再通过 CDP 连接
PLAYWRIGHT_PACKAGE=playwright-core PLAYWRIGHT_CDP_ENDPOINT=http://127.0.0.1:9222 SEARCH_MODE=auto npx @open1s/qsearch@latest
```
如果你想复用自己已经登录过或已经过验证的浏览器会话，这通常是最实用的接入方式。

Windows PowerShell 示例：
```powershell
npm install playwright-core

& "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-port=9222 `
  --user-data-dir="$env:TEMP\qsearch-chrome"
$env:PLAYWRIGHT_PACKAGE="playwright-core"
$env:PLAYWRIGHT_CDP_ENDPOINT="http://127.0.0.1:9222"
$env:SEARCH_MODE="auto"
npx @open1s/qsearch@latest
```

模式说明：
- `request`：只使用请求方式抓 Bing；搜索工具不暴露 `searchMode` 参数、不生成模式提示语
- `playwright`：强制使用 Playwright；搜索工具不暴露 `searchMode` 参数、不生成模式提示语。启动时检查 Playwright 可用性并在配置无效时告警；搜索时返回清晰的 `browser_unavailable` 错误
- `auto`：检查 Playwright 是否真实可用（客户端模块可真实加载；本地启动还需浏览器二进制真实存在）。可用时搜索工具暴露 `searchMode` 参数（request / auto / playwright），并引导 Agent 保持默认 `auto`，仅在 request 结果失败、为空或明显被拦截时再用 `playwright` 重试；不可用时按请求模式处理

补充说明：
- `PLAYWRIGHT_MODULE_PATH` 优先级高于 `PLAYWRIGHT_PACKAGE`
- `PLAYWRIGHT_WS_ENDPOINT` 优先级高于 `PLAYWRIGHT_CDP_ENDPOINT`
- 使用远端端点时，会忽略 `PLAYWRIGHT_EXECUTABLE_PATH` 和本地启动代理参数
- 当 Playwright 可用时，CSDN/知乎文章抓取以及通用网页抓取在遇到拦截页时也会尝试复用浏览器拿到的 cookie 进行重试
- 没有 Playwright 时，`fetchWebContent` 会停留在纯请求路径。公开页面通常仍可抓取，但依赖浏览器 cookie 或浏览器渲染 HTML 的页面可能失败。

浏览器状态说明（本地共享 profile）：
- 本地浏览器模式会跨 fetch、跨进程重启复用持久化 context/页面。同一 origin 的 cookies、storage、cache 和 Service Worker 状态因此会在多次浏览器路径抓取之间保留。
- 这对单用户、有状态抓取是有意为之的取舍（保持反爬状态、避免反复启动浏览器）。如果 daemon 会被多个互不信任的调用方共享，请改用 `PLAYWRIGHT_WS_ENDPOINT`/`PLAYWRIGHT_CDP_ENDPOINT` 连接各自隔离的浏览器，或为每个调用方指定独立的 `QSEARCH_PROFILE_DIR`。
- 此共享状态是服务级的，仅用于匿名访问公共网页：服务本身不会登录任何站点，因此不应承载个人账号密码与登录态，请勿依赖它存放已登录或个性化会话。远程端点（`PLAYWRIGHT_WS_ENDPOINT`/`PLAYWRIGHT_CDP_ENDPOINT`）会继承所连浏览器的状态，若将其指向个人已登录浏览器，该浏览器的登录态与个性化状态也会一并被本服务共享。
- 如需清理 profile 状态：在本地浏览器未运行时，删除 `QSEARCH_PROFILE_DIR`（默认为 `<tmpdir>/qsearch-browser-profiles`）下的浏览器 profile 目录即可。

**Windows 用户注意事项：**
- 在 PowerShell 中使用 `$env:VAR="value"; ` 语法
- 本地开发推荐使用 `npx cross-env` 实现跨平台兼容

### 本地安装

1. 克隆或下载本仓库
2. 安装依赖项：
```bash
npm install
```
   这里只会安装核心 MCP 服务依赖，浏览器兜底能力仍然需要你手动安装或连接 Playwright 客户端。
3. 构建服务器：
```bash
npm run build
```
4. 将服务器添加到您的MCP配置中：

**Cherry Studio:**
```json
{
  "mcpServers": {
    "qsearch": {
      "name": "QSearch MCP",
      "type": "streamableHttp",
      "description": "Multi-engine web search with article fetching",
      "isActive": true,
      "baseUrl": "http://localhost:3000/mcp"
    }
  }
}
```

Windows 下的 NPX 配置：
```json
{
  "mcpServers": {
    "qsearch": {
      "command": "cmd",
      "args": [
        "/c",
        "npx",
        "-y",
        "@open1s/qsearch@latest"
      ],
      "env": {
        "MODE": "stdio",
        "DEFAULT_SEARCH_ENGINE": "duckduckgo",
        "SYSTEMROOT": "C:/Windows"
      }
    }
  }
}
```

代理与 TLS 说明：
- qsearch 现在会在内部显式关闭 Axios 对环境变量代理的自动读取，只走 `USE_PROXY` + `PROXY_URL` 这条显式代理路径。
- 当 `USE_PROXY=true` 时，所有基于 Axios 的网络请求都会统一走配置的 `PROXY_URL` 路径，不再出现一部分请求直连、一部分请求读取环境变量代理的混合行为。
- 如果 `PROXY_URL` 指向的是本地规则代理客户端，该客户端仍然可以自行决定哪些目标走 `DIRECT`、哪些目标走代理。
- 如果 `PROXY_URL` 指向固定上游代理或固定出口，百度、CSDN、掘金、Linux.do、GitHub 这类对地区较敏感的站点表现可能会和之前不同。
- 如果系统里已经设置了 `HTTP_PROXY` 或 `HTTPS_PROXY`，它们不再覆盖服务器内部请求行为。
- Windows 上如果站点缺少中间证书，优先建议配置 `NODE_EXTRA_CA_CERTS`。
- `FETCH_WEB_INSECURE_TLS=true` 只建议作为 `fetchWebContent` 请求路径的兜底方案；它会降低 TLS 校验强度，且不影响 Playwright 浏览器导航。

**VSCode版(Claude开发扩展):**
```json
{
  "mcpServers": {
    "qsearch": {
      "transport": {
        "type": "streamableHttp",
        "url": "http://localhost:3000/mcp"
      }
    },
    "qsearch-sse": {
      "transport": {
        "type": "sse",
        "url": "http://localhost:3000/sse"
      }
    }
  }
}
```

**Claude桌面版:**
```json
{
  "mcpServers": {
    "qsearch": {
      "type": "http",
      "url": "http://localhost:3000/mcp"
    },
    "qsearch-sse": {
      "type": "sse",
      "url": "http://localhost:3000/sse"
    }
  }
}
```

**NPX命令行配置示例:**
```json
{
  "mcpServers": {
    "qsearch": {
      "args": [
        "@open1s/qsearch@latest"
      ],
      "command": "npx",
      "env": {
        "MODE": "stdio",
        "DEFAULT_SEARCH_ENGINE": "duckduckgo",
        "ALLOWED_SEARCH_ENGINES": "duckduckgo,bing,exa"
      }
    }
  }
}
```

**Cherry Studio 本地 STDIO 配置 (Windows):**
```json
{
  "mcpServers": {
    "qsearch-local": {
      "command": "node",
      "args": ["C:/你的项目路径/build/index.js"],
      "env": {
        "MODE": "stdio",
        "DEFAULT_SEARCH_ENGINE": "duckduckgo",
        "ALLOWED_SEARCH_ENGINES": "duckduckgo,bing,exa"
      }
    }
  }
}
```

### Docker部署

使用Docker Compose快速部署：

```bash
docker-compose up -d
```

或者直接使用Docker：
```bash
docker run -d --name qsearch -p 3000:3000 -e ENABLE_CORS=true -e CORS_ORIGIN=* ghcr.io/open1s/qsearch:latest
```

配置环境变量说明：

| 变量名 | 默认值                     | 可选值 | 说明 |
|--------|-------------------------|--------|------|
| `ENABLE_CORS` | `false`                 | `true`, `false` | 启用CORS |
| `CORS_ORIGIN` | `*`                     | 任何有效来源 | CORS来源配置 |
| `DEFAULT_SEARCH_ENGINE` | `bing`                  | `bing`, `duckduckgo`, `exa`, `brave`, `baidu`, `csdn`, `linuxdo`, `juejin`, `startpage`, `sogou`, `hackernews`, `keenable` | 默认搜索引擎 |
| `USE_PROXY` | `false`                 | `true`, `false` | 启用HTTP代理 |
| `PROXY_URL` | `http://127.0.0.1:7890` | 任何有效URL | 代理服务器URL |
| `PORT` | `3000`                  | 1-65535 | 服务器端口 |

然后在MCP客户端中配置：
```json
{
  "mcpServers": {
    "qsearch": {
      "name": "QSearch MCP",
      "type": "streamableHttp",
      "description": "Multi-engine web search with article fetching",
      "isActive": true,
      "baseUrl": "http://localhost:3000/mcp"
    },
    "qsearch-sse": {
      "transport": {
        "name": "QSearch MCP",
        "type": "sse",
        "description": "Multi-engine web search with article fetching",
        "isActive": true,
        "url": "http://localhost:3000/sse"
      }
    }
  }
}
```

## 使用说明

服务器提供六个工具：`search`、`fetchLinuxDoArticle`、`fetchCsdnArticle`、`fetchGithubReadme`、`fetchJuejinArticle` 和 `fetchWebContent`。

本地 daemon HTTP API（`serve`、`status`、`GET /health`、`POST /search`、`POST /fetch-*`）请参考 [docs/http-api.md](docs/http-api.md)。

### search工具使用说明

```typescript
{
  "query": string,        // 搜索查询词
  "limit": number,        // 可选：返回结果数量（默认：10）
  "engines": string[],    // 可选：使用的引擎 (bing,baidu,linuxdo,csdn,duckduckgo,exa,brave,juejin,startpage,sogou,hackernews,keenable) 默认使用当前运行配置
  "searchMode": string    // 可选：request、auto 或 playwright（当前仅对 Bing 生效）
}
```

使用示例：
```typescript
use_mcp_tool({
  server_name: "qsearch",
  tool_name: "search",
  arguments: {
    query: "搜索内容",
    limit: 3,  // 可选参数
    engines: ["bing", "csdn", "duckduckgo", "exa", "brave", "juejin", "sogou"] // 可选参数，支持多引擎组合搜索
  }
})
```

返回示例：
```json
[
  {
    "title": "示例搜索结果",
    "url": "https://example.com",
    "description": "搜索结果的描述文本...",
    "source": "来源",
    "engine": "使用的引擎"
  }
]
```


### fetchCsdnArticle工具使用说明

用于获取CSDN博客文章的完整内容。

```typescript
{
  "url": string    // search 工具使用csdn查询出的url
}
```

使用示例：
```typescript
use_mcp_tool({
  server_name: "qsearch",
  tool_name: "fetchCsdnArticle",
  arguments: {
    url: "https://blog.csdn.net/xxx/article/details/xxx"
  }
})
```

返回示例：
```json
[
  {
    "content": "示例搜索结果"
  }
]
```

### fetchLinuxDoArticle工具使用说明

用于获取Linux.do论坛文章的完整内容。

```typescript
{
  "url": string    // search 工具使用linuxdo查询出的url
}
```

使用示例：
```typescript
use_mcp_tool({
  server_name: "qsearch",
  tool_name: "fetchLinuxDoArticle",
  arguments: {
    url: "https://xxxx.json"
  }
})
```

返回示例：
```json
[
  {
    "content": "示例搜索结果"
  }
]

```


### fetchGithubReadme工具使用说明

用于获取GitHub仓库的README文件内容。

```typescript
{
  "url": string    // GitHub仓库URL（支持HTTPS、SSH格式）
}
```

使用示例：
```typescript
use_mcp_tool({
  server_name: "qsearch",
  tool_name: "fetchGithubReadme",
  arguments: {
    url: "https://github.com/open1s/qsearch"
  }
})
```

支持的URL格式：
- HTTPS: `https://github.com/owner/repo`
- HTTPS with .git: `https://github.com/owner/repo.git`
- SSH: `git@github.com:owner/repo.git`
- 带参数的URL: `https://github.com/owner/repo?tab=readme`

返回示例：
```json
[
  {
    "content": "<div align=\"center\">\n\n# QSearch MCP Server..."
  }
]
```

### fetchWebContent工具使用说明

用于直接抓取公开可访问的 HTTP(S) 链接内容，支持 Markdown 文件（`.md`）、普通网页，以及配置 Playwright 后的 JavaScript 渲染页面。

```typescript
{
  "url": string,          // 公开可访问的 HTTP(S) URL
  "maxChars": number,     // 可选：最大返回字符数（1000-200000，默认30000）
  "renderMode": string,   // 可选：request、auto（默认）或 browser
  "readability": boolean, // 可选：对 HTML 使用 Mozilla Readability
  "includeLinks": boolean // 可选：保留 Readability 输出中的链接
}
```

`request` 不会启动浏览器或使用浏览器 Cookie；`auto` 保持现有的请求优先行为，仅在必要时使用浏览器辅助；`browser` 直接渲染页面，当 Playwright 或浏览器目标不可用时返回明确错误。初始 URL 和最终 URL 仍会经过公网安全校验。

浏览器请求会在继续前重新校验，但该进程不会把 DNS 结果绑定到 Chromium 最终建立的 Socket。远程 Playwright/CDP 端点仍必须使用可信的 DNS 与出站网络策略。

使用示例：
```typescript
use_mcp_tool({
  server_name: "qsearch",
  tool_name: "fetchWebContent",
  arguments: {
    url: "https://raw.githubusercontent.com/open1s/qsearch/main/README.md",
    maxChars: 12000,
    renderMode: "auto"
  }
})
```

返回示例：
```json
{
  "url": "https://raw.githubusercontent.com/open1s/qsearch/main/README.md",
  "finalUrl": "https://raw.githubusercontent.com/open1s/qsearch/main/README.md",
  "contentType": "text/plain; charset=utf-8",
  "title": "",
  "retrievalMethod": "request",
  "truncated": false,
  "content": "# QSearch MCP Server ..."
}
```


### fetchJuejinArticle工具使用说明

用于获取掘金文章的完整内容。

```typescript
{
  "url": string    // 掘金文章URL
}
```

使用示例：
```typescript
use_mcp_tool({
  server_name: "qsearch",
  tool_name: "fetchJuejinArticle",
  arguments: {
    url: "https://juejin.cn/post/7520959840199360563"
  }
})
```

支持的URL格式：
- `https://juejin.cn/post/{文章ID}`

返回示例：
```json
[
  {
    "content": "🚀 开源 AI 联网搜索工具：QSearch MCP 全新升级，支持多引擎 + 流式响应..."
  }
]
```


## 使用限制

由于本工具通过爬取多引擎搜索结果实现，请注意以下重要限制：

1. **频率限制**：
    - 短时间内搜索次数过多可能导致使用的引擎暂时屏蔽请求
    - 建议：
        - 保持合理的搜索频率
        - 审慎使用limit参数
        - 必要时可在搜索间设置延迟

2. **结果准确性**：
    - 依赖对应引擎的HTML结构，可能随引擎改版失效
    - 部分结果可能缺失描述等元数据
    - 复杂搜索运算符可能无法按预期工作

3. **法律条款**：
    - 本工具仅限个人使用
    - 请遵守对应引擎的服务条款
    - 建议根据实际使用场景实施适当的频率限制

4. **搜索引擎配置**：
   - 可通过环境变量`DEFAULT_SEARCH_ENGINE`设置默认搜索引擎
   - 支持的引擎有：bing, duckduckgo, exa, brave, baidu, csdn, linuxdo, juejin, startpage, sogou, hackernews, keenable
   - 当搜索特定网站内容时，会自动使用默认搜索引擎

5. **代理服务配置**：
   - 当某些搜索引擎在特定地区不可用时，可配置HTTP代理
   - 通过环境变量`USE_PROXY=true`启用代理
   - 使用`PROXY_URL`配置代理服务器地址

## 贡献指南

欢迎提交问题报告和功能改进建议！

### 发布 Release

发布由 `.github/workflows/publish.yml` 完成：推送 `v*` 标签时自动运行，也可以在
Actions → Publish → Run workflow 中为已存在的标签手动重跑：

1. **校验**：安装依赖、编译，检查标签与 `package.json` 版本是否一致，打包 npm tarball 并运行测试
2. **npm**：使用 [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers)（可信发布）发布到 npmjs.com。
   运行器用 GitHub OIDC 令牌换取一次性发布令牌，因此不需要保存任何 `NPM_TOKEN` 密钥，
   npm 同时自动生成 provenance 来源证明
3. **Docker**：推送多架构镜像（`linux/amd64`、`linux/arm64`）到 GitHub Container Registry。
   npm 只发布到 `https://registry.npmjs.org`，不使用任何其他仓库
4. **Release**：创建 GitHub Release，并把 npm tarball 作为附件上传

#### npm 可信发布配置（一次性）

可信发布需要在已存在的包上配置，所以第一个版本先手动发布一次：

```bash
npm login
npm ci && npm run build
npm publish --access public   # package.json 中已设置 publishConfig.access = public
```

然后把这个工作流注册为该包的可信发布方 —— 打开
`npmjs.com → @open1s/qsearch → Settings → Trusted Publisher → GitHub Actions`，填写：

- Organization or user：`open1s`
- Repository：`qsearch`
- Workflow filename：`publish.yml`
- Environment：留空（本工作流未声明 environment）
- Allowed actions：勾选 **npm publish**（2026-09-03 之后创建的可信发布方默认只允许 staged publish）

也可以在终端用 npm 11.12+ 直接登记：

```bash
npm trust github @open1s/qsearch --file publish.yml --repo open1s/qsearch
```

在包还没有发布到 npmjs.com 之前，npm 任务会把这些步骤写进 job summary 并停下来，
而不是抛出 `ENEEDAUTH` 认证错误。

之后推标签即可自动发布，无需任何密钥：

```bash
npm version patch            # 或手动修改 package.json 并提交
git push origin main --follow-tags
```

工作流在 Node 24 上安装 npm 11（可信发布需要 `>= 11.5.1`）执行发布；
若该版本已存在于 registry，检查步骤会跳过发布，因此重复运行是安全的。

#### 容器镜像仓库

`GITHUB_TOKEN` 由 GitHub 自动提供，GitHub Container Registry 无需配置任何密钥。
不使用其他镜像仓库 —— npm 包发布到 `https://registry.npmjs.org`，镜像推送到 `ghcr.io`：

- `ghcr.io/open1s/qsearch:latest` 和 `ghcr.io/open1s/qsearch:vX.Y.Z`

#### Fork 和发布步骤

1. **Fork 仓库**到您的 GitHub 账户
2. **修改 `package.json`** 的 `name` / `repository` 为您自己的 scope，并在 npmjs.com 上配置可信发布
3. **创建版本标签并推送**：工作流会自动构建、发布并创建 Release
4. **使用您的镜像**，更新 Docker 命令：
   ```bash
   docker run -d --name qsearch -p 3000:3000 -e ENABLE_CORS=true -e CORS_ORIGIN=* ghcr.io/您的用户名/qsearch:latest
   ```

#### 注意事项：
- 确保 GitHub 仓库已启用 Actions，并允许 Actions 创建 Release（工作流已按 job 声明 `permissions: contents: write`）
- 工作流程使用仓库所有者（转为小写）作为 GHCR 镜像名称

<div align="center">

## Star History
如果项目对你有帮助，请考虑给个⭐ Star！

[![Star History Chart](https://star-history.dera.page/svg?repos=open1s/qsearch&type=Date)](https://star-history.dera.page/#open1s/qsearch&Date)

</div>
