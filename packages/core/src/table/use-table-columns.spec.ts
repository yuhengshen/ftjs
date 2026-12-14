import { describe, expect, it, beforeEach } from "vitest";
import { computed, nextTick, ref } from "vue";
import {
  filterTableColumns,
  flattenTableColumns,
  getTableColumnsDepth,
  useTableColumnsCache,
} from "./use-table-columns";

interface Column {
  field: string;
  title?: string;
  children?: Column[];
  hidden?: boolean;
  sort?: number;
}

const createColumns = (): Column[] => [
  {
    field: "group",
    title: "分组",
    children: [
      { field: "name", title: "姓名" },
      { field: "age", title: "年龄" },
    ],
  },
  { field: "address", title: "地址" },
  { field: "email", title: "邮箱", hidden: true },
];

describe("table columns utils", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("flattenTableColumns 展平分组列", () => {
    const leaves = flattenTableColumns(createColumns());
    expect(leaves.map(leaf => leaf.field)).toEqual([
      "name",
      "age",
      "address",
      "email",
    ]);
  });

  it("getTableColumnsDepth 计算表头层级", () => {
    expect(getTableColumnsDepth(createColumns())).toBe(2);
    expect(getTableColumnsDepth([{ field: "a" }, { field: "b" }])).toBe(1);
  });

  it("filterTableColumns 按显隐与排序生成列", () => {
    const columns = createColumns();
    const result = filterTableColumns(columns, ["name", "age", "address"], {
      name: 2,
      age: 1,
      address: 0,
      email: 3,
    });

    expect(result.map(column => column.field)).toEqual(["address", "group"]);
    const group = result.find(column => column.field === "group")!;
    expect(group.children!.map(child => child.field)).toEqual(["age", "name"]);
  });

  it("filterTableColumns 隐藏全部分组子列时移除分组", () => {
    const result = filterTableColumns(createColumns(), ["address"], {});
    expect(result.map(column => column.field)).toEqual(["address"]);
  });

  it("useTableColumnsCache 默认使用列配置", async () => {
    const columns = ref(createColumns());
    const { columnsChecked, columnsSort, resetColumnsChecked } =
      useTableColumnsCache({
        columns: computed(() => columns.value),
        cache: () => undefined,
      });

    await nextTick();
    expect(columnsChecked.value).toEqual(["name", "age", "address"]);
    expect(columnsSort.value).toMatchObject({
      name: 0,
      age: 1,
      address: 2,
    });

    columnsChecked.value = ["name"];
    await nextTick();
    expect(columnsChecked.value).toEqual(["name"]);

    resetColumnsChecked();
    await nextTick();
    expect(columnsChecked.value).toEqual(["name", "age", "address"]);
  });

  it("useTableColumnsCache 缓存与默认值不一致的配置", async () => {
    const columns = ref(createColumns());
    const cache = ref<string | undefined>("my-table");
    const first = useTableColumnsCache({
      columns: computed(() => columns.value),
      cache: () => cache.value,
    });

    await nextTick();
    first.columnsChecked.value = ["name", "address"];
    first.columnsSort.value = {
      name: 1,
      age: 2,
      address: 0,
    };
    await nextTick();

    const checkedStorage = JSON.parse(
      localStorage.getItem("ftjs-table-columns-checked-obj")!,
    );
    expect(checkedStorage["my-table"]).toEqual({ age: false });
    const sortedStorage = JSON.parse(
      localStorage.getItem("ftjs-table-columns-sorted-obj")!,
    );
    expect(sortedStorage["my-table"]).toMatchObject({
      address: 0,
      name: 1,
      age: 2,
    });

    // 新实例读取缓存
    const second = useTableColumnsCache({
      columns: computed(() => createColumns()),
      cache: () => "my-table",
    });
    await nextTick();
    expect(second.columnsChecked.value).toEqual(["name", "address"]);
    expect(second.columnsSort.value).toMatchObject({
      address: 0,
      name: 1,
      age: 2,
    });
  });
});
