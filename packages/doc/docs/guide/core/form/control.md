# 字段联动与监听

> ftjs 提供声明式的字段联动（`control`）、字段隐藏（`hide`）与字段监听（`watch`），无需手写 `watch` / `computed` 即可处理常见的表单联动逻辑。

## 字段隐藏（hide）

`hide` 用于静态或动态控制整列的显示/隐藏，支持普通布尔值、`ref` / `computed` 或基于表单数据的 getter：

```ts
const columns = [
  {
    field: "remark",
    title: "备注",
    type: "input",
    // 当 type 不是 other 时隐藏
    hide: form => form.type !== "other",
  },
  {
    field: "internalCode",
    title: "内部编码",
    type: "input",
    hide: true,
  },
];
```

- 被隐藏的列不会渲染，也不会被 `getFormData()` 收集
- `hide` 与搜索表单的列配置缓存兼容：用户在「配置」弹窗中的显隐调整会覆盖默认 `hide`
- 查看态同样适用

## 字段联动（control）

`control` 声明「当前字段值满足条件时，显示目标字段」，写在**控制字段**所在的列上：

```ts
const columns = [
  {
    field: "type",
    title: "类型",
    type: "select",
    props: {
      options: [
        { label: "个人", value: "person" },
        { label: "企业", value: "company" },
      ],
    },
    control: [
      // type 为 person 时显示 idCard
      { field: "idCard", value: "person" },
      // type 为 company 时显示 companyName
      { field: "companyName", value: "company" },
    ],
  },
  {
    field: "idCard",
    title: "身份证号",
    type: "input",
  },
  {
    field: "companyName",
    title: "企业名称",
    type: "input",
  },
];
```

### 条件形式

`control[].value` 支持三种形式：

| 形式 | 说明                                                                                                 |
| ---- | ---------------------------------------------------------------------------------------------------- |
| 单值 | `string \| number \| boolean`，当前字段值与之相等（`isEqual`）时显示目标字段                         |
| 数组 | 当前字段值为数组时与 `value` 数组整体比较；若当前字段为单值（`fields` 仅一个字段）则任一元素匹配即可 |
| 函数 | `({ formData, val }) => boolean`，返回 `true` 显示目标字段，`val` 为当前字段值                       |

函数示例：根据当前字段值判断

```ts
{
  field: "type",
  title: "类型",
  type: "select",
  control: [
    {
      field: "city",
      value: ({ val }) => val === "company",
    },
  ],
}
```

::: warning 函数条件只依赖当前控制列
`control` 的监听挂在控制列自身的值上，其他字段变化时不会重新计算该函数条件。需要多个字段联合判断时，应让每个字段分别声明对目标字段的 `control` 条件（多条件 AND），而不是在函数中读取 `formData` 的其他字段。
:::

多字段组合示例：`type` 为 `company` 且 `hasInvoice` 为 `true` 时才显示 `invoiceTitle`：

```ts
const columns = [
  {
    field: "type",
    title: "类型",
    type: "select",
    control: [{ field: "invoiceTitle", value: "company" }],
  },
  {
    field: "hasInvoice",
    title: "是否开票",
    type: "switch",
    control: [{ field: "invoiceTitle", value: true }],
  },
  {
    field: "invoiceTitle",
    title: "发票抬头",
    type: "input",
  },
];
```

::: tip 多字段控制同一字段
当多个字段同时控制同一个目标字段时，只有所有条件都为真时目标字段才显示。每个控制列只需声明自己的条件，不需要在函数中跨字段读取 `formData`。
:::

## 级联隐藏（cascadeControl）

`cascadeControl` 配置在**被其他字段控制隐藏的那个字段**（即 B）上，用于控制 B 被隐藏时是否级联隐藏 B 所控制的目标字段（C）。

如果存在链式联动：**A 控制 B，B 控制 C**，默认情况下 A 导致 B 隐藏时，C 也会被一起隐藏（级联隐藏）。

如果希望 B 隐藏时 C 仍按 B 当前值判断是否显示，可以在 B 列上设置：

```ts
{
  field: "b",
  title: "B",
  type: "input",
  control: [{ field: "c", value: "show-c" }],
  cascadeControl: false,
}
```

| 值      | 说明                             |
| ------- | -------------------------------- |
| `true`  | 默认值，父级隐藏时级联隐藏子级   |
| `false` | 不级联隐藏，仅按直接控制条件判断 |

## 字段监听（watch）

`watch` 用于在字段值变化时执行副作用，支持函数简写与完整配置：

```ts
{
  field: "province",
  title: "省份",
  type: "select",
  watch({ val, oldVal, form }) {
    // 根据省份加载城市列表
    loadCities(val);
  },
}
```

完整配置：

```ts
{
  field: "province",
  title: "省份",
  type: "select",
  watch: {
    handler({ val, oldVal, form }) {
      // 支持 deep / immediate
    },
    deep: true,
    immediate: true,
  },
}
```

- 回调参数 `{ val, oldVal, form }`：`val` / `oldVal` 是当前列的值，`form` 是完整表单数据
- 当列使用 `fields` 时，会监听 `fields` 中的所有字段（`-` 占位字段读取为 `undefined`）；只有一个字段时 `val` 为该字段的值，多个字段时 `val` / `oldVal` 为按 `fields` 顺序组成的数组
- 列定义变化或表单卸载时会自动清理监听

## 联动与 setFormData

`setFormData` 直接替换表单值时，命中的字段会自动恢复显示：

- 被 `control` 隐藏的字段：若传入数据中包含该字段，会重新显示并解除隐藏
- 被 `hide` 隐藏的字段：若传入数据中包含该字段，也会加入可见列

```ts
await formRef.value?.setFormData({
  type: "company",
  companyName: "示例公司",
});
// companyName 会自动显示
```

## 完整示例

- [antd 字段联动](/antd/examples/control/)
- [element 字段联动](/element/examples/control/)
- [tdesign 字段联动](/tdesign/examples/control/)
