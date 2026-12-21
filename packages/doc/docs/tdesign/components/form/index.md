# FtTdForm 表单组件

> FtTdForm 是 @ftjs/tdesign 提供的基础表单组件，基于 TDesign Vue Next 的 Form 组件实现，提供了声明式的表单定义和数据处理能力。

## 基本用法

FtTdForm 组件通过 `columns` 属性定义表单项，通过 `v-model:formData` 绑定表单数据。

<script setup lang="ts">
import Form from "./demo.vue";
</script>

:::tabs

== 示例

<Form />

== 代码

<<< ./demo.vue

== config.tsx

<<< ./config.tsx

== register-upload.tsx

<<< ../../register-upload.tsx

:::

## 表单列扩展属性

TDesign 的列定义（`TdColumnBase`）在 [通用列属性](/guide/core/form/column) 基础上，额外支持以下属性：

| 属性名 | 说明                                     | 类型                           | 默认值 |
| ------ | ---------------------------------------- | ------------------------------ | ------ |
| class  | 表单项根节点的类名，编辑态和查看态均生效 | `MaybeRefOrGetter<ClassValue>` | -      |
| rules  | 校验规则                                 | `FormRule[]`                   | -      |

## 设置单个表单项的样式

在 `columns` 中用顶层 `class` 设置表单项根节点（`.t-form__item`）的类名，编辑态和查看态均生效，也支持 `ref`、`computed` 和 getter。只想调整输入框等控件时，使用 `column.props` 透传控件属性。

- `class` 支持字符串、布尔值对象和数组，例如 `class: () => ["remark", { expanded: expanded.value }]`。

给表单加上 `contact-form` 类并启用 CSS Grid 布局：

```vue
<FtTdForm class="contact-form" :columns="columns" />
```

```ts
const columns = [
  {
    field: "remark",
    title: "备注",
    type: "textarea",
    class: "full-row",
    props: { placeholder: "请输入备注" },
  },
];
```

```css
.contact-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  column-gap: 16px;
}

.contact-form .full-row {
  grid-column: 1 / -1;
}
```

使用 `editRender` 或 `viewRender` 时，类名遵循 Vue 的属性透传规则。自定义组件有多个根节点或关闭了属性继承时，请在目标节点上绑定 `$attrs`。

## 组件属性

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
