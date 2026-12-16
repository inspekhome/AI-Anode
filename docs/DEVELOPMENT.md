# AI anode 开发与重新打包

本文对应 v0.1.11。以下 PowerShell 命令均从源码仓库根目录运行。应用、构建脚本、测试及内置模板可纳入版本管理；运行环境、依赖目录、真实报告、数据库、密钥、浏览器资料和本机测试输出留在本机。

## 1. 准备 Windows 开发环境

需要 Windows、Node.js **24.19.0**、Windows .NET Framework 4.x，以及已安装的 Microsoft Edge 或 Google Chrome。浏览器用于界面和 PDF 导出；构建脚本使用 Windows .NET Framework 自带的 C# 编译器。

从本仓库 Releases 下载并完整解压 `AI-anode-Windows-v0.1.11.zip`，把解压后软件目录里的整个 `runtime` 文件夹复制到源码根目录，得到 `runtime/node.exe` 和随包许可证。`runtime/` 已被 Git 忽略。

```powershell
.\runtime\node.exe --version
New-Item -ItemType Directory -Force work | Out-Null
```

版本输出应为 `v24.19.0`。测试和开发命令使用明确的 `runtime/node.exe` 路径，不使用机器上可能存在的全局 Node 20。软件的运行包不附带 npm；正常运行应用和使用已提交的编辑器文件打包，不需要安装 npm 依赖。

## 2. 安装测试与编辑器开发依赖

依赖及锁文件位于 `scripts/editor`。测试使用 jsdom，编辑器构建使用 esbuild 和 Quill。若电脑尚未安装 npm，先准备带 npm 的官方 Node.js 24.19.0 Windows 完整发行包；也可以使用现有 npm 安装中的 `npm-cli.js`，但由本仓库的 Node 24 执行它。

以下命令适用于标准 Windows npm 安装：只用 `npm.cmd` 的位置寻找 npm 脚本，不执行可能调用全局 Node 的包装命令。

```powershell
$npmCommand = Get-Command npm.cmd -ErrorAction Stop
$npmCli = Join-Path (Split-Path -Parent $npmCommand.Source) 'node_modules\npm\bin\npm-cli.js'
if (-not (Test-Path -LiteralPath $npmCli -PathType Leaf)) {
    throw '请把 $npmCli 设置为已准备的 npm/bin/npm-cli.js 的完整路径。'
}

$previousPath = $env:Path
try {
    $env:Path = "$(Resolve-Path runtime);$previousPath"
    & .\runtime\node.exe $npmCli ci --prefix scripts/editor --ignore-scripts
    if ($LASTEXITCODE -ne 0) { throw '依赖安装失败。' }
}
finally {
    $env:Path = $previousPath
}
```

若使用解压的完整 Node 发行包，可将 `$npmCli` 直接设为其中的 `node_modules\npm\bin\npm-cli.js` 绝对路径，然后执行相同的 `try/finally` 部分。临时把本仓库 `runtime` 放在 PATH 最前面，可让依赖工具启动的 Node 子进程也使用 Node 24。

不要提交 `node_modules`。不要用 `npm install` 随意更新锁文件来绕过安装错误；先核对 Node 版本、网络和锁文件。

## 3. 运行自动测试

```powershell
New-Item -ItemType Directory -Force work | Out-Null
.\runtime\node.exe --test tests/*.test.js
```

测试应使用合成资料及 `work/` 下的独立目录。浏览器/PDF 测试需要能启动 Edge 或 Chrome。受限环境中的浏览器启动失败，不等于程序本身出现逻辑错误，应保留日志并在具备相应权限的本机环境核实。

自动测试会模拟 AI 服务；通过这些测试不代表真实照片的定位必然正确。真实服务测试需另行明确选择允许提交的照片，并考虑 API 调用费用。

## 4. 用独立测试工作区启动源码

不要直接用默认数据目录调试，否则可能打开日常使用的报告库。下面明确使用 `work/dev-workspace` 和单独的端口；环境变量仅在当前 PowerShell 会话中临时生效。

```powershell
$devPort = 38484
if (Get-NetTCPConnection -LocalPort $devPort -State Listen -ErrorAction SilentlyContinue) {
    throw '开发端口已占用，请选择另一个空闲端口。'
}

$previousData = $env:AI_ANODE_DATA
$previousPort = $env:AI_ANODE_PORT
try {
    $env:AI_ANODE_DATA = Join-Path (Get-Location).Path 'work\dev-workspace'
    $env:AI_ANODE_PORT = [string]$devPort
    New-Item -ItemType Directory -Force $env:AI_ANODE_DATA | Out-Null
    .\runtime\node.exe app/server.js
}
finally {
    $env:AI_ANODE_DATA = $previousData
    $env:AI_ANODE_PORT = $previousPort
}
```

首次打开的是空白测试工作区，数据库和专用浏览器资料都在上述目录中。通过程序的 **Exit AI anode** 结束本次服务。需要手动打开页面时，可给启动命令追加 `--no-open`，再访问终端打印的地址。不要使用原 HomeKanban 的端口 38473，也不要把开发数据目录设为日常 AI anode 或 HomeKanban 数据目录。

## 5. 重新构建 v0.1.11

已提交的 `app/public/vendor/editor.js` 可以直接使用。只在修改 Quill 集成或升级其依赖时重新构建编辑器，并一起提交生成文件、许可证和锁文件：

```powershell
.\runtime\node.exe scripts/editor/build.cjs
.\runtime\node.exe --test tests/modern-editor.test.js
```

为避免覆盖已保存版本，重新打包时使用新的输出目录：

```powershell
$buildId = Get-Date -Format 'yyyyMMdd-HHmmss'
$packageOut = Join-Path (Get-Location).Path "dist\AI-anode-Windows-v0.1.11-rebuild-$buildId"
& .\scripts\build.ps1 -Version 0.1.11 -OutputDirectory $packageOut
if (-not $?) { throw '打包失败。' }
.\runtime\node.exe scripts/smoke-package.js $packageOut 0.1.11
```

构建输出包括可运行文件夹、ZIP 和 SHA-256 校验文件。脚本只允许在本项目 `dist/` 中创建新输出，拒绝覆盖已有文件夹或 ZIP。`smoke-package.js` 使用合成报告及随机端口检查软件包，并实际导出 PDF。重新构建产生的 ZIP 校验值可能因构建时间等原因不同，不应据此宣称它就是此前发布的同一二进制文件。

## 6. 以后更新版本

`scripts/build.ps1 -Version ...` **不会自动修改程序里的版本号**。下一版本应在完成改动后一起核对：

- `app/public/index.html` 的界面版本与图标缓存版本。
- `scripts/Launcher.cs`、`scripts/DesktopLauncher.cs` 的 `AssemblyVersion` 和 `AssemblyFileVersion`。
- `scripts/build.ps1` 的默认版本、`scripts/public-files.json` 的版本，以及源码导出脚本的默认输出目录。
- README、使用说明及本开发文档中仍适用的版本引用。

新增需要发布的程序、测试、文档或构建输入时，也要更新 `scripts/public-files.json`。运行对应测试和完整回归后，以新版本输出目录打包，复核包内文件及校验值，再创建新的 GitHub Release；不要覆盖旧版本存档。构建脚本本身不安装软件、不切换桌面快捷方式，也不发布 GitHub Release。

上传源码前核对 `git status` 和待提交内容：只提交代码与必要的开发材料。真实照片、API 配置、备份、数据库、工作区位置文件以及本机验收记录不应混入源代码仓库。
