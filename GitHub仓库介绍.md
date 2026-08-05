# GitHub 仓库介绍 - 高级美化

## Repository name

```text
mo-qgxy-ui-beautify
```

备选：

```text
qgxy-jw-ui-beautify
hbqg-jw-theme
```

## Short description

```text
华北理工大学轻工学院综合教务系统多主题高级 UI 美化用户脚本。
```

## About

墨的 UI 美化版是一个适配 `https://jws.qgxy.cn/*` 的独立用户脚本，用于重绘华北理工大学轻工学院综合教务系统界面。

脚本会在教务原有左侧栏内加入「更改风格」入口，支持液态玻璃、手绘、暗色模式、反设计、粘土风、水墨和指针跟随等多种主题。它可以单独安装，也可以与教务系统助手主脚本联动使用。

## Topics

```text
userscript
scriptcat
tampermonkey
qgxy
hbqg
ui-beautify
theme
dark-mode
liquid-glass
oled
```

## Release title

```text
v1.0.0 - 墨的 UI 美化版首个正式版
```

## Release notes

```md
## v1.0.0

完成华北理工大学轻工学院综合教务系统高级 UI 美化脚本。

### 新增

- 左侧栏「更改风格」入口
- 风格栏展开 / 收起
- 液态玻璃主题
- 手绘主题
- 暗色模式主题
- 反设计主题
- 粘土风主题
- 水墨主题
- 指针跟随主题
- 墨的小巧思模块适配

### 性能

- 避免全 DOM 扫描
- 避免 `transition: all`
- 指针跟随使用 `requestAnimationFrame`

### 适配

- 适配域名：`https://jws.qgxy.cn/*`
- 推荐使用：ScriptCat
```
