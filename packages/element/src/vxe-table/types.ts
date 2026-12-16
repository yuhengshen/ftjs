import type {
  ExtractColumnType,
  FtBaseTableProps,
  FtTableColumn,
} from "@ftjs/core";
import type { VxeGridProps, VxeGridPropTypes } from "vxe-table";
import type { FtEleFormSearchProps } from "../form";
import type { FtEleFormColumn } from "../form/register";
import type { EditMap, ValueOfEditMap } from "./column-edit";

/**
 * 列定义
 *
 * 直接复用 vxe 的 `VxeGridPropTypes.Column`：
 * 它原生支持 `children`（分组表头）、`fixed`（冻结列）、`editRender` 等，
 * 因此不需要像 TableV2 那样自己算 span / 模拟 rowspan。
 */
export type FtEleVxeTableColumn<
  T extends Record<string, any>,
  S extends Record<string, any>,
> = FtTableColumn<
  T,
  FtEleFormColumn<S> | ExtractColumnType<FtEleFormColumn<S>>
> &
  Omit<VxeGridPropTypes.Column<T>, "title" | "editRender" | "children"> & {
    /**
     * 行内编辑
     */
    edit?: keyof EditMap<T> | ValueOfEditMap<T>;
    /**
     * 子列，vxe 原生支持多级表头
     */
    children?: FtEleVxeTableColumn<T, S>[];
    /**
     * 列宽，vxe 用 `width` / `minWidth`
     */
    width?: number | string;
    /**
     * 列最小宽度默认值
     */
    minWidth?: number | string;
  };

/**
 * 内部表格 props
 */
export type InternalVxeTableProps<T extends Record<string, any>> = Omit<
  VxeGridProps<T>,
  "columns" | "data" | "minHeight" | "editRules" | "toolbarConfig"
> & {
  /**
   * 工具栏配置
   *
   * 组件默认开启「列设置」与「全屏」按钮，传此字段可覆盖或关闭。
   */
  toolbarConfig?: VxeGridProps<T>["toolbarConfig"];
};

export interface FtEleVxeTableProps<
  T extends Record<string, any>,
  S extends Record<string, any>,
> extends FtBaseTableProps<T, FtEleVxeTableColumn<T, S>, FtEleFormColumn<S>> {
  /**
   * 是否初始化搜索
   *
   * @default true
   */
  initSearch?: boolean;

  /**
   * 是否自适应高度
   *
   * 1. 父元素(flex column 布局)剩余高度
   * 2. 普通布局，占据父元素 100% 高度
   *
   * 可以通过 {@link minHeight} 控制最小高度，避免高度不够展示内容
   * @default true
   */
  autoHeight?: boolean;
  /**
   * 最小高度
   * @default 310
   */
  minHeight?: number;
  /**
   * 是否隐藏分页
   * @default false
   */
  hidePagination?: boolean;
  /**
   * 内部表格 props
   */
  internalTableProps?: InternalVxeTableProps<T>;
  /**
   * 内部搜索表单 props
   */
  internalFormProps?: Omit<FtEleFormSearchProps<S>, "columns">;
  onSearch?: (params: {
    /**
     * 搜索触发类型
     *
     * init 初始化搜索
     * refresh 刷新搜索
     * pagination 分页搜索
     */
    trigger: "init" | "refresh" | "pagination";
  }) => Promise<void> | void;
}

export type { VxeGridPropTypes };
