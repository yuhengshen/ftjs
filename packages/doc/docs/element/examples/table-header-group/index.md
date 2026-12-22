# 表格表头分组

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何使用 `children` 配置多级表头，并按分组组织列。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- 有 `children` 的父列只作为表头分组，不参与数据渲染，也没有编辑单元
- `children` 支持多级嵌套
- 分组表头内的叶子列同样支持 `search`、`edit`、`fixed`、`sortable`、`slots` 等配置
- 父级列建议使用 `_` 开头的字段名，避免与数据字段冲突
- 更多说明见 [FtEleVxeTable](/element/components/table/#分组表头)
