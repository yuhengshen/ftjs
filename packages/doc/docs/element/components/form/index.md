# FtEleForm 表单组件

> FtEleForm 是 @ftjs/element 提供的基础表单组件，基于 Element Plus 的 Form 组件实现，提供了声明式的表单定义和数据处理能力。

## 基本用法

FtEleForm 组件通过 `columns` 属性定义表单项，通过 `v-model:formData` 绑定表单数据。

<script setup lang="ts">
import Form from "./demo.vue";
import ColumnStyle from "./column-style.vue";
</script>

:::tabs

== 示例

<Form />

== 代码

<<< ./demo.vue

== config.tsx

<<< ./config.tsx

:::

## 组件属性

FtEleForm 组件继承了 @ftjs/core 的表单属性，并扩展了 Element Plus 特有的属性：

| 属性名            | 说明                                     | 类型                    | 默认值            |
| ----------------- | ---------------------------------------- | ----------------------- | ----------------- |
| formData          | 表单数据（v-model:formData）             | `T`                     | 根据`columns`生成 |
| columns           | 表单列定义                               | `FtEleFormColumn<T>[]`  | -                 |
| isView            | 是否查看模式                             | `boolean`               | `false`           |
| cache             | 表单配置缓存标识（用于搜索表单）         | `string`                | -                 |
| onSubmit          | 提交处理函数                             | `(formData: T) => void` | -                 |
| labelMode         | 标签布局模式，`'default'` / `'floating'` | `FormLabelMode`         | `'default'`       |
| internalFormProps | Element Plus Form 组件的原生属性         | `FormProps`             | -                 |
| width             | 表单宽度                                 | `string`                | -                 |
| hideFooter        | 隐藏底部按钮                             | `boolean`               | `false`           |
| hideConfirm       | 隐藏提交按钮                             | `boolean`               | `false`           |
| hideReset         | 隐藏重置按钮                             | `boolean`               | `false`           |
| confirmText       | 提交按钮文本                             | `string`                | `'确认'`          |
| resetText         | 重置按钮文本                             | `string`                | `'重置'`          |

`internalFormProps` 会合并默认的 `labelWidth: 100`；`labelMode="floating"` 时会强制合并 `labelPosition: "top"` 以配合绝对定位的标签。

### 插槽

| 插槽名 | 说明                                                  |
| ------ | ----------------------------------------------------- |
| footer | 自定义底部区域；提供后会替代默认的确认/重置按钮表单项 |

## 浮动标签布局

`labelMode="floating"` 采用 Material Design 描边风格：标签默认居中显示在输入框内充当 placeholder；聚焦或已有值时浮到输入框左上角、骑在边框线上，输入框保持组件默认高度不被撑大，也省掉了左侧固定的 label 宽度。

```vue
<FtEleForm label-mode="floating" :columns :formData />
```

- 默认布局保持不变，只有显式指定 `labelMode="floating"` 才启用
- 输入框、选择器、日期/时间选择器、数字输入框、输入标签等都支持浮动标签
- `checkbox`、`radio`、`switch`、`slider`、`rate`、`color-picker` 这类没有输入框承载标签的控件，标签定位在其他组件相同的位置（左上角），只是没有边框
- 查看态（`isView`）下自动回退为普通标签展示
- 浮动布局下组件会强制使用 `labelPosition: "top"`，并给表单容器增加 `padding-top: 8px` 给第一行浮起的标签留出空间
- 缺值判断支持 `fields` / `valueGetter` 后的值：`0`、`false` 视为有值，空数组视为无值
- 缺口遮罩覆盖标签处的顶边及其附近抗锯齿边缘，颜色默认取 `--el-bg-color`（白色页面）；容器不是白色背景时，在容器上覆盖 `--ft-ele-floating-label-bg` 为容器背景色，缺口才能和周围背景融合
- 浮动标签样式使用 `@scope` 按表单作用域隔离（避免嵌套表单如弹窗内搜索表单被外层状态串扰），要求浏览器支持 `@scope`：Chrome / Edge 118+、Safari 17.4+、Firefox 146+；不支持的浏览器会忽略浮动标签样式

## 表单列扩展属性

Element 的列定义（`EleColumnBase`）在 [通用列属性](/guide/core/form/column) 基础上，额外支持以下属性：

| 属性名 | 说明                              | 类型                                               | 默认值 |
| ------ | --------------------------------- | -------------------------------------------------- | ------ |
| rules  | 校验规则，透传 Form.Item 的 rules | `MaybeRefOrGetter<FormItemRule \| FormItemRule[]>` | -      |
| extra  | 表单项下方的说明文字              | `MaybeRefOrGetter<VNodeChild>`                     | -      |
| class  | 表单项根节点的类名                | `MaybeRefOrGetter<ClassValue>`                     | -      |
| style  | 表单项根节点的内联样式            | `MaybeRefOrGetter<StyleValue>`                     | -      |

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

::: tip 校验
表单校验基于 Element Plus 的 `ElForm.validate()` 实现，点击提交按钮时会先校验，校验通过后才触发 `submit` 事件并返回 `getFormData()` 的结果。
:::

## 设置单个表单项的样式

在 `columns` 中用顶层 `class` 和 `style` 设置整项的布局，包括标签和内容。两者在编辑态和查看态都生效，也支持 `ref`、`computed` 和 getter。只想调整输入框等控件时，使用 `props.class` 和 `props.style`。

- `class` 支持字符串、布尔值对象和数组，例如 `class: () => ["remark", { expanded: expanded.value }]`。
- `style` 支持 Vue 的 `StyleValue`，可以使用 CSS 字符串、样式对象或数组。

