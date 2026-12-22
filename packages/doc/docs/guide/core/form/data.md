# 数据与默认值

> 本文介绍 ftjs 表单中的数据流：默认值、`fields` 多字段映射、值转换、格式化以及默认值重置。

## 表单数据（formData）

`formData` 是 `v-model:formData` 绑定的对象，存放表单内部完整数据：

- 未传入时自动初始化为 `{}` 并触发 `update:formData`
- 列的 `defaultValue` 会在初始化时写入缺失字段，**不会覆盖已有值**
- 隐藏列的值仍保留在 `formData` 中，但不会出现在 `getFormData()` 结果里

## 默认值（defaultValue）

```ts
const columns = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    defaultValue: "张三",
  },
  {
    type: "range-picker",
    fields: ["startTime", "endTime"],
    defaultValue: ["2024-01-01", "2024-01-31"],
  },
];
```

- `defaultValue` 支持任意值（如对象、数组），重置时会深拷贝，避免引用共享
- 已废弃的 `value` 属性仍作为 `defaultValue` 的兜底读取
- 列初始化时的默认值只写入**不存在的字段**；若 `formData` 中已存在该字段（即使值为 `undefined`）则保留现有值

## 多字段映射（fields）

当单个控件对应多个表单字段时（如日期范围、人员选择器），使用 `fields` 描述字段数组：

```ts
{
  type: "range-picker",
  fields: ["startTime", "endTime"],
  defaultValue: [],
}
```

规则：

- 数组顺序与组件返回的值的顺序一一对应
- 使用 `-` 占位忽略不需要的字段，例如 `["startTime", "-"]`
- 含 `-` 占位的列请避免配置 `defaultValue`，否则占位字段也会被写入默认值；默认值可通过初始化 `formData` 提供
- 仅对真正返回数组的控件使用 `fields`（如 `daterange`、`monthrange`、日期范围选择器）；返回单值的控件（如 `month`）不要配置 `fields`
- 读取时缺失字段会以 `undefined` 补齐，`valueGetter` 收到的数组长度与 `fields` 一致
- 写入时只写回非 `-` 的字段
- `fields[0]` 用于列的唯一标识（排序、隐藏、缓存等）；`watch` / `control` 会监听 `fields` 中的所有字段

## 值转换（valueGetter / valueSetter）

表单值通常适合提交到后端，而组件需要另一种数据结构（如文件列表、日期数组）。通过 `valueGetter` 与 `valueSetter` 在两者之间转换：

```ts
const columns = [
  {
    field: "fileList",
    type: "upload",
    valueGetter(val) {
      // 表单值 -> 组件值
      return (val || []).map(url => ({ url, name: url, uid: url }));
    },
    valueSetter(val) {
      // 组件值 -> 表单值
      return val.map(file => file.url ?? file.response?.url);
    },
  },
];
```

优先级：列上的 `valueGetter` / `valueSetter` 会覆盖自定义组件在 `useFormItem` 中传入的同名转换函数。

## 格式化获取值（formatGetFormData）

`formatGetFormData` 只在 `getFormData()` 时生效，不会修改表单内部值：

```ts
{
  field: "name",
  type: "input",
  formatGetFormData(val, ctx) {
    // ctx.vals：fields 对应的原始值数组
    // ctx.formData：完整表单数据
    // ctx.index：当前字段在 fields 中的索引
    return val?.toUpperCase();
  },
}
```

使用 `fields` 时，`formatGetFormData` 会对每个字段分别调用，可通过 `ctx.index` 区分：

```ts
{
  fields: ["startTime", "endTime"],
  formatGetFormData(val, { index }) {
    return index === 0 ? `${val} 00:00:00` : `${val} 23:59:59`;
  },
}
```

## 获取、替换与重置

| 方法                       | 说明                                                                  |
| -------------------------- | --------------------------------------------------------------------- |
| `getFormData()`            | 只收集可见列，应用 `fields` 映射与 `formatGetFormData` 后返回         |
| `setFormData(data)`        | 直接替换表单值（深拷贝）；命中的隐藏/受控字段会重新显示               |
| `setAsDefault(v?)`         | 传参则以参数为默认值；不传则以当前表单值为默认值                      |
| `resetToDefault(sync?)`    | 重置为 `setAsDefault` 设置的默认值；未设置时回退到列的 `defaultValue` |
| `getField(column)`         | 工具函数，返回 `fields[0] ?? column.field`                            |
| `getDefaultValues(column)` | 工具函数，返回 `defaultValue ?? value`                                |

## 响应式 props 与 unrefs

列的 `props` 中每个属性都可以是 `ref` / `computed` / getter，类型为 `Refs<Props>`。适配器渲染前通过 `unrefs` 浅解包：

```ts
import { ref } from "vue";
import { unrefs, type Refs } from "@ftjs/core";

const options = ref([
  { label: "选项1", value: 1 },
  { label: "选项2", value: 2 },
]);

const columns = [
  {
    field: "status",
    title: "状态",
    type: "select",
    props: {
      options, // 自动响应式更新
    },
  },
];

// 自定义组件中可用 unrefs 解包
const props = unrefs(column.props);
```

## 相关示例

- [antd 格式化表单结果](/antd/examples/format-get-form-data/)
- [antd 多字段拆分](/antd/examples/fields/)
- [antd 恢复默认值](/antd/examples/reset-to-default/)
- [element 格式化表单结果](/element/examples/format-get-form-data/)
- [element 多字段拆分](/element/examples/fields/)
- [element 恢复默认值](/element/examples/reset-to-default/)
- [tdesign 格式化表单结果](/tdesign/examples/format-get-form-data/)
- [tdesign 多字段拆分](/tdesign/examples/fields/)
- [tdesign 恢复默认值](/tdesign/examples/reset-to-default/)
