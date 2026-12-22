# 自定义查看/编辑

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何使用 `viewRender` 与 `editRender` 自定义单个列的查看态与编辑态渲染。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `editRender` / `viewRender` 回调参数为 `{ formData }`，可直接读写表单数据
- 自定义渲染会跳过该列 `type` 对应的内置组件
- `viewRender` 在查看态优先生效，`editRender` 在编辑态优先生效
- 列级 `class` / `style` 会透传到自定义渲染的根节点（遵循 Vue 属性透传规则）
