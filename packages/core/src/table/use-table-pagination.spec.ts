import { describe, expect, it } from "vitest";
import { useTablePagination } from "./use-table-pagination";

describe("useTablePagination", () => {
  it("默认从第一页开始", () => {
    const { pagination } = useTablePagination();
    expect(pagination.value).toEqual({ page: 1, pageSize: 20 });
  });

  it("支持自定义默认每页条数", () => {
    const { pagination } = useTablePagination({ defaultPageSize: 10 });
    expect(pagination.value).toEqual({ page: 1, pageSize: 10 });
  });

  it("切换每页条数会回到第一页", () => {
    const { pagination, setCurrent, setPageSize } = useTablePagination();
    setCurrent(3);
    expect(pagination.value.page).toBe(3);

    setPageSize(50);
    expect(pagination.value).toEqual({ page: 1, pageSize: 50 });
  });

  it("resetPage 回到第一页", () => {
    const { pagination, setCurrent, resetPage } = useTablePagination();
    setCurrent(5);
    resetPage();
    expect(pagination.value.page).toBe(1);
  });
});
