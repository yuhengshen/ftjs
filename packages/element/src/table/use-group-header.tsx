import {
  flattenTableColumns,
  getTableColumnsDepth,
  type FtTableColumnLike,
} from "@ftjs/core";
import {
  computed,
  defineComponent,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type PropType,
  type VNodeChild,
} from "vue";
import {
  TableV2Placeholder,
  type TableV2CustomizedHeaderSlotParam,
} from "element-plus";
import type { FtEleTableProps } from "./types";

/**
 * 叶子列所属的祖先分组
 */
interface LeafGroup {
  field: string;
  title: string;
}

interface UseGroupHeaderOptions<
  T extends Record<string, any>,
  S extends Record<string, any>,
> {
  /**
   * 实际渲染的列（已处理显隐与排序）
   */
  visibleColumns: ComputedRef<FtEleTableProps<T, S>["columns"]>;
  /**
   * 表头高度，分组表头时为数组
   */
  headerHeight: MaybeRefOrGetter<number | number[]>;
}

interface HeaderColumn {
  key?: string | number | symbol;
  width?: number;
  placeholderSign?: unknown;
}

const isPlaceholder = (column: HeaderColumn) => {
  return column.placeholderSign === TableV2Placeholder;
};

/**
 * 分组表头
 *
 * TableV2 不支持多级表头，这里通过 `#header` 插槽合并同一分组的表头单元格。
 *
 * 合并宽度由各子列配置的 `width` 累加得到，因此只支持定宽列。
 * 一旦出现影响实际宽度的配置（弹性伸缩、最小/最大宽度），
 * 合并结果必然错位，此时整体降级为单层表头。
 */
export function useGroupHeader<
  T extends Record<string, any>,
  S extends Record<string, any>,
>(options: UseGroupHeaderOptions<T, S>) {
  const { visibleColumns, headerHeight } = options;

  const columnsDepth = computed(() => {
    return getTableColumnsDepth(
      visibleColumns.value as unknown as FtTableColumnLike[],
    );
  });

  /**
   * 是否存在影响实际宽度的列
   */
  const hasElasticColumns = computed(() => {
    const leaves = flattenTableColumns(
      visibleColumns.value as unknown as FtTableColumnLike[],
    ) as FtEleTableProps<T, S>["columns"];

    return leaves.some(column => {
      return (
        Boolean(column.flexGrow) ||
        column.flexShrink != null ||
        column.minWidth != null ||
        column.maxWidth != null
      );
    });
  });

  /**
   * 只有「多级表头 + 全部定宽」时才启用分组合并
   */
  const hasGroupHeader = computed(() => {
    return columnsDepth.value > 1 && !hasElasticColumns.value;
  });

  const headerRows = computed<number | number[]>(() => {
    const height = toValue(headerHeight);

    // 单层表头：数组配置也收敛为单行高度
    if (!hasGroupHeader.value) {
      return Array.isArray(height) ? (height[0] ?? 40) : height;
    }

    // 行数按实际可见层级生成：配置数组不足时补齐，超出时截断，
    // 避免隐藏深层列后多出空行、或数组过短导致叶子标题缺失
    return Array.from({ length: columnsDepth.value }, (_, index) =>
      Array.isArray(height) ? (height[index] ?? 40) : height,
    );
  });

  let degradedWarned = false;

  watch(
    () => columnsDepth.value > 1 && hasElasticColumns.value,
    degraded => {
      if (!degraded || degradedWarned) return;
      degradedWarned = true;
      console.warn(
        "[@ftjs/element] 分组表头仅支持定宽列，检测到弹性伸缩或最小/最大宽度配置，已降级为单层表头。",
      );
    },
    { immediate: true },
  );

  /**
   * 叶子字段 → 各层级的分组信息
   */
  const leafGroups = computed(() => {
    const map = new Map<string, (LeafGroup | undefined)[]>();

    const walk = (
      columns: FtEleTableProps<T, S>["columns"],
      ancestors: LeafGroup[],
    ) => {
      for (const column of columns) {
        if (column.children?.length) {
          walk(column.children, [
            ...ancestors,
            {
              field: column.field as string,
              title: toValue(column.title) ?? "",
            },
          ]);
          continue;
        }

        map.set(column.field as string, ancestors);
      }
    };

    walk(visibleColumns.value, []);
    return map;
  });

  const getGroupAt = (field: string, level: number) => {
    return leafGroups.value.get(field)?.[level];
  };

  const renderGroupedHeader = (
    params: TableV2CustomizedHeaderSlotParam,
  ): VNodeChild => {
    const { cells, columns, headerIndex } = params;
    const depth = columnsDepth.value;

    // 最后一行使用 TableV2 默认的表头单元格（保留排序等能力）
    if (headerIndex >= depth - 1) return cells;

    const headerColumns = columns as unknown as HeaderColumn[];

    // 当前表头区域里实际存在的列（固定列在其它区域渲染，这里是占位符）
    const activeIndexes = headerColumns
      .map((column, index) => (isPlaceholder(column) ? -1 : index))
      .filter(index => index >= 0);

    const result: VNodeChild[] = [];
    let cursor = 0;

    for (let i = 0; i < headerColumns.length; i++) {
      const column = headerColumns[i];

      // 固定列的占位单元格原样保留
      if (isPlaceholder(column)) {
        result.push(cells[i]);
        continue;
      }

      const field = String(column.key);
      const group = getGroupAt(field, headerIndex);

      if (!group) {
        // 该列在当前层级没有分组，渲染空白占位保持对齐
        result.push(
          <div
            key={`${headerIndex}-${field}`}
            class="el-table-v2__header-cell"
            style={{ width: `${column.width ?? 0}px`, flex: "0 0 auto" }}
          />,
        );
        cursor += 1;
        continue;
      }

      // 与本列同组的连续列合并成一个单元格
      let span = 0;
      let width = 0;

      while (cursor + span < activeIndexes.length) {
        const nextColumn = headerColumns[activeIndexes[cursor + span]];
        const nextGroup = getGroupAt(String(nextColumn.key), headerIndex);

        if (nextGroup?.field !== group.field) break;

        width += Number(nextColumn.width ?? 0);
        span += 1;
      }

      if (span === 0) {
        // 落到不一致的列，按无分组处理
        result.push(
          <div
            key={`${headerIndex}-${field}`}
            class="el-table-v2__header-cell"
            style={{ width: `${column.width ?? 0}px`, flex: "0 0 auto" }}
          />,
        );
        cursor += 1;
        continue;
      }

      const cellStyle = (cells[i] as any)?.props?.style ?? {};

      result.push(
        <div
          key={`${headerIndex}-${group.field}`}
          class="el-table-v2__header-cell is-align-center"
          style={{
            ...cellStyle,
            width: `${width}px`,
            flex: "0 0 auto",
            justifyContent: "center",
          }}
        >
          <span class="el-table-v2__header-cell-text">{group.title}</span>
        </div>,
      );

      // 跨过的列不再单独渲染，跳过对应的原列
      cursor += span;
      i = activeIndexes[cursor - 1];
    }

    return result;
  };

  const GroupedHeader = defineComponent({
    name: "FtEleTableGroupedHeader",
    props: {
      cells: {
        type: Array as PropType<any[]>,
        required: true,
      },
      columns: {
        type: Array as PropType<any[]>,
        required: true,
      },
      headerIndex: {
        type: Number,
        required: true,
      },
    },
    setup(groupProps) {
      return () =>
        renderGroupedHeader(groupProps as TableV2CustomizedHeaderSlotParam);
    },
  });

  return {
    hasGroupHeader,
    headerRows,
    GroupedHeader,
  };
}