下面的表单使用 CSS Grid 布局。切换到查看态后，备注仍通过 `full-row` 独占整行。也可以直接在备注列配置 `style: { gridColumn: "1 / -1" }`。

:::tabs

== 示例

<ColumnStyle />

== 代码

<<< ./column-style.vue

:::

使用 `editRender` 或 `viewRender` 时，类名和样式遵循 Vue 的属性透传规则。自定义组件有多个根节点或关闭了属性继承时，请在目标节点上绑定 `$attrs`。

## 自定义组件

与 @ftjs/antd、@ftjs/tdesign 一致，可以通过 `defineFormItem` + `registerForm` 注册自定义表单组件，并扩展 `RegisterColumnMap` 获得类型提示：

```tsx
import { Refs, useFormItem, getField } from "@ftjs/core";
import {
  defineFormItem,
  registerForm,
  FtEleFormItem,
  type EleColumnBase,
} from "@ftjs/element";
import { ElInput, type InputProps } from "element-plus";
import { toValue } from "vue";

interface FtFormColumnCustom<T extends Record<string, any>>
  extends EleColumnBase<T> {
  type: "custom";
  props?: Refs<InputProps>;
}

declare module "@ftjs/element" {
  export interface RegisterColumnMap<FormData extends Record<string, any>> {
    custom: FtFormColumnCustom<FormData>;
  }
}

registerForm(
  "custom",
  defineFormItem<FtFormColumnCustom<any>>(props => {
    const { valueComputed } = useFormItem({ props });
    return () => (
      <FtEleFormItem
        label={toValue(props.column.title)}
        prop={getField(props.column)}
        extra={toValue(props.column.extra)}
      >
        {props.isView ? (
          <div>{valueComputed.value}</div>
        ) : (
          <ElInput v-model={valueComputed.value} {...props.unrefsProps} />
        )}
      </FtEleFormItem>
    );
  }),
);
```

更完整的说明与其他适配器的写法请参考 [自定义表单组件](/guide/core/custom-component)。

## 进行中任务与提交拦截（pending）

表单内可能需要执行耗时异步操作（如文件上传）。在 ftjs 表单内注册的异步任务进行期间，表单会阻止提交并给出提示，避免提交旧值。

- 在表单内任意组件中调用 `useFormPending()`（来自 `@ftjs/core`）：
  - `beginPending()`：开始一个任务，返回幂等的结束函数，适用于上传等需要自行控制完成时机的场景
  - `runWithPending(task)`：包装异步任务，执行期间自动保持 pending，结束后（含失败）恢复
  - `isPending`：当前表单是否存在进行中的任务（`ComputedRef<boolean>`）
- `FtEleForm` / `FtEleFormSearch` 新增暴露 `isPending`，提交前会检查该状态并通过 `ElMessage.warning` 提示，不会调用 `validate()` 与 `onSubmit`。
- 提示文案可通过 locale 的 `form.pending` 自定义（缺省为“有操作正在进行，请等待完成后再提交”）；其他适配器（antd / tdesign）同样会阻止提交并调用各自的消息组件提示。
- `FtEleForm` 不使用内置按钮（`hideFooter`）时，业务提交前可通过 `formRef.value?.isPending` 复用同一状态自行判断。

```ts
import { useFormPending } from "@ftjs/core";

const pending = useFormPending();

async function upload() {
  const end = pending.beginPending();
  try {
    // ... 上传并回写表单值
  } finally {
    end();
  }
}
```

## 关于 Upload

内置组件不包含上传。上传涉及接口地址、鉴权、文件校验、回显等强业务逻辑，不同项目差异很大，因此不提供开箱即用的实现，请参考 [自定义组件 Upload](/element/examples/custom-upload/) 自行注册。使用上传时，建议将上传任务通过 `useFormPending` 登记到表单，以便在任务进行期间自动阻止提交。

## 方法

| 方法名         | 说明                                                                   | 参数         | 返回值                          |
| -------------- | ---------------------------------------------------------------------- | ------------ | ------------------------------- |
| getFormData    | 获取表单数据                                                           | -            | `T`                             |
| resetToDefault | 重置表单到默认值                                                       | -            | `Promise<void>`                 |
| setFormData    | 直接替换当前表单值                                                     | `Partial<T>` | `Promise<void>`                 |
| setAsDefault   | 将当前值设为默认值                                                     | `[FormData]` | `void`                          |
| formInstance   | Element Plus 表单实例                                                  | -            | `FormInstance`                  |
| isPending      | 是否存在进行中的异步任务                                               | -            | `boolean`                       |
| validate       | 校验表单，返回 `'valid' \| 'invalid' \| 'pending'`；pending 时自动提示 | -            | `Promise<FtFormValidateResult>` |
| submit         | 校验通过后执行 `onSubmit`（与内置提交按钮一致）                        | -            | `Promise<void>`                 |

## 事件

| 事件名          | 说明             | 回调参数                |
| --------------- | ---------------- | ----------------------- |
| submit          | 表单提交事件     | `(formData: T) => void` |
| update:formData | 表单数据更新事件 | `(formData: T) => void` |

### 提交说明

- 点击确认按钮或调用实例方法 `submit()` 时，先通过 `validate()` 校验；校验通过后执行 `onSubmit(getFormData())`
- 校验失败时不会触发 `onSubmit`
- 存在进行中的 async 任务（`useFormPending`）时会通过 `ElMessage.warning` 提示并拦截提交
- 重置按钮会调用 `resetToDefault()` 并清除校验状态（`clearValidate()`）

<!--@include: ../shared/form-types.md-->
