# 表格自定义插槽

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何通过列的 `slots` 自定义单元格与编辑单元格渲染，并结合 `formatter` 做查看态格式化。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `slots.default` 自定义展示态单元格，回调参数包含 vxe-table 的 `{ row, column, cellValue, ... }`
- `slots.edit` 自定义编辑态单元格，配合 `editConfig` 或 `setEditRow` 使用
- `formatter` 用于简单的单元格文本格式化
- 列的 `fixed: "right"` 可把操作列固定在右侧
- 如果只是简单的自定义渲染，也可以直接使用列的 `formatter` 或 `viewRender` / `editRender`
