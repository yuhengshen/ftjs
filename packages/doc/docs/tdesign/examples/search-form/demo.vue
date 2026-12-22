<script setup lang="ts">
import { ref } from "vue";
import { FtTdFormSearch, FtTdFormSearchProps } from "@ftjs/tdesign";

interface Data {
  name?: string;
  status?: string;
  type?: string;
}

const formData = ref<Data>({});

const columns: FtTdFormSearchProps<Data>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
  },
  {
    field: "status",
    title: "状态",
    type: "select",
    props: {
      options: [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ],
    },
  },
  {
    field: "type",
    title: "类型",
    type: "select",
    props: {
      options: [
        { label: "个人", value: "person" },
        { label: "企业", value: "company" },
      ],
    },
  },
];

const loading = ref(false);

const handleSubmit = (data: Data) => {
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
    console.log("search", data);
  }, 300);
};
</script>

<template>
  <div>
    <FtTdFormSearch
      v-model:formData="formData"
      cache="tdesign-form-search-demo-example"
      :columns="columns"
      @submit="handleSubmit"
    />
    <p style="margin-top: 16px">当前搜索条件：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
