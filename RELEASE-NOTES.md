# HR Fluent V18.2.3 — 闪卡、词库与发音修复

2026-12-09；基线 V18.2.2。词库、情景及口语原始内容不变。

- 闪卡：取消横滑切换；滑动后抑制误触；熟悉度评分只保存、不切卡。只有明确点击上一张或下一张（或键盘方向键）切换。同一天对同一词重复选择相同评分不重复累计积分。
- 历史：保存当天卡片顺序与当前位置；重新进入、刷新、换组后可回看。升级旧版时根据当天实际评分词及最后学习时间重建历史，旧版未记录的精确浏览顺序不可恢复。
- 词库：建立 ID 索引及搜索字段索引；120ms 搜索防抖；只更新结果和状态数量，避免每次输入重建全部页面。
- 语音：优先匹配英/美语音；缺少指定语音时尝试系统指定语言并提示，保留朗读实例到结束，播放失败反馈。实际音色和离线语音依赖系统；不包含预生成音频。
- 更新：版本化脚本请求与缓存标识；保持原域名、目录、存储键、原有学习记录和备份结构。新增当天闪卡会话字段，兼容旧版数据。

## 发布与验收

将根目录十个站点文件一起部署到原目录（优先 staging），最终发布 version.json。不要删除应用、清空浏览器数据或改变原域名/路径。更新前建议从“我的 → 备份与恢复”导出备份；部署完成后在原 App 中手动刷新最新版，确认 V18.2.3。

非浏览器测试及语法检查见 `reports/V18.2.3-regression.txt`。环境禁止浏览器页面导航，未完成真实浏览器和 iOS PWA 验收；未部署线上。真机需确认词库搜索与滚动、英美发音、误触、连续前后卡、重启位置、离线访问及更新后数据完整性。

以下为历史发布说明和审校记录，不代表本版测试状态。

# V18.2.2

移除词条音标区及设置页冗长发音说明，保留音标、播放功能及原始审校数据。
10项非浏览器检查及3项JS语法检查通过；未运行浏览器测试。

# HR Fluent V18.2.0 发布报告

**制品** `hr-fluent-v18-2-0-release-20261128`  
**日期** 2026-11-28 UTC  
**基线** HR Fluent V18.1.9

## 版本变化

- 650 个 HR 词条均经过模型语言编辑，覆盖 10 个模块。每条含中文释义、英中搭配、核心例句、职场对话、独立拓展短句及针对性辨析。
- 词条详情按核心释义、职场对话、拓展延伸、辨析和练习展示。核心例句、每轮对话及拓展短句均可收藏到句子本。词条保留已有的结构化辨析，并展示该词条的专项说明。
- 23 个职场情景和 204 条高频口语沿用原 ID，并对相关文本作双语修订。禁用脚本时可按模块阅读同一词库的 650 个词条、释义和例句。
- 英美音标按证据标注。缺失音标显示「待核验」，朗读继续调用设备语音。音标证据与未决事项见审校报告。
- 词条 ID、原学习记录键与备份版本沿用。已收藏的旧对话和旧独立短句继续按历史 ID 读取，已有的词条和短语收藏显示修订后的内容。

## 部署

1. 解压。将压缩包根目录中的十个站点文件作为同一制品部署。
2. 先在 `/hr-fluent-staging/` 使用 HTTPS 做冒烟验证。其他既有挂载路径为 `/hr-fluent/`（生产）和 `/hr-fluent-dev/`（开发）。本机可通过 `http://localhost` 验证。PWA 的 scope 为部署目录。
3. 确认主页标题、`version.json` 和版本界面均显示 V18.2.0，打开一个词条的五个标签页。再从已有 V18.1.9 环境检查学习进度、句子收藏及离线访问。
4. 正式发布应以同一提交或静态发布原子切换。分批传输时，先传版本化脚本及资源，再切换站点入口和 Service Worker，最后发布 `version.json`。建议保留上一版脚本至回滚窗口结束。确保 `index.html`、`sw.js` 和 `version.json` 可重新验证缓存。
5. 核对 `reports/站点文件SHA256.txt` 后归档制品。生产路径和域名保持一致，以便浏览器继续读取原本地学习数据。

| 根目录站点文件 | 用途 |
| --- | --- |
| `index.html` | 入口及无脚本词库 |
| `app-v18-2.js` | 词库、课程内容及交互 |
| `update-v18-2.js` | 版本检测与进度保存后更新 |
| `sw.js` | 分路径离线缓存 |
| `version.json` | 发布元数据 |
| `manifest.webmanifest` | PWA 清单 |
| `apple-touch-icon.png`、`icon-192.png`、`icon-512.png`、`hr-fluent-icon.svg` | 站点图标 |

## 回滚

发布前保存 V18.1.9 制品。需要回滚时，在原域名和挂载路径恢复该制品的入口、资源、Service Worker 和版本文件，验证原存储键及离线缓存。若用户已在 V18.2 新增对话句子收藏，回滚前建议同时导出 V18.2 学习备份。旧版本无法展示新增的对话句子 ID，V18.2 可再次读取这些 ID。

此次交付已在本地封装和验证。正式线上仓库及站点未发布。

## V18.2.1
- Empty voice list: attempt locale-based native synthesis without explicit voice.
- Speech errors no longer trigger toast; scene failures pause.
- Ten Node checks and three JS syntax checks passed; real device audio not verified.

## V18.2.4
Speech startup watchdog, default voice retry and stale callback isolation. Device playback not verified.

## V18.2.7
Small HTML shell, versioned app scripts and split audio banks, network-first navigation and explicit deployment mismatch diagnostics. Preserve learning storage.
