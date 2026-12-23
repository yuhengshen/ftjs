<script
  setup
  lang="tsx"
  generic="T extends Record<string, any>, S extends Record<string, any>"
>
import { get, set, unrefs, useLocale, useTable } from "@ftjs/core";
import type { FtEleVxeTableProps } from "./types";
import {
  computed,
  h,
  nextTick,
  onMounted,
  ref,
  useSlots,
  type Component,
  type CSSProperties,
} from "vue";
import {
  VxeGrid,
  type VxeColumnSlotTypes,
  type VxeGridInstance,
  type VxeGridSlots,
  type VxeTablePropTypes,
} from "vxe-table";
import { ElDivider, ElIcon, ElPagination } from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { getEditor, type EditConfig } from "./column-edit";
import { createEditRules } from "./edit-rules";
import { FtEleFormSearch, type FtEleFormSearchInstance } from "../form";

defineOptions({
  name: "FtEleVxeTable",
  inheritAttrs: false,
});

defineSlots<VxeGridSlots>();

const props = withDefaults(defineProps<FtEleVxeTableProps<T, S>>(), {
  initSearch: true,
  autoHeight: true,
  minHeight: 310,
  defaultPageSize: 20,
});

const locale = useLocale();

const { formColumns } = useTable<FtEleVxeTableProps<T, S>>(props);

onMounted(() => {
  if (props.initSearch) {
    props.onSearch?.({ trigger: "init" });
  }
});

/**
 * 是否存在行内编辑
 *
 * 分组表头里的叶子列也要参与判断
 */
const enableEdit = computed(() => {
  const walk = (list: FtEleVxeTableProps<T, S>["columns"]): boolean => {
    return list.some(column => {
      if (column.edit || column.slots?.edit) return true;
      return column.children?.length ? walk(column.children) : false;
    });
  };
  return walk(props.columns);
});

/**
 * 渲染编辑单元格
 */
const renderEditCell = (
  column: FtEleVxeTableProps<T, S>["columns"][number],
  params: VxeColumnSlotTypes.EditSlotParams,
) => {
  const { row } = params;
  const edit = column.edit as EditConfig | string | undefined;
  if (!edit) return null;

  // 字符串写法只指定类型，其余配置为空
  const config: EditConfig = typeof edit === "string" ? { type: edit } : edit;

  const entry = getEditor(config.type);
  if (!entry) {
    console.warn(`[@ftjs/element] 不支持的编辑类型: ${config.type}`);
    return "";
  }

  const field = (config.field ?? column.field) as string;
  const { valueGetter, valueSetter } = config;

  let value = get(row, field);
  if (valueGetter) value = valueGetter(value);

  const component: Component = entry.component;

  return h(component, {
    ...unrefs(config.props),
    [entry.model]: value,
    [`onUpdate:${entry.model}`]: (next: any) => {
      if (valueSetter) next = valueSetter(next);
      set(row, field, next);
    },
    style: "width: 100%",
  });
};

/**
 * 转换为 vxe 列配置
 *
 * vxe 原生支持 children / fixed / editRender，
 * 这里只补充 ftjs 的编辑配置与默认值。
 */
const columns = computed(() => {
  const walk = (list: FtEleVxeTableProps<T, S>["columns"]): any[] => {
    return list.map(column => {
      const edit = column.edit as EditConfig | string | undefined;
      const hasEdit = Boolean(edit || column.slots?.edit);

      const slots = {
        edit: edit
          ? (params: VxeColumnSlotTypes.EditSlotParams) =>
              renderEditCell(column, params)
          : undefined,
        ...column.slots,
      };

      // vxe 的 slots 不能是 undefined
      if (slots.edit == null) delete (slots as any).edit;

      const children = column.children?.length
        ? walk(column.children)
        : undefined;

      return {
        minWidth: 120,
        align: "center" as const,
        // 有子列时父级只是表头分组，不应该有编辑渲染
        editRender: children ? undefined : hasEdit ? {} : undefined,
        ...column,
        ...(children ? { children } : {}),
        slots,
      };
    });
  };

  return walk(props.columns);
});

/**
 * 编辑校验规则
 *
 * 键使用 `column.field`（vxe 按列字段查找规则）；
 * 配置了 `edit.field` 时会转换规则以校验实际编辑字段的值。
 */
const editRules = computed<VxeTablePropTypes.EditRules<T>>(() =>
  createEditRules<T>(props.columns as any),
);

/**
 * 默认定制
 *
 * 工具栏默认展示「列设置」与「全屏」按钮（与 vxe 的交互一致）：
 * 列设置里可调整显隐、拖拽排序、冻结方向。
 */
const internalTableProps = computed<
  FtEleVxeTableProps<T, S>["internalTableProps"]
>(() => {
  const {
    columnConfig,
    editConfig,
    rowConfig,
    toolbarConfig,
    customConfig,
    ...rest
  } = props.internalTableProps ?? {};

  return {
    ...rest,
    columnConfig: {
      resizable: true,
      ...columnConfig,
    },
    toolbarConfig: {
      custom: true,
      zoom: true,
      ...toolbarConfig,
    },
    customConfig: {
      storage: true,
      // 没有 cache 时禁用持久化，避免 vxe 因缺少 id 报错
      enabled: props.cache != null,
      ...customConfig,
    },
    editConfig: enableEdit.value
      ? {
          mode: "row",
          showStatus: true,
          trigger: "manual",
          autoClear: false,
          autoPos: true,
          ...editConfig,
        }
      : undefined,
    rowConfig: {
      keyField: props.keyField,
      ...rowConfig,
    },
    editRules: editRules.value,
  };
});

