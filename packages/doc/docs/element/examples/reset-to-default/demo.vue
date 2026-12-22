<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { ElButton, ElButtonGroup, ElMessage } from "element-plus";
import { FtEleForm, FtEleFormProps } from "@ftjs/element";

interface Data {
  name: string;
  remark: string;
}

const formData = ref<Data>({
  name: "张三",
  remark: "默认备注",
});

const formRef = useTemplateRef("form");

const columns: FtEleFormProps<Data>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    defaultValue: "张三",
  },
  {
    field: "remark",
    title: "备注",
    type: "input",
    props: { type: "textarea" },
    defaultValue: "默认备注",
  },
];

function setCurrentAsDefault() {
  formRef.value?.setAsDefault();
  ElMessage.success("已把当前值设为默认值");
}

function setPresetDefault() {
  formRef.value?.setAsDefault({ name: "李四", remark: "预设默认备注" });
  ElMessage.success("已设置预设默认值");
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
    <ElButtonGroup style="margin-bottom: 12px">
      <ElButton @click="setCurrentAsDefault">以当前值为默认值</ElButton>
      <ElButton @click="setPresetDefault">设置预设默认值</ElButton>
      <ElButton @click="reset">重置</ElButton>
    </ElButtonGroup>
    <FtEleForm
      ref="form"
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
  </div>
</template>
