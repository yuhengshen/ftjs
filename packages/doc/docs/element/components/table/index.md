# FtEleTable 表格组件

> FtEleTable 是基于 Element Plus `ElTableV2` + `ElAutoResizer` + `ElPagination` 实现的表格组件，支持虚拟滚动、搜索联动、分页、行内编辑、列配置与分组表头。

## 基本用法

FtEleTable 组件通过 `columns` 定义表格列，通过 `tableData` 绑定数据。列上配置 `search` 后会自动生成搜索表单。

<script setup lang="ts">
import Table from "./demo.vue";
</script>

:::tabs

== 示例

<Table />

== 代码

<<< ./demo.vue

:::

::: warning 关于 TableV2
Element Plus 的 `ElTableV2` 目前仍标记为 Beta，其 API 可能随版本变化。FtEleTable 已封装常用能力，如需更底层控制可透传 `internalTableProps`。
:::

## 组件属性

| 属性名             | 说明                                 | 类型                                       | 默认值  |
| ------------------ | ------------------------------------ | ------------------------------------------ | ------- |
| columns            | 表格列定义                           | `FtEleTableProps<T, S>["columns"]`         | `[]`    |
| searchColumns      | 额外的搜索条件                       | `FtEleFormColumn<S>[]`                     | `[]`    |
| tableData          | 表格数据（v-model:tableData）        | `T[]`                                      | `[]`    |
| total              | 数据总数                             | `number`                                   | `0`     |
| loading            | 加载状态                             | `boolean`                                  | `false` |
| defaultPageSize    | 默认每页条数                         | `number`                                   | `20`    |
| keyField           | 行数据的唯一标识字段                 | `string`                                   | `'id'`  |
| cache              | 搜索条件 / 列配置缓存标识            | `string`                                   | -       |
| initSearch         | 是否初始化搜索                       | `boolean`                                  | `true`  |
| autoHeight         | 是否自适应高度                       | `boolean`                                  | `true`  |
| minHeight          | 最小高度                             | `number`                                   | `310`   |
| hidePagination     | 是否隐藏分页                         | `boolean`                                  | `false` |
| rowHeight          | 行高                                 | `number`                                   | `50`    |
| headerHeight       | 表头高度，分组表头可传数组           | `number \| number[]`                       | `40`    |
| showHeader         | 是否显示表头                         | `boolean`                                  | `true`  |
| columnSettings     | 是否启用列配置（显隐 / 排序 / 缓存） | `boolean`                                  | `false` |
| internalSort       | 是否在前端对当前页数据排序           | `boolean`                                  | `true`  |
| defaultSort        | 默认排序                             | `SortBy`                                   | -       |
| sortState          | 受控排序状态                         | `SortState`                                | -       |
| internalTableProps | ElTableV2 原生属性                   | `InternalEleTableProps<T>`                 | -       |
| internalFormProps  | 搜索表单原生属性                     | `Omit<FtEleFormSearchProps<S>, "columns">` | -       |

## 表格列配置

列配置继承 [@ftjs/core 的表格列定义](/guide/core/table/props)，并扩展了 Element Plus 表格能力：

| 属性名    | 说明                                     | 类型                                | 默认值 |
| --------- | ---------------------------------------- | ----------------------------------- | ------ |
| field     | 列字段名                                 | `string`                            | -      |
| title     | 列标题                                   | `string`                            | -      |
| width     | 列宽                                     | `number`                            | `120`  |
| minWidth  | 最小列宽                                 | `number`                            | `80`   |
| align     | 对齐方式                                 | `'left' \| 'center' \| 'right'`     | -      |
| fixed     | 固定列                                   | `true \| 'left' \| 'right'`         | -      |
| sortable  | 是否可排序                               | `boolean`                           | -      |
| hidden    | 默认是否隐藏（配合 columnSettings 使用） | `boolean`                           | -      |
| search    | 搜索配置                                 | `FtEleFormColumn<S> \| type-string` | -      |
| formatter | 单元格格式化                             | `(params) => VNodeChild`            | -      |
| children  | 子列，用于分组表头                       | `FtEleTableColumn<T, S>[]`          | -      |
| slots     | 单元格插槽                               | `{ default?, header?, edit? }`      | -      |
| edit      | 行内编辑配置                             | `EditType \| Edit`                  | -      |

### 列配置示例

```ts
{
  field: "name",
  title: "姓名",
  width: 160,
  search: "input",
  edit: {
    type: "input",
    rules: [{ required: true, message: "请输入姓名" }],
  },
}
```

## 事件

| 事件名           | 说明                                                | 回调参数                                                   |
| ---------------- | --------------------------------------------------- | ---------------------------------------------------------- |
| search           | 搜索事件                                            | `({ trigger: 'init' \| 'refresh' \| 'pagination' })`       |
| sort-change      | 排序变化事件（`order` 为 `undefined` 表示取消排序） | `({ field: string; order: 'asc' \| 'desc' \| undefined })` |
| edit-save        | 行内编辑保存（校验通过后）                          | `(row: T) => void`                                         |
| update:tableData | 表格数据更新事件                                    | `(tableData: T[]) => void`                                 |

