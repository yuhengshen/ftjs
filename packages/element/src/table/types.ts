import type { FtTableColumn, FtBaseTableProps } from "@ftjs/core";
import type { SortBy, SortState, TableV2Props } from "element-plus";
import type { FtEleFormSearchProps } from "../form";
import type { FtEleFormColumn } from "../form/register";
import type { FtEleTableColumn } from "./column-edit";

export type { FtEleTableColumn } from "./column-edit";

/**
 * 内部表格 props
 */
export type InternalEleTableProps<_T extends Record<string, any>> = Omit<
  Partial<TableV2Props>,
  "columns" | "data" | "rowKey" | "width" | "height"
> & {
  /**
   * 表格宽度，autoHeight 无法测量时使用
   */
  width?: number;
  /**
   * 表格高度，autoHeight 无法测量时使用
   */
  height?: number;
};

export interface FtEleTableProps<
  T extends Record<string, any>,
  S extends Record<string, any>,
> extends FtBaseTableProps<T, FtEleTableColumn<T, S>, FtEleFormColumn<S>> {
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
   * 行高
   * @default 50
   */
  rowHeight?: number;
  /**
   * 表头高度，分组表头可传数组
   * @default 40
   */
  headerHeight?: number | number[];
  /**
   * 默认排序
   */
  defaultSort?: SortBy;
  /**
   * 当前排序状态，用于受控排序
   */
  sortState?: SortState;
  /**
   * 是否在前端对当前页数据进行排序
   *
   * 关闭后 `sort-change` 事件只抛出排序信息，由业务自行请求数据
   * @default true
   */
  internalSort?: boolean;
  /**
   * 排序变化事件
   *
   * `order` 为 `undefined` 表示取消排序
   */
  onSortChange?: (params: {
    field: string;
    order: "asc" | "desc" | undefined;
  }) => void;
  /**
   * 行内编辑保存（校验通过后触发）
   */
  onEditSave?: (row: T) => void;
  /**
   * 是否启用列配置（列显隐、排序、缓存）
   *
   * 开启后会显示「配置」按钮，缓存依赖 {@link cache}
   * @default false
   */
  columnSettings?: boolean;
  /**
   * 是否显示表头
   * @default true
   */
  showHeader?: boolean;
  /**
   * 内部表格 props
   */
  internalTableProps?: InternalEleTableProps<T>;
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

export type { FtTableColumn };
