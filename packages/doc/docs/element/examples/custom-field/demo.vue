<script setup lang="tsx">
import { ref } from "vue";
import { Refs, useFormItem, getField } from "@ftjs/core";
import {
  defineFormItem,
  registerForm,
  FtEleFormItem,
  FtEleForm,
  type EleColumnBase,
  type FtEleFormProps,
} from "@ftjs/element";
import { ElInput, ElTag } from "element-plus";
import { toValue } from "vue";

interface FtFormColumnColorTag<T extends Record<string, any>>
  extends EleColumnBase<T> {
  type: "color-tag";
  props?: Refs<{
    presets?: string[];
  }>;
}

declare module "@ftjs/element" {
  export interface RegisterColumnMap<FormData extends Record<string, any>> {
    "color-tag": FtFormColumnColorTag<FormData>;
  }
}

registerForm(
  "color-tag",
  defineFormItem<FtFormColumnColorTag<any>>(props => {
    const { valueComputed } = useFormItem({ props });

    return () => {
      const presets = props.unrefsProps?.presets ?? [
        "#1677ff",
        "#52c41a",
        "#faad14",
        "#f5222d",
      ];
      return (
        <FtEleFormItem
          label={toValue(props.column.title)}
          prop={getField(props.column)}
          extra={toValue(props.column.extra)}
        >
          {props.isView ? (
            <ElTag color={valueComputed.value || undefined}>
              {valueComputed.value || "-"}
            </ElTag>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ElInput
                v-model={valueComputed.value}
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
        </FtEleFormItem>
      );
    };
  }),
);

interface Data {
  themeColor: string;
  name: string;
}

const formData = ref<Data>({
  themeColor: "#1677ff",
  name: "",
});

const columns: FtEleFormProps<Data>["columns"] = [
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

const onSubmit = async (data: Data) => {
  console.log("提交", data);
};
</script>

<template>
  <div>
    <FtEleForm
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
    <p>当前值：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
