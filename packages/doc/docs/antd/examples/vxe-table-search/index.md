# 表格搜索与分页

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示了 `FtVxeTable` 的搜索条件、额外搜索列、分页与刷新。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- 表格列上的 `search` 会自动收集为搜索表单的列
- `searchColumns` 可定义与表格列无关的搜索项（如示例中的「性别」）
- `@search` 的 `trigger` 区分 `init`、`refresh`、`pagination` 三种触发时机
- 通过 `getPagination()` / `getSearchInfo()` 获取分页与搜索参数
- 传入 `cache` 后搜索表单的筛选项配置与表格列配置会持久化到 localStorage
- 更多说明见 [表格使用指南](/guide/core/table/usage)
