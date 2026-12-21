# FtEleFormSearch 搜索表单组件

> FtEleFormSearch 是 @ftjs/element 提供的搜索表单组件，专为表格搜索场景设计。

## 基本用法

FtEleFormSearch 组件通常通过表格列的 `search` 属性间接使用，也可以单独使用。它针对搜索场景做了布局优化，并提供筛选项的显隐、拖拽排序与缓存能力。

<script setup lang="ts">
import FormSearch from "./demo.vue";
</script>

:::tabs

== 示例

<FormSearch />

== 代码

<<< ./demo.vue

:::

## 组件属性

| 属性名            | 说明                                     | 类型                   | 默认值                          |
| ----------------- | ---------------------------------------- | ---------------------- | ------------------------------- |
| formData          | 表单数据（v-model:formData）             | `T`                    | 根据`columns`生成               |
| columns           | 表单列定义                               | `FtEleFormColumn<T>[]` | -                               |
| cache             | 筛选项配置缓存标识                       | `string`               | -                               |
| width             | 每一项的宽度                             | `string`               | 浮动 `'240px'` / 默认 `'280px'` |
| gap               | 每一项的间距                             | `string`               | `'15px 20px'`                   |
| labelMode         | 标签布局模式，`'default'` / `'floating'` | `FormLabelMode`        | `'floating'`                    |
| loading           | 查询按钮 loading 状态                    | `boolean`              | -                               |
| modalZIndex       | 配置浮层的 z-index                       | `number`               | -                               |
| internalFormProps | Element Plus Form 组件的原生属性         | `FormProps`            | -                               |

::: tip 浮动标签
搜索表单默认使用浮动标签布局（`labelMode="floating"`）：标签在输入框内充当 placeholder，聚焦或有值后浮到输入框左上角并骑在边框线上，输入框保持默认高度，同时避免固定 label 宽度浪费横向空间。浮动布局默认列宽为 `240px`，日期范围输入只占一列（`datetimerange` 需要完整显示日期和时间，仍占两列）；需要传统左侧标签布局时传 `label-mode="default"`（默认列宽 `280px`，日期范围占两列）。
:::

## 设置单个搜索项的布局

搜索表单已启用 CSS Grid，支持与 [普通表单](/element/components/form/#设置单个表单项的样式) 相同的列级 `class` 和 `style`。顶层 `style` 会与默认布局合并，同名属性以列配置为准。下面用 `gridColumn` 让原本占两列的时间范围独占一行。

```ts
const columns = [
  {
    field: "date",
    title: "创建时间",
    type: "date-picker",
    style: { gridColumn: "1 / -1" },
    props: { type: "datetimerange" },
  },
];
```

## 事件

| 事件名          | 说明             | 回调参数                |
| --------------- | ---------------- | ----------------------- |
| submit          | 表单提交事件     | `(formData: T) => void` |
| update:formData | 表单数据更新事件 | `(formData: T) => void` |

## 方法

| 方法名         | 说明                                                                   | 参数         | 返回值                          |
| -------------- | ---------------------------------------------------------------------- | ------------ | ------------------------------- |
| getFormData    | 获取表单数据                                                           | -            | `T`                             |
| resetToDefault | 重置表单到默认值                                                       | -            | `Promise<void>`                 |
| setFormData    | 直接替换当前表单值                                                     | `Partial<T>` | `Promise<void>`                 |
| setAsDefault   | 将当前值设为默认值                                                     | `[FormData]` | `void`                          |
| formInstance   | Element Plus 表单实例                                                  | -            | `FormInstance`                  |
| validate       | 校验表单，返回 `'valid' \| 'invalid' \| 'pending'`；pending 时自动提示 | -            | `Promise<FtFormValidateResult>` |
| submit         | 校验通过后执行 `onSubmit`（与内置提交按钮一致）                        | -            | `Promise<void>`                 |
| isPending      | 是否存在进行中的异步任务                                               | -            | `boolean`                       |

> 存在通过 `useFormPending()` 登记的进行中任务（如上传）时，点击查询会被阻止并提示。
