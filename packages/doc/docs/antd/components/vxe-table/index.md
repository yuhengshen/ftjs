# FtVxeTable 表格组件

> 由于 Ant Design Table 的局限性，FtVxeTable 提供了基于 VXE-Table 实现的表格组件，具有更强的表格能力和更高的性能，特别适合大数据量的表格展示和复杂的表格操作。

## 基本用法

FtVxeTable 组件通过 `columns` 属性定义表格列，通过 `tableData` 属性绑定表格数据。列上配置 `search` 后会自动生成搜索表单。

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

FtVxeTable 组件继承了 @ftjs/core 的表格属性，并扩展了 VXE-Table 特有的属性：

| 属性名             | 说明                                             | 类型                                                                 | 默认值      |
| ------------------ | ------------------------------------------------ | -------------------------------------------------------------------- | ----------- |
| columns            | 表格列定义                                       | `FtVxeTableProps<TableData, SearchData>["columns"]`                  | `[]`        |
| searchColumns      | 额外的搜索条件                                   | `FtVxeTableProps<TableData, SearchData>["searchColumns"]`            | `[]`        |
| tableData          | 表格数据（v-model:tableData）                    | `TableData[]`                                                        | `[]`        |
| total              | 数据总数                                         | `number`                                                             | `0`         |
| loading            | 加载状态                                         | `boolean`                                                            | `false`     |
| defaultPageSize    | 默认每页条数                                     | `number`                                                             | `20`        |
| keyField           | 行数据的唯一标识字段                             | `string`                                                             | 由 vxe 维护 |
| cache              | 搜索条件与列配置缓存标识（同时作为 vxe 表格 id） | `string`                                                             | -           |
| initSearch         | 是否在 mounted 时触发一次 `search(init)`         | `boolean`                                                            | `true`      |
| autoHeight         | 是否自适应高度                                   | `boolean`                                                            | `true`      |
| minHeight          | 最小高度                                         | `number`                                                             | `310`       |
| hidePagination     | 是否隐藏分页                                     | `boolean`                                                            | `false`     |
| internalTableProps | VXE-Table Grid 组件的原生属性                    | `InternalVxeTableProps<TableData>`                                   | -           |
| internalFormProps  | 搜索表单的原生属性                               | `Omit<FtAntdFormSearchProps<SearchData>, "columns">`                 | -           |
| onSearch           | 搜索事件（`@search`）                            | `(params: { trigger: "init" \| "refresh" \| "pagination" }) => void` | -           |

### 布局

- 外层容器为 `flex-direction: column`，宽度 `100%`，与搜索表单间距 `10px`
- `autoHeight` 默认开启：容器 `flex: 1; height: 100%; min-height: 0; overflow-y: auto`，表格容器 `flex: 1; min-height: minHeight`，表格高度 `100%`
- 正常窗口下表格占满剩余高度；窗口高度不足或搜索条件增多时表格保持 `minHeight`，由外层容器纵向滚动查看，不再压缩裁切表格
- 关闭 `autoHeight` 时不设置固定高度，由 vxe 的 `minHeight` 决定高度
- 当存在搜索列时，搜索表单下方会渲染一条 Ant Design 的虚线 `Divider`

### 内置 VXE 默认配置

`internalTableProps` 会与以下默认值合并（传入的同名字段可覆盖）：

| 配置项          | 默认值                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `columnConfig`  | `{ resizable: true }`                                                                                                               |
| `toolbarConfig` | `{ custom: true, zoom: true }`                                                                                                      |
| `customConfig`  | `{ storage: true, enabled: cache != null }`                                                                                         |
| `rowConfig`     | `{ keyField: keyField }`                                                                                                            |
| `editConfig`    | 仅当存在 `edit` 或 `slots.edit` 时启用：`mode: "row"`、`showStatus: true`、`trigger: "manual"`、`autoClear: false`、`autoPos: true` |
| `editRules`     | 自动收集各列 `edit.rules`                                                                                                           |

表格本身还默认开启 `border`、`showOverflow`，并向 vxe 透传 `loading`、`data`、`minHeight`、`id: cache` 以及编辑时的 `keepSource`。未使用的 `$attrs` 和原生事件会直接透传给 `VxeGrid`。

## 表格列配置

