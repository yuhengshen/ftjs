# 校验与提交

> ftjs 表单的校验依赖各适配器底层的表单组件，但对外提供了统一的提交、校验与进行中任务拦截语义。

## 定义校验规则

在列定义中使用 `rules`（各适配器格式不同）：

::: code-group

```ts [antd]
const columns: FtAntdFormProps<FormData>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    rules: [
      { required: true, message: "请输入姓名" },
      { min: 2, max: 10, message: "姓名长度在 2-10 个字符之间" },
    ],
  },
];
```

```ts [element]
const columns: FtEleFormProps<FormData>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    rules: [{ required: true, message: "请输入姓名", trigger: "blur" }],
  },
];
```

```ts [tdesign]
const columns: FtTdFormProps<FormData>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    rules: [{ required: true, message: "请输入姓名" }],
  },
];
```

:::

不同适配器的 `rules` 类型：

| 适配器  | 规则类型                                                       |
| ------- | -------------------------------------------------------------- |
| antd    | `MaybeRefOrGetter<ColumnRule[]>`（不区分单条规则，统一为数组） |
| element | `MaybeRefOrGetter<FormItemRule \| FormItemRule[]>`             |
| tdesign | `FormRule[]`                                                   |

规则会按 `getField(column)` 收集并写入表单的规则映射，因此可以使用点路径字段（如 `user.name`）。

## 自定义校验

```ts
{
  field: "confirmPassword",
  title: "确认密码",
  type: "input",
  rules: [
    {
      validator: async (_, value) => {
        if (value !== formData.value.password) {
          return Promise.reject(new Error("两次输入的密码不一致"));
        }
      },
    },
  ],
}
```

## 提交路径

点击内置确认/查询按钮，或调用实例暴露的 `submit()`，都会走同一条路径：

1. 检查是否存在进行中的异步任务（pending），存在则提示并返回
2. 调用表单校验（`validate()`）
3. 校验通过后执行 `onSubmit(getFormData())`
4. 校验失败时不触发 `onSubmit`（antd 会按 `scrollToFirstError` 滚动到第一个错误项）

## 实例方法

| 方法        | 说明                                                                 | 返回值                                       |
| ----------- | -------------------------------------------------------------------- | -------------------------------------------- |
| `validate`  | 校验表单；pending 时提示并返回 `'pending'`，校验失败返回 `'invalid'` | `Promise<'valid' \| 'invalid' \| 'pending'>` |
| `submit`    | 与内置提交按钮一致：先校验，通过后执行 `onSubmit`                    | `Promise<void>`                              |
| `isPending` | 是否存在进行中的异步任务                                             | `boolean`                                    |

```vue
<script setup lang="ts">
import { useTemplateRef } from "vue";
import { FtEleForm } from "@ftjs/element";
import { ElMessage } from "element-plus";

const formRef = useTemplateRef("form");

async function handleManualSubmit() {
  const result = await formRef.value?.validate();
  if (result === "valid") {
    await formRef.value?.submit();
  } else if (result === "invalid") {
    ElMessage.error("请先修正表单错误");
  }
}
</script>

<template>
  <FtEleForm ref="form" :columns="columns" @submit="onSubmit" />
  <button @click="handleManualSubmit">自定义提交按钮</button>
</template>
```

当使用自定义 footer 或 `hideFooter` 时，可以通过实例方法自行触发校验和提交。

## 进行中任务拦截（pending）

文件上传等异步操作需要一段时间才能回写表单值。在任务完成前提交，可能提交到旧值。ftjs 通过 `useFormPending` 解决这个问题：

```ts
import { useFormPending } from "@ftjs/core";

const { beginPending, runWithPending, isPending } = useFormPending();

// 方式一：自行控制开始/结束
const end = beginPending();
try {
  await uploadFile();
} finally {
  end();
}

// 方式二：包装异步任务（失败也会结束）
await runWithPending(() => uploadFile());
```

- `beginPending` 支持嵌套计数，返回的结束函数幂等
- 任务进行期间，`validate()` 与 `submit()` 都会返回/拦截为 pending，并通过各适配器的消息组件（`message.warning` / `ElMessage.warning` / `MessagePlugin.warning`）提示
- 提示文案取 locale 的 `form.pending`，可通过 `setLocale` 自定义
- 不在 ftjs 表单内调用 `useFormPending` 会返回空实现，组件可安全复用

## 重置与校验状态

- `resetToDefault()` 将表单恢复为默认值（`setAsDefault` 或列 `defaultValue`）
- element 适配器重置后还会调用 `clearValidate()` 清除校验状态
- `setFormData()` 直接替换表单值，不会自动清空校验错误

## 相关示例

- [antd 表单校验与提交](/antd/examples/validation/)
- [element 表单校验与提交](/element/examples/validation/)
- [tdesign 表单校验与提交](/tdesign/examples/validation/)
