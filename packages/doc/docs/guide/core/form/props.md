# Props 配置

> Props 是表单系统的核心配置项，用于定义和控制表单的行为及属性。本文将全面介绍 Props 的配置项及其使用方法。

## 表单固有属性

以下属性由 `@ftjs/core` 的 `FtBaseFormProps<F>` 定义，所有适配器的 `FtXxxForm` / `FtXxxFormSearch` 都会继承：

| 属性名            | 说明                     | 类型                                     | 默认值               |
| ----------------- | ------------------------ | ---------------------------------------- | -------------------- |
| formData          | 表单数据双向绑定值       | `F`                                      | 由 column 默认值控制 |
| columns           | 表单列定义               | `FtFormColumnBase<F>[]`（适配器会扩展）  | -                    |
| isView            | 是否查看模式             | `boolean`                                | `false`              |
| cache             | 表单配置缓存标识         | `string`                                 | -                    |
| onSubmit          | 表单提交处理函数         | `(formData: F) => void \| Promise<void>` | -                    |
| internalFormProps | 内部表单组件的原生 Props | `object`，由适配器决定                   | -                    |

此外还会触发 `update:formData` 事件，用于 `v-model:formData` 双向绑定。

### formData

- 用于表单数据的双向绑定
- 未传入（`undefined` / `null`）时会自动创建空对象并触发 `update:formData`
- 表单列的 `defaultValue` 会在列初始化时写入缺失的字段（不覆盖已有值）

### isView

- 设为 `true` 时整个表单进入查看模式
- 单个列可通过 `column.isView` 单独覆盖，优先级高于表单的 `isView`
- `isView` 也支持 `MaybeRefOrFormGetter<boolean, F>` 动态响应

### cache

- 用于缓存搜索/表单项的显示状态与排序配置
- 提供唯一的缓存标识字符串即可启用（存储于 `localStorage`）
- 不设置则不缓存，搜索表单也不展示「配置」按钮

### internalFormProps

- 用于透传底层 UI 库表单组件的原生属性
- 具体类型由适配器决定（如 antd 的 `FormProps`、Element Plus 的 `FormProps`、TDesign 的 `FormProps`）
- 适配器会在 `internalFormProps` 基础上合并默认配置与校验规则

### onSubmit

- 处理表单提交事件
- 接收经过校验的 `getFormData()` 结果作为参数
- 支持异步返回，用于在提交中展示 loading 等

## 表单实例方法与属性

适配器表单组件通过 `defineExpose` 暴露以下方法：

| 方法名         | 说明                                                                   | 参数             | 返回值                          |
| -------------- | ---------------------------------------------------------------------- | ---------------- | ------------------------------- |
| getFormData    | 获取当前可见列的表单数据（经过 `formatGetFormData` 格式化）            | -                | `F`                             |
| setFormData    | 直接替换表单值，并确保命中的隐藏/受控字段重新可见                      | `Partial<F>`     | `Promise<void>`                 |
| resetToDefault | 重置表单到默认值；`sync` 为 `true` 时跳过 `nextTick` 同步执行          | `sync?: boolean` | `Promise<void>`                 |
| setAsDefault   | 传入参数则设为默认值，不传则把当前表单值设为默认值                     | `[formData?: F]` | `void`                          |
| isPending      | 是否存在通过 `useFormPending` 登记的进行中异步任务                     | -                | `boolean`                       |
| validate       | 校验表单，返回 `'valid' \| 'invalid' \| 'pending'`，pending 时自动提示 | -                | `Promise<FtFormValidateResult>` |
| submit         | 校验通过后执行 `onSubmit`（与内置提交按钮一致）                        | -                | `Promise<void>`                 |

搜索表单额外暴露：

| 属性名       | 说明               | 类型             |
| ------------ | ------------------ | ---------------- |
| formData     | 当前搜索表单数据   | `ComputedRef<F>` |
| formInstance | 底层 UI 库表单实例 | 由适配器决定     |

