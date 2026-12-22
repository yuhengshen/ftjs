# FtTdFormSearch 搜索表单组件

> FtTdFormSearch 是 @ftjs/tdesign 提供的搜索表单组件，专为表格搜索场景设计。

## 基本用法

FtTdFormSearch 组件通过 `columns` 属性定义搜索项，通过 `v-model:formData` 绑定搜索数据。

<script setup lang="ts">
import Form from "./demo.vue";
</script>

:::tabs

== 示例

<Form />

== 代码

<<< ./demo.vue

== config.tsx

<<< ../form/config.tsx

== register-upload.tsx

<<< ../../register-upload.tsx

:::

## 组件属性

FtTdFormSearch 组件继承了 @ftjs/core 的表单属性，并扩展了 TDesign Vue Next 特有的属性：

| 属性名            | 说明                         | 类型                    | 默认值            |
| ----------------- | ---------------------------- | ----------------------- | ----------------- |
| formData          | 表单数据（v-model:formData） | `T`                     | 根据`columns`生成 |
| columns           | 表单列定义                   | `FtTdFormColumn<T>[]`   | -                 |
| isView            | 是否查看模式                 | `boolean`               | `false`           |
| cache             | 筛选项配置缓存标识           | `string`                | -                 |
| onSubmit          | 提交处理函数                 | `(formData: T) => void` | -                 |
| width             | 每一项的宽度                 | `string`                | `'280px'`         |
| gap               | 每一项的间距                 | `string`                | `'15px 20px'`     |
| internalFormProps | TDesign Form 组件的原生属性  | `FormProps`             | -                 |

搜索表单采用 CSS Grid 布局（`grid-template-columns: repeat(auto-fill, ${width})`），并默认 `layout: "inline"`。列类型为 `date-range-picker` 时默认占两列（`grid-column: span 2 / span 2`）。

### 筛选项配置（cache）

传入 `cache` 后会在「配置」按钮上显示隐藏项数量的 `Badge`，点击打开配置弹窗，支持：

- 勾选/取消勾选筛选项的显示（支持全选）
- 拖拽调整筛选项顺序
- 「重置」恢复列默认显隐与排序，「保存」写入缓存并立即生效

配置通过 `@ftjs/core` 的 `localStorage` 缓存持久化；未传 `cache` 时不显示配置按钮，也不缓存配置。

### 事件

| 事件名          | 说明             | 回调参数                |
| --------------- | ---------------- | ----------------------- |
| submit          | 表单提交事件     | `(formData: T) => void` |
| update:formData | 表单数据更新事件 | `(formData: T) => void` |

### 设置单个搜索项的样式

搜索表单的列定义同样支持顶层 `class`，会应用到表单项根节点（`.t-form__item`），编辑态和查看态均生效。只想调整输入框等控件时，使用 `column.props` 透传控件属性。搜索表单默认使用 CSS Grid 布局，可通过 `grid-column: 1 / -1` 让某项独占一行。

```ts
const columns = [
  {
    field: "date",
    title: "创建时间",
    type: "input",
    class: "search-item-full",
  },
];
```

```css
.search-form .search-item-full {
  grid-column: 1 / -1;
}
```

使用 `editRender` 或 `viewRender` 时，类名遵循 Vue 的属性透传规则；自定义组件有多个根节点或关闭了属性继承时，请在目标节点上绑定 `$attrs`。

### 校验与提交

- 点击查询按钮或调用 `submit()` 时先执行校验，通过后回调 `onSubmit(getFormData())`
- 存在进行中任务时会被拦截并通过 `MessagePlugin.warning` 提示
- 重置按钮会调用 `resetToDefault()`

## 方法

| 方法名         | 说明                                                                   | 参数         | 返回值                          |
| -------------- | ---------------------------------------------------------------------- | ------------ | ------------------------------- |
| getFormData    | 获取表单数据                                                           | -            | `T`                             |
| resetToDefault | 重置表单到默认值                                                       | -            | `Promise<void>`                 |
| setFormData    | 直接替换当前表单值                                                     | `Partial<T>` | `Promise<void>`                 |
| setAsDefault   | 将当前值设为默认值                                                     | `[FormData]` | `void`                          |
| formInstance   | TDesign Form 实例（代理，`submit` 带 pending 拦截）                    | -            | Form 实例                       |
| formData       | 当前搜索表单数据（响应式引用）                                         | -            | `ComputedRef<T>`                |
| isPending      | 是否存在进行中的异步任务（如上传）                                     | -            | `boolean`                       |
| validate       | 校验表单，返回 `'valid' \| 'invalid' \| 'pending'`；pending 时自动提示 | -            | `Promise<FtFormValidateResult>` |
| submit         | 校验通过后执行 `onSubmit`（与内置提交按钮一致）                        | -            | `Promise<void>`                 |

<!--@include: ../shared/form-types.md-->
