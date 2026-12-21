<script setup lang="ts">
import { FtEleForm, type FtEleFormColumn } from "@ftjs/element";
import { ElSwitch } from "element-plus";
import { ref } from "vue";

interface Data {
  name?: string;
  department?: string;
  remark?: string;
}

const isView = ref(false);
const formData = ref<Data>();
const columns: FtEleFormColumn<Data>[] = [
  { field: "name", title: "姓名", type: "input", defaultValue: "张三" },
  { field: "department", title: "部门", type: "input", defaultValue: "研发部" },
  {
    field: "remark",
    title: "备注",
    type: "input",
    defaultValue: "请在周五前确认参会人数。",
    class: "full-row",
    style: { marginBottom: "0" },
    props: { type: "textarea", rows: 2 },
  },
];
</script>

<template>
  <div>
    <ElSwitch v-model="isView" active-text="查看" inactive-text="编辑" />
    <FtEleForm
      v-model:formData="formData"
      class="contact-form"
      :columns
      :is-view
      :internal-form-props="{ labelWidth: 64 }"
      hide-footer
    />
  </div>
</template>

<style scoped>
.contact-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  column-gap: 16px;
  margin-top: 16px;
}

.contact-form :deep(.full-row) {
  grid-column: 1 / -1;
}
</style>
