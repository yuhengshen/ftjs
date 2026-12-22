# 列定义（Column）

> 列定义是表单系统中的核心概念，用于描述表单中每个输入项的类型、标题、验证规则和 UI 呈现方式。本文将详细介绍列定义的各个属性及其使用方法。

## 核心概念

### 字段标识（field 和 fields）

列定义中最基本的属性是字段标识，它通过 `field` 或 `fields` 来指定，这两个属性至少要有一个存在。

#### field

- 作为字段的唯一标识
- 用于 `watch`、`control`、`expect` 等操作
- 支持点路径访问嵌套字段（如 `"obj.name"`）
- 在 table 的列中会默认继承 table 列的 `field`

示例：

```typescript
const tableColumns = [
  {
    field: "name",
    title: "姓名",
    search: {
      type: "input",
      // field: 'nameSearch' // 可选：覆盖继承的 field
    },
  },
];
```

#### fields

值解构，用于处理多值返回的场景，如：

1. 日期范围选择：

```typescript
{
  type: "range-picker",
  fields: ["startTime", "endTime"]
}
```

2. 人员选择：

```typescript
{
  type: "staff-picker",
  fields: ["userId", "userInfo"]
  // fields: ["userId"] // 只需要 userId 时
}
```

::: tip 字段优先级与解构规则

- `fields` 优先级高于 `field`，`getField(column)` 取 `fields[0] ?? column.field`
- `fields` 的第一个字段建议使用基础类型值，作为列的唯一标识（排序、隐藏、缓存等）
- 可以用 `-` 忽略中间或尾部不需要的字段，如 `["startTime", "-"]`
- 读取时列表长度按 `fields` 长度补齐为 `undefined`，`valueGetter` 收到的数组长度与 `fields` 一致
- 监听 `watch` / 联动 `control` 会监听 `fields` 中的所有字段（`-` 占位字段读取为 `undefined`）

:::

## 基础属性

### 标题（title）

- 定义列的显示名称
- 支持响应式：`MaybeRefOrGetter<string>`（`string` / `Ref` / `computed` / getter）
- 在 table 的列中默认继承 table 列的 `title`

### 隐藏控制（hide）

- 控制列的显示/隐藏状态
- 支持 `MaybeRefOrFormGetter<boolean, FormData>`，即布尔值、`ref`/`computed` 或 `form => boolean`
- 响应式属性

```typescript
{
  field: "remark",
  type: "input",
  hide: form => form.type !== "other",
}
```

### 默认值（defaultValue）

- 设置字段的初始值
- 当表单中对应字段不存在时会写入默认值，不覆盖已有值
- 旧的 `value` 属性仍然可用，但已标记为 `@deprecated`，请使用 `defaultValue`

### 格式化表单获取值（formatGetFormData）

- 获取表单有效值（`getFormData`）时的格式化函数，不影响表单内部实际值，[查看示例](/antd/examples/format-get-form-data/)

```typescript
formatGetFormData(val, ctx) {
  // ctx.vals     对于 fields 拆分的，所有字段的原始值
  // ctx.formData 全部的表单数据
  // ctx.index    当前字段在 fields 中的索引
  return val?.toUpperCase();
}
```

## 高级特性

### 字段联动（control）

用于基于当前字段值控制其他字段的显示/隐藏。支持三种方式：

1. 单值匹配（`isEqual` 比较当前字段值与 `value`）
2. 数组匹配：当前字段值为数组时与 `value` 数组整体比较；`fields` 为单字段时 `value` 数组表示「任一匹配即可」
3. 函数判断：`({ formData, val }) => boolean`，返回是否显示

::: warning 函数条件只依赖当前控制列

`control` 的监听挂在控制列自身的值上，其他字段变化时不会重新计算函数条件。需要多字段联合判断时，请让多个控制列分别声明对目标字段的 `control` 条件（多条件 AND），不要在函数里读取 `formData` 的其他字段。

:::

示例：

```typescript
const columns = [
  {
    field: "name",
    type: "input",
    control: [
      {
        field: "age",
        value: "ftjs", // 当 name 为 "ftjs" 时显示 age 字段
      },
    ],
  },
  {
    field: "age",
    type: "input",
  },
];
```

当多个字段同时控制同一个目标字段时，只有所有条件都为真时目标字段才显示。

