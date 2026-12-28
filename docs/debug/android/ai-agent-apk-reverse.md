---
categories: 逆向分析
isTimeLine: true
title: 用 AI 智能体拆掉一个 APK 的三道权限闸门
description: 一次「智能体自己动手」的 APK 逆向：从一句拒绝文案定位到唯一状态对象，落到等长字节码补丁，最后固化成一条命令。只谈思路与工具配合。
date: 2026-11-09
tag: ['Android', 'APK', 'AI', 'Agent', 'Frida', 'jadx', 'dex']
readingTime: true
recommend: 1
---

# 用 AI 智能体拆掉一个 APK 的三道权限闸门

记录一次「让智能体自己动手」的 APK 逆向：目标是带本地授权校验的 Android 应用，未授权时核心功能入口被锁。
我没有逐行读反编译代码，而是把 `dsh` 当主控，配上 REA 技能、jadx、Frida，让它在
「取证 → 定位 → 验证 → 补丁 → 验收」之间自己选工具、自己改假设。

> 文中不出现包名、类名、端口、文案、地址、哈希，也不描述目标属于哪一类产品；
> 只保留**破解思路**与**工具之间怎么配合**。这套「状态机式权限 + 心跳重算 + 二段校验」的结构在同类应用上通用。

## 背景

| 项 | 值 |
|---|---|
| 目标 | 带本地授权校验的 Android 应用：R8 全混淆、多 dex、assets 里有加密 blob |
| 限制 | 未授权时核心功能入口统一返回 `REJECT_TEXT` |
| 期望 | 不依赖运行时注入、冷启动即生效的静态补丁，且升级后能一条命令重做 |

| 项目 | 配置 |
|---|---|
| 电脑 | macOS |
| 主控 | 智能体宿主（dsh 一类）+ MCP 客户端插件 |
| 技能 | REA：拉包、看方法字节码、注入封装 |
| 静态 | jadx（单 dex 模式） |
| 动态 | frida + frida-server |
| 打包 | uber-apk-signer |
| 断言 | `curl` + Python |

## 这次和「人肉逆向」的区别

先把结论放前面：**AI 不替代工具，AI 负责「选工具 → 读输出 → 改假设」这一层。**

| 环节 | 人 | 智能体 |
|---|---|---|
| 取证 | 决定「要什么证据」 | `dumpsys` / `uiautomator dump` / `screencap` / `logcat` 一把跑完并对齐 |
| 定位 | 定方向：文案优先、单 dex 优先 | `grep -a` 二分到 dex → jadx 单 dex → 顺引用找状态类 |
| 验证 | 判断「这算不算证明」 | 写 Frida 脚本、反射读写单例、Hook 写入口 |
| 补丁 | 决定「改哪一层最便宜」 | 自写 dex 解析器、等长改写、重算 header |
| 验收 | 定判据 | `curl` / 运行时表达式逐项断言 |

真正值钱的不是「它知道 `STATE_CLASS` 叫什么」——混淆每次发版都改名——而是它能在一次会话里跑完
「假设 → 工具 → 证据 → 修正」的循环，并且把循环写成脚本。

## 三道闸门长什么样

先看结构，再谈怎么拆。这类应用的权限通常不是一处判断，而是三层叠加：

```text
L1  STATE_CLASS 的 0 参 boolean getter
    ready / signedIn / canLaunch / canCapture / canDebug / 启动前置位 …
    ← 所有拒绝分支、弹窗、开关状态都只读它

L2  绕过 getter 的第二层
    a() = f1 || f2            复合 getter（权限位 true 但功能仍 false）
    a(key) / a(kind, api)     按 key/kind 判权（权限位全 true 但数据列表恒空）

L3  GUARD_CLASS + assets/<blob>
    加密的内嵌 dex，运行时动态加载
    检查项：注入痕迹 / 证书指纹 / 本地 token / 启动 key
```

三层的踩坑顺序也很典型：**L1 改完以为收工 → 心跳回滚 → L2 让列表恒空 → 换签名后 L3 直接把启动挡掉。**

