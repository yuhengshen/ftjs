import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ElInput } from "element-plus";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { h, nextTick } from "vue";
import FtEleFormItem from "./form-item";
import FtEleForm from "./ft-ele-form.vue";
import type { FtEleFormProps } from "./index";

interface FormData {
  outer?: string;
}

const floatingCss = readFileSync(
  resolve(process.cwd(), "src/form/floating-label.css"),
  "utf8",
);

const flush = async () => {
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
};

const mountOuterForm = () => {
  const columns: FtEleFormProps<FormData>["columns"] = [
    {
      field: "outer",
      title: "外层字段",
      type: "input",
      editRender: () =>
        // 模拟自定义组件在 FtEleFormItem 外再包一层布局容器
        h("div", { class: "custom-wrapper" }, [
          h(
            FtEleFormItem,
            {
              label: "外层字段",
              prop: "outer",
              class: "outer-item",
            },
            () => [
              h(ElInput, { class: "outer-input" }),
              h("span", { class: "el-range-separator outer-separator" }, "-"),
              h(
                "span",
                {
                  class:
                    "el-select__placeholder is-transparent outer-placeholder",
                },
                "请选择",
              ),
              h("i", { class: "el-select__clear outer-clear" }, "x"),
              h("form", { class: "el-form inner-form" }, [
                h("div", { class: "el-form-item inner-item" }, [
                  h(
                    "div",
                    { class: "el-form-item__label inner-label" },
                    "内层字段",
                  ),
                  h("div", { class: "el-form-item__content" }, [
                    h(ElInput, { class: "inner-input" }),
                    h(
                      "span",
                      { class: "el-range-separator inner-separator" },
                      "-",
                    ),
                    h(
                      "span",
                      {
                        class:
                          "el-select__placeholder is-transparent inner-placeholder",
                      },
                      "请选择",
                    ),
                    h("i", { class: "el-select__clear inner-clear" }, "x"),
                  ]),
                ]),
              ]),
            ],
          ),
        ]),
    },
  ];

  return mount(FtEleForm, {
    props: { columns, formData: {}, labelMode: "floating", hideFooter: true },
    attachTo: document.body,
  });
};

