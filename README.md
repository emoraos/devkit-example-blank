# EmoraOS Manager Demo 模板

用这个仓库开发一个可以被 EmoraOS Dev Kit Manager 添加、启动、分享和独立更新的应用。内附一个可运行的波形试验台：调节滑块改变模拟正弦波频率，点击暂停可检查当前画面。0.1.1 增加复位按钮，一键回到 1.0 Hz。页面的“退出示例”会释放本地进程，方便随后更新或移除。示例只用 Python 标准库与原生浏览器，无需硬件或 pip 依赖。

## 先运行，再修改

```sh
git clone https://github.com/emoraos/devkit-example-blank.git
cd devkit-example-blank
python launch.py
```

开发环境使用 Python 3.12（Linux 也可用 `python3`）。打开终端打印的回环地址，按 Ctrl+C 退出。Manager 用户直接打开已安装的 Demo，由 Manager 提供 Python。

| 我想改什么 | 文件 |
|---|---|
| 名称、唯一 ID、版本、SDK 兼容区间 | [app.json](app.json) |
| 页面结构、样式和交互 | [web/index.html](web/index.html) · [web/style.css](web/style.css) · [web/app.js](web/app.js) |
| 处理本地请求、提供网页或 JSON | [launch.py](launch.py) |
| 打包、测试或自动发布 | [tools/package.py](tools/package.py) · [测试](tests/test_demo.py) · [发布工作流](.github/workflows/release.yml) |

## 做成自己的应用

1. 在 GitHub 点击 **Use this template → Create a new repository**（也可 fork），克隆**自己的仓库**，检查 `git remote -v`。在 `app.json` 中为自己的应用选一个独立且稳定的 `id`，修改名称与版本。不要沿用模板的 `blank_demo` 或内置 Studio 的 ID。
2. 修改页面和 Python 代码，提交需要发布的版本。打包器从当前 Git 提交读取文件，新加的 Python 模块或资源目录也应加入打包清单。
3. 执行测试和打包。以下示例假设 `origin` 是自己的 GitHub 仓；也可传 `--repository OWNER/REPO`。
   ```sh
   python -m unittest discover -s tests -v
   python tools/package.py --output dist
   ```
4. 在 Manager **示例程序 → 添加 → 本地文件** 选择当前平台的 `*-offline.zip`，确认来源后打开。需要分享给别人时，发布仓库的 GitHub Release，再把仓库首页地址发给使用者。详细步骤见[开发与分发](docs/distribution.md)。

## 文档与参考实现

- [开发者手册与 Manager 安装](https://developers.finnox.cn/docs/emoraos/install)
- [LED Studio 操作指南](https://developers.finnox.cn/docs/emoraos/led-studio) · [LED Studio 源码](https://github.com/emoraos/devkit-example-led-studio)
- [RMC Studio 操作指南](https://developers.finnox.cn/docs/emoraos/rmc-studio) · [RMC Studio 源码](https://github.com/emoraos/devkit-example-rmc-studio)
- [Manager 最新正式版](https://github.com/emoraos/dev-kit-manager-release/releases/latest) · [本模板发布页](https://github.com/emoraos/devkit-example-blank/releases)

通用应用的权限范围是 `standalone`。Manager 启动时不会传入设备控制权或 MQTT 访问文件。内置 Studio 有各自的设备授权流程。代码按 [MIT](LICENSE) 许可提供。
