import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { useFormPending } from "@ftjs/core";
import { MessagePlugin } from "tdesign-vue-next";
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

import FtTdForm from "./ft-td-form.vue";
import type { FtTdFormProps } from "./index";
import { formRenderMap } from "./register";
import Input from "./components/input";

formRenderMap.set("input", Input);

interface FormData {
  name?: string;
}

const flush = async () => {
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
};

const columns: FtTdFormProps<FormData>["columns"] = [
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

describe("FtTdForm", () => {
  it("submit() 与内置按钮一致：校验通过触发 onSubmit，失败不触发", async () => {
    const onSubmit = vi.fn();
    const wrapper = mount(FtTdForm, {
      props: { columns, formData: {}, onSubmit },
    });
    await flush();
    const vm = wrapper.vm as any;

    await vm.submit();
    await flush();
    expect(onSubmit).not.toHaveBeenCalled();

    await wrapper.find("input").setValue("张三");
    await flush();
    await vm.submit();
    await flush();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: "张三" });
  });

  it("submit() 尊重 internalFormProps.onSubmit 覆盖并携带校验上下文", async () => {
    const internalSubmit = vi.fn();
    const onSubmit = vi.fn();
    const wrapper = mount(FtTdForm, {
      props: {
        columns,
        formData: {},
        onSubmit,
        internalFormProps: { onSubmit: internalSubmit },
      },
    });
    await flush();
    const vm = wrapper.vm as any;

    await wrapper.find("input").setValue("张三");
    await flush();
    await vm.submit();
    await flush();

    expect(internalSubmit).toHaveBeenCalledTimes(1);
    expect(internalSubmit.mock.calls[0][0]).toMatchObject({
      firstError: "",
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("校验失败且错误消息为空时 submit() 仍阻止提交", async () => {
    const onSubmit = vi.fn();
    const emptyMessageColumns: FtTdFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        rules: [{ validator: () => ({ result: false, message: "" }) }],
      },
    ];
    const wrapper = mount(FtTdForm, {
      props: { columns: emptyMessageColumns, formData: {}, onSubmit },
    });
    await flush();
    await wrapper.find("input").setValue("张三");
    await flush();

    expect(await (wrapper.vm as any).validate()).toBe("invalid");
    await (wrapper.vm as any).submit();
    await flush();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submit() 等待异步 onSubmit 完成", async () => {
    const resolvers: Array<() => void> = [];
    const onSubmit = vi.fn(
      () =>
        new Promise<void>(resolve => {
          resolvers.push(resolve);
        }),
    );
    const wrapper = mount(FtTdForm, {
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

  it("pending 时 submit() 被拦截并提示", async () => {
    const onSubmit = vi.fn();
    const warningSpy = vi
      .spyOn(MessagePlugin, "warning")
      .mockImplementation(() => Promise.resolve() as any);
    const wrapper = mount(FtTdForm, {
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
    warningSpy.mockRestore();
  });

  it("列级 class 应用到表单项根节点，编辑态与查看态均生效", async () => {
    const expanded = ref(false);
    const columns: FtTdFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "张三",
        class: () => ["name-item", { expanded: expanded.value }],
        props: { class: "name-input" } as any,
      },
    ];
    const wrapper = mount(FtTdForm, {
      props: { columns, formData: {} },
    });
    await flush();

    const item = wrapper.get(".t-form__item");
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
    const viewItem = wrapper.get(".t-form__item");
    expect(viewItem.classes()).toContain("name-item");
    expect(viewItem.classes()).toContain("expanded");
    expect(wrapper.find(".name-input").exists()).toBe(false);
    expect(wrapper.text()).toContain("张三");
  });
});
