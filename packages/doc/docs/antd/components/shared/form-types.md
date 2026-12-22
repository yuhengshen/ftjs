## 表单列类型

@ftjs/antd 提供了以下表单列类型，对应 Ant Design Vue 的表单组件：

| 类型            | 说明       | 对应组件                                                                      |
| --------------- | ---------- | ----------------------------------------------------------------------------- |
| `auto-complete` | 自动完成   | [AutoComplete](https://antdv.com/components/auto-complete)                    |
| `cascader`      | 级联选择   | [Cascader](https://antdv.com/components/cascader)                             |
| `checkbox`      | 复选框     | [Checkbox](https://antdv.com/components/checkbox)                             |
| `date-picker`   | 日期选择器 | [DatePicker](https://antdv.com/components/date-picker)                        |
| `input-number`  | 数字输入框 | [InputNumber](https://antdv.com/components/input-number)                      |
| `input`         | 输入框     | [Input](https://antdv.com/components/input)                                   |
| `mentions`      | 提及       | [Mentions](https://antdv.com/components/mentions)                             |
| `radio`         | 单选框     | [Radio](https://antdv.com/components/radio)                                   |
| `range-picker`  | 范围选择器 | [RangePicker](https://antdv.com/components/date-picker)                       |
| `rate`          | 评分       | [Rate](https://antdv.com/components/rate)                                     |
| `select`        | 选择器     | [Select](https://antdv.com/components/select)                                 |
| `slider`        | 滑动输入条 | [Slider](https://antdv.com/components/slider)                                 |
| `switch`        | 开关       | [Switch](https://antdv.com/components/switch)                                 |
| `textarea`      | 文本域     | [TextArea](https://antdv.com/components/input#components-input-demo-textarea) |
| `tree-select`   | 树选择     | [TreeSelect](https://antdv.com/components/tree-select)                        |
| ~~upload~~      | 上传       | [Upload](https://antdv.com/components/upload)                                 |

::: warning
`upload` 组件由于业务自定义程度较高，后期将删除，建议使用自定义组件注册的形式实现，参照：[自定义组件](/guide/core/custom-component)。
:::

## 组件默认行为

| 类型                                          | 默认配置                                              |
| --------------------------------------------- | ----------------------------------------------------- |
| `input` / `textarea`                          | `allowClear`，`textarea` 额外开启 `showCount`         |
| `auto-complete`                               | `allowClear`                                          |
| `date-picker`                                 | `valueFormat: "YYYY-MM-DD"`（可被 `props` 覆盖）      |
| `range-picker`                                | `valueFormat` 随 `showTime` 自动选择日期/日期时间格式 |
| `tree-select`                                 | `allowClear`                                          |
| `switch` / `radio` / `cascader` / `select` 等 | 查看态展示选项文本或 `-`，可通过 `viewRender` 自定义  |
