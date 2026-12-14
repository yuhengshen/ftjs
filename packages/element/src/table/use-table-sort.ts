import { get } from "@ftjs/core";
import { computed, ref, watch } from "vue";
import type { SortState } from "element-plus";
import type { FtEleTableProps } from "./types";

export type SortOrder = "asc" | "desc";

export interface SortInfo {
  field: string;
  order: SortOrder;
}

function compareValue(a: any, b: any) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

/**
 * 表格排序
 *
 * Element Plus 2.10 的 TableV2 会根据 sortState 计算下一次排序方向，
 * 空对象时会传入 undefined，因此这里自行维护升序 → 降序 → 取消的循环。
 */
export function useTableSort<
  T extends Record<string, any>,
  S extends Record<string, any>,
>(props: FtEleTableProps<T, S>) {
  const internalSortState = ref<SortState>({});

  watch(
    () => props.defaultSort,
    sort => {
      internalSortState.value = sort ? { [String(sort.key)]: sort.order } : {};
    },
    { immediate: true },
  );

  const sortState = computed<SortState>(() => {
    return props.sortState ?? internalSortState.value;
  });

  const sortInfo = computed<SortInfo | undefined>(() => {
    const entries = Object.entries(sortState.value ?? {}).filter(
      ([, order]) => order === "asc" || order === "desc",
    );
    if (!entries.length) return undefined;

    const [field, order] = entries[0];
    return { field, order: order as SortOrder };
  });

  const onColumnSort = ({
    key,
  }: {
    key: string | number | symbol;
    order?: string;
  }) => {
    const field = String(key);
    // 其他列没有排序记录时从升序开始，同一列按 升序 → 降序 → 取消 循环
    const current = sortState.value?.[field];

    let next: SortOrder | undefined;
    if (current === "asc") {
      next = "desc";
    } else if (current === "desc") {
      next = undefined;
    } else {
      next = "asc";
    }

    if (!props.sortState) {
      internalSortState.value = (next ? { [field]: next } : {}) as SortState;
    }

    // 取消排序也要通知业务层，便于后端排序同步清空条件
    props.onSortChange?.({ field, order: next });
  };

  const displayData = computed(() => {
    const data = props.tableData ?? [];
    if (props.internalSort === false) return data;

    const info = sortInfo.value;
    if (!info) return data;

    const list = [...data];
    list.sort((a, b) => {
      const result = compareValue(get(a, info.field), get(b, info.field));
      return info.order === "desc" ? -result : result;
    });
    return list;
  });

  const getSortInfo = () => sortInfo.value;

  return {
    internalSortState,
    sortState,
    sortInfo,
    onColumnSort,
    displayData,
    getSortInfo,
  };
}
