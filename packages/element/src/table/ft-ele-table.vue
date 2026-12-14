<script
  setup
  lang="tsx"
  generic="T extends Record<string, any>, S extends Record<string, any>"
>
import {
  filterTableColumns,
  flattenTableColumns,
  useLocale,
  useTable,
  useTableColumnsCache,
  useTablePagination,
  type FtTableColumnLike,
} from "@ftjs/core";
import { FtEleTableProps } from "./types";
import { FtEleTableColumn, EditConfig } from "./column-edit";
import {
  computed,
  CSSProperties,
  h,
  onMounted,
  reactive,
  ref,
  toRaw,
  toValue,
  useTemplateRef,
  type VNodeChild,
} from "vue";
import {
  ElAutoResizer,
  TableV2FixedDir,
  ElBadge,
  ElButton,
  ElForm,
  ElFormItem,
  ElPagination,
  ElTableV2,
  vLoading,
  type TableV2Instance,
} from "element-plus";
import { FtEleFormSearch } from "../form";
import ColumnsSetting, {
  type ColumnsSettingNode,
} from "../components/columns-setting.vue";
import EditCell from "./edit-cell";
import { useTableEdit } from "./use-table-edit";
import { useTableSort } from "./use-table-sort";
import { useGroupHeader } from "./use-group-header";

defineOptions({
  name: "FtEleTable",
  inheritAttrs: false,
});

const props = withDefaults(defineProps<FtEleTableProps<T, S>>(), {
  initSearch: true,
  autoHeight: true,
  minHeight: 310,
  defaultPageSize: 20,
  rowHeight: 50,
  headerHeight: 40,
  showHeader: true,
  internalSort: true,
});

const locale = useLocale();

const { formColumns } = useTable<FtEleTableProps<T, S>>(props);

const { current, pageSize, pagination, resetPage, setPageSize } =
  useTablePagination({ defaultPageSize: props.defaultPageSize });

const searchRef = useTemplateRef("search");
const tableRef = ref<TableV2Instance>();

/* ------------------------------ 列配置 ------------------------------ */

const columnsLike = computed(
  () => props.columns as unknown as FtTableColumnLike[],
);

const { columnsChecked, columnsSort, resetColumnsChecked, resetColumnsSort } =
  useTableColumnsCache({
    columns: columnsLike,
    cache: () => props.cache,
  });

const visibleColumns = computed(() => {
  return filterTableColumns(
    columnsLike.value,
    columnsChecked.value,
    columnsSort.value,
  ) as unknown as FtEleTableProps<T, S>["columns"];
});

const settingModal = ref(false);

const settingColumns = computed<ColumnsSettingNode[]>(() => {
  const walk = (
    columns: FtEleTableProps<T, S>["columns"],
  ): ColumnsSettingNode[] => {
    return columns.map(column => ({
      field: column.field as string,
      title: toValue(column.title),
      children: column.children?.length ? walk(column.children) : undefined,
    }));
  };
  return walk(props.columns);
});

const hiddenColumnCount = computed(() => {
  if (!props.columnSettings) return 0;
  return (
    flattenTableColumns(columnsLike.value).length - columnsChecked.value.length
  );
});

const onColumnsSettingSave = (v: {
  checked: string[];
  sort: Record<string, number>;
}) => {
  columnsChecked.value = v.checked;
  columnsSort.value = v.sort;
};

/* ------------------------------ 表头 ------------------------------ */

const { hasGroupHeader, headerRows, GroupedHeader } = useGroupHeader<T, S>({
  visibleColumns,
  headerHeight: computed(() => props.headerHeight),
});

/* ------------------------------ 行内编辑 ------------------------------ */

const {
  editingRow,
  editableFields,
  rules,
  formRef,
  errors,
  isEditing,
  clearError,
  touch,
  startEdit,
  cancelEdit,
  validateEdit,
  saveEdit,
  getEditingRow,
  getRowKey,
} = useTableEdit<T, S>(props);

/**
 * TableV2 的 rowKey 支持字符串或 getter
 */
const rowKey = computed(() => props.keyField ?? "id");

/* ------------------------------ 单元格渲染 ------------------------------ */

const renderContent = (content: VNodeChild) => {
  return h(
    "div",
    {
      class: "ft-ele-table-cell",
      style: {
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        width: "100%",
      },
    },
    [content == null || content === "" ? "-" : (content as any)],
  );
};

/**
 * 渲染单元格
 *
 * column 由列转换时通过闭包传入，省去运行时按 key 反查。
 */
const renderCell = (
  column: FtEleTableColumn<T, S>,
  {
    cellData,
    rowData,
    rowIndex,
  }: {
    cellData: any;
    rowData: T;
    rowIndex: number;
  },
) => {
  const editing = isEditing(rowData);

  // 编辑插槽优先，用于操作列（保存 / 取消）
  if (editing && column.slots?.edit) {
    return renderContent(
      column.slots.edit({
        row: rowData,
        rowIndex,
        column,
        cellValue: cellData,
      }),
    );
  }

  const edit = column.edit as EditConfig | string | undefined;

  if (edit && editing) {
    const field = (
      typeof edit === "string" ? column.field : (edit.field ?? column.field)
    ) as string;

    return h(EditCell, {
      row: reactive(toRaw(rowData) as object) as T,
      column,
      error: errors.value[field],
      clearError,
      onChange: touch,
    });
  }

  if (column.formatter) {
    return renderContent(
      column.formatter({ cellValue: cellData, rowData, rowIndex, column }),
    );
  }

  if (column.slots?.default) {
    return renderContent(
      column.slots.default({
        row: rowData,
        rowIndex,
        column,
        cellValue: cellData,
      }),
    );
  }

  return renderContent(cellData);
};

