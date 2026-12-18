<script setup lang="ts">
import Demo from "./demo.vue";
</script>

# 自定义组件 Upload

> 本示例展示了如何自定义实现文件上传组件，并将其集成到 @ftjs/element 表单系统中。

## 自定义上传组件

内置组件不满足业务需求时，可以通过 `defineFormItem` + `registerForm` 注册自定义表单组件，并扩展 `RegisterColumnMap` 获得完整类型提示。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

== 类型定义与组件实现

<<< ../../register-upload.tsx

:::

## 实现说明

1. 定义列类型接口，继承 `EleColumnBase`，并声明 `type` 字段
2. 通过模块声明扩展 `RegisterColumnMap`，把新类型加入表单系统
3. 使用 `registerForm(type, defineFormItem(...))` 注册组件
4. 组件内部用 `useFormItem({ props })` 拿到 `valueComputed`，实现编辑与查看两种渲染

## 使用提示

- `props` 可以传递 Element Plus Upload 的原生属性
- 查看模式可根据业务需求自定义展示方式
- 可以懒注册来分割 chunk，但需要确保在表单初始化前完成注册
- 建议在 `http-request` 中用 `useFormPending()` 的 `runWithPending` 包装上传任务，上传完成前表单会自动阻止提交并提示
