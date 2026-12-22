# 适配器对比

> ftjs 的核心能力在 `@ftjs/core` 中实现，三个适配器提供一致的声明式 API，仅在组件名、底层 UI 库和少量扩展属性上存在差异。

## 组件对照

| 能力         | @ftjs/antd                        | @ftjs/element                          | @ftjs/tdesign                     |
| ------------ | --------------------------------- | -------------------------------------- | --------------------------------- |
| 基础表单     | `FtAntdForm`                      | `FtEleForm`                            | `FtTdForm`                        |
| 搜索表单     | `FtAntdFormSearch`                | `FtEleFormSearch`                      | `FtTdFormSearch`                  |
| 表格         | `FtVxeTable`                      | `FtEleVxeTable`（子入口 `/vxe-table`） | 暂未提供                          |
| 自定义表单项 | `defineFormItem` / `registerForm` | `defineFormItem` / `registerForm`      | `defineFormItem` / `registerForm` |
| 列基础接口   | `AntdColumnBase`                  | `EleColumnBase`                        | `TdColumnBase`                    |
| 校验规则     | Ant Design `Form.Item` 的 `rules` | Element Plus `FormItemRule`            | TDesign `FormRule`                |
| 列级样式     | `class`、`extra`                  | `class`、`style`、`extra`              | `class`                           |
| 查看模式     | 支持（`isView`）                  | 支持（`isView`）                       | 支持（`isView`）                  |
| 浮动标签     | -                                 | `labelMode="floating"`                 | -                                 |
| 搜索项配置   | 支持（需传 `cache`）              | 支持（需传 `cache`）                   | 支持（需传 `cache`）              |
| pending 拦截 | 支持                              | 支持                                   | 支持                              |

## 表单 Props 对照

三者共同继承 `@ftjs/core` 的 `FtBaseFormProps`：

| 属性                | 说明                                |
| ------------------- | ----------------------------------- |
| `formData`          | `v-model:formData` 双向绑定表单数据 |
| `columns`           | 表单列定义                          |
| `isView`            | 查看模式                            |
| `cache`             | 配置缓存标识（搜索表单使用）        |
| `onSubmit`          | 校验通过后的提交回调                |
| `internalFormProps` | 底层 UI 表单组件的原生属性          |

适配器额外扩展：

| 属性                                       | antd | element | tdesign |
| ------------------------------------------ | ---- | ------- | ------- |
| `width`                                    | ✅   | ✅      | ✅      |
| `hideFooter` / `hideConfirm` / `hideReset` | ✅   | ✅      | ✅      |
| `confirmText` / `resetText`                | ✅   | ✅      | -       |
| `labelMode`（`default` / `floating`）      | -    | ✅      | -       |
| 搜索表单 `width` / `gap`                   | -    | ✅      | ✅      |
| 搜索表单 `loading`                         | ✅   | ✅      | -       |
| 搜索表单 `modalZIndex`                     | ✅   | ✅      | -       |

## 表格 Props 对照

| 属性                                                         | antd `FtVxeTable` | element `FtEleVxeTable` |
| ------------------------------------------------------------ | ----------------- | ----------------------- |
| `columns` / `searchColumns`                                  | ✅                | ✅                      |
| `tableData` / `total` / `loading`                            | ✅                | ✅                      |
| `cache` / `keyField`                                         | ✅                | ✅                      |
| `defaultPageSize`                                            | ✅                | ✅                      |
| `initSearch` / `autoHeight` / `minHeight` / `hidePagination` | ✅                | ✅                      |
| `internalTableProps` / `internalFormProps`                   | ✅                | ✅                      |
| `onSearch`（`@search`）                                      | ✅                | ✅                      |
| 表格列配置                                                   | 继承 vxe 列配置   | 继承 vxe 列配置         |
| 分组表头（`children`）                                       | ✅                | ✅                      |
| 冻结列（`fixed`）                                            | ✅                | ✅                      |
| 行内编辑 + 校验                                              | ✅                | ✅                      |
| 自定义编辑组件                                               | `registerEdit`    | `registerEdit`          |

## 如何选择适配器

- 项目使用 **Ant Design Vue** → `@ftjs/antd`
- 项目使用 **Element Plus** → `@ftjs/element`（表格从 `@ftjs/element/vxe-table` 导入）
- 项目使用 **TDesign Vue Next** → `@ftjs/tdesign`（当前仅提供表单，表格组件规划中）
- 需要将 ftjs 核心接入自研组件库 → 直接基于 `@ftjs/core` 封装，参考 [自定义表单组件](/guide/core/custom-component)
