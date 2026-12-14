import {
  computed,
  ref,
  watchEffect,
  type ComputedGetter,
  type ComputedRef,
} from "vue";
import { getStorage, setStorage } from "../utils";

export interface FtTableColumnLike {
  /**
   * 列字段
   */
  field: string;
  /**
   * 列标题
   */
  title?: any;
  /**
   * 子列
   */
  children?: FtTableColumnLike[];
  /**
   * 默认是否隐藏
   */
  hidden?: boolean;
  /**
   * 默认排序
   *
   * @default index
   */
  sort?: number;
}

/**
 * 展平表格列
 */
export function flattenTableColumns<T extends FtTableColumnLike>(
  columns: T[],
): T[] {
  const result: T[] = [];
  for (const column of columns) {
    if (column.children?.length) {
      result.push(...flattenTableColumns(column.children as T[]));
    } else {
      result.push(column);
    }
  }
  return result;
}

/**
 * 获取表格列的总层级数（无分组时为 1）
 */
export function getTableColumnsDepth<T extends FtTableColumnLike>(
  columns: T[],
): number {
  let depth = 1;
  for (const column of columns) {
    if (column.children?.length) {
      depth = Math.max(depth, 1 + getTableColumnsDepth(column.children as T[]));
    }
  }
  return depth;
}

/**
 * 获取列的最小排序值（分组列取所有子列的最小值）
 */
function getColumnSortValue<T extends FtTableColumnLike>(
  column: T,
  sort: Record<string, number>,
): number {
  if (column.children?.length) {
    return Math.min(
      ...column.children.map(child => getColumnSortValue(child as T, sort)),
    );
  }
  return sort[column.field] ?? 0;
}

/**
 * 根据显隐、排序配置生成实际渲染的列（保留分组结构）
 */
export function filterTableColumns<T extends FtTableColumnLike>(
  columns: T[],
  checked: string[],
  sort: Record<string, number>,
): T[] {
  const result: T[] = [];
  for (const column of columns) {
    if (column.children?.length) {
      const children = filterTableColumns(
        column.children as T[],
        checked,
        sort,
      );
      if (children.length) {
        result.push({ ...column, children } as T);
      }
      continue;
    }
    if (checked.includes(column.field)) {
      result.push(column);
    }
  }
  return result.sort((a, b) => {
    const aSort = getColumnSortValue(a, sort);
    const bSort = getColumnSortValue(b, sort);
    return aSort - bSort;
  });
}

export interface UseTableColumnsCacheOptions<T extends FtTableColumnLike> {
  /**
   * 列定义
   */
  columns: ComputedRef<T[]>;
  /**
   * 缓存 key，不填则不缓存
   */
  cache: ComputedGetter<string | undefined>;
}

/**
 * 表格列的显隐、排序、缓存
 *
 * 与表单的 `useColumnsChecked` / `useColumnsSorted` 行为一致：
 * 只存储与默认配置不一致的选项，恢复默认时恢复默认值。
 */
export function useTableColumnsCache<T extends FtTableColumnLike>(
  options: UseTableColumnsCacheOptions<T>,
) {
  const { columns } = options;
  const cacheGetter = options.cache;

  const checkedStorageKey = "ftjs-table-columns-checked-obj";
  const sortedStorageKey = "ftjs-table-columns-sorted-obj";

  const leaves = computed(() => flattenTableColumns(columns.value));

  const defaultChecked = computed(() => {
    return Object.fromEntries(
      leaves.value.map(column => [column.field, !column.hidden]),
    ) as Record<string, boolean>;
  });

  const defaultSort = computed(() => {
    return Object.fromEntries(
      leaves.value.map((column, idx) => [column.field, column.sort ?? idx]),
    ) as Record<string, number>;
  });

  const checkedVRef = ref<Record<string, boolean>>({});
  const sortVRef = ref<Record<string, number>>({});

  watchEffect(() => {
    checkedVRef.value = {
      ...defaultChecked.value,
      ...(getStorage(checkedStorageKey, cacheGetter()) as Record<
        string,
        boolean
      >),
    };
  });

  watchEffect(() => {
    sortVRef.value = {
      ...defaultSort.value,
      ...(getStorage(sortedStorageKey, cacheGetter()) as Record<
        string,
        number
      >),
    };
  });

  const columnsChecked = computed<string[]>({
    get() {
      return Object.entries(checkedVRef.value)
        .filter(([field, show]) => show && field in defaultChecked.value)
        .map(([field]) => field);
    },
    set(v) {
      const nextChecked = {} as Record<string, boolean>;
      const storageV = {} as Record<string, boolean>;
      for (const field of Object.keys(defaultChecked.value)) {
        const show = v.includes(field);
        nextChecked[field] = show;
        // 与默认配置一致的选项不存储
        if (show !== defaultChecked.value[field]) {
          storageV[field] = show;
        }
      }
      checkedVRef.value = nextChecked;
      setStorage(checkedStorageKey, storageV, cacheGetter());
    },
  });

  const columnsSort = computed<Record<string, number>>({
    get() {
      return sortVRef.value;
    },
    set(v) {
      const nextSort = {} as Record<string, number>;
      const storageV = {} as Record<string, number>;
      for (const field of Object.keys(defaultSort.value)) {
        const sort = v[field] ?? defaultSort.value[field];
        nextSort[field] = sort;
        // 与默认配置一致的选项不存储
        if (sort !== defaultSort.value[field]) {
          storageV[field] = sort;
        }
      }
      sortVRef.value = nextSort;
      setStorage(sortedStorageKey, storageV, cacheGetter());
    },
  });

  const resetColumnsChecked = () => {
    columnsChecked.value = leaves.value
      .filter(column => !column.hidden)
      .map(column => column.field);
  };

  const resetColumnsSort = () => {
    columnsSort.value = { ...defaultSort.value };
  };

  return {
    columnsChecked,
    columnsSort,
    resetColumnsChecked,
    resetColumnsSort,
  };
}
