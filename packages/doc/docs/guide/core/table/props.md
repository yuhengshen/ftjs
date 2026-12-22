# Props 配置

> Props 是表格系统的核心配置项，用于定义和控制表格的行为及属性。本文将全面介绍 Props 的配置项及其使用方法。

## 表格固有属性

`@ftjs/core` 的 `FtBaseTableProps<T, TableColumn, SearchColumn>` 定义了与 UI 库无关的表格属性：

| 属性名          | 说明               | 类型             | 默认值       |
| --------------- | ------------------ | ---------------- | ------------ |
| cache           | 表格配置缓存标识   | `string`         | -            |
| columns         | 表格列定义         | `TableColumn[]`  | -            |
| searchColumns   | 列定义外的搜索条件 | `SearchColumn[]` | -            |
| total           | 表格总条数         | `number`         | -            |
| defaultPageSize | 默认每页条数       | `number`         | `20`         |
| loading         | 是否显示加载状态   | `boolean`        | `false`      |
| tableData       | 表格数据           | `T[]`            | -            |
| keyField        | 表格行唯一标识字段 | `string`         | 由适配器决定 |

此外还会触发 `update:tableData` 事件用于 `v-model:tableData` 双向绑定。

::: tip 适配器扩展属性
各适配器会在上述基础上增加 UI 库相关属性（如 `internalTableProps`、`internalFormProps`、`initSearch`、`autoHeight`、`minHeight`、`hidePagination`、`onSearch` 等），请查看对应适配器的表格文档：

- [@ftjs/antd FtVxeTable](/antd/components/vxe-table/)
- [@ftjs/element FtEleVxeTable](/element/components/table/)

:::

### cache

- 用于启用表格搜索项配置及列配置的缓存功能
- 提供唯一的缓存标识字符串即可启用
- 不设置则不进行缓存，也不能自定义筛选项

### columns

- 定义表格的列配置
- 支持搜索条件配置（`search`）
- 支持适配器扩展（编辑、插槽、格式化等）

### searchColumns

- 用于定义额外的搜索条件
- 不依赖于表格列的搜索配置
- 完全继承表单的字段配置能力

### tableData

- 表格展示的数据源
- 支持响应式更新
- 必要时，需要配合 `keyField` 使用以保证数据的唯一性

### 示例

<script setup>
  import Demo from "./demo.vue";
</script>

:::tabs
== 示例

<Demo />

== 代码

<<< ./demo.vue
:::

## 列配置

`@ftjs/core` 的表格列定义 `FtTableColumn`：

| 属性名   | 说明               | 类型                                          | 默认值 |
| -------- | ------------------ | --------------------------------------------- | ------ |
| field    | 列字段名           | `RecordPath<TableData>` 或 `` `_${string}` `` | -      |
| title    | 列标题             | `string`                                      | -      |
| search   | 搜索配置           | `FtFormColumnBase \| string`                  | -      |
| children | 子列，用于表头分组 | `FtTableColumn[]`                             | -      |

```typescript
interface FtTableColumn<
  TableData extends Record<string, any>,
  SColumn extends string | FtFormColumnBase<any> =
    | FtFormColumnBase<any>
    | string,
> {
  /** 列标题 */
  title?: string;
  /** 列字段 */
  field: RecordPath<TableData> | `_${string}`;
  /** 搜索配置 */
  search?: SColumn;
  /** 子列，用于表头合并 */
  children?: FtTableColumn<TableData, SColumn>[];
}
```

### 搜索配置（search）

列的搜索配置完全继承自表单的字段配置，可以使用表单的所有特性；也可以直接写字符串指定组件类型：

```typescript
{
  field: "name",
  title: "姓名",
  search: "input",
}
```

等价于：

```typescript
{
  field: "name",
  title: "姓名",
  search: {
    type: "input",
  },
}
```

### 搜索列的收集规则（useTable）

`@ftjs/core` 提供 `useTable` 将表格列的 `search` 与 `searchColumns` 合并为搜索表单的 `columns`：

```ts
import { useTable } from "@ftjs/core";

const { formColumns } = useTable(props);
```

- 递归遍历 `columns`（包含 `children` 分组列）
- `search` 为字符串时生成 `{ field, title, type: search }`
- `search` 为对象时生成 `{ field, title, ...search }`，`search` 中的 `field` / `title` 可覆盖表格列的值
- 最后合并 `searchColumns`

### 表格列适配器扩展

各适配器在 `FtTableColumn` 基础上扩展自己的列能力：

- antd：继承 VXE-Table 的列配置，支持 `edit`、`slots`、`formatter` 等，详见 [FtVxeTable](/antd/components/vxe-table/)
- element：继承 VXE-Table 的列配置，支持 `edit`、`children`、`fixed`、`slots`、`formatter` 等，详见 [FtEleVxeTable](/element/components/table/)
