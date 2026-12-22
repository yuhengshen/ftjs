# FtAntdFormSearch 搜索表单组件

> FtAntdFormSearch 是 @ftjs/antd 提供的搜索表单组件，专为表格搜索场景设计。

## 基本用法

FtAntdFormSearch 组件一般通过 table 的 column 中 search 属性来间接使用。针对搜索场景进行了优化，提供了更便捷的搜索体验和搜索配置缓存。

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

FtAntdFormSearch 组件继承了 @ftjs/core 的表单属性，并扩展了 Ant Design Vue 特有的属性：

| 属性名            | 说明                               | 类型                    | 默认值            |
| ----------------- | ---------------------------------- | ----------------------- | ----------------- |
| formData          | 表单数据（v-model:formData）       | `T`                     | 根据`columns`生成 |
| columns           | 表单列定义                         | `FtAntdFormColumn<T>[]` | -                 |
| isView            | 是否查看模式                       | `boolean`               | `false`           |
| cache             | 表单配置缓存标识                   | `string`                | -                 |
| onSubmit          | 提交处理函数                       | `(formData: T) => void` | -                 |
| loading           | 查询按钮 loading 状态              | `boolean`               | -                 |
| modalZIndex       | 配置弹窗的 z-index                 | `number`                | -                 |
| internalFormProps | Ant Design Vue Form 组件的原生属性 | `FormProps`             | -                 |

搜索表单采用 `inline` 布局，默认 `labelCol` 宽度 `100px`，控件宽度通过 CSS 变量 `--ft-form-control-width` 控制（默认 `200px`，按钮区域为 `220px`）。

### 筛选项配置（cache）

传入 `cache` 后会在「配置」按钮上显示隐藏项数量的 `Badge`，点击打开配置弹窗，支持：

- 勾选/取消勾选筛选项的显示（顶部「全选」可一键全选）
- 拖拽调整筛选项顺序
- 「重置」恢复列默认显隐与排序，「保存」写入缓存并立即生效

配置通过 `@ftjs/core` 的 `localStorage` 缓存持久化；未传 `cache` 时不显示配置按钮，也不缓存配置。

## 设置单个搜索项的样式

搜索表单的列定义同样支持顶层 `class`，会应用到表单项根节点（`.ant-form-item`），编辑态和查看态均生效。只想调整输入框等控件时，使用 `column.props` 透传控件属性。搜索表单采用 `inline` 布局，可通过 `flex-basis: 100%` 让某项独占一行。

```ts
const columns = [
  {
    field: "date",
    title: "创建时间",
    type: "range-picker",
    class: "search-item-full",
    defaultValue: [],
  },
];
```

```css
.search-form .search-item-full {
  flex-basis: 100%;
}
```

使用 `editRender` 或 `viewRender` 时，类名遵循 Vue 的属性透传规则；自定义组件有多个根节点或关闭了属性继承时，请在目标节点上绑定 `$attrs`。

## 方法

| 方法名         | 说明                                                                   | 参数         | 返回值                          |
| -------------- | ---------------------------------------------------------------------- | ------------ | ------------------------------- |
| getFormData    | 获取表单数据                                                           | -            | `T`                             |
| resetToDefault | 重置表单到默认值                                                       | -            | `Promise<void>`                 |
| setFormData    | 直接替换当前表单值                                                     | `Partial<T>` | `Promise<void>`                 |
| setAsDefault   | 将当前值设为默认值                                                     | `[FormData]` | `void`                          |
| formInstance   | ant-design-vue 表单实例                                                | -            | `FormInstance`                  |
| formData       | 当前搜索表单数据（响应式引用）                                         | -            | `ComputedRef<T>`                |
| isPending      | 是否存在进行中的异步任务（如上传）                                     | -            | `boolean`                       |
| validate       | 校验表单，返回 `'valid' \| 'invalid' \| 'pending'`；pending 时自动提示 | -            | `Promise<FtFormValidateResult>` |
| submit         | 校验通过后执行 `onSubmit`（与内置提交按钮一致）                        | -            | `Promise<void>`                 |

<!--@include: ../shared/form-types.md-->
