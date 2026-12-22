# 自定义表单组件

> 当内置的表单列类型不满足业务需求时，可以通过适配器提供的 `defineFormItem` + `registerForm` 注册自定义表单项，并通过模块声明扩展 `RegisterColumnMap` 获得完整的类型提示。

## 基本步骤

1. 定义列类型接口，继承适配器的基础列接口（`AntdColumnBase` / `EleColumnBase` / `TdColumnBase`），并声明 `type` 字段
2. 通过 `declare module` 扩展适配器的 `RegisterColumnMap`
3. 使用 `registerForm(type, defineFormItem(...))` 注册组件
4. 在组件内使用 `@ftjs/core` 的 `useFormItem({ props })` 获取 `valueComputed` 和 `slots`，根据 `props.isView` 分别渲染查看态和编辑态

## 适配器示例

### @ftjs/antd

```tsx
import { Refs, useFormItem, unrefs } from "@ftjs/core";
import { registerForm, defineFormItem, type AntdColumnBase } from "@ftjs/antd";
import { FormItem, Input, type InputProps } from "ant-design-vue";
import { toValue } from "vue";

interface FtFormColumnCustom<T extends Record<string, any>>
  extends AntdColumnBase<T> {
  type: "custom";
  props?: Refs<InputProps>;
}

declare module "@ftjs/antd" {
  export interface RegisterColumnMap<FormData extends Record<string, any>> {
    custom: FtFormColumnCustom<FormData>;
  }
}

registerForm(
  "custom",
  defineFormItem<FtFormColumnCustom<any>>(props => {
    const { valueComputed } = useFormItem({ props });

    return () => {
      const columnProps = unrefs(props.column.props) ?? {};
      return (
        <FormItem
          name={props.column.field as string}
          label={toValue(props.column.title)}
          extra={toValue(props.column.extra)}
        >
          {props.isView ? (
            <div>{valueComputed.value}</div>
          ) : (
            <Input v-model:value={valueComputed.value} {...columnProps} />
          )}
        </FormItem>
      );
    };
  }),
);
```

### @ftjs/element

```tsx
import { Refs, useFormItem, getField } from "@ftjs/core";
import {
  registerForm,
  defineFormItem,
  FtEleFormItem,
  type EleColumnBase,
} from "@ftjs/element";
import { ElInput, type InputProps } from "element-plus";
import { toValue } from "vue";

interface FtFormColumnCustom<T extends Record<string, any>>
  extends EleColumnBase<T> {
  type: "custom";
  props?: Refs<InputProps>;
}

declare module "@ftjs/element" {
  export interface RegisterColumnMap<FormData extends Record<string, any>> {
    custom: FtFormColumnCustom<FormData>;
  }
}

registerForm(
  "custom",
  defineFormItem<FtFormColumnCustom<any>>(props => {
    const { valueComputed } = useFormItem({ props });

    return () => (
      <FtEleFormItem
        label={toValue(props.column.title)}
        prop={getField(props.column)}
        extra={toValue(props.column.extra)}
      >
        {props.isView ? (
          <div>{valueComputed.value}</div>
        ) : (
          <ElInput v-model={valueComputed.value} {...props.unrefsProps} />
        )}
      </FtEleFormItem>
    );
  }),
);
```

::: tip element 适配器的 `props.unrefsProps`
element 适配器的 `defineFormItem` 会额外传入 `unrefsProps`（已经 `unrefs` 处理过的列 `props`），可直接透传给 Element Plus 组件；其他适配器可自行使用 `@ftjs/core` 的 `unrefs(props.column.props)`。
:::

### @ftjs/tdesign

```tsx
import { Refs, useFormItem } from "@ftjs/core";
import { registerForm, defineFormItem, type TdColumnBase } from "@ftjs/tdesign";
import { FormItem, Input, type InputProps } from "tdesign-vue-next";
import { toValue } from "vue";

interface FtFormColumnCustom<T extends Record<string, any>>
  extends TdColumnBase<T> {
  type: "custom";
  props?: Refs<InputProps>;
}

declare module "@ftjs/tdesign" {
  export interface RegisterColumnMap<FormData extends Record<string, any>> {
    custom: FtFormColumnCustom<FormData>;
  }
}

registerForm(
  "custom",
  defineFormItem<FtFormColumnCustom<any>>(props => {
    const { valueComputed } = useFormItem({ props });

    return () => (
      <FormItem name={props.column.field} label={toValue(props.column.title)}>
        {props.isView ? (
          <div>{valueComputed.value}</div>
        ) : (
          <Input v-model:value={valueComputed.value} {...props.unrefsProps} />
        )}
      </FormItem>
    );
  }),
);
```

## 完整示例

- [element 自定义组件 Upload](/element/examples/custom-upload/)
- [tdesign 自定义组件 Upload](/tdesign/examples/custom-upload/)

## 注意事项

- 注册需要在表单初始化渲染之前完成；可以懒注册来拆分 chunk
- `valueComputed` 是 `computed` 的 getter/setter，修改嵌套值请整体赋值（如 `valueComputed.value = [...]`）
- 列上配置的 `fields`、`valueGetter`、`valueSetter` 会自动在 `useFormItem` 中生效
- 自定义组件可安全调用 `useFormPending()` 登记上传等异步任务
