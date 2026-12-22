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
| isView            | 是否查看模式                       | `boolean`               | `false`           |
| cache             | 表单配置缓存标识（用于搜索表单）   | `string`                | -                 |
| onSubmit          | 提交处理函数                       | `(formData: T) => void` | -                 |
| internalFormProps | Ant Design Vue Form 组件的原生属性 | `FormProps`             | -                 |
| width             | 表单宽度                           | `string`                | -                 |
| hideFooter        | 隐藏底部按钮（使用 `footer` 插槽） | `boolean`               | `false`           |
| hideConfirm       | 隐藏确认按钮                       | `boolean`               | `false`           |
| hideReset         | 隐藏重置按钮                       | `boolean`               | `false`           |
| confirmText       | 提交按钮文本                       | `string`                | `'确认'`          |
| resetText         | 重置按钮文本                       | `string`                | `'重置'`          |

### 事件

| 事件名          | 说明             | 回调参数                |
| --------------- | ---------------- | ----------------------- |
| submit          | 表单提交事件     | `(formData: T) => void` |
| update:formData | 表单数据更新事件 | `(formData: T) => void` |

### 插槽

| 插槽名 | 说明                                                     |
| ------ | -------------------------------------------------------- |
| footer | 自定义底部区域；提供后会替代默认的确认/重置按钮 FormItem |

### 校验与提交

- 提交按钮会先触发 Ant Design Vue Form 的 `validate()`，校验通过后才触发 `onSubmit(getFormData())`
- 列定义中的 `rules` 会合并到 Form 的 `rules`，支持 `MaybeRefOrGetter`
- 可通过 `internalFormProps` 配置 `scrollToFirstError`、`onFinishFailed` 等原生能力
- 存在通过 `useFormPending()` 登记的进行中任务时，提交会被拦截并弹出 warning 提示（文案取 locale 的 `form.pending`）

## 表单列扩展属性

antd 的列定义（`AntdColumnBase`）在 [通用列属性](/guide/core/form/column) 基础上，额外支持以下属性，全部内置表单类型生效：

| 属性名 | 说明                                          | 类型                             | 默认值 |
| ------ | --------------------------------------------- | -------------------------------- | ------ |
| class  | 表单项根节点的类名，编辑态和查看态均生效      | `MaybeRefOrGetter<ClassValue>`   | -      |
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

## 设置单个表单项的样式

在 `columns` 中用顶层 `class` 设置表单项根节点（`.ant-form-item`）的类名，编辑态和查看态均生效，也支持 `ref`、`computed` 和 getter。只想调整输入框等控件时，使用 `column.props` 透传控件属性。

- `class` 支持字符串、布尔值对象和数组，例如 `class: () => ["remark", { expanded: expanded.value }]`。
- `style` 可被 Ant Design Vue 的 `Form.Item` 透传到内部的 `.ant-form-item-row`，因此列定义暂只提供 `class`；需要布局调整时请结合 CSS 使用。

给表单加上 `contact-form` 类并启用 CSS Grid 布局：

```vue
<FtAntdForm class="contact-form" :columns="columns" />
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
