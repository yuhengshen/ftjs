# 表格自定义插槽

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何通过列的 `slots` 自定义单元格、`formatter` 格式化，以及覆盖表格级的 `pager` 插槽。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `slots.default` 自定义单元格展示，`slots.header` 自定义表头，`slots.edit` 自定义编辑单元格
- `formatter` 适合简单的文本格式化
- 表格支持 vxe-table 的所有插槽，并内置 `pager` 与 `loading` 的默认实现，可通过同名插槽覆盖
- 其余插槽（如 `toolbar`, `empty` 等）会按名称透传给 `VxeGrid`
- 更多说明见 [FtEleVxeTable](/element/components/table/#插槽)
