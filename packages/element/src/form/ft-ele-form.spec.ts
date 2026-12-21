import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { useFormPending } from "@ftjs/core";
import { ElMessage } from "element-plus";
import FtEleForm from "./ft-ele-form.vue";
import type { FtEleFormProps } from "./index";

interface FormData {
  name?: string;
  age?: number;
}

const flush = async () => {
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
};

/**
 * Element Plus 的校验文案展示使用了 100ms 的防抖，需要额外等待
 */
const flushValidate = async () => {
  await flush();
  await new Promise(resolve => setTimeout(resolve, 150));
  await flush();
};

const findButton = (wrapper: ReturnType<typeof mount>, text: string) => {
  return wrapper.findAll("button").find(button => button.text() === text);
};

describe("FtEleForm", () => {
  it("必填字段为空时阻止提交", async () => {
    const onSubmit = vi.fn();
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        rules: [{ required: true, message: "请输入姓名" }],
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, onSubmit },
    });

    await flush();
    await findButton(wrapper, "确认")!.trigger("click");
    await flushValidate();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(wrapper.find(".el-form-item.is-error").exists()).toBe(true);
    expect(wrapper.text()).toContain("请输入姓名");
  });

  it("校验通过后提交格式化后的表单数据", async () => {
    const onSubmit = vi.fn();
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        rules: [{ required: true, message: "请输入姓名" }],
        formatGetFormData: val => `formatted-${val}`,
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, onSubmit },
    });

    await flush();
    await wrapper.find("input").setValue("张三");
    await findButton(wrapper, "确认")!.trigger("click");
    await flush();

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: "formatted-张三" });
  });

  it("点击重置恢复默认值并清除校验状态", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "默认值",
        rules: [{ required: true, message: "请输入姓名" }],
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {} },
    });

    await flush();
    expect((wrapper.find("input").element as HTMLInputElement).value).toBe(
      "默认值",
    );

    await wrapper.find("input").setValue("");
    await flush();
    expect(wrapper.text()).not.toContain("请输入姓名");

    await findButton(wrapper, "重置")!.trigger("click");
    await flush();

    expect((wrapper.find("input").element as HTMLInputElement).value).toBe(
      "默认值",
    );
  });

  it("支持 width、按钮文案与 extra", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        extra: "这里是一段说明文字",
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: {
        columns,
        formData: {},
        width: "600px",
        confirmText: "保存",
        resetText: "清空",
      },
    });

    await flush();

    expect(wrapper.find("form").attributes("style")).toContain("width: 600px");
    expect(findButton(wrapper, "保存")).toBeTruthy();
    expect(findButton(wrapper, "清空")).toBeTruthy();
    expect(wrapper.text()).toContain("这里是一段说明文字");
  });

  it("isView 时不渲染底部按钮", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "只读内容",
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, isView: true },
    });

    await flush();

    expect(wrapper.text()).toContain("只读内容");
    expect(findButton(wrapper, "确认")).toBeUndefined();
  });

  it("暴露 getFormData、setFormData、resetToDefault", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "默认值",
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, hideFooter: true },
    });

    await flush();

    const vm = wrapper.vm as any;
    expect(vm.getFormData()).toEqual({ name: "默认值" });

    await vm.setFormData({ name: "新值" });
    await flush();
    expect(vm.getFormData()).toEqual({ name: "新值" });

    await vm.resetToDefault();
    await flush();
    expect(vm.getFormData()).toEqual({ name: "默认值" });
  });

  it("暴露 validate 返回 valid/invalid/pending，submit 仅在 valid 时触发 onSubmit", async () => {
    const onSubmit = vi.fn();
    let startPending: (() => () => void) | undefined;
    const PendingChild = defineComponent({
      setup() {
        const pending = useFormPending();
        startPending = pending.beginPending;
        return () => null;
      },
    });
    const warningSpy = vi
      .spyOn(ElMessage, "warning")
      .mockImplementation(() => ({ close: () => {} }) as any);

    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        rules: [{ required: true, message: "请输入姓名" }],
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, onSubmit, hideFooter: true },
      slots: { footer: () => h(PendingChild) },
    });
    await flush();
    const vm = wrapper.vm as any;

    // 必填为空 → invalid，且 submit 不触发
    expect(await vm.validate()).toBe("invalid");
    await vm.submit();
    expect(onSubmit).not.toHaveBeenCalled();

    // 填写后校验通过，但存在 pending 任务 → pending，submit 不触发
    await wrapper.find("input").setValue("张三");
    const endPending = startPending!();
    expect(await vm.validate()).toBe("pending");
    await vm.submit();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(warningSpy).toHaveBeenCalledWith(
      "有操作正在进行，请等待完成后再提交",
    );

    // 结束 pending → valid，submit 触发 onSubmit
    endPending();
    expect(await vm.validate()).toBe("valid");
    await vm.submit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: "张三" });
    warningSpy.mockRestore();
  });

  it("回车提交走组件提交逻辑，且不刷新页面", async () => {
    const onSubmit = vi.fn();
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "张三",
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, onSubmit },
    });

    await flush();

    // 原生 submit 事件应被阻止
    const form = wrapper.find("form");
    const submitEvent = new Event("submit", {
      bubbles: true,
      cancelable: true,
    });
    form.element.dispatchEvent(submitEvent);
    await flush();

    expect(submitEvent.defaultPrevented).toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: "张三" });
  });

  it("_ 开头字段同样参与校验", async () => {
    const onSubmit = vi.fn();
    const columns: FtEleFormProps<Record<string, any>>["columns"] = [
      {
        field: "_name",
        title: "内部字段",
        type: "input",
        rules: [{ required: true, message: "请输入内部字段" }],
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, onSubmit },
    });

    await flushValidate();
    await findButton(wrapper, "确认")!.trigger("click");
    await flushValidate();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(wrapper.find(".el-form-item.is-error").exists()).toBe(true);
  });

  it("动态替换 columns / onSubmit / internalFormProps 均生效", async () => {
    const firstSubmit = vi.fn();
    const secondSubmit = vi.fn();

    const wrapper = mount(FtEleForm, {
      props: {
        columns: [{ field: "name", title: "姓名", type: "input" }],
        formData: {},
        onSubmit: firstSubmit,
        internalFormProps: { labelWidth: 100 },
      },
    });

    await flush();
    expect(wrapper.find(".el-form-item__label").attributes("style")).toContain(
      "width: 100px",
    );

    // 新增一个必填字段 + 换掉提交回调 + 改 labelWidth
    await wrapper.setProps({
      columns: [
        { field: "name", title: "姓名", type: "input" },
        {
          field: "email",
          title: "邮箱",
          type: "input",
          rules: [{ required: true, message: "请输入邮箱" }],
        },
      ],
      onSubmit: secondSubmit,
      internalFormProps: { labelWidth: 160 },
    });
    await flushValidate();

    expect(wrapper.find(".el-form-item__label").attributes("style")).toContain(
      "width: 160px",
    );

    // 新字段为空，应被校验拦截
    await findButton(wrapper, "确认")!.trigger("click");
    await flushValidate();

    expect(firstSubmit).not.toHaveBeenCalled();
    expect(secondSubmit).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain("请输入邮箱");

    // 填上后应调用新的回调
    const inputs = wrapper.findAll("input");
    await inputs[1].setValue("a@b.com");
    await findButton(wrapper, "确认")!.trigger("click");
    await flushValidate();

    expect(firstSubmit).not.toHaveBeenCalled();
    expect(secondSubmit).toHaveBeenCalledTimes(1);
  });

  it("labelMode=floating 时切换浮动标签布局", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      { field: "name", title: "姓名", type: "input" },
      {
        field: "age",
        title: "年龄",
        type: "input-number",
        defaultValue: 0,
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, labelMode: "floating" },
    });

    await flush();

    expect(wrapper.find("form").classes()).toContain("ft-ele-form--floating");
    expect(wrapper.find("form").classes()).toContain("el-form--label-top");

    const [nameItem, ageItem] = wrapper.findAll(".el-form-item");
    // 空值不浮动，0 也算有值
    expect(nameItem.classes()).not.toContain("is-filled");
    expect(ageItem.classes()).toContain("is-filled");
  });

  it("浮动标签缺口使用独立元素，不占用必填星号的伪元素", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        rules: [{ required: true, message: "请输入姓名" }],
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, labelMode: "floating" },
    });

    await flush();

    const label = wrapper.find(".el-form-item__label");
    expect(label.find(".ft-ele-floating-notch").exists()).toBe(true);
    expect(label.text()).toContain("姓名");
  });

  it("valueGetter 转换后有值时同样标记 is-filled", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        valueGetter: v => v ?? "未定价",
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, labelMode: "floating" },
    });

    await flush();

    expect(wrapper.find(".el-form-item").classes()).toContain("is-filled");
  });

  it("没有 title 时不渲染缺口元素", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        type: "input",
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, labelMode: "floating" },
    });

    await flush();

    expect(wrapper.find(".ft-ele-floating-notch").exists()).toBe(false);
  });

  it("存在进行中的异步任务时阻止提交并提示", async () => {
    const onSubmit = vi.fn();
    let endPending: (() => void) | undefined;
    const PendingChild = defineComponent({
      setup() {
        const pending = useFormPending();
        endPending = pending.beginPending();
        return () => null;
      },
    });
    const warningSpy = vi
      .spyOn(ElMessage, "warning")
      .mockImplementation(() => ({ close: () => {} }) as any);

    const columns: FtEleFormProps<FormData>["columns"] = [
      { field: "name", title: "姓名", type: "input", defaultValue: "张三" },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, onSubmit },
      slots: { footer: () => h(PendingChild) },
    });
    await flush();

    expect((wrapper.vm as any).isPending).toBe(true);
    await wrapper.find("form").trigger("submit");
    await flush();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(warningSpy).toHaveBeenCalledWith(
      "有操作正在进行，请等待完成后再提交",
    );

    endPending?.();
    await flush();
    expect((wrapper.vm as any).isPending).toBe(false);

    await wrapper.find("form").trigger("submit");
    await flush();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    warningSpy.mockRestore();
  });

  it("校验期间开始异步任务时仍阻止提交", async () => {
    const onSubmit = vi.fn();
    let startPending: (() => () => void) | undefined;
    const resolveValidations: Array<() => void> = [];
    const PendingChild = defineComponent({
      setup() {
        const pending = useFormPending();
        startPending = pending.beginPending;
        return () => null;
      },
    });
    const warningSpy = vi
      .spyOn(ElMessage, "warning")
      .mockImplementation(() => ({ close: () => {} }) as any);

    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "张三",
        rules: [
          {
            asyncValidator: () =>
              new Promise<void>(resolve => {
                resolveValidations.push(resolve);
              }),
          },
        ],
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {}, onSubmit },
      slots: { footer: () => h(PendingChild) },
    });
    await flush();

    // 触发校验（异步校验尚未结束）
    await wrapper.find("form").trigger("submit");
    await flush();
    expect(resolveValidations).toHaveLength(1);

    // 校验期间开始上传任务
    const endPending = startPending!();
    resolveValidations.shift()?.();
    await flushValidate();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(warningSpy).toHaveBeenCalledWith(
      "有操作正在进行，请等待完成后再提交",
    );

    // 任务结束后可正常提交
    endPending();
    await wrapper.find("form").trigger("submit");
    await flush();
    expect(resolveValidations).toHaveLength(1);
    resolveValidations.shift()?.();
    await flushValidate();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    warningSpy.mockRestore();
  });

  it("useFormPending 在表单外调用不产生 inject 警告", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const Outside = defineComponent({
      setup() {
        const pending = useFormPending();
        expect(pending.isPending.value).toBe(false);
        const end = pending.beginPending();
        expect(pending.isPending.value).toBe(false);
        end();
        return () => h("div");
      },
    });

    mount(Outside);
    await flush();

    expect(
      warnSpy.mock.calls.some(args =>
        args.some(arg => String(arg).includes("injection")),
      ),
    ).toBe(false);
    warnSpy.mockRestore();
  });

  it("查看态不启用浮动标签布局", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "张三",
      },
    ];

    const wrapper = mount(FtEleForm, {
      props: {
        columns,
        formData: {},
        labelMode: "floating",
        isView: true,
      },
    });

    await flush();

    expect(wrapper.find("form").classes()).not.toContain(
      "ft-ele-form--floating",
    );
    expect(wrapper.text()).toContain("张三");
  });

  it("切换查看态时保留列样式，props 中的样式仅作用于控件", async () => {
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        defaultValue: "张三",
        class: "full-row",
        style: { gridColumn: "1 / -1" },
        props: { class: "name-input", style: { width: "180px" } },
      },
      { field: "age", title: "年龄", type: "input-number" },
    ];

    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {} },
    });
    await flush();

    const checkItemStyles = () => {
      const [name, age] = wrapper.findAll(".el-form-item");
      expect(name.classes()).toContain("full-row");
      expect(name.classes()).toContain("ft-ele-form-item--input");
      expect(name.attributes("style")).toContain("grid-column: 1 / -1");
      expect(name.classes()).not.toContain("name-input");
      expect(name.attributes("style")).not.toContain("180px");
      expect(age.classes()).not.toContain("full-row");
      expect(age.attributes("style") ?? "").not.toContain("grid-column");
    };
    checkItemStyles();
    const input = wrapper.get(".el-input");
    expect(input.classes()).toContain("name-input");
    expect(input.attributes("style")).toContain("width: 180px");
    expect(input.classes()).not.toContain("full-row");
    expect(input.attributes("style")).not.toContain("grid-column");

    await wrapper.setProps({ isView: true });
    checkItemStyles();
    expect(wrapper.find(".el-input").exists()).toBe(false);
    expect(wrapper.text()).toContain("张三");
  });

  it("列级查看态下响应 class getter 和 style ref 的更新", async () => {
    const expanded = ref(false);
    const style = ref({ marginBottom: "8px" });
    const columns: FtEleFormProps<FormData>["columns"] = [
      {
        field: "name",
        title: "姓名",
        type: "input",
        isView: true,
        class: () => ["name-item", { expanded: expanded.value }],
        style,
      },
    ];
    const wrapper = mount(FtEleForm, {
      props: { columns, formData: {} },
    });
    await flush();
    const item = wrapper.get(".el-form-item.name-item");
    expect(wrapper.find(".el-input").exists()).toBe(false);
    expect(item.classes()).not.toContain("expanded");
    expect(item.attributes("style")).toContain("margin-bottom: 8px");

    expanded.value = true;
    style.value = { marginBottom: "24px" };
    await nextTick();
    expect(item.classes()).toContain("expanded");
    expect(item.attributes("style")).toContain("margin-bottom: 24px");
  });
});
