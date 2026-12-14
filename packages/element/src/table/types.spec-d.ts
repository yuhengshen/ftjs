import { describe, expectTypeOf, it } from "vitest";
import type { FtEleTableColumn, FtEleTableProps } from "../table";

interface Row {
  id: number;
  name: string;
}

interface CustomProps {
  placeholder?: string;
}

// 使用方通过声明合并注册自定义编辑类型
declare module "../table/column-edit" {
  interface RegisterEditMap<T extends Record<string, any>> {
    "my-custom": {
      type: "my-custom";
      props?: CustomProps;
      row?: T;
    };
  }
}

describe("FtEleTableColumn 类型", () => {
  it("自定义编辑类型可以通过声明合并注册", () => {
    const column: FtEleTableColumn<Row, any> = {
      field: "name",
      title: "姓名",
      edit: { type: "my-custom", props: { placeholder: "请输入" } },
    };

    expectTypeOf(column).toMatchTypeOf<FtEleTableColumn<Row, any>>();
  });

  it("内置编辑类型的 props 有完整提示", () => {
    const column: FtEleTableColumn<Row, any> = {
      field: "name",
      title: "姓名",
      edit: { type: "input", props: { clearable: true } },
    };

    expectTypeOf(column).toMatchTypeOf<FtEleTableColumn<Row, any>>();
  });

  it("列支持 TableV2 原生属性", () => {
    const columns: FtEleTableProps<Row, any>["columns"] = [
      {
        field: "name",
        title: "姓名",
        width: 120,
        align: "center",
        fixed: "left",
        sortable: true,
      },
      {
        field: "_group",
        title: "分组",
        children: [{ field: "id", title: "ID", width: 80 }],
      },
    ];

    expectTypeOf(columns).toMatchTypeOf<FtEleTableProps<Row, any>["columns"]>();
  });
});