FtVxeTable 的列配置继承了 [VXE-Table 的列配置](https://vxetable.cn/#/column/api)，并扩展了 ftjs 的 `field` / `title` / `search` / `children` 配置：

| 属性名    | 说明           | 类型                                          | 默认值   |
| --------- | -------------- | --------------------------------------------- | -------- |
| field     | 列字段名       | `string`                                      | -        |
| title     | 列标题         | `string`                                      | -        |
| search    | 搜索配置       | `FtAntdFormColumn<SearchData> \| type-string` | -        |
| children  | 子列，分组表头 | `FtVxeTableColumn<T, S>[]`                    | -        |
| edit      | 编辑配置       | `keyof EditMap<T> \| ValueOf<EditMap<T>>`     | -        |
| slots     | 单元格插槽     | VXE-Table 插槽（`default`、`edit` 等）        | -        |
| formatter | 单元格格式化   | `(params) => VNodeChild`                      | -        |
| minWidth  | 最小列宽       | `number \| string`                            | `120`    |
| align     | 对齐方式       | `'left' \| 'center' \| 'right'`               | `center` |

列没有配置 `width` / `minWidth` 时会自动补上 `minWidth: 120` 和 `align: center`。搜索配置的继承规则见 [@ftjs/core 表格列配置](/guide/core/table/props)。

## 行内编辑

列上配置 `edit` 即可开启行内编辑，支持字符串简写或完整配置：

```ts
// 简写：仅指定类型
edit: "input"

// 完整配置
edit: {
  type: "select",
  field: "status",            // 实际编辑字段，默认用列的 field
  props: { options: [...] },  // 透传给编辑组件，支持响应式
  valueGetter: v => v,        // 取值转换
  valueSetter: v => v,        // 赋值转换
  rules: [{ required: true, message: "必填" }],
}
```

内置编辑类型（对应 Ant Design Vue 组件）：

| 类型            | 组件                         |
| --------------- | ---------------------------- |
| `input`         | Input                        |
| `input-number`  | InputNumber                  |
| `auto-complete` | AutoComplete                 |
| `cascader`      | Cascader                     |
| `select`        | Select                       |
| `switch`        | Switch（双向绑定 `checked`） |
| `date-picker`   | DatePicker                   |

编辑单元格的值为列 `field`（或 `edit.field`）在行数据中的值，组件通过 `value` / `onUpdate:value` 双向绑定；`switch` 自动切换为 `checked`。

### 自定义编辑组件

通过 `registerEdit` 注册新类型：

```ts
import { registerEdit } from "@ftjs/antd";
import MyEditor from "./MyEditor.vue";

registerEdit("my-editor", MyEditor);
// 非 value 双向绑定的组件可传元组指定 model
registerEdit("my-switch", [MySwitch, { model: "checked" }]);
```

也可以直接使用列的 `slots.edit` 完全自定义编辑单元格渲染，此时无需配置 `edit`。

### 校验

- `edit.rules` 支持 `MaybeRefOrGetter<VxeTableDefined.ValidatorRule<Row>[]>`
- 规则由 vxe 校验：`required` / `min` / `max` / `pattern` 等内置规则，或自定义 `validator`（返回 `Error` 或 Promise）
- 通过 `gridRef.validate(row?)` 触发校验，校验通过返回 `undefined`，失败返回错误对象

## 事件

| 事件名 | 说明     | 回调参数                                             |
| ------ | -------- | ---------------------------------------------------- |
| search | 搜索事件 | `({ trigger: 'init' \| 'refresh' \| 'pagination' })` |

触发时机：

- `init`：组件 mounted 且 `initSearch` 为 `true` 时触发
- `refresh`：搜索表单提交（`@submit`）或调用实例方法 `refresh()` 时触发
- `pagination`：分页器页码 / 每页条数变化时触发

vxe 的原生事件（`cell-click`、`sort-change`、`edit-closed` 等）通过 `$attrs` 透传给 `VxeGrid`。

## 实例方法和属性

| 方法名/属性   | 说明                                              | 参数                  | 返回值                               |
| ------------- | ------------------------------------------------- | --------------------- | ------------------------------------ |
| refresh       | 刷新表格（重置页码为 1 并触发 `search(refresh)`） | -                     | `Promise<void>`                      |
| getPagination | 获取当前分页信息                                  | -                     | `{ page: number; pageSize: number }` |
| getSearchInfo | 获取当前搜索条件（调用搜索表单的 `getFormData`）  | -                     | `SearchData`                         |
| setFormData   | 设置搜索表单值                                    | `Partial<SearchData>` | `Promise<void>`                      |
| searchRef     | 搜索表单实例                                      | -                     | `FtAntdFormSearch` 实例              |
| gridRef       | 表格实例                                          | -                     | `VxeGridInstance<TableData>`         |

## 插槽

FtVxeTable 支持 VXE-Table 的所有插槽，另外内置了 `pager` 与 `loading` 的默认实现，可通过同名插槽覆盖：

| 插槽    | 说明                 | 默认内容                         |
| ------- | -------------------- | -------------------------------- |
| pager   | 分页区域（表格内部） | Ant Design `Pagination` + 总条数 |
| loading | 表格 loading 遮罩    | 居中的 `Spin`                    |

其余插槽按名称透传给 `VxeGrid`。

## 列配置与缓存

- 工具栏默认显示，包含 vxe 原生的「列设置」和「全屏」按钮
- `cache` 同时作为 `VxeGrid` 的 `id` 与搜索表单的 `cache`
- 只有传入 `cache` 时 `customConfig.enabled` 为 `true`，列配置才会被 vxe 持久化到 localStorage
- 可通过 `internalTableProps` 覆盖 `toolbarConfig` / `customConfig` 等默认配置