describe("floating-label.css", () => {
  let style: HTMLStyleElement;

  beforeEach(() => {
    style = document.createElement("style");
    style.textContent = `
      :root {
        --el-component-size: 32px;
        --el-text-color-placeholder: rgb(1, 2, 3);
        --el-text-color-secondary: rgb(10, 20, 30);
        --el-color-primary: rgb(40, 50, 60);
        --el-color-danger: rgb(70, 80, 90);
        --el-bg-color: #fff;
      }
      ${floatingCss}
    `;
    document.head.appendChild(style);
  });

  afterEach(() => {
    style.remove();
  });

  it("在 FtEleFormItem 外层包裹自定义容器时仍应用浮动标签样式", async () => {
    const wrapper = mountOuterForm();
    await flush();

    expect(wrapper.find(".custom-wrapper").exists()).toBe(true);
    const outerLabel = wrapper.get(
      ".outer-item > .el-form-item__label",
    ).element;
    const labelStyle = window.getComputedStyle(outerLabel);
    expect(labelStyle.position).toBe("absolute");
    expect(labelStyle.color).toBe("rgb(1, 2, 3)");

    wrapper.unmount();
  });

  it("外层表单的填值、聚焦与校验状态不会串扰嵌套表单标签", async () => {
    const wrapper = mountOuterForm();
    await flush();

    const outerItem = wrapper.get(".outer-item").element;
    const outerLabel = wrapper.get(
      ".outer-item > .el-form-item__label",
    ).element;
    const innerLabel = wrapper.get(
      ".inner-item > .el-form-item__label",
    ).element;
    const innerLabelStyle = window.getComputedStyle(innerLabel);
    const innerPosition = innerLabelStyle.position;
    const innerColor = innerLabelStyle.color;

    expect(window.getComputedStyle(outerLabel).position).toBe("absolute");
    expect(innerPosition).not.toBe("absolute");

    // 外层填值：标签浮动为次要色，内层标签不受影响
    outerItem.classList.add("is-filled");
    await flush();
    expect(window.getComputedStyle(outerLabel).color).toBe("rgb(10, 20, 30)");
    expect(window.getComputedStyle(innerLabel).position).toBe(innerPosition);
    expect(window.getComputedStyle(innerLabel).color).toBe(innerColor);

    // 外层校验失败：标签变为错误色，内层标签不受影响
    outerItem.classList.remove("is-filled");
    outerItem.classList.add("is-error");
    await flush();
    expect(window.getComputedStyle(outerLabel).color).toBe("rgb(70, 80, 90)");
    expect(window.getComputedStyle(innerLabel).position).toBe(innerPosition);
    expect(window.getComputedStyle(innerLabel).color).toBe(innerColor);

    // 外层逻辑聚焦：标签变为聚焦色，内层标签不受影响
    outerItem.classList.remove("is-error");
    const focusMarker = document.createElement("span");
    focusMarker.className = "is-focus";
    outerItem.appendChild(focusMarker);
    await flush();
    expect(window.getComputedStyle(outerLabel).color).toBe("rgb(40, 50, 60)");
    expect(window.getComputedStyle(innerLabel).position).toBe(innerPosition);
    expect(window.getComputedStyle(innerLabel).color).toBe(innerColor);

    wrapper.unmount();
  });

  it("校验失败时即使选择器展开或 aria-expanded=true 也保持错误色", async () => {
    const wrapper = mountOuterForm();
    await flush();

    const outerItem = wrapper.get(".outer-item").element;
    const outerLabel = wrapper.get(
      ".outer-item > .el-form-item__label",
    ).element;
    const innerLabel = wrapper.get(
      ".inner-item > .el-form-item__label",
    ).element;

    outerItem.classList.add("is-error");

    // 日期选择器展开
    const dateEditor = document.createElement("span");
    dateEditor.className = "el-date-editor is-active";
    outerItem.appendChild(dateEditor);
    await flush();
    expect(window.getComputedStyle(outerLabel).color).toBe("rgb(70, 80, 90)");
    expect(window.getComputedStyle(innerLabel).color).not.toBe(
      "rgb(70, 80, 90)",
    );
    dateEditor.remove();

    // 选择器展开（aria-expanded=true），错误色同样优先于聚焦色
    const expandedInput = document.createElement("input");
    expandedInput.setAttribute("aria-expanded", "true");
    outerItem.appendChild(expandedInput);
    await flush();
    expect(window.getComputedStyle(outerLabel).color).toBe("rgb(70, 80, 90)");

    wrapper.unmount();
  });

  it("嵌套浮动表单项显式初始化默认标签偏移，不继承外层控件偏移", async () => {
    // 外层日期选择器表单项把 --ft-ele-floating-label-inset 设为 36px，
    // 内层浮动表单的表单项需要重置为默认 12px，不能沿 DOM 继承外层偏移。
    const outer = document.createElement("div");
    outer.style.setProperty("--ft-ele-floating-label-inset", "36px");
    outer.innerHTML = `
      <form class="el-form ft-ele-form--floating">
        <div class="el-form-item">
          <div class="el-form-item__label nested-label">内层字段</div>
        </div>
      </form>
    `;
    document.body.appendChild(outer);
    await flush();

    const innerLabel = outer.querySelector(".nested-label") as HTMLElement;
    const labelStyle = window.getComputedStyle(innerLabel);
    expect(labelStyle.position).toBe("absolute");
    expect(labelStyle.left).toBe("12px");

    outer.remove();
  });

  it("外层未聚焦空值时的控件适配样式不会命中嵌套表单", async () => {
    const wrapper = mountOuterForm();
    await flush();

    expect(
      window.getComputedStyle(wrapper.get(".outer-separator").element)
        .visibility,
    ).toBe("hidden");
    expect(
      window.getComputedStyle(wrapper.get(".inner-separator").element)
        .visibility,
    ).not.toBe("hidden");

    expect(
      window.getComputedStyle(wrapper.get(".outer-placeholder").element)
        .display,
    ).toBe("none");
    expect(
      window.getComputedStyle(wrapper.get(".inner-placeholder").element)
        .display,
    ).not.toBe("none");

    expect(
      window.getComputedStyle(wrapper.get(".outer-clear").element).display,
    ).toBe("none");
    expect(
      window.getComputedStyle(wrapper.get(".inner-clear").element).display,
    ).not.toBe("none");

    wrapper.unmount();
  });
});
