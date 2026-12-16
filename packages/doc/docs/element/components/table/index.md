# FtEleVxeTable 表格组件

> FtEleVxeTable 基于 [vxe-table](https://vxetable.cn/) 的 `VxeGrid` 实现，支持虚拟滚动、搜索联动、分页、行内编辑与校验、列配置、分组表头与冻结列。

## 为什么用 vxe-table

Element Plus 的 `ElTableV2` 与 `ElTable` 在表格能力上有明显差异：

| 能力                   | `ElTable` | `ElTableV2` | `vxe-table` |
| ---------------------- | --------- | ----------- | ----------- |
| 虚拟滚动               | ❌        | ✅          | ✅          |
| 分组表头（`children`） | ✅        | ❌          | ✅          |
| 冻结列                 | ✅        | 部分        | ✅          |
| 行内编辑 + 校验        | 手动      | 手动        | ✅          |
| 列配置面板             | ❌        | ❌          | ✅          |

`ElTableV2` 虽然有虚拟滚动，但**不支持声明式的 `children` 分组表头**，只能自己在 `#header` 插槽里算 span、模拟 rowspan。这套补偿逻辑代码量大、边界多（固定列分区、弹性列、表头对齐）。

因此本适配器的表格选择 `vxe-table`：分组表头、冻结列、行内编辑、列配置都是原生能力，封装层只需做字段映射。

::: warning 依赖说明
表格是独立子入口，使用 `FtEleVxeTable` 需要同时安装 `vxe-table`、`vxe-pc-ui`、`xe-utils` 并引入样式：

```ts
import { FtEleVxeTable } from "@ftjs/element/vxe-table";
import "@ftjs/element/style.css";
```

`vxe-table` 与 Element Plus 相互独立，主题变量是 `--vxe-ui-*`（Element 是 `--el-*`）。

如果只想用表单，只从 `@ftjs/element` 导入即可，不会解析 vxe 依赖。
:::

## 基本用法

FtEleVxeTable 组件通过 `columns` 定义表格列，通过 `tableData` 绑定数据。列上配置 `search` 后会自动生成搜索表单。

<script setup lang="ts">
import Table from "./demo.vue";
</script>

:::tabs

== 示例

<Table />

== 代码

<<< ./demo.vue

:::

## 组件属性

| 属性名             | 说明                                 | 类型                                       | 默认值  |
| ------------------ | ------------------------------------ | ------------------------------------------ | ------- |
| columns            | 表格列定义                           | `FtEleVxeTableProps<T, S>["columns"]`      | `[]`    |
| searchColumns      | 额外的搜索条件                       | `FtEleFormColumn<S>[]`                     | `[]`    |
| tableData          | 表格数据（v-model:tableData）        | `T[]`                                      | `[]`    |
| total              | 数据总数                             | `number`                                   | `0`     |
| loading            | 加载状态                             | `boolean`                                  | `false` |
| defaultPageSize    | 默认每页条数                         | `number`                                   | `20`    |
| keyField           | 行数据的唯一标识字段                 | `string`                                   | `'id'`  |
| cache              | 搜索条件缓存标识，同时作为 vxe 的 id | `string`                                   | -       |
| initSearch         | 是否初始化搜索                       | `boolean`                                  | `true`  |
| autoHeight         | 是否自适应高度                       | `boolean`                                  | `true`  |
| minHeight          | 最小高度                             | `number`                                   | `310`   |
| hidePagination     | 是否隐藏分页                         | `boolean`                                  | `false` |
| internalTableProps | VxeGrid 原生属性                     | `InternalVxeTableProps<T>`                 | -       |
| internalFormProps  | 搜索表单原生属性                     | `Omit<FtEleFormSearchProps<S>, "columns">` | -       |

## 表格列配置

列配置继承 [@ftjs/core 的表格列定义](/guide/core/table/props)，并扩展了 vxe-table 的列能力：

| 属性名    | 说明                 | 类型                            | 默认值   |
| --------- | -------------------- | ------------------------------- | -------- |
| field     | 列字段名             | `string`                        | -        |
| title     | 列标题               | `string`                        | -        |
| width     | 列宽                 | `number \| string`              | -        |
| minWidth  | 最小列宽（默认 120） | `number \| string`              | `120`    |
| align     | 对齐方式             | `'left' \| 'center' \| 'right'` | `center` |
| fixed     | 冻结列               | `'left' \| 'right'`             | -        |
| sortable  | 是否可排序           | `boolean`                       | -        |
| children  | 子列，用于分组表头   | `FtEleVxeTableColumn<T, S>[]`   | -        |
| slots     | 单元格插槽           | `{ default?, header?, edit? }`  | -        |
| edit      | 行内编辑配置         | `EditType \| EditConfig`        | -        |
| formatter | 单元格格式化         | `(params) => VNodeChild`        | -        |

## 分组表头

vxe-table 原生支持 `children`，不需要额外配置：

```ts
const columns = [
  { field: "name", title: "姓名", width: 160 },
  {
    field: "_base",
    title: "基本信息",
    children: [
      { field: "address", title: "地址", width: 200 },
      { field: "status", title: "状态", width: 120 },
    ],
  },
  { field: "_action", title: "操作", width: 160 },
];
```

渲染效果与 vxe 一致：

```
┌────────┬────────────────┬────────┐
│        │    基本信息    │        │
│  姓名  ├────────┬───────┤  操作  │
│        │  地址  │ 状态  │        │
└────────┴────────┴───────┴────────┘
```

- **有 `children` 的列只是表头分组**，不参与数据渲染，也不会生成编辑单元
- **无分组的列自动 `rowspan` 跨行居中**（原生行为，无需手写）
- 分组表头可以配合 `fixed`、`sortable` 使用

## 冻结列

列上配置 `fixed` 即可：

```ts
const columns = [
  { field: "name", title: "姓名", width: 160, fixed: "left" },
  { field: "_action", title: "操作", width: 160, fixed: "right" },
];
```

vxe-table 的 `fixed` 只接受 `'left'` 或 `'right'`。

::: tip 冻结列有渲染成本
冻结列会让 vxe 额外同步左右区域的滚动位置。列数很多时，「冻结列 + 横向滚动」仍有开销，建议只冻结最必要的列。
:::

## 行内编辑

列上配置 `edit` 即可开启行内编辑：

```ts
{
  field: "name",
  title: "姓名",
  edit: {
    type: "input",
    // 行内编辑使用 vxe-table 的校验规则（与表单的 Element Plus 规则区分）
    rules: [{ required: true, content: "请输入姓名" }],
  },
}
```

`edit` 支持字符串简写（只指定类型）或完整配置：

```ts
// 简写
edit: "input"

// 完整
edit: {
  type: "select",
  field: "status",            // 编辑字段，默认用列的 field
  props: { options: [...] },  // 透传给编辑组件
  valueGetter: v => v,        // 取值转换
  valueSetter: v => v,        // 赋值转换
  rules: [{ required: true, content: "必填" }],
}
```

自定义校验使用 vxe 的 `validator` 签名（返回 `Error` 或 Promise）：

```ts
edit: {
  type: "input-number",
  rules: [
    {
      validator: ({ cellValue }) => {
        if (cellValue > 100) return new Error("不能大于 100");
      },
    },
  ],
}
```

内置编辑组件（均为 Element Plus 组件）：

`input` / `input-number` / `input-tag` / `select` / `auto-complete` / `cascader` / `checkbox` / `radio` / `switch` / `slider` / `rate` / `date-picker` / `time-picker` / `time-select` / `tree-select` / `color-picker` / `mention`

### 自定义编辑组件

通过 `registerEdit` 注册：

```ts
import { registerEdit } from "@ftjs/element/vxe-table";
import MyAvatar from "./MyAvatar.vue";

registerEdit("avatar", MyAvatar);
// 非 modelValue 的组件需指定双向绑定字段
registerEdit("legacy", LegacyComp, "value");
```

### 编辑由 vxe 管理

编辑状态、校验、保存由 vxe 内部管理，通过 `gridRef` 操作：

```ts
const grid = tableRef.value?.gridRef;

grid?.setEditRow(row); // 开始编辑某行

// 校验通过返回 undefined，失败返回错误对象
const errors = await grid?.validate(row);
if (!errors) {
  await grid?.clearEdit(); // 退出编辑并保留修改
  await grid?.reloadRow(row); // 同步到 vxe 的原始快照，否则再次取消会回退到最初的值
}

// 取消编辑：先退出编辑，再把行数据恢复为编辑前的值
await grid?.clearEdit();
await grid?.revertData(row);
```

::: tip 分组内的编辑
`children` 里的叶子列可以正常配置 `edit`，校验规则会自动收集到 vxe 的 `editRules`。分组父列本身不产生编辑单元。
:::

## 事件

| 事件名 | 说明     | 回调参数                                             |
| ------ | -------- | ---------------------------------------------------- |
| search | 搜索事件 | `({ trigger: 'init' \| 'refresh' \| 'pagination' })` |

vxe 的原生事件（`cell-click`、`sort-change`、`edit-closed` 等）可通过 `$attrs` 透传。

## 实例方法

| 方法名        | 说明                   | 参数         | 返回值                 |
| ------------- | ---------------------- | ------------ | ---------------------- |
| refresh       | 刷新表格（会重置分页） | -            | `Promise<void>`        |
| getPagination | 获取当前分页信息       | -            | `{ page, pageSize }`   |
| getSearchInfo | 获取当前搜索条件       | -            | `S`                    |
| setFormData   | 设置搜索表单值         | `Partial<S>` | `Promise<void>`        |
| searchRef     | 搜索表单实例           | -            | `FtEleFormSearch 实例` |
| gridRef       | VxeGrid 实例           | -            | `VxeGridInstance`      |

## 插槽

FtEleVxeTable 支持 VXE-Table 的所有插槽，另外对分页和 loading 提供了默认实现，可通过同名插槽覆盖：

| 插槽    | 说明                 | 默认内容                |
| ------- | -------------------- | ----------------------- |
| pager   | 分页区域（表格内部） | `ElPagination` + 总条数 |
| loading | 表格 loading 遮罩    | 旋转的加载图标          |

## 列配置

工具栏**默认显示**，右侧有「全屏」和「列设置」两个图标按钮。点击「列设置」弹出 vxe 原生配置面板，支持：

- 勾选显隐（顶部「全部」可全选 / 全不选）
- 拖拽排序
- 冻结方向（左右图钉，点一下切换）
- 底部「恢复默认 / 取消 / 确认」

## 列配置缓存

传了 `cache` 时列配置会自动持久化到 localStorage：

```vue
<FtEleVxeTable :columns cache="user-list" />
```

- `cache` 同时作为 VxeGrid 的 `id`
- 没有 `cache` 时不开启存储，避免 vxe 因缺少 `id` 报错

需要自定义时通过 `internalTableProps` 覆盖默认值：

```vue
<FtEleVxeTable
  :columns
  :internal-table-props="{
    toolbarConfig: { custom: true, zoom: true },
    customConfig: { storage: true },
  }"
/>
```

::: tip 关闭工具栏
只想要表格、不想显示工具栏：

```vue
<FtEleVxeTable
  :columns
  :internal-table-props="{ toolbarConfig: { custom: false, zoom: false } }"
/>
```

:::

## 使用示例

```vue
<script setup lang="ts">
import { FtEleVxeTable, FtEleVxeTableProps } from "@ftjs/element/vxe-table";
import "@ftjs/element/style.css";
import { ref, useTemplateRef } from "vue";

const tableRef = useTemplateRef("table");
const tableData = ref([]);
const loading = ref(false);
const total = ref(0);

const columns: FtEleVxeTableProps<Row, Search>["columns"] = [
  {
    field: "name",
    title: "姓名",
    width: 160,
    fixed: "left",
    search: "input",
    edit: {
      type: "input",
      rules: [{ required: true, content: "请输入姓名" }],
    },
  },
  {
    field: "_base",
    title: "基本信息",
    children: [
      { field: "address", title: "地址", minWidth: 200 },
      { field: "status", title: "状态", width: 120 },
    ],
  },
];

const handleSearch = async ({ trigger }) => {
  const { page, pageSize } = tableRef.value!.getPagination();
  const searchInfo = tableRef.value!.getSearchInfo();
  loading.value = true;
  const result = await api.list({ ...searchInfo, page, pageSize });
  tableData.value = result.list;
  total.value = result.total;
  loading.value = false;
};
</script>

<template>
  <FtEleVxeTable
    ref="table"
    v-model:tableData="tableData"
    :columns
    :loading
    :total
    cache="user-list"
    @search="handleSearch"
  />
</template>
```
