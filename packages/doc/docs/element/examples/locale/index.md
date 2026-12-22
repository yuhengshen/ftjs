# 国际化 / Locale

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何通过 `setLocale` 动态切换 ftjs 的界面文案（默认提供 `zhCN` 与 `enUS`）。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- 切换语言后，按钮、占位符、配置弹窗等文案会立即响应式更新
- 可通过 `setLocale({ ...zhCN, ... })` 自定义文案
- 完整说明见 [国际化（Locale）](/guide/core/locale)
