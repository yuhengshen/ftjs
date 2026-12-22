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

## 组件属性

FtTdForm 组件继承了 @ftjs/core 的表单属性，并扩展了 TDesign Vue Next 特有的属性：

| 属性名            | 说明                               | 类型                    | 默认值            |
| ----------------- | ---------------------------------- | ----------------------- | ----------------- |
| formData          | 表单数据（v-model:formData）       | `T`                     | 根据`columns`生成 |
| columns           | 表单列定义                         | `FtTdFormColumn<T>[]`   | -                 |
| isView            | 是否查看模式                       | `boolean`               | `false`           |
| cache             | 表单配置缓存标识（用于搜索表单）   | `string`                | -                 |
| onSubmit          | 提交处理函数                       | `(formData: T) => void` | -                 |
| internalFormProps | TDesign Form 组件的原生属性        | `FormProps`             | -                 |
| width             | 表单宽度                           | `string`                | -                 |
| hideFooter        | 隐藏底部按钮（使用 `footer` 插槽） | `boolean`               | `false`           |
| hideConfirm       | 隐藏确认按钮                       | `boolean`               | `false`           |
| hideReset         | 隐藏重置按钮                       | `boolean`               | `false`           |

### 事件

| 事件名          | 说明             | 回调参数                |
| --------------- | ---------------- | ----------------------- |
| submit          | 表单提交事件     | `(formData: T) => void` |
| update:formData | 表单数据更新事件 | `(formData: T) => void` |

### 插槽

| 插槽名 | 说明                                                  |
| ------ | ----------------------------------------------------- |
| footer | 自定义底部区域；提供后会替代默认的确认/重置按钮表单项 |

### 校验与提交

- 点击确认按钮或调用实例方法 `submit()` 时先执行校验；校验通过后执行 `onSubmit(getFormData())`
- 校验失败时不会触发 `onSubmit`
- 存在通过 `useFormPending()` 登记的进行中任务时，提交会被拦截并通过 `MessagePlugin.warning` 提示（文案取 locale 的 `form.pending`）
- 实例上的 `formInstance` 为 TDesign Form 实例的代理，`formInstance.submit()` 在 pending 时也会被拦截，避免内部残留 submit 参数污染下一次提交
- 确认/重置按钮文本使用 locale 的 `form.submit` / `form.reset`，未提供可覆盖的 `confirmText` / `resetText` 属性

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

## 自定义组件

可以通过 `defineFormItem` + `registerForm` 注册自定义表单组件，并扩展 `RegisterColumnMap` 获得类型提示。`defineFormItem` 会传入 `props`（包含 `column`、`isView`、`unrefsProps`）。

```tsx
import { Refs, useFormItem } from "@ftjs/core";
import { defineFormItem, registerForm, type TdColumnBase } from "@ftjs/tdesign";
import { FormItem, Input, type InputProps } from "tdesign-vue-next";
import { toValue } from "vue";

interface FtFormColumnCustom<T extends Record<string, any>>
  extends TdColumnBase<T> {
  type: "custom";
  props?: Refs<InputProps>;
}

declare module "@ftjs/tdesign" {
  export interface RegisterColumnMap<FormData extends Record<string, any>> {
    custom: FtFormColumnCustom<FormData>;
  }
}

registerForm(
  "custom",
  defineFormItem<FtFormColumnCustom<any>>(props => {
    const { valueComputed } = useFormItem({ props });
    return () => (
      <FormItem
        label={toValue(props.column.title)}
        name={props.column.field as string}
      >
        {props.isView ? (
          <div>{valueComputed.value}</div>
        ) : (
          <Input v-model:value={valueComputed.value} {...props.unrefsProps} />
        )}
      </FormItem>
    );
  }),
);
```

更多说明请参考 [自定义表单组件](/guide/core/custom-component)。

## 方法

| 方法名         | 说明                                                                   | 参数         | 返回值                          |
| -------------- | ---------------------------------------------------------------------- | ------------ | ------------------------------- |
| getFormData    | 获取表单数据                                                           | -            | `T`                             |
| resetToDefault | 重置表单到默认值                                                       | -            | `Promise<void>`                 |
| setFormData    | 直接替换当前表单值                                                     | `Partial<T>` | `Promise<void>`                 |
| setAsDefault   | 将当前值设为默认值                                                     | `[FormData]` | `void`                          |
| formInstance   | TDesign Form 实例（代理，`submit` 带 pending 拦截）                    | -            | Form 实例                       |
| isPending      | 是否存在进行中的异步任务（如上传）                                     | -            | `boolean`                       |
| validate       | 校验表单，返回 `'valid' \| 'invalid' \| 'pending'`；pending 时自动提示 | -            | `Promise<FtFormValidateResult>` |
| submit         | 校验通过后执行 `onSubmit`（与内置提交按钮一致）                        | -            | `Promise<void>`                 |

<!--@include: ../shared/form-types.md-->
