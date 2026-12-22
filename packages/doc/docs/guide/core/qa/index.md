# 常见问题解答 (FAQ)

## 为什么有些组件 column 没有 slots？

slot 一般用在模板 (HTML) 代码中，是常用的内容定制机制。但在 column (JS) 配置中，如果对应的 props 中已经存在相应的属性，则不再定义 slot，这样可以使配置更加单一。

### 示例：从 slot 到 props 的转换

**模板中使用 slot 的方式：**

```vue
<Comp>
  <template #prefix>
    <div>prefix</div>
  </template>
</Comp>
```

**在 column 中推荐的 props 方式：**

```js
// 转为 props 定义
const column = {
  type: "comp",
  props: {
    prefix: () => <div>prefix</div>,
  },
};
```

::: info

column 保留了 slot 的定义，如果要用 `slots` 时，也可以在定义组件时，声明和使用 `slots`。

```tsx-vue
<script setup lang="tsx">
export interface FtFormColumnInput<T extends Record<string, any>>
  extends AntdColumnBase<T> {
  /**
   * 输入框
   */
  type: "input";
  props?: Refs<InputProps>;
  slots?: {
    /** 某个插槽 */
    slotName: ({ value, isView, scopedProps }) => VNodeChild;
  };
}

export default defineFormItem<FtFormColumnInput<any>>(props => {
  const { valueComputed, slots } = useFormItem({ props });

  return () => {
    return <Component>{slots}</Component>;
  };
});
</script>
```

:::

## 为什么对于 fields 解构的值，valueGetter 中的参数是一个包含 undefined 的数组？

为了保持解构值一一对应，value 的值是一个与 fields **长度相同**的数组，如果某个字段在 Form 中没有值，则会被设置为 undefined。对其进行处理时，可能需要先处理 undefined 的值。

```ts
const column = {
  fields: ["a", "_", "b"],
  valueGetter(list) {
    // 默认 [undefined, undefined, undefined]
    list?.forEach(v => {
      if (v == null) {
        // ...
      }
      // ...
    });
    // 其他业务逻辑
    return list;
  },
};
```

## 为什么自定义组件时，对 valueComputed 进行赋值没有效果？

valueComputed 本质是一个 vue computed 值，需要触发其中的 set 方法才能生效。

```ts
// 生效
valueComputed.value = [1, 2];
// 不生效
valueComputed.value[0] = 1;
```

## getFormData 与 formData 有什么区别？

- `formData`（`v-model:formData`）是表单内部完整数据，可能包含被隐藏列的值
- `getFormData()` 只收集当前**可见列**的字段，并按列定义的 `fields` 规则和 `formatGetFormData` 格式化后返回
- 提交表单（点击确认按钮 / 调用 `submit()`）时传给 `onSubmit` 的是 `getFormData()` 的结果

## 如何让字段在隐藏后再次显示？

- `hide` 控制列是否渲染；`control` 控制联动显隐
- 调用 `setFormData` 覆盖表单值时，命中的受控/隐藏字段会被自动重新显示
- 搜索表单的列显示状态在传了 `cache` 后可在「配置」弹窗中恢复

## 为什么 `useFormPending` 在表单外调用不生效？

`useFormPending` 通过 Vue `provide / inject` 获取当前 ftjs 表单的 pending 状态。只有在 ftjs 表单组件（`FtAntdForm` / `FtAntdFormSearch` / `FtEleForm` / `FtTdForm` 等）内部的组件中调用才能共享状态；在表单外调用会返回空实现（`isPending` 恒为 `false`），不会报错。

## 如何在业务代码中手动触发表单提交 / 校验？

通过组件实例方法：

```ts
const formRef = useTemplateRef("form");

const result = await formRef.value?.validate();
// result: "valid" | "invalid" | "pending"

await formRef.value?.submit();
```

`submit()` 与内置提交按钮走同一路径：pending 时拦截并提示，校验通过后执行 `onSubmit(getFormData())`。
