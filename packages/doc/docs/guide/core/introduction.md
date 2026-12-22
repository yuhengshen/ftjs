# @ftjs/core

> @ftjs/core 是整个项目的核心库，为表单处理和组件适配提供基础支持。它是 @ftjs 生态系统的基础，可以与不同的 UI 组件库（如 Ant Design Vue、Element Plus、TDesign Vue Next 等）进行适配。

## 核心功能

- 💪 **类型安全**：基于 `RecordPath` 的字段路径推断与完整的类型系统
- 📦 **UI 无关**：仅依赖 Vue 3，提供适配器定义所需的组合函数，可配合不同 UI 组件库使用
- 🚀 **轻量级**：核心模块体积小，gzip 后只有 3KB

## 包结构

| 模块     | 说明                                                      | 主要导出                                                                        |
| -------- | --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `form`   | 表单核心逻辑：列处理、值转换、联动、默认值、缓存、pending | `useForm`、`useFormItem`、`useFormInject`、`useFormPending`、`FtFormColumnBase` |
| `table`  | 表格核心逻辑：从表格列收集搜索列                          | `useTable`、`FtBaseTableProps`、`FtTableColumn`                                 |
| `locale` | 国际化语言包与当前语言状态                                | `setLocale`、`useLocale`、`zhCN`、`enUS`、`FtLocale`                            |
| `utils`  | 通用工具函数                                              | `get`、`set`、`has`、`getField`、`getDefaultValues`、`cloneDeep`、`unrefs` 等   |
| 类型工具 | 类型推导辅助                                              | `RecordPath`、`Refs`、`Unrefs`、`Unref`、`MaybeRefOrFormGetter`、`ValueOf`      |

## 与适配器的关系

@ftjs/core 不直接渲染任何 UI 组件，各适配器（如 `@ftjs/antd`、`@ftjs/element`、`@ftjs/tdesign`）负责：

1. 使用 `useForm` 创建表单状态和操作 API
2. 通过 `useFormItem` 将单个列连接到表单数据
3. 将 `FtFormColumnBase` 扩展为 UI 库专属的列定义与组件类型
4. 渲染具体的 UI 组件，并约定 `editRender` / `viewRender`、`class`、`rules` 等扩展属性

## 表单数据流

```
columns + formData
        │
        ▼
  useForm(props) ──► form / visibleColumns / getFormData / setFormData / ...
        │
        ├─ provide：form、isPending、beginPending
        │
        ▼
  适配器表单项 ──► useFormItem({ props }) ──► valueComputed ◄──► 对应 UI 组件
```

- `useForm` 负责列的默认值注入、`hide` / `control` 联动、`watch` 监听、列排序与缓存、默认值重置、`formatGetFormData` 格式化以及 pending 任务计数
- `useFormItem` 负责单个列的 `field` / `fields` 取值与赋值、`valueGetter` / `valueSetter` 转换以及 `slots` 透传
- `useFormInject` 与 `useFormPending` 用于表单内部组件获取上下文或登记异步任务

## 下一步

- [适配器对比](/guide/adapter-comparison)
- [表单列定义](/guide/core/form/column)
- [表单 Props](/guide/core/form/props)
- [字段联动与监听](/guide/core/form/control)
- [校验与提交](/guide/core/form/validation)
- [数据与默认值](/guide/core/form/data)
- [表格 Props](/guide/core/table/props)
- [表格使用指南](/guide/core/table/usage)
- [自定义表单组件](/guide/core/custom-component)
- [国际化](/guide/core/locale)
- [常见问题](/guide/core/qa/)
