# oxygenbytes.github.io

[博客](https://oxygenbytes.github.io/) · [公开知识库](https://github.com/oxygenbytes/notes)

本站用 Astro 构建。文章、题解和摘记由 notes 管理。这里保存布局、关于页、首页选读、路由和发布流程。历史页面的兼容地址记录在 scripts/legacy.json。

## 本地预览

使用 Node.js 24。两个仓库需放在同一父目录下，知识库目录名为 notes。

```sh
git clone https://github.com/oxygenbytes/notes.git notes
git clone -b main https://github.com/oxygenbytes/oxygenbytes.github.io.git site
npm ci --prefix notes --ignore-scripts
cd site
npm ci
npm run dev
```

运行 npm run build 生成 dist，npm run preview 预览。构建会检查 Markdown 路径、摘记引用、旧站地址、站内链接和 RSS 数量。public/assets 是构建时从 notes/assets 复制的临时目录。修改摘记和图片后重启预览即可。

## 题解与图解

文章、源码、输入限制、算法步骤和推演文案都由 [notes](https://github.com/oxygenbytes/notes) 管理。新增题解或更换算法时，只需在知识库修改并测试。站点读取同级目录的知识库，构建和预览都不会改写题解文件。

- [题解排版](src/lib/solution.mjs) 使用 Astro 的 Markdown 处理器。插件根据语法树中的章节、链接目标和代码块组织题面与实现，保留标题锚点和高亮。第一份实现直接展开，其他实现折叠。每份源码链接始终可见。
- [模块加载](src/lib/simulations.ts) 在构建时发现知识库的模块，浏览器按当前题目的配置加载对应文件。知识库中的脚本会随站点执行，请像审查站点代码一样审查这些变更。
- [Player](src/components/visualization/Player.astro) 提供进度、键盘操作和静态回放。方向键切换步骤，Home 和 End 到达首尾。交互模块加载完成后接管回放，加载前仍可阅读预设步骤。
- [AlgorithmLab](src/components/visualization/AlgorithmLab.astro) 渲染输入框、变量表和图形。切换输入时定位首次差异，回车运行，Esc 还原上次有效输入。
- [RangeTrack](src/components/visualization/RangeTrack.astro) 渲染可编辑序列、区间边界、当前弧线和对照弧线。计算结果、各行表达式与讲解来自知识库。

在站点目录执行 `npm test` 可检查类型、排版、代码同步和全部推演测试。`npm run build` 还会核对实际生成的目录、源码链接、折叠状态和播放器。调整文章源码后，在知识库运行 `npm run sync`。连续编辑时可在知识库另开一个终端运行 `npm run watch`。

## 发布

main 是站点源码分支。Pages 使用 GitHub Actions。推送 main 会触发发布。定时任务每小时第 13 和 43 分钟检查知识库 main。定时任务可能延迟。需要立即更新时，在 Actions 的 Publish Astro 工作流选择 Run workflow。

工作流将两次检出的提交记录在 version.txt，第一项为本站源码，第二项为知识库。构建阶段只有读取权限，发布阶段只部署已通过校验的站点产物。无需配置跨仓库写入密钥。

## 回退

将有问题的更改在对应仓库用 git revert 撤回，再触发发布。紧急临时回退内容可以手动指定 notes_commit 的 40 位提交值。下次自动发布仍跟踪 notes 的 main，需同时修正该分支。

迁移前的静态站点保留在 master。如需整体恢复，先暂停 Publish Astro，再将 Pages 来源设为 master 根目录。旧版曾含联系方式，恢复前检查公开范围。
