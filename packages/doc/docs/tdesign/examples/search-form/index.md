# 搜索表单与筛选项配置

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示 `FtTdFormSearch` 的搜索表单用法，以及传入 `cache` 后启用的筛选项显示/排序配置与持久化。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- 搜索表单使用 CSS Grid 布局，默认项宽 `280px`、间距 `'15px 20px'`，可通过 `width` / `gap` 调整
- 传入 `cache` 后显示「配置」按钮，可勾选显隐、拖拽排序，配置写入 localStorage
- 点击查询先校验再触发 `@submit`；重置会恢复默认值
- 更多说明见 [FtTdFormSearch](/tdesign/components/form-search/)
