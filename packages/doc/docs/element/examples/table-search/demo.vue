<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { FtEleVxeTable, FtEleVxeTableProps } from "@ftjs/element/vxe-table";

interface Row {
  id: number;
  name: string;
  status: number;
  gender: string;
  address: string;
  createdAt: string;
}

interface Search {
  name?: string;
  status?: number;
  gender?: string;
}

const allData: Row[] = Array.from({ length: 45 }, (_, i) => ({
  id: i + 1,
  name: `用户${i + 1}`,
  status: i % 2,
  gender: i % 2 === 0 ? "male" : "female",
  address: `北京市朝阳区第${i + 1}街道`,
  createdAt: `2024-01-${String((i % 28) + 1).padStart(2, "0")}`,
}));

const tableData = ref<Row[]>([]);
const total = ref(0);
const loading = ref(false);
const tableRef = useTemplateRef("table");

const columns: FtEleVxeTableProps<Row, Search>["columns"] = [
  {
    field: "name",
    title: "姓名",
    minWidth: 140,
    search: {
      type: "input",
      props: { placeholder: "请输入姓名" },
    },
  },
  {
    field: "status",
    title: "状态",
    minWidth: 110,
    search: {
      type: "select",
      props: {
        options: [
          { label: "正常", value: 1 },
          { label: "禁用", value: 0 },
        ],
      },
    },
    formatter: ({ cellValue }) => (cellValue === 1 ? "正常" : "禁用"),
  },
  {
    field: "address",
    title: "地址",
    minWidth: 220,
  },
  {
    field: "createdAt",
    title: "创建时间",
    minWidth: 140,
    sortable: true,
  },
];

const searchColumns: FtEleVxeTableProps<Row, Search>["searchColumns"] = [
  {
    field: "gender",
    title: "性别",
    type: "select",
    props: {
      options: [
        { label: "男", value: "male" },
        { label: "女", value: "female" },
      ],
    },
  },
];

async function handleSearch({
  trigger,
}: {
  trigger: "init" | "refresh" | "pagination";
}) {
  const { page, pageSize } = tableRef.value!.getPagination();
  const searchInfo = tableRef.value!.getSearchInfo();
  loading.value = true;
  await new Promise(resolve => setTimeout(resolve, 300));
  const filtered = allData.filter(item => {
    if (searchInfo.name && !item.name.includes(searchInfo.name)) return false;
    if (searchInfo.status != null && item.status !== searchInfo.status)
      return false;
    if (searchInfo.gender && item.gender !== searchInfo.gender) return false;
    return true;
  });
  const start = (page - 1) * pageSize;
  tableData.value = filtered.slice(start, start + pageSize);
  total.value = filtered.length;
  loading.value = false;
  console.log("search", trigger, { page, pageSize, searchInfo });
}
</script>

<template>
  <div style="height: 540px; display: flex; flex-direction: column">
    <FtEleVxeTable
      ref="table"
      v-model:tableData="tableData"
      :columns="columns"
      :search-columns="searchColumns"
      :total="total"
      :loading="loading"
      cache="element-vxe-table-search-demo"
      @search="handleSearch"
    />
  </div>
</template>
