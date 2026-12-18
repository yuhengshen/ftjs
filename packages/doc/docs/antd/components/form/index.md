# FtAntdForm 表单组件

> FtAntdForm 是 @ftjs/antd 提供的基础表单组件，基于 Ant Design Vue 的 Form 组件实现，提供了声明式的表单定义和数据处理能力。

## 基本用法

FtAntdForm 组件通过 `columns` 属性定义表单项，通过 `v-model:formData` 绑定表单数据。

<script setup lang="ts">
import Form from "./demo.vue";
</script>

:::tabs

== 示例

<Form />

== 代码

<<< ./demo.vue

:::

## 组件属性

FtAntdForm 组件继承了 @ftjs/core 的表单属性，并扩展了 Ant Design Vue 特有的属性：

| 属性名            | 说明                               | 类型                    | 默认值            |
| ----------------- | ---------------------------------- | ----------------------- | ----------------- |
| formData          | 表单数据（v-model:formData）       | `T`                     | 根据`columns`生成 |
| columns           | 表单列定义                         | `FtAntdFormColumn<T>[]` | -                 |
| internalFormProps | Ant Design Vue Form 组件的原生属性 | `FormProps`             | -                 |
| confirmText       | 提交按钮文本                       | `string`                | `'确认'`          |
| resetText         | 重置按钮文本                       | `string`                | `'重置'`          |

## 表单列扩展属性

antd 的列定义（`AntdColumnBase`）在 [通用列属性](/guide/core/form/column) 基础上，额外支持以下属性，全部内置表单类型生效：

| 属性名 | 说明                                          | 类型                             | 默认值 |
| ------ | --------------------------------------------- | -------------------------------- | ------ |
| extra  | 表单项下方的说明文字，透传 Form.Item 的 extra | `MaybeRefOrGetter<VueNode>`      | -      |
| rules  | 校验规则，透传 Form.Item 的 rules             | `MaybeRefOrGetter<ColumnRule[]>` | -      |

```typescript
const columns = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    // 表单项下方渲染灰色说明文字
    extra: "姓名将用于合同签署，请填写真实姓名",
    rules: [{ required: true, message: "请输入姓名" }],
  },
];
```

## 方法

| 方法名         | 说明                                                                   | 参数         | 返回值                          |
| -------------- | ---------------------------------------------------------------------- | ------------ | ------------------------------- |
| getFormData    | 获取表单数据                                                           | -            | `T`                             |
| resetToDefault | 重置表单到默认值                                                       | -            | `Promise<void>`                 |
| setFormData    | 直接替换当前表单值                                                     | `Partial<T>` | `Promise<void>`                 |
| setAsDefault   | 将当前值设为默认值                                                     | `[FormData]` | `void`                          |
| isPending      | 是否存在进行中的异步任务（如上传）                                     | -            | `boolean`                       |
| validate       | 校验表单，返回 `'valid' \| 'invalid' \| 'pending'`；pending 时自动提示 | -            | `Promise<FtFormValidateResult>` |
| submit         | 校验通过后执行 `onSubmit`（与内置提交按钮一致）                        | -            | `Promise<void>`                 |

<!--@include: ../shared/form-types.md-->