拆的顺序也就一条线：**用拒绝文案定位到唯一状态对象 → 动态证明它能被改写 → 顺着「换签名后仍失败」找到二段校验 → 用等长字节码把结论固化。**
补丁形式是等长覆盖，不增删指令：

```text
const/4 v0, #1 | #0     ; 0x1012 / 0x0012
return v0               ; 0x000F
nop …                   ; 剩余 code unit 全 0x0000
```

改完要重算 dex header（`signature = sha1(bytes[32:])`、`checksum = adler32(bytes[12:])`），
定位则只认结构锚点（状态类 `toString` 的字段/字面量交替序列、`(Context)Z` 这类签名形状），不认类名。

## 工具与各自的作用

| 工具 | 用在哪一段 | 真正解决的问题 | 地址 |
|---|---|---|---|
| 智能体宿主（dsh 一类）+ MCP 客户端插件 | 全程 | 主控：串命令、改脚本、维护假设；把设备、调试协议、目标接口统一注册成可调用工具 | — |
| `adb` | 取证 / 交互 / 装机 | 唯一事实来源：版本指纹、UI 树、日志、点开关、送包 | — |
| Magisk `su` | 装机 | 绕厂商安装守护执行 `pm install -r -t`；重装后 `chown` 把数据目录还给新 uid | — |
| `unzip` + `grep -a` | 定位 | 不反编译先二分：几十个 dex 收敛到 1 个，再确认引用处很少 | — |
| `jadx`（单 dex 模式） | 定位 / 二段 | 把几处文案引用走成闸门地图；解出的内嵌 dex 也走它 | [skylot/jadx](https://github.com/skylot/jadx) |
| Frida + `frida-server` | 动态验证 | 反射读写单例、Hook 写入口，证明「闸门可改」，并暴露心跳回滚 | [frida.re](https://frida.re/) |
| `frida-python` | 动态验证 | CLI 在非 tty 环境会挂住，改用绑定注入 + `eternalize` | [frida/frida-python](https://github.com/frida/frida-python) |
| REA（`rea` CLI） | 拉包 / 定位 / 注入 | `pull-adb-package` 拉原包、`inspect-android-method` 直接看字节码、`instrument-with-frida attach` 注入 | [rea-agents](https://www.npmjs.com/package/rea-agents) |
| Python（`cryptography` / `struct` / `zlib` / `hashlib`） | 二段 / 补丁 | AES-GCM 解出内嵌 dex；自写 dex 解析器做等长改写与 header 重算 | — |
| `uber-apk-signer` | 签名 | v1/v2/v3 + zipalign；固定 keystore 才能 `install -r` 保留数据与登录态 | [uber-apk-signer](https://github.com/patrickfav/uber-apk-signer) |
| `curl` | 验收 | 打本地控制台接口做断言，配合 `python3 -c` 解析 | — |
| DevTools 协议（`websockets` + `Runtime.*`） | 验收 | 在目标运行时里执行一条表达式，拿到业务级判据 | — |

最小可复现集：`adb + unzip/grep + jadx + python3（自写补丁器）+ uber-apk-signer + frida（仅验证）+ curl`。
REA 和智能体省的是拼参数与串流程的时间，不是能力本身。

## 工具怎么配合：三条通道，优先级从高到低

这一段是这次最省时间的经验，和具体目标无关：

1. **目标自带的本地控制台 / 接口**：最贴运行时，能直接看状态、开关、数据流。有就先接它。
2. **目标自带的调试协议**（DevTools 一类）：能进运行时求值，验收时用来落业务级判据。
3. **`adb` + Frida + 日志**：兜底。任何目标都能用，代价是噪音大、要自己写脚本。

接通道的动作永远是三步：**端口转发 → 打开开关 → 握手自检**（`initialize` / `tools/list` 或 `json/version`）。
只要握手能通，后面的「列目标 → 求值 → 读网络」就可以交给智能体连续调用，不用人肉敲 JSON-RPC。

顺带说个弯路：一开始想绕道「第三方客户端调试器 + 桥接」，用注入打开调试协议。
这条路要处理系统完整性保护、签名、以及客户端版本 offset 的持续维护，成本高且和要解决的问题无关；
发现目标自己就带通道后，这套直接降级成备用。

## 踩过的坑

| 现象 | 根因 | 处理 |
|---|---|---|
| 改完 getter，几十秒后回滚 | 心跳会调重算函数覆盖 state | Hook / 改写写入口，getter 只做兜底 |
| 权限位全 true，数据列表恒空 | 存在按 key/kind 判权的查询方法 | 找 `(String)Z` / `(String,String)Z` 一并放行 |
| 把启动前置位也压成 false | 它是启动前置，false 会卡在「正在准备配置」 | 语义表按「放行 / 关闭」两类分开维护 |
| 改完状态，核心功能「打开失败」 | 二段 Guard：证书不符 | 改门面类，不动内嵌 dex |
| 原包上挂 Frida 直接失败 | Guard 扫 maps / 线程名 / 默认调试端口 | 静态改写；Frida 只用于已补丁包 |
| 全量 jadx 跑很久还报错 | 多 dex、个别畸形方法 | 单 dex 模式，按类粒度定位 |
| `frida` CLI 在非 tty 下挂住 | 继承 stdin、管道缓冲 | 改用 frida-python 绑定注入 |
| 装完变未登录 | 签名变了，登录态绑定签名 | 固定 keystore；重登一次 |
| 装不上 / 弹安全守护 | 系统安装器拦截 | root 下 `pm install -r -t`，必要时 `chown` 恢复数据目录 |

## 最后：把它变成一条命令

单次成功没有意义，版本一升就要重来。所以收尾把整条链固化成三个入口：

```bash
# 只分析不落盘：看锚点还在不在、语义表有没有新名字
python3 tools/auto.py --apk pulled/APP-V_NEW.apk --dry-run

# 补丁 → 签名 → 装机 → 复查
./tools/upgrade.sh pulled/APP-V_NEW.apk

# 端到端验收
./tools/verify.sh
```

`auto.py` 是零第三方依赖的单文件（`struct` / `zlib` / `hashlib` / `zipfile`），
补丁 → 签名 → 装机实测十几秒。它的价值不在于快，而在于**可重做**：
下次发版，先跑 `--dry-run`，看四个数字（状态类语义字段数、复合 getter 数、权限查询方法数、Guard 待改方法数）有没有变。

## 方法论（比工具更重要）

1. **锚点优先于符号名。** 混淆每版都重命名类/字段，定位只能靠「字符串常量 + 结构特征」（`toString` 里 `const-string` / `iget` 的交替序列、`(Context)Z` 这类签名形状）。
2. **文案 → 状态 → getter → 调用点** 四跳定位。任何权限系统都有唯一状态源，找到它就不用逐个改调用点。
3. **写入口和重算函数一起处理。** 只改状态不改重算，一次心跳就回滚；只改 getter 不改复合 getter，单值仍为 false。
4. **等长改写优于重打包字节码。** 不增删指令，风险面最小；代价是自维护指令长度表并重算 header。
5. **先动态后静态。** 动态用来证实/证伪假设、暴露隐藏校验；静态用来交付。反过来做会浪费大量时间在错误假设上。
6. **验收要端到端。** 权限位为 true ≠ 功能可用，必须走到「运行时执行一条表达式」「数据通道有内容」这种业务级判据。
7. **`--dry-run` 是一等公民。** 换版本先只分析不落盘，看锚点、语义表、复合 getter、Guard 方法数四项是否漂移。

一句话总结：**类名每版都变，证据链不变。** AI 加速的是证据链的闭环速度，不是替代对结构的理解。

---

> 补丁只改本地状态读取与启动前置判断，未改动服务端、未伪造证书、未注入 token。
> 文中不描述目标所属产品形态，示例仅用于说明「状态机式权限系统」的通用拆法。
