<script setup lang="tsx">
import { ref } from "vue";
import { Refs, useFormItem, unrefs } from "@ftjs/core";
import {
  defineFormItem,
  registerForm,
  type AntdColumnBase,
  FtAntdForm,
  FtAntdFormProps,
} from "@ftjs/antd";
import { FormItem, Input, Tag } from "ant-design-vue";
import { toValue } from "vue";

interface FtFormColumnColorTag<T extends Record<string, any>>
  extends AntdColumnBase<T> {
  type: "color-tag";
  props?: Refs<{
    presets?: string[];
  }>;
}

declare module "@ftjs/antd" {
  export interface RegisterColumnMap<FormData extends Record<string, any>> {
    "color-tag": FtFormColumnColorTag<FormData>;
  }
}

registerForm(
  "color-tag",
  defineFormItem<FtFormColumnColorTag<any>>(props => {
    const { valueComputed } = useFormItem({ props });

    return () => {
      const presets = unrefs(props.column.props)?.presets ?? [
        "#1677ff",
        "#52c41a",
        "#faad14",
        "#f5222d",
      ];
      return (
        <FormItem
          name={props.column.field as string}
          label={toValue(props.column.title)}
          extra={toValue(props.column.extra)}
        >
          {props.isView ? (
            <Tag color={valueComputed.value || undefined}>
              {valueComputed.value || "-"}
            </Tag>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Input
                v-model:value={valueComputed.value}
                placeholder="输入颜色值"
                style={{ width: 160 }}
              />
              {presets.map(color => (
                <span
                  key={color}
                  onClick={() => (valueComputed.value = color)}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 4,
                    cursor: "pointer",
                    background: color,
                    border:
                      valueComputed.value === color
                        ? "2px solid #000"
                        : "1px solid #d9d9d9",
                  }}
                />
              ))}
            </div>
          )}
        </FormItem>
      );
    };
  }),
);

interface FormData {
  themeColor: string;
  name: string;
}

const formData = ref<FormData>({
  themeColor: "#1677ff",
  name: "",
});

const columns: FtAntdFormProps<FormData>["columns"] = [
  {
    field: "name",
    title: "主题名称",
    type: "input",
    rules: [{ required: true, message: "请输入主题名称" }],
  },
  {
    field: "themeColor",
    title: "主题色",
    type: "color-tag",
    extra: "选择预设颜色或输入自定义颜色值",
    defaultValue: "#1677ff",
  },
];

const onSubmit = async (data: FormData) => {
  console.log("提交", data);
};
</script>

<template>
  <div>
    <FtAntdForm
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
    <p>当前值：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