::: tip 关于 `setAsDefault`
`setAsDefault` 设置的默认值会用于后续 `resetToDefault()`，并且优先级高于列的 `defaultValue`。表单初始化时如果没有显式调用，会回退到 `columns` 的 `defaultValue` / `value`。
:::

## useForm（核心 API）

适配器内部通过 `@ftjs/core` 的 `useForm` 创建表单逻辑，自定义封装时可以直接使用：

```ts
import { useForm } from "@ftjs/core";
import { computed } from "vue";

const props = defineProps<{ columns: any[]; formData?: Record<string, any> }>();

const {
  form,
  visibleColumns,
  columnsChecked,
  columnsSort,
  getFormData,
  setFormData,
  resetToDefault,
  setAsDefault,
  resetColumnsChecked,
  resetColumnsSort,
  isPending,
  beginPending,
  runWithPending,
} = useForm(props);
```

`useForm` 的返回值：

| 属性/方法           | 说明                                                          |
| ------------------- | ------------------------------------------------------------- |
| form                | 表单数据的可写计算属性，赋值时会触发 `update:formData`        |
| visibleColumns      | 经过 `hide`、`control`、`columnsChecked` 过滤并排序后的可见列 |
| columnsChecked      | 当前显示列字段数组（可写，会写入缓存）                        |
| columnsSort         | 当前列排序映射（可写，会写入缓存）                            |
| getFormData         | 获取可见列数据并应用 `formatGetFormData`                      |
| setFormData         | 替换表单值并让命中的受控/隐藏字段重新显示                     |
| resetToDefault      | 重置为 `setAsDefault` 值或列默认值                            |
| setAsDefault        | 设置默认值                                                    |
| resetColumnsChecked | 重置列显示状态为列默认值                                      |
| resetColumnsSort    | 重置列排序为列定义顺序                                        |
| isPending           | 是否存在进行中的异步任务                                      |
| beginPending        | 开始一个 pending 任务，返回幂等结束函数                       |
| runWithPending      | 包装异步任务，执行期间自动 pending                            |

## useFormPending（进行中任务）

表单内异步任务（如文件上传）可通过 `useFormPending()` 登记为 pending。任务进行期间，表单组件会阻止提交并提示，避免提交旧值。

```ts
import { useFormPending } from "@ftjs/core";

const { isPending, beginPending, runWithPending } = useFormPending();

// 手动控制完成时机（上传场景）
const end = beginPending();
try {
  await uploadFile();
} finally {
  end();
}

// 或包装异步任务
await runWithPending(() => uploadFile());
```

- `beginPending()` 支持嵌套计数，返回的函数幂等（重复调用只结束一次）
- `runWithPending(task)` 在任务成功或失败后都会结束 pending
- 不在 ftjs 表单内调用时返回空实现（`isPending` 恒为 `false`），组件可安全复用
- 表单的 `validate` / `submit` 在 pending 时会返回 `'pending'` 或直接拦截，并使用 locale 的 `form.pending` 文案提示

## useFormInject

在表单内部的自定义组件中获取表单上下文：

```ts
import { useFormInject } from "@ftjs/core";

const injected = useFormInject<FormData>();
// injected?.form      当前表单数据的 ComputedRef
// injected?.isPending 是否存在进行中的任务
// injected?.beginPending 开始一个任务
```

未在 ftjs 表单内时返回 `undefined`（不会触发 Vue 的 inject 警告）。

## 代码示例

```vue
<script setup lang="ts">
import { FtAntdFormProps, FtAntdFormSearch, FtAntdForm } from "@ftjs/antd";

interface FormData {
  name: string;
}

const columns: FtAntdFormProps<FormData>["columns"] = [
  {
    field: "name",
    type: "input",
  },
];

const formData = ref({} as FormData);

const handleSubmit = (formData: FormData) => {
  // 处理表单提交逻辑
  api.submit(formData);
};
</script>

<template>
  <!-- 基础用法 -->
  <ft-antd-form v-model:formData="formData" :columns="columns" />

  <!-- 启用缓存 -->
  <ft-antd-form-search
    v-model:formData="formData"
    :columns="columns"
    cache="form-cache-key"
    @submit="handleSubmit"
  />
</template>
```
