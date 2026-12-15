# 会话标题刷新

给 DeepSeek Harness 加一个 `/retitle` 命令和一个对照的会话右键菜单项：按当前会话的全部消息重新生成标题。

## 这个插件做了什么

两条入口做的是同一件事：

- 在输入框里敲 `/retitle`
- 在侧边栏会话上右键 →「刷新标题」

两边都调用会话标题服务的显式刷新，跑一次已注册的标题生成逻辑，把当前会话的标题重算一遍。命令入口会在对话里回一条结果；右键菜单里选中后直接生效。

它走的是显式刷新这条路，跟自动更新有两点不同：

- **强制重算**，不用等主任务变方向
- **能解开手动锁定**：会话标题一旦被手动改名，自动更新就彻底停了；显式刷新是唯一能恢复自动更新的入口

右键菜单那一项带一个刷新箭头图标，注册在 `contextMenu.icon` 槽上。

## 使用

```
/retitle
```

不需要参数。成功时回复新的标题，失败时回复失败原因。

右键菜单：在侧边栏的会话上右键，点「刷新标题」。菜单会用你点开那一刻的那个会话，之后切换选中不影响它。

## 关于标题生成模型和 token 上限

标题生成走的是会话标题服务已注册的 provider。如果装的是「随对话更新的标题」那个实验插件（`@deepseek-ai/dsh-experimental-session-titles-bundle`），它自带的 all-prompts provider 默认只给 64 个输出 token——推理模型光思考就烧光了，还没轮到写标题，于是报 `title output reached maxOutputTokens`。

这时要在 profile 的 `cordis.patch.yml` 里覆盖这个 provider 的配置（这是最后一层 patch，bundle 顺序怎么变都轮不到它被跳过）：

```yaml
- id: optional-session-title-all-prompts
  config:
    targetWords: 5
    targetCjkCharacters: 10
    maxInputBytes: 4096
    maxOutputTokens: 1024
    timeoutMs: 120000
    provider: <你的 provider id>   # 可选，省略则用会话当前路由
    model: <你的模型 id>           # 可选，和 provider 成对
```

`config` 是整体替换，字段要写全。末两行是可选的：指定一个标题用的模型路由，不写就用会话当前的路由。

这套覆盖不要放在本插件 bundle 的 patch 里——bundle 层的顺序会在插件页开关 bundle 时变化，覆盖别的 bundle 的行会因为「找不到这一行」被跳过。

## 限制

- 会话里还没有可用的用户文字消息时，没有可命名的内容，命令返回错误说明
- 生成过程要调用一次模型，网络或模型路由不可用时会失败并说明原因
- 没有配置上面那段覆盖时，标题用的是会话当前的路由和该 provider 自己的 token 上限

## 文件

| 文件 | 作用 |
|---|---|
| `index.js` | 内核侧：注册 `/retitle` 命令 |
| `client.js` | 浏览器侧：注册会话右键菜单项和图标 |
| `cordis.patch.yml` | 插入插件行 |
| `locale/*.json` | 插件在插件页显示的名称和描述 |
| `icon.svg` | 插件图标 |
