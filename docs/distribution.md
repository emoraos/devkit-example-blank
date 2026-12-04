# 在 Manager 中分发独立 Demo

Manager .142 支持本地离线 ZIP。在该版本中，首次从 GitHub 添加新的独立 Demo 可能提示 `DEMO_MANIFEST`，即使发行清单正确。遇到这个提示可在[本模板的稳定发行页](https://github.com/emoraos/devkit-example-blank/releases/latest)下载当前平台的 `*-offline.zip`，通过「本地文件」导入。.143 已修复首次添加时的 ID 校验，使用同一清单和平台包即可。

## 启动入口

发布包根目录必须有 `launch.py` 和 `LICENSE`。Manager 使用随包 Python 启动子进程。应用应在 `127.0.0.1` 绑定系统分配的空闲端口，再立即打印一行 `Demo: http://127.0.0.1:<端口>` 并刷新 stdout。进程保持运行并响应网页请求，退出后释放监听端口。仅关闭浏览器标签页可能保留进程；模板使用同源 POST /quit 提供显式退出。把日志写入 stderr。模板的 [launch.py](../launch.py) 演示了 URL、Host 校验和按白名单送出资源。

## 发行清单与两个 ZIP

[打包器](../tools/package.py) 将 Git 提交、配置和平台文件绑定在同一份清单。内层 ZIP 根目录是应用；外层离线 ZIP 根目录是清单和当前平台的一份内层 ZIP。GitHub Release 必须将清单和两份内层 ZIP 挂作独立附件，另附两份离线包供下载。GitHub 自动生成的源码 ZIP 用于阅读源码。

| 清单字段 | 导入约定 |
|---|---|
| schema、launcher、scope | `emoraos.studio.release/1`、`1`、`standalone` |
| id、name | id 用小写字母开头，后续可用小写字母、数字、下划线和连字符，最多 48 字符。保留旧 id 才能给已有用户升级。 |
| repository、commit | GitHub 的 `OWNER/REPO` 和构建输入的 40 位 Git 提交。线上仓库另按 GitHub 数值 ID 核对身份。 |
| version | 稳定三段版本，与 tag `v<version>` 一致。首次开发可从 0.1.0 开始，兼容更新可升至 0.1.1。 |
| sdk_min、sdk_before | 左闭右开的 SDK 版本范围。.142 内置 0.4.3。 |
| platforms | `linux-x86_64` 和 `windows-x86_64` 各有文件名、精确字节数和 SHA-256。纯 Python 示例两平台可共享字节内容，文件名仍分别对应平台。 |

## 发布 GitHub Release

确认仓库对目标用户及 Manager 的公开下载接口可读。在自己的仓库启用 Actions，允许发布作业写入仓库内容。先将填写好的 `app.json`、代码与修改过的文档一起提交并推送，再打标签，例如：

```sh
git tag v0.1.0
git push origin v0.1.0
```

[Release 工作流](../.github/workflows/release.yml) 在 Ubuntu 与 Windows 上运行测试，然后创建草稿、上传五项资产并发布稳定 Release。若手动发布，先在标签提交检出后执行 `python tools/package.py --tag v0.1.0 --output dist`，上传 `dist` 中本版本的五个文件再发布。请用新标签发布修订，保留旧标签与附件。

## 让另一台电脑添加和更新

- **GitHub 添加**：在示例页选择 GitHub 仓库，填仓库根 HTTPS 地址并确认。Manager 按 Release 清单下载平台包并核对摘要，源码克隆本身不会触发安装。此通道支持后续从同一仓库检查更新。
- **本地文件添加**：在示例页选中别人分享的对应平台 `*-offline.zip`。后续采用本地文件升级时，选择同一 id、兼容且版本更高的离线包。在线和离线路径分别测试时使用独立的目录，避免同一 id 的来源登记冲突。
- **退出和删除**：在 0.1.1 示例页面点击“退出示例”，待退出确认后，在示例详情中选择仅从列表移除，或同时删除 Manager 安装的版本副本。原始下载 ZIP 和 GitHub 仓库保留。
- **排错**：若未找到可用发行，检查是否为公开的稳定 Release，以及清单是否作为附件上传。遇到不兼容，核对平台、SDK 区间、版本线和已装版本。遇到校验失败，应从同一标签重新打包并核对文件名、大小和摘要。
