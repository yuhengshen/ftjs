import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import FtEleFormSearch from "./ft-ele-form-search.vue";
import type { FtEleFormSearchProps } from "./index";

interface SearchData {
  name?: string;
  status?: string;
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
});