const tableColumns = computed(() => {
  const leaves = flattenTableColumns(
    visibleColumns.value as unknown as FtTableColumnLike[],
  ) as unknown as FtEleTableColumn<T, S>[];

  return leaves.map(column => {
    const width = column.width ?? 120;

    return {
      key: column.field as string,
      dataKey: column.field as string,
      title: toValue(column.title),
      width,
      // TableV2 的 minWidth 参与 flex 计算，未显式设置时与列宽一致
      minWidth: column.minWidth ?? width,
      maxWidth: column.maxWidth,
      align: column.align,
      // fixed 接受字符串写法，这里窄化到 TableV2 的枚举类型
      fixed: column.fixed as true | TableV2FixedDir | undefined,
      flexGrow: column.flexGrow,
      flexShrink: column.flexShrink,
      sortable: column.sortable,
      // 闭包带入原始列，渲染时不再反查
      cellRenderer: (params: any) => renderCell(column, params),
      headerCellRenderer: column.slots?.header
        ? (params: any) =>
            (column.slots!.header!({
              column,
              headerIndex: params.headerIndex,
            }) as any) ?? null
        : undefined,
    };
  });
});

/* ------------------------------ 排序 ------------------------------ */

const { sortState, onColumnSort, displayData, getSortInfo } = useTableSort<
  T,
  S
>(props);

/* ------------------------------ 搜索 / 分页 ------------------------------ */

const loading = computed(() => props.loading);

async function refresh() {
  resetPage();
  await props.onSearch?.({ trigger: "refresh" });
}

const handlePageChange = () => {
  props.onSearch?.({ trigger: "pagination" });
};

const handleSizeChange = (size: number) => {
  setPageSize(size);
  props.onSearch?.({ trigger: "pagination" });
};

onMounted(() => {
  if (props.initSearch) {
    props.onSearch?.({ trigger: "init" });
  }
});

/* ------------------------------ 布局 ------------------------------ */

const containerStyle = computed<CSSProperties>(() => {
  if (!props.autoHeight) {
    return {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      width: "100%",
    };
  }
  return {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    width: "100%",
    height: "100%",
    minHeight: `${props.minHeight}px`,
  };
});

const tableWrapperStyle = computed<CSSProperties>(() => {
  if (props.autoHeight) {
    return { flex: 1, minHeight: 0, position: "relative" };
  }
  const height = props.internalTableProps?.height ?? props.minHeight ?? 310;
  return { height: `${height}px`, position: "relative" };
});

defineExpose({
  searchRef,
  tableRef,
  getPagination: () => pagination.value,
  getSearchInfo: () => (searchRef.value?.getFormData() ?? {}) as S,
  setFormData: (formData: Partial<S>) => searchRef.value?.setFormData(formData),
  refresh,
  columnsChecked,
  columnsSort,
  resetColumnsChecked,
  resetColumnsSort,
  getSortInfo,
  startEdit,
  isEditing,
  validateEdit,
  saveEdit,
  cancelEdit,
  getEditingRow,
  getRowKey,
});
</script>

<template>
  <div :style="containerStyle">
    <template v-if="formColumns.length > 0">
      <FtEleFormSearch
        ref="search"
        :cache="cache"
        :loading="loading"
        :columns="formColumns"
        v-bind="internalFormProps"
        @submit="refresh"
      />
    </template>

    <div v-if="columnSettings" style="display: flex; justify-content: flex-end">
      <ElBadge :value="hiddenColumnCount">
        <ElButton @click="settingModal = true">
          {{ locale.form.settings }}
        </ElButton>
      </ElBadge>
    </div>

    <div v-loading="loading" :style="tableWrapperStyle">
      <ElAutoResizer>
        <template #default="{ width, height }">
          <ElTableV2
            v-bind="{ ...$attrs, ...internalTableProps }"
            ref="tableRef"
            :columns="tableColumns"
            :data="displayData"
            :row-key="rowKey"
            :width="width || internalTableProps?.width || 800"
            :height="height || internalTableProps?.height || minHeight"
            :header-height="showHeader ? headerRows : 0"
            :row-height="rowHeight"
            :sort-state="sortState"
            :on-column-sort="onColumnSort"
          >
            <template v-if="hasGroupHeader" #header="headerProps">
              <GroupedHeader v-bind="headerProps" />
            </template>
          </ElTableV2>
        </template>
      </ElAutoResizer>
    </div>

    <div
      v-if="!hidePagination"
      style="
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
      "
    >
      <span style="font-size: 12px; color: var(--el-text-color-secondary)">
        {{ locale.table.paginationTotal(total ?? 0) }}
      </span>
      <ElPagination
        v-model:current-page="current"
        v-model:page-size="pageSize"
        size="small"
        background
        layout="sizes, prev, pager, next, jumper"
        :page-sizes="[10, 20, 50, 100]"
        :total="total ?? 0"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>

    <ColumnsSetting
      v-if="columnSettings"
      v-model:visible="settingModal"
      :columns="settingColumns"
      :checked="columnsChecked"
      :sort="columnsSort"
      @save="onColumnsSettingSave"
      @reset="
        () => {
          resetColumnsChecked();
          resetColumnsSort();
        }
      "
    />

    <!-- 行内编辑的隐藏校验表单，避免虚拟滚动卸载单元格后校验失效 -->
    <ElForm
      v-if="editingRow"
      ref="formRef"
      :model="editingRow"
      :rules="rules"
      style="display: none"
    >
      <ElFormItem
        v-for="item in editableFields"
        :key="item.field"
        :prop="item.field"
      />
    </ElForm>
  </div>
</template>