#### cascadeControl（级联隐藏）

默认情况下隐藏是级联的：如果 A 控制 B，B 控制 C，当 A 导致 B 隐藏时，C 也会被隐藏。若希望 B 隐藏时 C 仍按 B 的值判断是否显示，可在 **B 列**（被控制隐藏且自身控制其他字段的列）上设置：

```typescript
{
  field: "b",
  control: [{ field: "c", value: "show-c" }],
  cascadeControl: false,
}
```

- `true`（默认）：级联隐藏
- `false`：不级联隐藏

### 值转换器（valueGetter/valueSetter）

用于在表单数据和组件数据之间进行转换，常用于复杂数据结构的处理。

- `valueGetter(val)`：从表单值转换为组件需要的值
- `valueSetter(val)`：组件值写回表单前转换

示例 - 文件上传场景：

```typescript
const columns = [
  {
    field: "fileList",
    type: "upload",
    valueGetter: v => {
      return v.map(e => {
        const isUid = e.startsWith("uid:");
        const item = isUid
          ? unResolvedMap.get(e.slice(4))
          : {
              url: e,
              name: e,
              uid: e,
            };
        return item;
      });
    },
    valueSetter: val => {
      // 通过 unResolvedMap 存储未上传完成的文件信息
      unResolvedMap.clear();
      const url = val.map((e: any) => {
        const url = e.url ?? e.response?.url;
        if (!url) {
          unResolvedMap.set(e.uid, e);
        }
        return url ?? `uid:${e.uid}`;
      });
      return url;
    },
  },
];
```

::: tip
上传文件往往在一个项目往往是统一的处理方式，建议将 `column` 定义抽离出来，方便维护。

:::

### 监听机制（watch）

- 监听字段值变化
- 与 Vue 的 watch 机制类似，支持函数简写或完整的配置对象

```typescript
{
  field: "type",
  type: "input",
  watch({ val, oldVal, form }) {
    // val / oldVal：当前列的值（fields 多字段时为按 fields 顺序组成的数组）
    // form：完整的表单数据
  },
}
```

完整配置对象：

```typescript
{
  field: "type",
  type: "input",
  watch: {
    handler: ({ val, oldVal, form }) => {
      // ...
    },
    deep: true,
    immediate: true,
  },
}
```

### 组件属性（props）

- 由 `type` 决定的组件专属配置
- 继承自适配的组件属性
- 其中的属性支持响应式设置：适配器使用 `Refs<Props>` 将每个属性转为 `MaybeRef`，渲染时通过 `unrefs` 解包

```typescript
{
  field: "status",
  type: "select",
  props: {
    options: optionsRef, // 可以是 Ref / computed
    placeholder: "请选择状态",
  },
}
```

### 插槽配置（slots）

- 提供组件模板定制能力
- 类型由 `type` 决定
- 继承自适配组件的插槽定义
- 回调参数包含 `{ value, isView, scopedProps }`

::: tip 插槽与 props 的取舍
如果组件的 `props` 中已经存在对应能力（如 `prefix` / `suffix` 接收 VNode），优先使用 `props`。详见 [FAQ](/guide/core/qa/)。

:::

### 自定义渲染（editRender / viewRender）

- `editRender: ({ formData }) => VNodeChild`：编辑态自定义渲染，优先级高于 `type` 对应的内置组件
- `viewRender: ({ formData }) => VNodeChild`：查看态自定义渲染，优先级高于 `type` 对应的内置组件

```tsx
{
  field: "name",
  type: "input",
  editRender: ({ formData }) => <Input v-model:value={formData.name} />,
  viewRender: ({ formData }) => <span>{formData.name}</span>,
}
```

### 其他特性

#### 排序（sort）

- 控制列的显示顺序
- 默认按照索引排序
- 排序值会参与搜索表单的列排序与缓存

#### 查看模式（isView）

- 渲染性能更好
- 支持动态切换
- 支持 `MaybeRefOrFormGetter<boolean, FormData>`，优先级高于表单的 `isView`

#### 校验规则（rules）

由各适配器在列定义上扩展，格式不同：

- antd：`MaybeRefOrGetter<ColumnRule[]>`，透传 Form.Item 的 rules
- element：`MaybeRefOrGetter<FormItemRule | FormItemRule[]>`，透传 ElFormItem 的 rules
- tdesign：`FormRule[]`

