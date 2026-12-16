# FtEleFormSearch 搜索表单组件

> FtEleFormSearch 是 @ftjs/element 提供的搜索表单组件，专为表格搜索场景设计。

## 基本用法

FtEleFormSearch 组件通常通过表格列的 `search` 属性间接使用，也可以单独使用。它针对搜索场景做了布局优化，并提供筛选项的显隐、拖拽排序与缓存能力。

::: tip 样式
搜索表单的「配置」面板样式在构建产物中是独立的样式文件，单独使用 `FtEleFormSearch` 或表格组件时需引入：

```ts
import "@ftjs/element/style.css";
```

:::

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

| 属性名            | 说明                             | 类型                   | 默认值            |
| ----------------- | -------------------------------- | ---------------------- | ----------------- |
| formData          | 表单数据（v-model:formData）     | `T`                    | 根据`columns`生成 |
| columns           | 表单列定义                       | `FtEleFormColumn<T>[]` | -                 |
| cache             | 筛选项配置缓存标识               | `string`               | -                 |
| width             | 每一项的宽度                     | `string`               | `'280px'`         |
| gap               | 每一项的间距                     | `string`               | `'15px 20px'`     |
| loading           | 查询按钮 loading 状态            | `boolean`              | -                 |
| modalZIndex       | 配置浮层的 z-index               | `number`               | -                 |
| internalFormProps | Element Plus Form 组件的原生属性 | `FormProps`            | -                 |

## 事件

| 事件名          | 说明             | 回调参数                |
| --------------- | ---------------- | ----------------------- |
| submit          | 表单提交事件     | `(formData: T) => void` |
| update:formData | 表单数据更新事件 | `(formData: T) => void` |

## 方法

| 方法名         | 说明                  | 参数         | 返回值          |
| -------------- | --------------------- | ------------ | --------------- |
| getFormData    | 获取表单数据          | -            | `T`             |
| resetToDefault | 重置表单到默认值      | -            | `Promise<void>` |
| setFormData    | 直接替换当前表单值    | `Partial<T>` | `Promise<void>` |
| setAsDefault   | 将当前值设为默认值    | `[FormData]` | `void`          |
| formInstance   | Element Plus 表单实例 | -            | `FormInstance`  |
