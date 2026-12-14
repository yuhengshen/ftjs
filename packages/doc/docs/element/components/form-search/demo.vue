<script setup lang="ts">
import { FtEleFormSearch, FtEleFormSearchProps } from "@ftjs/element";
import { ref } from "vue";

interface Data {
  name?: string;
  status?: string;
  date?: string[];
}

const formData = ref<Data>();

const columns: FtEleFormSearchProps<Data>["columns"] = [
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
    field: "date",
    title: "创建时间",
    type: "date-picker",
    props: {
      type: "daterange",
      valueFormat: "YYYY-MM-DD",
    },
  },
];

const loading = ref(false);

const handleSubmit = (data: Data) => {
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
    console.log("search", data);
  }, 600);
};
</script>

<template>
  <div>
    <FtEleFormSearch
      v-model:formData="formData"
      cache="element-form-search-demo"
      :columns
      :loading
      @submit="handleSubmit"
    />
    <p style="margin-top: 16px">当前搜索条件：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
