# oxygenbytes.github.io

[博客](https://oxygenbytes.github.io/) · [公开知识库](https://github.com/oxygenbytes/notes)

本站用 Astro 构建。文章、题解和摘记由 notes 管理。这里保存布局、关于页、首页选读、路由和发布流程。旧 Hugo 源码见 [MyBlog](https://github.com/oxygenbytes/MyBlog)。

## 本地预览

使用 Node.js 24。两个仓库需放在同一父目录下，知识库目录名为 notes。

```sh
git clone https://github.com/oxygenbytes/notes.git notes
git clone -b main https://github.com/oxygenbytes/oxygenbytes.github.io.git site
cd site
npm ci
npm run dev
```

运行 npm run build 生成 dist，npm run preview 预览。构建会检查 Markdown 路径、摘记引用、旧站地址、站内链接和 RSS 数量。public/assets 是构建时从 notes/assets 复制的临时目录。修改摘记和图片后重启预览即可。

## 发布

main 是站点源码分支。Pages 使用 GitHub Actions。推送 main 会触发发布。定时任务每小时第 13 和 43 分钟检查知识库 main。定时任务可能延迟。需要立即更新时，在 Actions 的 Publish Astro 工作流选择 Run workflow。

工作流将两次检出的提交记录在 version.txt，第一项为本站源码，第二项为知识库。构建阶段只有读取权限，发布阶段只部署已通过校验的站点产物。无需配置跨仓库写入密钥。

## 回退

将有问题的更改在对应仓库用 git revert 撤回，再触发发布。紧急临时回退内容可以手动指定 notes_commit 的 40 位提交值。下次自动发布仍跟踪 notes 的 main，需同时修正该分支。

迁移前的静态站点保留在 master。如需整体恢复，先暂停 Publish Astro，再将 Pages 来源设为 master 根目录。旧版曾含联系方式，恢复前检查公开范围。