#### 样式（class / style / extra）

由各适配器在列定义上扩展，用于设置表单项根节点样式或下方说明文字：

| 适配器  | 支持的列级扩展属性                 |
| ------- | ---------------------------------- |
| antd    | `class`、`extra`、`rules`          |
| element | `class`、`style`、`extra`、`rules` |
| tdesign | `class`、`rules`                   |

## 最佳实践

1. 多字段字段解构
2. 合理使用 `valueGetter` / `valueSetter` 处理复杂数据转换
3. 使用 `control` 声明式的控制展示逻辑
4. 注意性能影响，避免过度使用 `watch`
5. 使用响应式 `props` 处理异步场景

## 类型定义

详细的类型定义请参考以下接口：

```typescript
interface FtFormColumnBase<FormData extends Record<string, any>> {
  /**
   * 字段名 `fields` 和 `field` 至少有一个存在
   *
   * `fields` 优先级高于 `field`
   *
   * 如果是在 TableColumns 中，则默认继承其中的 field
   */
  field?: RecordPath<FormData> | `_${string}`;
  /**
   * 字段名数组，当表单需要返回多个值时，使用这个字段
   *
   * 如： [startTime, endTime]
   *
   * 注意： 第一个字段建议使用基础类型的值，作为列的唯一标识；中间字段可以用 '-' 来忽略，后面字段可以直接忽略
   *
   * 如人员信息: [staffId, staffInfoObj, deptInfoObj, ...]
   */
  fields?: (RecordPath<FormData> | "-")[];
  /**
   * 字段标题
   *
   * 如果是在 TableColumns 中，则默认继承其中的 title
   */
  title?: MaybeRefOrGetter<string>;
  /**
   * 是否隐藏
   */
  hide?: MaybeRefOrFormGetter<boolean, FormData>;
  /**
   * 监听字段值变化；使用 `fields` 时会监听其中所有字段
   */
  watch?:
    | ((params: { val: any; oldVal: any; form: FormData }) => void)
    | {
        handler: (params: { val: any; oldVal: any; form: FormData }) => void;
        deep?: boolean;
        immediate?: boolean;
      };
  /**
   * 字段默认值
   *
   * @deprecated 请使用 `defaultValue` 代替
   */
  value?: any;
  /**
   * 字段默认值
   */
  defaultValue?: any;
  /**
   * 控制其他字段基于此值的显示规则
   *
   * 当其他字段值符合`value`时，控制字段显示，否则隐藏
   */
  control?: {
    /**
     * 控制字段
     */
    field: string;
    /**
     * 条件，可以是一个值，也可以是一个函数
     */
    value:
      | boolean
      | string
      | number
      | boolean[]
      | string[]
      | number[]
      | /** 返回值表示这个字段是否显示 */ (({
          formData,
          val,
        }: {
          formData: FormData;
          val: any;
        }) => boolean);
  }[];
  /**
   * 当本字段被 control 隐藏时，是否级联隐藏本字段所控制的目标字段。
   *
   * @default true
   */
  cascadeControl?: boolean;

  valueGetter?: (val: any) => any;
  valueSetter?: (val: any) => any;

  /**
   * getFormData 时，对数据进行格式化，不会影响 Form 中的值
   *
   * @param val 当前字段的值
   * @param ctx 上下文对象
   * @param ctx.vals 对于 `fields` 拆分的，通过这个传递所有字段的原始值
   * @param ctx.formData 全部的表单数据
   * @param ctx.index 当前字段在 `fields` 中的索引
   */
  formatGetFormData?: (
    val: any,
    ctx: { vals: any[]; formData: FormData; index: number },
  ) => any;

  /**
   * props 配置，子类定义
   */
  props?: any;
  /**
   * slots 配置，子类定义
   */
  slots?: {};

  /**
   * 排序
   *
   * @default index
   */
  sort?: number;

  /**
   * 是否查看模式
   */
  isView?: MaybeRefOrFormGetter<boolean, FormData>;
  /**
   * 自定义查看模式下的渲染
   */
  viewRender?: (props: { formData: FormData }) => VNodeChild;
  /**
   * 自定义编辑模式下的渲染
   */
  editRender?: (props: { formData: FormData }) => VNodeChild;
}
```
