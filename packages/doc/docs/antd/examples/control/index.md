# 字段联动与监听

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示了 `control` 联动、函数条件判断与 `watch` 监听的组合用法。

::: tabs

== 示例

<ClientOnly>
  <Demo />
</ClientOnly>

== 代码

<<< ./demo.vue

:::

## 说明

- `type` 列通过 `control` 控制 `idCard`、`companyName`、`city`、`invoiceTitle` 的显隐
- `type` 与 `hasInvoice` 两个字段分别控制 `invoiceTitle`，利用多条件 AND 机制实现「选择企业且需要开票时才显示」
- `city` 使用函数条件 `({ val }) => boolean`，函数只依赖当前控制列的值；`props.options` 使用 `computed` 动态变化，并与 `watch` 配合
- 更完整的规则说明见 [字段联动与监听](/guide/core/form/control)
