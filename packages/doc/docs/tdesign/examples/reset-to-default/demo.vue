<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { Button, MessagePlugin } from "tdesign-vue-next";
import { FtTdForm, FtTdFormProps } from "@ftjs/tdesign";

interface Data {
  name: string;
  remark: string;
}

const formData = ref<Data>({
  name: "张三",
  remark: "默认备注",
});

const formRef = useTemplateRef("form");

const columns: FtTdFormProps<Data>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    defaultValue: "张三",
  },
  {
    field: "remark",
    title: "备注",
    type: "textarea",
    defaultValue: "默认备注",
  },
];

function setCurrentAsDefault() {
  formRef.value?.setAsDefault();
  MessagePlugin.success("已把当前值设为默认值");
}

function setPresetDefault() {
  formRef.value?.setAsDefault({ name: "李四", remark: "预设默认备注" });
  MessagePlugin.success("已设置预设默认值");
}

function reset() {
  formRef.value?.resetToDefault();
}

const onSubmit = async (data: Data) => {
  console.log(data);
};
</script>

<template>
  <div>
    <div style="margin-bottom: 12px; display: flex; gap: 8px">
      <Button @click="setCurrentAsDefault">以当前值为默认值</Button>
      <Button @click="setPresetDefault">设置预设默认值</Button>
      <Button @click="reset">重置</Button>
    </div>
    <FtTdForm
      ref="form"
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
  </div>
</template>
