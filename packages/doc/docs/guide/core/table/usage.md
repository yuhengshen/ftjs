# 表格使用指南

> `@ftjs/antd` 与 `@ftjs/element` 的表格都基于 vxe-table 实现，共享同一套从表格列生成搜索表单、分页、行内编辑与列配置的使用方式。本文以 `FtEleVxeTable` 为例，`FtVxeTable` 用法一致。

## 搜索与分页

表格列的 `search` 配置会被 `useTable` 收集为搜索表单的 `columns`：

```ts
const columns: FtEleVxeTableProps<Row, Search>["columns"] = [
  {
    field: "name",
    title: "姓名",
    search: "input", // 字符串简写
  },
  {
    field: "status",
    title: "状态",
    search: {
      type: "select",
      props: {
        options: [
          { label: "正常", value: 1 },
          { label: "禁用", value: 0 },
        ],
      },
    },
  },
];
```

也可以在 `searchColumns` 中定义与表格列无关的额外搜索项，完全继承表单列配置能力。

`@search` 回调的 `trigger` 取值：

| trigger      | 触发时机                                  |
| ------------ | ----------------------------------------- |
| `init`       | 组件 mounted 且 `initSearch` 为 `true` 时 |
| `refresh`    | 提交搜索表单，或调用实例方法 `refresh()`  |
| `pagination` | 页码或每页条数变化                        |

```ts
const handleSearch = async () => {
  const { page, pageSize } = tableRef.value!.getPagination();
  const searchInfo = tableRef.value!.getSearchInfo();
  loading.value = true;
  const result = await api.list({ ...searchInfo, page, pageSize });
  tableData.value = result.list;
  total.value = result.total;
  loading.value = false;
};
```

## 行内编辑与校验

列上配置 `edit` 开启行内编辑：

```ts
{
  field: "age",
  title: "年龄",
  edit: {
    type: "input-number",
    rules: [{ required: true, message: "请输入年龄" }],
  },
}
```

编辑状态由 vxe-table 管理：

```ts
const grid = tableRef.value?.gridRef;

// 开始编辑
grid?.setEditRow(row);

// 校验并保存
const errors = await grid?.validate(row);
if (!errors) {
  await grid?.clearEdit();
  // 同步到 vxe 的原始快照，否则再次取消会回退到最初值
  await grid?.reloadRow(row);
}

// 取消编辑
await grid?.clearEdit();
await grid?.revertData(row);
```

::: warning 校验规则格式差异

- 表单列 `rules` 使用各 UI 库的规则格式（antd / Element Plus / TDesign）
- 表格行内编辑 `edit.rules` 由 vxe-table 执行校验，使用 vxe 的 `ValidatorRule` 格式（支持 `required` / `min` / `max` / `pattern` / `content` / `message` / `validator` 等）；antd 与 element 适配器均遵循此格式
- Element 适配器对 `edit.field` 与列 `field` 不一致的情况会自动重映射校验字段和内置规则

:::

## 分组表头

通过 `children` 创建多级表头：

```ts
const columns = [
  { field: "name", title: "姓名", width: 120 },
  {
    field: "_base",
    title: "基本信息",
    children: [
      { field: "address", title: "地址", width: 200 },
      { field: "status", title: "状态", width: 120 },
    ],
  },
];
```

- 有 `children` 的父列只做表头分组，不参与数据渲染，也不会生成编辑单元
- 分组内的叶子列可以正常配置 `search`、`edit`、`slots` 等
- 分组表头可结合 `fixed`、`sortable` 使用

## 冻结列

```ts
const columns = [
  { field: "name", title: "姓名", width: 160, fixed: "left" },
  { field: "_action", title: "操作", width: 160, fixed: "right" },
];
```

vxe-table 的 `fixed` 只接受 `'left'` 或 `'right'`。冻结列会带来额外的滚动同步开销，建议只冻结必要的列。

## 列配置与缓存

- 工具栏默认显示「列设置」和「全屏」按钮（可通过 `internalTableProps.toolbarConfig` 关闭）
- 列设置支持勾选显隐、拖拽排序、切换冻结方向
- 传入 `cache` 后开启 vxe 的列配置持久化与搜索表单的筛选项缓存；`cache` 同时作为 `VxeGrid` 的 `id`
- 未传 `cache` 时 `customConfig.enabled` 为 `false`，避免 vxe 因缺少 `id` 报错

## 自定义单元格

通过 `slots` 自定义单元格内容：

```tsx
{
  field: "tags",
  title: "标签",
  slots: {
    default: ({ row }) => row.tags.map(tag => <Tag>{tag}</Tag>),
  },
}
```

也可用 `formatter` 做简单格式化：

```ts
{
  field: "status",
  title: "状态",
  formatter: ({ cellValue }) => (cellValue === 1 ? "正常" : "禁用"),
}
```

## 搜索表单布局与样式

- antd 的 `FtAntdFormSearch` 使用 `inline` 布局；element 的 `FtEleFormSearch` 使用 CSS Grid（`grid-template-columns: repeat(auto-fill, width)`）
- 搜索表单列支持顶层 `class` 设置表单项根节点类名
- element 搜索表单额外支持 `style` 与 `width` / `gap` / `labelMode`

## 相关示例

- [antd 表格编辑和校验](/antd/examples/vxe-table-edit/)
- [antd 表格表头分组](/antd/examples/vxe-table-header-group/)
- [antd 表格搜索与分页](/antd/examples/vxe-table-search/)
- [element 表格编辑和校验](/element/examples/table-edit/)
- [element 表格表头分组](/element/examples/table-header-group/)
- [element 表格搜索与分页](/element/examples/table-search/)
