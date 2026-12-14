import { computed, ref } from "vue";

export interface FtUseTablePaginationOptions {
  /**
   * 默认每页条数
   *
   * @default 20
   */
  defaultPageSize?: number;
}

/**
 * 表格分页状态
 *
 * 统一各适配器的分页行为，切换每页条数时自动回到第一页。
 */
export function useTablePagination(options: FtUseTablePaginationOptions = {}) {
  const current = ref(1);
  const pageSize = ref(options.defaultPageSize ?? 20);

  const pagination = computed(() => ({
    page: current.value,
    pageSize: pageSize.value,
  }));

  /**
   * 回到第一页
   */
  const resetPage = () => {
    current.value = 1;
  };

  const setCurrent = (page: number) => {
    current.value = page;
  };

  /**
   * 修改每页条数，并回到第一页
   */
  const setPageSize = (size: number) => {
    pageSize.value = size;
    current.value = 1;
  };

  return {
    current,
    pageSize,
    pagination,
    resetPage,
    setCurrent,
    setPageSize,
  };
}
