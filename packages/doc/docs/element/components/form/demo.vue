<script setup lang="ts">
import { FtEleForm, FtEleFormProps } from "@ftjs/element";
import { ref } from "vue";
import { columns, type Data } from "./config";
import { ElMessage, ElSwitch } from "element-plus";

const formData = ref<Data>();
const isView = ref(false);

const handleSubmit = (data: Data) => {
  console.log(data);
  ElMessage.success("提交成功，请查看控制台");
};
</script>

<template>
  <div>
    <ElSwitch
      v-model="isView"
      active-text="查看"
      inactive-text="编辑"
      style="margin-bottom: 10px"
    />
    <FtEleForm
      v-model:formData="formData"
      :is-view
      :columns
      @submit="handleSubmit"
    />
  </div>
</template>
