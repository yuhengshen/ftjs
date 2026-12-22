# 自定义表单项

> 当内置表单项不满足需求时，可以通过 `defineFormItem` + `registerForm` 注册自定义表单项，并扩展 `RegisterColumnMap` 获得类型提示。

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

完整说明与其他适配器的写法请参考 [自定义表单组件](/guide/core/custom-component)。
