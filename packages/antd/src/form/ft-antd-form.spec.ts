import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { useFormPending } from "@ftjs/core";
import { message } from "ant-design-vue";
// 测试环境避免 register.tsx 与内置组件的循环依赖
vi.mock("./register", async () => {
  const { defineComponent } = await import("vue");
  return {
    formRenderMap: new Map(),
    registerForm: () => {},
    defineFormItem: (setup: any) =>
      defineComponent(setup, {
        props: { column: Object, isView: Boolean, unrefsProps: Object },
      }),
  };
});

import FtAntdForm from "./ft-antd-form.vue";
import type { FtAntdFormProps } from "./index";
import { formRenderMap } from "./register";
import Input from "./components/input";
import RangePicker from "./components/range-picker";

formRenderMap.set("input", Input);
formRenderMap.set("range-picker", RangePicker);

interface FormData {
  name?: string;
  range?: string[];
}

const flush = async () => {
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
};

const columns: FtAntdFormProps<FormData>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    rules: [{ required: true, message: "请输入姓名" }],
  },
];

let pendingApi: ReturnType<typeof useFormPending> | undefined;

const PendingChild = defineComponent({
  setup() {
    pendingApi = useFormPending();
    return () => h("div");
  },
});

describe("FtAntdForm", () => {
  it("submit() 与内置按钮一致：校验通过触发 onFinish，失败触发 onFinishFailed", async () => {
    const onFinish = vi.fn();
    const onFinishFailed = vi.fn();
    const onSubmit = vi.fn();
    const wrapper = mount(FtAntdForm, {
      props: {
        columns,
        formData: {},
        onSubmit,
        internalFormProps: { onFinish, onFinishFailed },
      },
    });
    await flush();
    const vm = wrapper.vm as any;

    // 必填为空 → 触发 onFinishFailed，onSubmit 不触发
    await vm.submit();
    await flush();
    expect(onFinishFailed).toHaveBeenCalledTimes(1);
    expect(onFinishFailed.mock.calls[0][0]).toMatchObject({
      errorFields: [expect.objectContaining({ name: ["name"] })],
    });
    expect(onFinish).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();

    // 填写后 → 触发 onFinish（internalFormProps.onFinish 覆盖默认 onSubmit）
    await wrapper.find("input").setValue("张三");
    await flush();
    await vm.submit();
    await flush();
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0][0]).toEqual({ name: "张三" });
  });

  it("submit() 等待异步 onSubmit 完成", async () => {
    const resolvers: Array<() => void> = [];
    const onSubmit = vi.fn(
      () =>
        new Promise<void>(resolve => {
          resolvers.push(resolve);
        }),
    );
    const wrapper = mount(FtAntdForm, {
      props: { columns, formData: {}, onSubmit },
    });
    await flush();
    await wrapper.find("input").setValue("张三");
    await flush();

    let finished = false;
    const submitPromise = (wrapper.vm as any).submit().then(() => {
      finished = true;
    });
    await flush();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(finished).toBe(false);

    resolvers[0]();
    await submitPromise;
    expect(finished).toBe(true);
  });

  it("onFinish 抛出的业务异常不会被误判为校验失败", async () => {
    const onFinish = vi.fn(async () => {
      throw new Error("提交请求失败");
    });
    const onFinishFailed = vi.fn();
    const wrapper = mount(FtAntdForm, {
      props: {
        columns,
        formData: {},
        internalFormProps: { onFinish, onFinishFailed },
      },
    });
    await flush();
    await wrapper.find("input").setValue("张三");
    await flush();

    await expect((wrapper.vm as any).submit()).rejects.toThrow("提交请求失败");
    expect(onFinishFailed).not.toHaveBeenCalled();
  });

  it("submit() 未覆盖 onFinish 时调用 ftjs onSubmit，pending 时阻止", async () => {
    const onSubmit = vi.fn();
    const warningSpy = vi
      .spyOn(message, "warning")
      .mockImplementation(() => ({}) as any);
    const wrapper = mount(FtAntdForm, {
      props: { columns, formData: {}, onSubmit },
      slots: { footer: () => h(PendingChild) },
    });
    await flush();
    const vm = wrapper.vm as any;

    await wrapper.find("input").setValue("张三");
    await flush();

    const endPending = pendingApi!.beginPending();
    expect(await vm.validate()).toBe("pending");
    await vm.submit();
    await flush();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(warningSpy).toHaveBeenCalledWith(
      "有操作正在进行，请等待完成后再提交",
    );

    endPending();
    await vm.submit();
    await flush();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: "张三" });
    warningSpy.mockRestore();
  });

  it("列级 class 应用到表单项根节点，编辑态与查看态均生效", async () => {
    const expanded = ref(false);
    const columns: FtAntdFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "张三",
        class: () => ["name-item", { expanded: expanded.value }],
        props: { class: "name-input" } as any,
      },
    ];
    const wrapper = mount(FtAntdForm, {
      props: { columns, formData: {} },
    });
    await flush();

    const item = wrapper.get(".ant-form-item");
    expect(item.classes()).toContain("name-item");
    expect(item.classes()).not.toContain("expanded");
    expect(item.classes()).not.toContain("name-input");
    const input = wrapper.get(".name-input");
    expect(input.classes()).not.toContain("name-item");

    expanded.value = true;
    await nextTick();
    expect(item.classes()).toContain("expanded");

    await wrapper.setProps({ isView: true });
    await flush();
    const viewItem = wrapper.get(".ant-form-item");
    expect(viewItem.classes()).toContain("name-item");
    expect(viewItem.classes()).toContain("expanded");
    expect(wrapper.find(".name-input").exists()).toBe(false);
    expect(wrapper.text()).toContain("张三");
  });

  it("range-picker 查看态空值显示占位符", async () => {
    const rangeColumns: FtAntdFormProps<FormData>["columns"] = [
      { field: "range", title: "日期范围", type: "range-picker" },
    ];
    const wrapper = mount(FtAntdForm, {
      props: { columns: rangeColumns, formData: {}, isView: true },
    });
    await flush();
    expect(wrapper.text()).toContain("-");
  });
});
