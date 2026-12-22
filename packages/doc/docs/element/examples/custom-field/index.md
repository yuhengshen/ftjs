# 自定义表单项

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示如何通过 `defineFormItem` + `registerForm` 注册一个自定义的 `color-tag` 表单项，并通过模块声明扩展 `RegisterColumnMap` 获得类型提示。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- 定义列类型接口继承 `EleColumnBase`，声明 `type: "color-tag"`
- 通过 `declare module "@ftjs/element"` 扩展 `RegisterColumnMap`，使 `columns` 的 `type` 与 `props` 获得完整类型推导
- `defineFormItem` 的回调接收 `props: { column, isView, unrefsProps }`
- 组件内部使用 `useFormItem({ props })` 获取 `valueComputed`，并用 `FtEleFormItem` 渲染 label / prop / extra
- 查看态可通过 `props.isView` 自定义展示
- 更多说明见 [自定义表单组件](/guide/core/custom-component)
