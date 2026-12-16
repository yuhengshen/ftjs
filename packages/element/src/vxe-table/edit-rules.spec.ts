import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { validators } from "vxe-table";
import FtEleVxeTable from "./ft-ele-vxe-table.vue";
import type { FtEleVxeTableProps } from "./types";

interface Row {
  id: number;
  name?: string;
  code?: string;
  age?: number;
  info?: { name?: string } | null;
  [key: string]: any;
}

const flush = async () => {
  await nextTick();
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
};

const mountTable = (
  columns: FtEleVxeTableProps<Row, any>["columns"],
  tableData: Row[],
) =>
  mount(FtEleVxeTable, {
    props: {
      autoHeight: false,
      minHeight: 400,
      columns,
      tableData,
      initSearch: false,
      hidePagination: true,
    } as any,
    attachTo: document.body,
  });

const validateRow = async (
  wrapper: ReturnType<typeof mountTable>,
  row: Row,
) => {
  const grid = wrapper.findComponent({ name: "VxeGrid" });
  const errors = await (grid.vm as any).validate(row);
  return errors ? Object.keys(errors).sort() : null;
};

/**
 * vxe 的 validate 是快速校验（遇到第一个错误就停止），
 * 需要拿到全部错误字段时使用 fullValidate
 */
const validateAll = async (
  wrapper: ReturnType<typeof mountTable>,
  row: Row,
) => {
  const grid = wrapper.findComponent({ name: "VxeGrid" });
  const errors = await (grid.vm as any).fullValidate(row);
  return errors ? Object.keys(errors).sort() : null;
};

describe("edit-rules", () => {
  it("嵌套字段 info 与 info.name 同时配置规则时互不覆盖", async () => {
    const columns: FtEleVxeTableProps<Row, any>["columns"] = [
      {
        field: "info.name",
        title: "子字段",
        width: 120,
        edit: {
          type: "input",
          rules: [{ required: true, content: "请输入子字段" }],
        },
      },
      {
        field: "info",
        title: "父字段",
        width: 120,
        edit: {
          type: "input",
          rules: [{ required: true, content: "请输入父字段" }],
        },
      },
    ];

    // 先子后父：两个字段的规则都应生效
    const wrapper1 = mountTable(columns, [{ id: 1, info: null }]);
    await flush();
    expect(await validateAll(wrapper1, { id: 1, info: null })).toEqual([
      "info",
      "info.name",
    ]);
    wrapper1.unmount();

    // 先父后子：两个字段的规则都应生效
    const wrapper2 = mountTable([...columns].reverse(), [
      { id: 1, info: null },
    ]);
    await flush();
    expect(await validateAll(wrapper2, { id: 1, info: null })).toEqual([
      "info",
      "info.name",
    ]);
    wrapper2.unmount();
  });

  it("edit.field 下的 min / max / pattern 内置规则校验编辑字段", async () => {
    const columns: FtEleVxeTableProps<Row, any>["columns"] = [
      {
        field: "age",
        title: "年龄",
        width: 120,
        edit: {
          type: "input-number",
          field: "ageValue",
          rules: [
            { type: "number", min: 18, max: 60, content: "年龄范围 18-60" },
          ],
        },
      },
      {
        field: "code",
        title: "编码",
        width: 120,
        edit: {
          type: "input",
          field: "codeValue",
          rules: [{ pattern: /^[A-Z]+$/, content: "仅大写字母" }],
        },
      },
    ];

    const wrapper = mountTable(columns, [
      { id: 1, age: 20, ageValue: 10, code: "OK", codeValue: "abc" },
    ]);
    await flush();

    const errors = await validateAll(wrapper, {
      id: 1,
      age: 20,
      ageValue: 10,
      code: "OK",
      codeValue: "abc",
    });
    // 列字段值合法，编辑字段值不合法 -> 两个字段都报错
    expect(errors).toEqual(["age", "code"]);
    wrapper.unmount();
  });

  it("edit.field 下的自定义异步 validator 校验编辑字段", async () => {
    const columns: FtEleVxeTableProps<Row, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 120,
        edit: {
          type: "input",
          field: "code",
          rules: [
            {
              validator: async ({ cellValue }) => {
                await Promise.resolve();
                if (cellValue === "bad") {
                  throw new Error("编码不可用");
                }
              },
              content: "编码不可用",
            },
          ],
        },
      },
    ];

    const wrapper = mountTable(columns, [{ id: 1, name: "ok", code: "" }]);
    await flush();

    expect(
      await validateRow(wrapper, { id: 1, name: "ok", code: "bad" }),
    ).toEqual(["name"]);
    expect(await validateRow(wrapper, { id: 1, name: "", code: "good" })).toBe(
      null,
    );
    wrapper.unmount();
  });

  it("edit.field 下的全局字符串校验器校验编辑字段", async () => {
    validators.add("required-edit-field-test", {
      tableCellValidatorMethod: ({ cellValue }) => {
        if (cellValue == null || cellValue === "") {
          return new Error("不能为空");
        }
      },
    });

    try {
      const columns: FtEleVxeTableProps<Row, any>["columns"] = [
        {
          field: "name",
          title: "姓名",
          width: 120,
          edit: {
            type: "input",
            field: "code",
            rules: [
              { validator: "required-edit-field-test", content: "不能为空" },
            ],
          },
        },
      ];

      const wrapper = mountTable(columns, [{ id: 1, name: "Bob", code: "" }]);
      await flush();

      expect(
        await validateRow(wrapper, { id: 1, name: "Bob", code: "" }),
      ).toEqual(["name"]);
      expect(await validateRow(wrapper, { id: 1, name: "", code: "ok" })).toBe(
        null,
      );
      wrapper.unmount();
    } finally {
      validators.delete("required-edit-field-test");
    }
  });
});
