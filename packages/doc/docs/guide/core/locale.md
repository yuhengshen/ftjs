# 国际化（Locale）

> @ftjs/core 内置了简单的国际化机制，默认提供简体中文（`zhCN`）与英文（`enUS`），各适配器共享同一份 locale 状态。

## 使用方式

```typescript
import { setLocale, zhCN, enUS } from "@ftjs/core";

// 切换到英文
setLocale(enUS);

// 切换到中文
setLocale(zhCN);
```

`useLocale()` 返回一个响应式的 `ComputedRef` 风格的 `Ref<FtLocale>`，适配器组件内部通过它读取文案，因此在运行时调用 `setLocale` 会立即更新所有已渲染的 ftjs 组件。

```typescript
import { useLocale } from "@ftjs/core";

const locale = useLocale();
console.log(locale.value.form.submit); // "确认" or "Submit"
```

## 与组件库国际化配合

ftjs 的 locale 只覆盖 ftjs 自身的文案（按钮、配置弹窗、默认 placeholder 等），表单控件本身（如选择器的空占位、日期面板、分页等）的文案由对应 UI 组件库的 locale 控制。切换语言时需要同步切换组件库的 locale：

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ElConfigProvider } from "element-plus";
import elZhCn from "element-plus/es/locale/lang/zh-cn";
import elEn from "element-plus/es/locale/lang/en";
import { setLocale, zhCN, enUS } from "@ftjs/core";

const elLocale = ref(elZhCn);

const switchToEnUS = () => {
  setLocale(enUS);
  elLocale.value = elEn;
};
</script>

<template>
  <ElConfigProvider :locale="elLocale">
    <FtEleForm :columns="columns" />
  </ElConfigProvider>
</template>
```

- antd：使用 `ant-design-vue` 的 `ConfigProvider` 的 `locale`（`ant-design-vue/lib/locale/zh_CN`、`en_US`）
- tdesign：使用 `tdesign-vue-next` 的 `ConfigProvider` 的 `globalConfig`（`tdesign-vue-next/es/locale/zh_CN`、`en_US`）
- element：使用 `element-plus` 的 `ElConfigProvider` 的 `locale`（`element-plus/es/locale/lang/zh-cn`、`en`）

## 自定义 locale

```typescript
import { setLocale, zhCN, type FtLocale } from "@ftjs/core";

const customLocale: FtLocale = {
  ...zhCN,
  form: {
    ...zhCN.form,
    submit: "提交表单",
  },
};

setLocale(customLocale);
```

## FtLocale 结构

```typescript
interface FtLocale {
  form: {
    /** 提交/确认按钮文本 */
    submit: string;
    /** 重置按钮文本 */
    reset: string;
    /** 查询按钮文本 */
    search: string;
    /** 配置按钮文本 */
    settings: string;
    /** 表单存在进行中的异步任务时的提交拦截提示（可选） */
    pending?: string;
  };
  searchSettings: {
    /** 配置筛选项标题 */
    title: string;
    /** 可拖动排序提示 */
    dragHint: string;
    /** 全选文本 */
    selectAll: string;
    /** 重置按钮文本 */
    reset: string;
    /** 保存按钮文本 */
    save: string;
    /** 取消按钮文本（可选） */
    cancel?: string;
  };
  placeholder: {
    /** 请输入{label} */
    input: (label?: string) => string;
    /** 请选择{label} */
    select: (label?: string) => string;
  };
  datePicker: {
    /** 开始时间 */
    startTime: string;
    /** 结束时间 */
    endTime: string;
  };
  table: {
    /** 分页总数文本 */
    paginationTotal: (total: number) => string;
  };
}
```

## 覆盖的场景

| 文案                    | 使用位置                                                   |
| ----------------------- | ---------------------------------------------------------- |
| `form.submit`           | antd / element / tdesign 表单的确认按钮                    |
| `form.reset`            | 表单与搜索表单的重置按钮                                   |
| `form.search`           | 搜索表单的查询按钮                                         |
| `form.settings`         | 搜索表单的「配置」按钮                                     |
| `form.pending`          | 表单存在进行中任务时的提交拦截提示                         |
| `searchSettings.*`      | 搜索表单的筛选项配置弹窗标题、拖拽提示、全选、重置、保存等 |
| `placeholder.input`     | 输入框 / 文本域 / 自动补全等组件的默认占位文案             |
| `placeholder.select`    | 选择器 / 级联 / 树选择 / 日期选择等组件的默认占位文案      |
| `datePicker.startTime`  | 日期范围选择器的开始时间占位文案（element）                |
| `datePicker.endTime`    | 日期范围选择器的结束时间占位文案（element）                |
| `table.paginationTotal` | 表格分页区域的总条数文案（element / antd）                 |

## 示例

[国际化示例](/antd/examples/locale/)