## 实例方法

| 方法名              | 说明                   | 参数         | 返回值                          |
| ------------------- | ---------------------- | ------------ | ------------------------------- |
| refresh             | 刷新表格（会重置分页） | -            | `Promise<void>`                 |
| getPagination       | 获取当前分页信息       | -            | `{ page, pageSize }`            |
| getSearchInfo       | 获取当前搜索条件       | -            | `S`                             |
| setFormData         | 设置搜索表单值         | `Partial<S>` | `Promise<void>`                 |
| startEdit           | 开始编辑某一行         | `(row: T)`   | `Promise<void>`                 |
| isEditing           | 判断某一行是否在编辑中 | `(row: T)`   | `boolean`                       |
| validateEdit        | 校验当前编辑行         | -            | `Promise<boolean>`              |
| saveEdit            | 保存当前编辑行         | -            | `Promise<boolean>`              |
| cancelEdit          | 取消编辑并恢复原值     | -            | `void`                          |
| getEditingRow       | 获取当前编辑行数据     | -            | `T \| undefined`                |
| getSortInfo         | 获取当前排序信息       | -            | `{ field, order } \| undefined` |
| resetColumnsChecked | 重置列显隐配置         | -            | `void`                          |
| resetColumnsSort    | 重置列排序配置         | -            | `void`                          |
| columnsChecked      | 当前显示的列字段       | -            | `string[]`                      |
| columnsSort         | 当前列的排序配置       | -            | `Record<string, number>`        |
| searchRef           | 搜索表单实例           | -            | `FtEleFormSearch 实例`          |
| tableRef            | ElTableV2 实例         | -            | `TableV2Instance`               |

## 分组表头

通过列的 `children` 配置多级表头：

```ts
const columns = [
  {
    field: "_base",
    title: "基本信息",
    children: [
      { field: "name", title: "姓名", width: 120 },
      { field: "age", title: "年龄", width: 100 },
    ],
  },
  { field: "address", title: "地址", width: 200 },
];
```

::: warning 仅支持定宽列
分组表头的合并宽度由子列配置的 `width` 累加得出，因此只支持定宽列。

一旦出现 `flexGrow`、`flexShrink`、`minWidth`、`maxWidth` 等会影响实际宽度的配置，合并结果必然错位，组件会**自动降级为单层表头**并在控制台给出警告。需要弹性布局时请勿使用分组表头。

`headerHeight` 传数组时会按实际可见层级自动收敛：隐藏整组子列后多余的高度会被截断，数组长度不足时缺失层级回落到默认 `40`。
:::

## 排序

列上设置 `sortable: true` 后可点击表头排序。点击顺序为 **升序 → 降序 → 取消**，前端排序默认开启（`internalSort`），关闭后仅抛出 `sort-change` 事件，由业务自行请求后端排序。

```ts
const columns = [
  { field: "age", title: "年龄", sortable: true },
  // 受控排序
];
```

受控排序通过 `sort-state` 传入，此时组件不会自行修改排序状态。点击表头取消排序时，`sort-change` 会带上 `order: undefined`，父组件需要据此清空排序条件：

```vue
<FtEleTable
  :sort-state="sortState"
  :internal-sort="false"
  @sort-change="
    ({ field, order }) => {
      // order 为 undefined 表示取消排序
      sortState = order ? { [field]: order } : {};
      fetchSortedList(field, order);
    }
  "
/>
```

## 插槽

| 插槽                 | 说明                                    | 回调参数                               |
| -------------------- | --------------------------------------- | -------------------------------------- |
| `slots.default`      | 自定义单元格内容（查看态）              | `{ row, rowIndex, column, cellValue }` |
| `slots.header`       | 自定义表头内容                          | `{ column, headerIndex }`              |
| `slots.edit`         | 自定义编辑态内容（操作列保存 / 取消等） | `{ row, rowIndex, column, cellValue }` |
| `edit.slots.default` | 完全接管某个可编辑列的编辑组件渲染      | `{ value, row, column, setValue }`     |

操作列中显示「编辑 / 保存 / 取消」的典型写法：

```ts
{
  field: "_action",
  title: "操作",
  slots: {
    default: ({ row }) => (
      <ElButton onClick={() => tableRef.value?.startEdit(row)}>编辑</ElButton>
    ),
    edit: () => (
      <>
        <ElButton onClick={() => tableRef.value?.saveEdit()}>保存</ElButton>
        <ElButton onClick={() => tableRef.value?.cancelEdit()}>取消</ElButton>
      </>
    ),
  },
}
```

## 使用示例

```vue
<script setup lang="ts">
import { FtEleTable, FtEleTableProps } from "@ftjs/element";
import { ref, useTemplateRef } from "vue";

const tableRef = useTemplateRef("table");
const tableData = ref([]);
const loading = ref(false);
const total = ref(0);

const columns: FtEleTableProps<Row, Search>["columns"] = [
  {
    field: "name",
    title: "姓名",
    search: "input",
    edit: {
      type: "input",
      rules: [{ required: true, message: "请输入姓名" }],
    },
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
  <FtEleTable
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
