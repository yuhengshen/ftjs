# 表格行内编辑与校验

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示 `FtEleVxeTable` 的行内编辑、内置校验规则、自定义校验以及 `slots.edit` 自定义编辑单元格。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `edit` 支持字符串简写或完整配置（`type` / `field` / `props` / `valueGetter` / `valueSetter` / `rules`）
- `edit.rules` 使用 vxe-table 的 `ValidatorRule`，支持 `required`、`content`、`validator` 等
- 通过 `gridRef.setEditRow(row)` 进入编辑，`gridRef.validate(row)` 校验，`gridRef.clearEdit()` 退出编辑
- 保存后调用 `gridRef.reloadRow(row)` 同步原始快照，否则再次取消会回退到旧值
- `slots.edit` 可直接自定义编辑单元格
- 更多说明见 [FtEleVxeTable](/element/components/table/#行内编辑)
