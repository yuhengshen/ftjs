# 表单查看模式（isView）

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示表单级与列级 `isView` 的用法，以及查看模式下各内置组件的渲染效果。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- 表单 `isView` 为 `true` 时所有列进入查看模式
- 列级 `isView` 优先级高于表单级（示例中「备注」列通过 `isView: false` 保持编辑态）
- `isView` 支持 `ref` / `computed` / `(form) => boolean` 动态切换
- 查看态展示由各内置组件自行渲染，可用 `viewRender` 完全自定义