/* ------------------------------ 布局 ------------------------------ */

const containerStyle = computed<CSSProperties>(() => {
  const base: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    width: "100%",
  };
  if (!props.autoHeight) return base;
  return {
    ...base,
    flex: "1",
    minHeight: 0,
    height: "100%",
    // 高度不足时由外层容器滚动，避免搜索表单和表格被压缩裁切
    overflowY: "auto",
  };
});

/**
 * 表格容器
 *
 * VxeGrid 在 height 为百分比时要求父级有确定高度：
 * autoHeight 下由 flex 撑开，非 autoHeight 下不设置高度，由 vxe 的 min-height 控制。
 * 最小高度与 vxe 的 minHeight 保持一致，高度不足时不再压缩表格区域。
 */
const tableStyle = computed<CSSProperties | undefined>(() => {
  if (!props.autoHeight) return undefined;
  return { flex: "1", minHeight: `${props.minHeight}px` };
});

const tableHeight = computed(() =>
  props.autoHeight ? ("100%" as const) : undefined,
);

/* ------------------------------ 分页 ------------------------------ */

const current = ref(1);
const pageSize = ref(props.defaultPageSize);

async function refresh() {
  current.value = 1;
  await props.onSearch?.({ trigger: "refresh" });
}

/**
 * 页容量变化时 ElPagination 可能因当前页超出新页数而额外触发 current-change，
 * 用这个标志吃掉那次重复的翻页回调
 */
let ignoreNextCurrentChange = false;

const handleCurrentChange = () => {
  if (ignoreNextCurrentChange) {
    ignoreNextCurrentChange = false;
    return;
  }
  props.onSearch?.({ trigger: "pagination" });
};

const handleSizeChange = (size: number) => {
  const needResetPage = current.value !== 1;
  pageSize.value = size;

  if (needResetPage) {
    ignoreNextCurrentChange = true;
    current.value = 1;
    nextTick(() => {
      ignoreNextCurrentChange = false;
    });
  }

  props.onSearch?.({ trigger: "pagination" });
};

const showPaginationTotal = computed(() => (props.total ?? 0) > 0);

/**
 * 已单独声明的插槽，不再参与通用插槽透传
 */
const definedSlots: (string | number)[] = ["pager", "loading"];
const slots = useSlots();
const forwardSlots = () =>
  Object.keys(slots).filter(name => !definedSlots.includes(name));

/* ------------------------------ 实例 ------------------------------ */

const searchRef = ref<FtEleFormSearchInstance<S> | null>(null);
const gridRef = ref<VxeGridInstance<T>>();

defineExpose({
  /**
   * 搜索组件实例
   */
  searchRef,
  /**
   * 表格组件实例
   */
  gridRef,
  /**
   * 获取分页信息
   */
  getPagination() {
    return {
      page: current.value,
      pageSize: pageSize.value,
    };
  },
  /**
   * 获取搜索信息
   */
  getSearchInfo() {
    return (searchRef.value?.getFormData() ?? {}) as S;
  },
  /**
   * 设置搜索表单数据
   */
  async setFormData(formData: Partial<S>) {
    await searchRef.value?.setFormData(formData);
  },
  /**
   * 刷新表格（会重置分页）
   */
  refresh,
});
</script>

<template>
  <div :style="containerStyle">
    <template v-if="formColumns.length > 0">
      <FtEleFormSearch
        ref="searchRef"
        :cache="cache"
        :loading="loading"
        :columns="formColumns"
        v-bind="internalFormProps"
        @submit="refresh"
      />
      <ElDivider border-style="dashed" style="margin: 0" />
    </template>

    <div :style="tableStyle">
      <VxeGrid
        ref="gridRef"
        border
        show-overflow
        :height="tableHeight"
        :columns="columns"
        :loading="loading"
        :data="tableData"
        :min-height="minHeight"
        :id="cache"
        :keep-source="enableEdit"
        v-bind="{ ...$attrs, ...internalTableProps }"
      >
        <template #pager="slotData">
          <slot v-if="$slots.pager" name="pager" v-bind="slotData" />
          <div
            v-else-if="!hidePagination"
            style="
              display: flex;
              align-items: center;
              justify-content: flex-end;
              gap: 8px;
              padding: 8px 0;
            "
          >
            <span
              v-if="showPaginationTotal"
              style="font-size: 12px; color: var(--el-text-color-secondary)"
            >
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
              @current-change="handleCurrentChange"
              @size-change="handleSizeChange"
            />
          </div>
        </template>

        <template #loading="slotData">
          <slot v-if="$slots.loading" name="loading" v-bind="slotData" />
          <div
            v-else
            style="
              display: flex;
              align-items: center;
              justify-content: center;
              width: 100%;
            "
          >
            <ElIcon class="is-loading" :size="24">
              <Loading />
            </ElIcon>
          </div>
        </template>

        <template v-for="name in forwardSlots()" #[name]="slotData" :key="name">
          <slot :name="name" v-bind="slotData" />
        </template>
      </VxeGrid>
    </div>
  </div>
</template>
