import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import FtEleVxeTable from "./ft-ele-vxe-table.vue";
import type { FtEleVxeTableProps } from "./types";

interface TableData {
  id: number;
  name: string;
  age?: number;
  status?: number;
  address?: string;
  email?: string;
}

const flush = async () => {
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
};

const createTableData = (length = 3): TableData[] =>
  Array.from({ length }, (_, index) => ({
    id: index + 1,
    name: `用户${index + 1}`,
    age: 20 + index,
    status: index % 2,
    address: `地址${index + 1}`,
    email: `user${index + 1}@test.com`,
  }));

const baseProps = {
  autoHeight: false,
  minHeight: 400,
} as const;

const mountTable = (
  columns: FtEleVxeTableProps<TableData, any>["columns"],
  extra: Record<string, any> = {},
) =>
  mount(FtEleVxeTable, {
    props: {
      ...baseProps,
      columns,
      tableData: createTableData(2),
      initSearch: false,
      hidePagination: true,
      ...extra,
    } as any,
  });

describe("FtEleVxeTable", () => {
  it("渲染数据并通过 children 生成分组表头", async () => {
    const wrapper = mountTable([
      { field: "name", title: "姓名", width: 120 },
      {
        field: "_base",
        title: "基本信息",
        children: [
          { field: "address", title: "地址", width: 200 },
          { field: "status", title: "状态", width: 100 },
        ],
      },
    ]);

    await flush();

    expect(wrapper.text()).toContain("用户1");
    expect(wrapper.text()).toContain("地址1");

    // 分组父级跨 2 列
    const groupHeader = wrapper
      .findAll("th")
      .find(th => th.text().includes("基本信息"));
    expect(groupHeader?.attributes("colspan")).toBe("2");
  });

  it("分组父列不产生编辑渲染，叶子列的校验规则按列 field 收集", async () => {
    const wrapper = mountTable([
      {
        field: "_base",
        title: "基本信息",
        children: [
          {
            field: "address",
            title: "地址",
            width: 200,
            edit: {
              type: "input",
              rules: [{ required: true, content: "请输入地址" }],
            },
          },
        ],
      },
    ]);

    await flush();

    const grid = wrapper.findComponent({ name: "VxeGrid" });
    const columns = grid.props("columns") as any[];
    // 分组父列没有 editRender
    expect(columns[0].editRender).toBeUndefined();
    // 子列有 editRender
    expect(columns[0].children[0].editRender).toBeTruthy();
    // 校验规则从叶子列收集并扁平化
    expect((grid.props("editRules") as any).address).toEqual([
      { required: true, content: "请输入地址" },
    ]);
  });

  it("edit.field 与 column.field 不同时校验实际编辑字段", async () => {
    const data = [{ id: 1, name: "Bob", code: "" }];
    const wrapper = mount(FtEleVxeTable, {
      props: {
        ...baseProps,
        columns: [
          {
            field: "name",
            title: "姓名",
            width: 120,
            edit: {
              type: "input",
              field: "code",
              rules: [{ required: true, content: "请输入编码" }],
            },
          },
        ],
        tableData: data,
        initSearch: false,
        hidePagination: true,
      } as any,
      attachTo: document.body,
    });

    await flush();

    const grid = wrapper.findComponent({ name: "VxeGrid" });
    const editRules = grid.props("editRules") as any;
    // vxe 按列 field 查规则，键必须是 name 而非 code
    expect(editRules.name).toHaveLength(1);
    expect(editRules.code).toBeUndefined();

    const row = data[0];
    // 列字段有值、编辑字段为空 -> 校验失败（校验的是 edit.field）
    expect(await (grid.vm as any).validate(row)).toBeTruthy();

    // 列字段为空、编辑字段有值 -> 校验通过
    row.name = "";
    row.code = "ok";
    expect(await (grid.vm as any).validate(row)).toBeFalsy();

    wrapper.unmount();
  });

  it("自定义 pager 与 loading 插槽可以覆盖默认实现", async () => {
    const wrapper = mount(FtEleVxeTable, {
      props: {
        ...baseProps,
        columns: [{ field: "name", title: "姓名", width: 120 }],
        tableData: createTableData(2),
        initSearch: false,
        loading: true,
      } as any,
      slots: {
        pager: () => h("div", { class: "custom-pager" }, "自定义分页"),
        loading: () => h("div", { class: "custom-loading" }, "自定义加载"),
      },
    });

    await flush();

    expect(wrapper.find(".custom-pager").exists()).toBe(true);
    expect(wrapper.find(".custom-loading").exists()).toBe(true);
  });

  it("条件渲染动态添加的插槽可以透传", async () => {
    const Host = defineComponent({
      setup() {
        const show = ref(false);
        return { show };
      },
      render() {
        return h(
          FtEleVxeTable,
          {
            ...baseProps,
            columns: [{ field: "name", title: "姓名", width: 120 }],
            tableData: createTableData(2),
            initSearch: false,
            hidePagination: true,
          } as any,
          this.show
            ? { empty: () => h("div", { class: "dynamic-empty" }, "空") }
            : {},
        );
      },
    });

    const wrapper = mount(Host);
    await flush();

    expect(wrapper.find(".dynamic-empty").exists()).toBe(false);
    (wrapper.vm as any).show = true;
    await flush();
    expect(wrapper.find(".dynamic-empty").exists()).toBe(true);

    wrapper.unmount();
  });

  it("从非第一页刷新时只触发一次 refresh 搜索", async () => {
    const onSearch = vi.fn();
    const wrapper = mountTable([{ field: "name", title: "姓名", width: 120 }], {
      defaultPageSize: 10,
      total: 200,
      hidePagination: false,
      initSearch: false,
      onSearch,
    });

    await flush();

    const vm = wrapper.vm as any;
    // 先翻到第 3 页
    const page3 = wrapper
      .findAll(".el-pager li")
      .find(item => item.text() === "3");
    await page3!.trigger("click");
    await flush();
    onSearch.mockClear();

    await vm.refresh();
    await flush();

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith({ trigger: "refresh" });
    expect(vm.getPagination()).toEqual({ page: 1, pageSize: 10 });
  });

  it("搜索联动：init、getSearchInfo、refresh", async () => {
    const onSearch = vi.fn();
    const wrapper = mountTable(
      [
        { field: "name", title: "姓名", search: "input" },
        { field: "age", title: "年龄", search: "input-number" },
      ],
      { initSearch: true, onSearch, hidePagination: false },
    );

    await flush();
    expect(onSearch).toHaveBeenCalledWith({ trigger: "init" });
    expect(wrapper.findAll(".el-form-item").length).toBeGreaterThanOrEqual(2);

    const vm = wrapper.vm as any;
    expect(vm.getSearchInfo()).toEqual({ name: undefined, age: undefined });

    // 输入搜索条件后实例应能读到最新表单值（回归：模板 ref 名需与 setup 变量名一致）
    const input = wrapper.find("input");
    await input.setValue("张三");
    await flush();
    expect(vm.getSearchInfo()).toEqual({ name: "张三", age: undefined });

    // setFormData 同样依赖 searchRef 实例
    await vm.setFormData({ name: "李四", age: 30 });
    await flush();
    expect(vm.getSearchInfo()).toEqual({ name: "李四", age: 30 });

    onSearch.mockClear();
    await vm.refresh();
    expect(onSearch).toHaveBeenCalledWith({ trigger: "refresh" });
  });

  it("分页信息可通过实例方法读取", async () => {
    const wrapper = mountTable([{ field: "name", title: "姓名", width: 120 }], {
      defaultPageSize: 50,
      total: 200,
      hidePagination: false,
    });

    await flush();

    const vm = wrapper.vm as any;
    expect(vm.getPagination()).toEqual({ page: 1, pageSize: 50 });
  });

  it("默认开启工具栏，cache 存在时启用列配置持久化", async () => {
    const wrapper = mountTable([{ field: "name", title: "姓名", width: 120 }], {
      cache: "persist-test",
    });

    await flush();

    const grid = wrapper.findComponent({ name: "VxeGrid" });
    expect((grid.props("toolbarConfig") as any)?.custom).toBe(true);
    expect((grid.props("toolbarConfig") as any)?.zoom).toBe(true);
    expect(grid.props("id")).toBe("persist-test");
    expect((grid.props("customConfig") as any)?.storage).toBe(true);
    expect((grid.props("customConfig") as any)?.enabled).toBe(true);
  });

  it("没有 cache 时不启用列配置持久化", async () => {
    const wrapper = mountTable([{ field: "name", title: "姓名", width: 120 }]);

    await flush();

    const grid = wrapper.findComponent({ name: "VxeGrid" });
    expect((grid.props("customConfig") as any)?.enabled).toBe(false);
  });

  it("autoHeight 下表格容器保留 minHeight，高度不足时外层容器可滚动", async () => {
    const wrapper = mountTable([{ field: "name", title: "姓名", width: 120 }], {
      autoHeight: true,
      minHeight: 310,
    });

    await flush();

    const container = wrapper.element as HTMLElement;
    expect(container.style.height).toBe("100%");
    expect(container.style.overflowY).toBe("auto");

    const tableContainer = container.firstElementChild as HTMLElement;
    expect(tableContainer.style.minHeight).toBe("310px");
  });
});
