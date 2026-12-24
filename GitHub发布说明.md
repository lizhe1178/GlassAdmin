# 发布到 GitHub（5 分钟）

本机没装 git，下面两条路任选一条。

## 一、网页上传（最省事）

1. 打开 https://github.com/new ，仓库名填 `GlassAdmin`，选 **Public**，不要勾 "Add a README file"，点 Create repository。
2. 在新仓库页面点 **uploading an existing file**。
3. 把这个文件夹里的全部内容拖进去：`Plugin.php`、`boot.php`、`README.md`、`preview.html`、`version.json`、`.gitignore`、`assets/`（拖文件夹即可）。
4. 提交信息随便写，点 **Commit changes**。
5. 记住你的仓库地址，形如 `github.com/你的用户名/GlassAdmin`。

## 二、命令行（装了 git 的机器）

```bash
cd GlassAdmin-repo
git init -b main
git add .
git commit -m "GlassAdmin 1.0.11"
git remote add origin https://github.com/你的用户名/GlassAdmin.git
git push -u origin main
```

## 三、让插件读到这个仓库

后台 → 插件 → GlassAdmin → 设置：

- **GitHub 仓库**：填 `你的用户名/GlassAdmin`（不要带 https://）
- **仓库分支**：默认 `main`，老仓库是 `master` 就改掉

保存后刷新后台控制台，「插件说明」卡里的「更新地址」会变成你的 GitHub 仓库，版本行会自动判断要不要提示新版本（每 3 小时最多联网查一次，结果缓存在 `cache/update.json`）。

## 四、以后每次发版

1. 改 `version.json` 里的 `version`（例如 `1.0.12`），`download` 指向最新 Release 地址。
2. 同步改 `Plugin.php` 头部的 `@version` 和 `const VERSION`。
3. 推上去，再在仓库 **Releases → Draft a new release** 打一个同名 tag，附上插件 zip。
4. 用户在控制台就能看到「发现新版本 1.0.12，点击前往下载」。

`version.json` 字段说明：

```json
{
  "version": "1.0.11",
  "download": "https://github.com/你的用户名/GlassAdmin/releases/latest",
  "notes": "这一版改了什么"
}
```
