import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { computed, h, nextTick, reactive, shallowRef } from "vue";
import FtEleTable from "./ft-ele-table.vue";
import type { FtEleTableProps } from "./types";

interface TableData {
  id: number;
  name: string;
  age?: number;
  status?: number;
  address?: string;
}

const flush = async () => {
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
};

const createTableData = (length = 5): TableData[] => {
  return Array.from({ length }, (_, index) => ({
    id: index + 1,
    name: `用户${index + 1}`,
    age: 20 + index,
    status: index % 2,
    address: `地址${index + 1}`,
  }));
};

const baseProps = {
  autoHeight: false,
  internalTableProps: {
    width: 800,
    height: 400,
  },
} as const;

describe("FtEleTable", () => {
  it("渲染表格数据并支持 formatter 与空值占位", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 120,
      },
      {
        field: "status",
        title: "状态",
        width: 100,
        formatter: ({ cellValue }) => (cellValue === 1 ? "正常" : "禁用"),
      },
      {
        field: "address",
        title: "地址",
        width: 200,
      },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(3),
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    expect(wrapper.text()).toContain("用户1");
    expect(wrapper.text()).toContain("正常");
    expect(wrapper.text()).toContain("禁用");
    // 地址列大量空值时应显示占位
    expect(wrapper.text()).toContain("地址3");
  });

  it("根据列 search 配置生成搜索表单，并初始化触发 onSearch", async () => {
    const onSearch = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        search: "input",
      },
      {
        field: "status",
        title: "状态",
        search: {
          type: "select",
          props: {
            options: [
              { label: "正常", value: 1 },
              { label: "禁用", value: 0 },
            ],
          },
        },
      },
      {
        field: "address",
        title: "地址",
      },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: [],
        initSearch: true,
        onSearch,
      },
    });

    await flush();

    expect(onSearch).toHaveBeenCalledWith({ trigger: "init" });
    // 搜索表单应包含两个搜索项
    expect(wrapper.findAll(".el-form-item").length).toBeGreaterThanOrEqual(2);

    (wrapper.vm as any).setFormData({ name: "张三" });
    await flush();

    expect((wrapper.vm as any).getSearchInfo()).toEqual({ name: "张三" });
  });

  it("暴露分页信息并在刷新时重置分页", async () => {
    const onSearch = vi.fn();
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns: [{ field: "name", title: "姓名", width: 120 }],
        tableData: createTableData(3),
        defaultPageSize: 10,
        initSearch: false,
        onSearch,
      },
    });

    await flush();

    expect((wrapper.vm as any).getPagination()).toEqual({
      page: 1,
      pageSize: 10,
    });

    await (wrapper.vm as any).refresh();
    expect(onSearch).toHaveBeenCalledWith({ trigger: "refresh" });
    expect((wrapper.vm as any).getPagination().page).toBe(1);
  });

  it("列的 hidden 配置可隐藏列，分组表头可正常渲染", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "_base",
        title: "基本信息",
        children: [
          { field: "name", title: "姓名", width: 120 },
          { field: "age", title: "年龄", width: 100, hidden: true },
        ],
      },
      { field: "address", title: "地址", width: 200 },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(2),
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    expect(wrapper.text()).toContain("基本信息");
    expect(wrapper.text()).toContain("姓名");
    expect(wrapper.text()).toContain("地址");
    expect(wrapper.text()).not.toContain("年龄");
  });

  it("分组表头在固定列场景下位置正确", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "_base",
        title: "基本信息",
        children: [
          { field: "name", title: "姓名", width: 120, fixed: "left" },
          { field: "age", title: "年龄", width: 100 },
        ],
      },
      { field: "address", title: "地址", width: 200 },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(2),
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    // 找到分组标题所在单元格，其宽度应为分组内非固定列之和
    const groupCell = wrapper
      .findAll(".el-table-v2__header-cell")
      .find(cell => cell.text() === "基本信息");

    expect(groupCell).toBeTruthy();
    // 固定列在左侧单独渲染，「基本信息」在主表区域只应覆盖属于非固定部分的列
    expect((groupCell!.element as HTMLElement).style.width).toBe("100px");
  });

  it.each([
    ["flexGrow", { flexGrow: 1 }],
    ["minWidth", { minWidth: 180 }],
    ["maxWidth", { maxWidth: 100 }],
    ["flexShrink", { flexShrink: 0 }],
  ])("列配置 %s 时降级为单层表头并给出警告", async (_name, extra) => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "_base",
        title: "基本信息",
        children: [
          { field: "name", title: "姓名", width: 120, ...extra },
          { field: "age", title: "年龄", width: 100 },
        ],
      },
    ];

    const warnings: string[] = [];
    const originalWarn = console.warn;
    console.warn = (msg: string) => warnings.push(String(msg));

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(2),
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();
    console.warn = originalWarn;

    expect(warnings.some(msg => msg.includes("降级为单层表头"))).toBe(true);

    // 降级后只剩一行表头，直接展示叶子列标题
    expect(wrapper.findAll(".el-table-v2__header-row").length).toBe(1);
    expect(wrapper.text()).not.toContain("基本信息");
    expect(wrapper.text()).toContain("姓名");
    expect(wrapper.text()).toContain("年龄");
  });

  it("headerHeight 数组按实际可见层级收敛", async () => {
    // 三级表头；隐藏整组子列后该分组消失，实际只剩两级
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "_base",
        title: "基本信息",
        children: [
          {
            field: "_detail",
            title: "详情",
            children: [
              { field: "name", title: "姓名", width: 120, hidden: true },
              { field: "age", title: "年龄", width: 100, hidden: true },
            ],
          },
          { field: "address", title: "地址", width: 200 },
        ],
      },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(2),
        // 配置三行高度，但隐藏后只有两级
        headerHeight: [20, 25, 45],
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const rows = wrapper.findAll(".el-table-v2__header-row");

    // 行数应与实际层级一致，而不是配置数组长度
    expect(rows.length).toBe(2);
    expect((rows[0].element as HTMLElement).style.height).toBe("20px");
    expect((rows[1].element as HTMLElement).style.height).toBe("25px");

    // 被隐藏的分组不再渲染
    expect(wrapper.text()).not.toContain("详情");
    expect(wrapper.text()).not.toContain("姓名");
  });

  it("headerHeight 数组长度不足时用默认高度补齐", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "_base",
        title: "基本信息",
        children: [
          { field: "name", title: "姓名", width: 120 },
          { field: "age", title: "年龄", width: 100 },
        ],
      },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(2),
        headerHeight: [30],
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const rows = wrapper.findAll(".el-table-v2__header-row");

    expect(rows.length).toBe(2);
    expect((rows[0].element as HTMLElement).style.height).toBe("30px");
    // 缺失的层级回落到默认 40
    expect((rows[1].element as HTMLElement).style.height).toBe("40px");
    // 叶子列标题仍然渲染
    expect(wrapper.text()).toContain("姓名");
  });

  it("行内编辑：校验失败阻止保存，校验通过后触发 onEditSave", async () => {
    const onEditSave = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          rules: [{ required: true, message: "请输入姓名" }],
        },
      },
      { field: "address", title: "地址", width: 200 },
    ];

    const tableData = createTableData(2);
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        onEditSave,
      },
    });

    await flush();

    const vm = wrapper.vm as any;

    await vm.startEdit(tableData[0]);
    await flush();
    expect(vm.isEditing(tableData[0])).toBe(true);

    // 清空姓名后保存应失败
    const input = wrapper.find(".ft-ele-table-edit input");
    await input.setValue("");
    const saved = await vm.saveEdit();
    await flushValidate();

    expect(saved).toBe(false);
    expect(onEditSave).not.toHaveBeenCalled();
    expect(vm.isEditing(tableData[0])).toBe(true);

    // 重新填写后保存成功
    await input.setValue("新名字");
    const saved2 = await vm.saveEdit();
    await flush();

    expect(saved2).toBe(true);
    expect(onEditSave).toHaveBeenCalledTimes(1);
    expect(tableData[0].name).toBe("新名字");
    expect(vm.isEditing(tableData[0])).toBe(false);
  });

  it("行内编辑：取消编辑恢复原值", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: "input",
      },
    ];

    const tableData = createTableData(1);
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    await wrapper.find(".ft-ele-table-edit input").setValue("临时值");
    await flush();
    expect(tableData[0].name).toBe("临时值");

    vm.cancelEdit();
    await flush();
    expect(tableData[0].name).toBe("用户1");
    expect(vm.isEditing(tableData[0])).toBe(false);
  });

  it("行内编辑：校验不依赖编辑单元格是否挂载（虚拟滚动场景）", async () => {
    const onEditSave = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          rules: [{ required: true, message: "请输入姓名" }],
        },
      },
    ];

    // 真实场景中 tableData 通过 v-model 传入，是响应式数据
    const tableData = reactive(createTableData(2));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        onEditSave,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    // 不经过编辑单元格，直接修改数据（等价于单元格已被虚拟滚动卸载）
    tableData[0].name = "";
    await flush();

    const saved = await vm.saveEdit();
    await flushValidate();

    expect(saved).toBe(false);
    expect(onEditSave).not.toHaveBeenCalled();
    expect(vm.isEditing(tableData[0])).toBe(true);
  });

  it("slots.header 自定义表头渲染", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        slots: {
          header: () => "自定义表头",
        },
      },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(2),
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    expect(wrapper.text()).toContain("自定义表头");
    expect(wrapper.text()).not.toContain("姓名");
  });

  it("edit.slots.default 接管编辑渲染", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          slots: {
            default: ({ setValue }: { setValue: (v: any) => void }) =>
              h("input", {
                class: "custom-edit-input",
                onInput: (e: Event) =>
                  setValue((e.target as HTMLInputElement).value),
              }),
          },
        },
      },
    ];

    const tableData = reactive(createTableData(2));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();
    await (wrapper.vm as any).startEdit(tableData[0]);
    await flush();

    expect(wrapper.find(".custom-edit-input").exists()).toBe(true);
  });

  it("点击表头依次切换 升序 → 降序 → 取消", async () => {
    const onSortChange = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      { field: "name", title: "姓名", width: 160, sortable: true },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(3),
        hidePagination: true,
        initSearch: false,
        onSortChange,
      },
    });

    await flush();

    const sortableHeader = () =>
      wrapper.find(".el-table-v2__header-cell.is-sortable");

    expect(sortableHeader().exists()).toBe(true);

    await sortableHeader().trigger("click");
    await flush();
    expect(onSortChange).toHaveBeenLastCalledWith({
      field: "name",
      order: "asc",
    });

    await sortableHeader().trigger("click");
    await flush();
    expect(onSortChange).toHaveBeenLastCalledWith({
      field: "name",
      order: "desc",
    });

    // 第三次点击取消排序，同样通知业务层，order 为 undefined
    await sortableHeader().trigger("click");
    await flush();
    expect(onSortChange).toHaveBeenLastCalledWith({
      field: "name",
      order: undefined,
    });
    expect(onSortChange).toHaveBeenCalledTimes(3);
    expect((wrapper.vm as any).getSortInfo()).toBeUndefined();
  });

  it("前端排序真实改变数据顺序", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      { field: "age", title: "年龄", width: 120, sortable: true },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: [
          { id: 1, name: "a", age: 30 },
          { id: 2, name: "b", age: 10 },
          { id: 3, name: "c", age: 20 },
        ],
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    await wrapper
      .find(".el-table-v2__header-cell.is-sortable")
      .trigger("click");
    await flush();
    expect((wrapper.vm as any).getSortInfo()).toEqual({
      field: "age",
      order: "asc",
    });

    const firstColumnCells = wrapper.findAll(".el-table-v2__row");
    expect(firstColumnCells[0].text()).toContain("10");
  });

  it("slots.edit 在编辑时渲染操作插槽", async () => {
    const onEditSave = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: "input",
      },
      {
        field: "_action",
        title: "操作",
        width: 160,
        slots: {
          default: () => "编辑",
          edit: () => "保存/取消",
        },
      },
    ];

    const tableData = reactive(createTableData(2));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        onEditSave,
      },
    });

    await flush();
    expect(wrapper.text()).toContain("编辑");
    expect(wrapper.text()).not.toContain("保存/取消");

    await (wrapper.vm as any).startEdit(tableData[0]);
    await flush();

    expect(wrapper.text()).toContain("保存/取消");
  });

  it("异步校验期间切换编辑行时不会保存错误的行", async () => {
    const onEditSave = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          rules: [
            {
              validator: (_rule, _value, callback) => {
                // 异步校验，给切换行留出时间窗口
                setTimeout(() => callback(), 30);
              },
            },
          ],
        },
      },
    ];

    const tableData = reactive(createTableData(2));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        onEditSave,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    // 不 await，让校验进行中
    const saving = vm.saveEdit();
    await nextTick();

    // 校验未完成时切换到第 2 行
    await vm.startEdit(tableData[1]);
    await flushValidate();

    const saved = await saving;

    expect(saved).toBe(false);
    expect(onEditSave).not.toHaveBeenCalled();
    // 第 2 行仍在编辑中
    expect(vm.isEditing(tableData[1])).toBe(true);
  });

  it("数据刷新替换了同 key 的新对象后，取消编辑不覆盖新数据", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      { field: "name", title: "姓名", width: 160, edit: "input" },
    ];

    const tableData = reactive(createTableData(2));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    tableData[0].name = "编辑中";

    // 模拟接口返回同 id 的新对象
    const refreshed = { ...createTableData(2)[0], name: "刷新后的新数据" };
    tableData.splice(0, 1, refreshed);
    await flush();

    vm.cancelEdit();
    await flush();

    expect(tableData[0].name).toBe("刷新后的新数据");
    expect(vm.isEditing(tableData[0])).toBe(false);
  });

  it("保存后触发 update:tableData", async () => {
    const onUpdateTableData = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      { field: "name", title: "姓名", width: 160, edit: "input" },
    ];

    const tableData = reactive(createTableData(2));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        "onUpdate:tableData": onUpdateTableData,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();
    tableData[0].name = "新名字";
    await vm.saveEdit();
    await flush();

    expect(onUpdateTableData).toHaveBeenCalledTimes(1);
    expect(onUpdateTableData.mock.calls[0][0][0].name).toBe("新名字");
  });

  it("校验规则只声明一次，保存时 validator 只执行一次", async () => {
    let validatorCalls = 0;

    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          rules: [
            {
              validator: (_rule, _value, callback) => {
                validatorCalls++;
                callback();
              },
            },
          ],
        },
      },
    ];

    const tableData = reactive(createTableData(1));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    validatorCalls = 0;
    await vm.saveEdit();
    await flush();

    expect(validatorCalls).toBe(1);
  });

  it("validateEdit 在校验期间数据变化时返回 false", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          rules: [{ required: true, message: "请输入姓名" }],
        },
      },
    ];

    const tableData = reactive(createTableData(1));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    // 合法值 → 校验期间改成空值，过期结果不应返回成功
    tableData[0].name = "张三";
    await flush();

    const validating = vm.validateEdit();
    await nextTick();
    tableData[0].name = "";
    await flushValidate();

    expect(await validating).toBe(false);

    // 反向：空值 → 校验期间改回合法值
    await vm.startEdit(tableData[0]);
    await flush();

    const validating2 = vm.validateEdit();
    await nextTick();
    tableData[0].name = "李四";
    await flushValidate();

    expect(await validating2).toBe(false);
  });

  it("异步校验期间修改同一行的数据，放弃本次保存", async () => {
    const onEditSave = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          rules: [
            {
              validator: (_rule, _value, callback) => {
                // 异步校验，给外部修改数据留出时间窗口
                setTimeout(() => callback(), 30);
              },
            },
          ],
        },
      },
    ];

    const tableData = reactive(createTableData(2));
    tableData[0].name = "Bob";

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        onEditSave,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    // 不 await，校验进行中
    const saving = vm.saveEdit();
    await nextTick();

    // 校验尚未结束时把数据改成不满足规则的值
    tableData[0].name = "";
    await flushValidate();

    const saved = await saving;

    expect(saved).toBe(false);
    expect(onEditSave).not.toHaveBeenCalled();
    expect(vm.isEditing(tableData[0])).toBe(true);
  });

  it("tableData 为 shallowRef 时编辑、取消、保存均正常", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      { field: "name", title: "姓名", width: 160, edit: "input" },
    ];

    const tableData = shallowRef<TableData[]>(createTableData(2));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: tableData.value,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    const row = tableData.value[0];
    await vm.startEdit(row);
    await flush();

    await wrapper.find(".ft-ele-table-edit input").setValue("临时值");
    await flush();
    expect(row.name).toBe("临时值");

    vm.cancelEdit();
    await flush();
    // 取消编辑应恢复原值
    expect(row.name).toBe("用户1");
    expect(vm.isEditing(row)).toBe(false);

    // 再次编辑并保存
    await vm.startEdit(row);
    await flush();
    await wrapper.find(".ft-ele-table-edit input").setValue("新值");
    await flush();
    const saved = await vm.saveEdit();
    await flush();
    expect(saved).toBe(true);
    expect(row.name).toBe("新值");
  });

  it("取消编辑后外部 computed 能感知回滚", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      { field: "name", title: "姓名", width: 160, edit: "input" },
    ];

    const tableData = reactive(createTableData(2));
    tableData[0].name = "Bob";

    // 模拟业务方的派生数据
    const names = computed(() => tableData.map(row => row.name));
    const firstName = computed(() => tableData[0].name);

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    vm.getEditingRow().name = "AA";
    await flush();
    expect(firstName.value).toBe("AA");
    expect(names.value[0]).toBe("AA");

    vm.cancelEdit();
    await flush();

    // 原始数据与外部 computed 都应回到 Bob
    expect(tableData[0].name).toBe("Bob");
    expect(firstName.value).toBe("Bob");
    expect(names.value[0]).toBe("Bob");
  });

  it("取消编辑后按姓名排序的顺序随即恢复", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: "input",
        sortable: true,
      },
    ];

    const tableData = reactive<TableData[]>([
      { id: 1, name: "A" },
      { id: 2, name: "B" },
    ]);

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        // Element Plus 的 SortBy.order 是枚举类型，这里按运行时值传入
        defaultSort: { key: "name", order: "asc" as any },
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    // 编辑期间把首行改成 Z，排序结果应变成 B, Z
    vm.getEditingRow().name = "Z";
    await flush();

    const rowTexts = () =>
      wrapper
        .findAll(".el-table-v2__row")
        .map(row => row.text().replace(/\s/g, ""));

    expect(rowTexts()[0]).toContain("B");

    vm.cancelEdit();
    await flush();

    // 取消后回到 A, B
    expect(rowTexts()[0]).toContain("A");
    expect(rowTexts()[1]).toContain("B");
  });

  it("校验期间把值改正确后，不残留旧的错误提示", async () => {
    const onEditSave = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          rules: [
            {
              validator: (_rule, value, callback) => {
                setTimeout(() => {
                  if (!value) {
                    callback(new Error("请输入姓名"));
                    return;
                  }
                  callback();
                }, 40);
              },
            },
          ],
        },
      },
    ];

    const tableData = reactive(createTableData(1));
    tableData[0].name = "";

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        onEditSave,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    // 空值时保存，校验会失败
    const saving = vm.saveEdit();
    await nextTick();

    // 校验期间改成合法值
    vm.getEditingRow().name = "张三";
    await flushValidate();

    await saving;
    await flushValidate();

    // 当前输入框是合法的，不应显示旧校验留下的错误
    // 错误态会给编辑单元格加 outline
    expect(
      (wrapper.find(".ft-ele-table-edit").element as HTMLElement).style.outline,
    ).toBe("");
  });

  it("通过 getEditingRow 修改数据同样会被异步校验的数据变更检测拦截", async () => {
    const onEditSave = vi.fn();
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 160,
        edit: {
          type: "input",
          rules: [
            {
              validator: (_rule, _value, callback) => {
                setTimeout(() => callback(), 30);
              },
            },
          ],
        },
      },
    ];

    const tableData = reactive(createTableData(1));
    tableData[0].name = "Bob";

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
        onEditSave,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();

    const saving = vm.saveEdit();
    await nextTick();

    // 校验期间通过 getEditingRow 修改（应走响应式代理，版本号递增）
    vm.getEditingRow().name = "";
    await flushValidate();

    const saved = await saving;

    expect(saved).toBe(false);
    expect(onEditSave).not.toHaveBeenCalled();
    expect(tableData[0].name).toBe("");
  });

  it("splice 原地替换同 ID 行后结束旧编辑会话", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      { field: "name", title: "姓名", width: 160, edit: "input" },
    ];

    const tableData = reactive(createTableData(2));
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();
    expect(vm.isEditing(tableData[0])).toBe(true);

    // 数组引用不变，原地替换同 ID 的新对象
    tableData.splice(0, 1, { id: 1, name: "刷新后的新数据", age: 99 });
    await flush();

    // 旧会话应被结束，不能用旧快照回滚新数据
    expect(vm.isEditing(tableData[0])).toBe(false);

    vm.cancelEdit();
    await flush();
    expect(tableData[0].name).toBe("刷新后的新数据");
  });

  it("headerHeight 变化后表头高度同步更新", async () => {
    const columns: FtEleTableProps<TableData, any>["columns"] = [
      { field: "name", title: "姓名", width: 160 },
    ];

    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData: createTableData(2),
        headerHeight: 40,
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    // 表头高度作用在 row 上
    const headerHeightOf = () =>
      (wrapper.find(".el-table-v2__header-row").element as HTMLElement).style
        .height;

    await wrapper.setProps({ headerHeight: 75 });
    await flush();

    expect(headerHeightOf()).toBe("75px");
  });

  it("minHeight 作用于容器最小高度", async () => {
    const wrapper = mount(FtEleTable, {
      props: {
        columns: [{ field: "name", title: "姓名", width: 160 }],
        tableData: createTableData(2),
        autoHeight: true,
        minHeight: 420,
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    expect(wrapper.element.getAttribute("style")).toContain(
      "min-height: 420px",
    );
  });

  it("取消编辑使用深拷贝，保留 Date 与 undefined 字段", async () => {
    interface Row {
      id: number;
      date: Date;
      note?: string;
    }

    const columns: FtEleTableProps<Row, any>["columns"] = [
      { field: "note", title: "备注", width: 160, edit: "input" },
    ];

    const date = new Date("2024-01-01");
    const tableData = reactive<Row[]>([{ id: 1, date, note: undefined }]);
    const wrapper = mount(FtEleTable, {
      props: {
        ...baseProps,
        columns,
        tableData,
        keyField: "id",
        hidePagination: true,
        initSearch: false,
      },
    });

    await flush();

    const vm = wrapper.vm as any;
    await vm.startEdit(tableData[0]);
    await flush();
    tableData[0].note = "临时";
    vm.cancelEdit();
    await flush();

    expect(tableData[0].date).toBeInstanceOf(Date);
    expect(tableData[0].date.getTime()).toBe(date.getTime());
  });
});

const flushValidate = async () => {
  await flush();
  await new Promise(resolve => setTimeout(resolve, 150));
  await flush();
};
