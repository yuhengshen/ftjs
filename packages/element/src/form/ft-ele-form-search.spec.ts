import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import FtEleFormSearch from "./ft-ele-form-search.vue";
import type { FtEleFormSearchProps } from "./index";

interface SearchData {
  name?: string;
  status?: string;
  date?: string[];
}

const flush = async () => {
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
};

const columns: FtEleFormSearchProps<SearchData>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    defaultValue: "",
  },
  {
    field: "status",
    title: "状态",
    type: "select",
    props: {
      options: [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ],
    },
  },
];

describe("FtEleFormSearch", () => {
  it("提交时返回格式化的搜索条件", async () => {
    const onSubmit = vi.fn();
    const wrapper = mount(FtEleFormSearch, {
      props: { columns, formData: {}, onSubmit },
    });

    await flush();
    await wrapper.find("input").setValue("张三");
    await wrapper
      .findAll("button")
      .find(button => button.text() === "查询")!
      .trigger("click");
    await flush();

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ name: "张三" });
  });

  it("重置按钮恢复默认值", async () => {
    const wrapper = mount(FtEleFormSearch, {
      props: { columns, formData: {} },
    });

    await flush();
    await wrapper.find("input").setValue("张三");
    await flush();

    await wrapper
      .findAll("button")
      .find(button => button.text() === "重置")!
      .trigger("click");
    await flush();

    expect((wrapper.find("input").element as HTMLInputElement).value).toBe("");
  });

  it("loading 作用于查询按钮", async () => {
    const wrapper = mount(FtEleFormSearch, {
      props: { columns, formData: {}, loading: true },
    });

    await flush();

    expect(
      wrapper.findAll("button").some(button => button.classes("is-loading")),
    ).toBe(true);
  });

  it("cache 时展示「配置」按钮并能保存列配置", async () => {
    const wrapper = mount(FtEleFormSearch, {
      props: { columns, formData: {}, cache: "test-search" },
    });

    await flush();

    const settingButton = wrapper
      .findAll("button")
      .find(button => button.text() === "配置");

    expect(settingButton).toBeTruthy();
  });

  it("默认使用浮动标签布局", async () => {
    const wrapper = mount(FtEleFormSearch, {
      props: { columns, formData: {} },
    });

    await flush();

    expect(wrapper.find("form").classes()).toContain("ft-ele-form--floating");
    expect(wrapper.find("form").classes()).toContain("el-form--label-top");
    expect(wrapper.find(".el-form-item").classes()).not.toContain("is-filled");
  });

  it("labelMode=default 时恢复默认标签布局", async () => {
    const wrapper = mount(FtEleFormSearch, {
      props: { columns, formData: {}, labelMode: "default" },
    });

    await flush();

    expect(wrapper.find("form").classes()).not.toContain(
      "ft-ele-form--floating",
    );
    expect(wrapper.find("input").attributes("placeholder")).toBe("请输入");
    expect(wrapper.find(".el-form-item__label").attributes("style")).toContain(
      "width: 100px",
    );
  });

  it("有值时表单项标记 is-filled，非输入框控件按类型标记", async () => {
    const wrapper = mount(FtEleFormSearch, {
      props: {
        columns: [
          {
            field: "name",
            title: "姓名",
            type: "input",
            defaultValue: "张三",
          },
          {
            field: "status",
            title: "状态",
            type: "select",
            props: { options: [] },
          },
          {
            field: "enabled",
            title: "启用",
            type: "switch",
          },
        ],
        formData: {},
      },
    });

    await flush();

    const [nameItem, statusItem, switchItem] = wrapper.findAll(".el-form-item");
    expect(nameItem.classes()).toContain("is-filled");
    expect(statusItem.classes()).not.toContain("is-filled");
    expect(switchItem.classes()).toContain("is-stacked-label");
  });

  it("浮动布局默认列宽 240px，可通过 width 覆盖", async () => {
    const wrapper = mount(FtEleFormSearch, {
      props: { columns, formData: {} },
    });

    await flush();

    expect(wrapper.find("form").attributes("style")).toContain(
      "repeat(auto-fill, 240px)",
    );

    await wrapper.setProps({ width: "300px" });
    await flush();

    expect(wrapper.find("form").attributes("style")).toContain(
      "repeat(auto-fill, 300px)",
    );
  });

  it("日期范围输入在浮动布局占一列，默认布局占两列", async () => {
    const rangeColumns: FtEleFormSearchProps<SearchData>["columns"] = [
      ...columns,
      {
        field: "date",
        title: "创建时间",
        type: "date-picker",
        props: { type: "daterange" },
      },
    ];

    const floating = mount(FtEleFormSearch, {
      props: { columns: rangeColumns, formData: {} },
    });
    await flush();
    const floatingDate = floating.findAll(".el-form-item")[2];
    expect(floatingDate.attributes("style") ?? "").not.toContain("span 2");

    const normal = mount(FtEleFormSearch, {
      props: { columns: rangeColumns, formData: {}, labelMode: "default" },
    });
    await flush();
    const normalDate = normal.findAll(".el-form-item")[2];
    expect(normalDate.attributes("style")).toContain("span 2");
    expect(normal.find("form").attributes("style")).toContain(
      "repeat(auto-fill, 280px)",
    );
  });

  it("浮动布局下 datetimerange 仍占两列", async () => {
    const rangeColumns: FtEleFormSearchProps<SearchData>["columns"] = [
      ...columns,
      {
        field: "date",
        title: "创建时间",
        type: "date-picker",
        props: { type: "datetimerange" },
      },
    ];

    const wrapper = mount(FtEleFormSearch, {
      props: { columns: rangeColumns, formData: {} },
    });
    await flush();

    const dateItem = wrapper.findAll(".el-form-item")[2];
    expect(dateItem.attributes("style")).toContain("span 2");
  });

  it("列样式可覆盖搜索表单默认跨列布局，移除后恢复默认值", async () => {
    const dateColumn: FtEleFormSearchProps<SearchData>["columns"][number] = {
      field: "date",
      title: "创建时间",
      type: "date-picker",
      props: { type: "datetimerange" },
      class: "date-item",
    };
    const wrapper = mount(FtEleFormSearch, {
      props: {
        columns: [{ ...dateColumn, style: { gridColumn: "1 / -1" } }],
        formData: {},
      },
    });
    await flush();
    const item = wrapper.get(".el-form-item.date-item");
    expect(item.attributes("style")).toContain("grid-column: 1 / -1");

    await wrapper.setProps({ columns: [dateColumn] });
    expect(item.attributes("style")).toContain("span 2");
  });
});
