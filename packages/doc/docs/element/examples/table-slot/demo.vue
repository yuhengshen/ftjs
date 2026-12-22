<script setup lang="tsx">
import { ref, useTemplateRef } from "vue";
import { ElButton, ElTag } from "element-plus";
import { FtEleVxeTable, FtEleVxeTableProps } from "@ftjs/element/vxe-table";

interface Row {
  id: number;
  name: string;
  tags: string[];
  status: number;
}

const tableData = ref<Row[]>([
  { id: 1, name: "张三", tags: ["管理", "研发"], status: 1 },
  { id: 2, name: "李四", tags: ["设计"], status: 0 },
  { id: 3, name: "王五", tags: ["运营", "市场"], status: 1 },
]);

const tableRef = useTemplateRef("tableRef");

const columns: FtEleVxeTableProps<Row, any>["columns"] = [
  { field: "name", title: "姓名", minWidth: 120 },
  {
    field: "tags",
    title: "标签",
    minWidth: 200,
    slots: {
      default: ({ row }) => (
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {row.tags?.map(tag => <ElTag>{tag}</ElTag>)}
        </div>
      ),
    },
  },
  {
    field: "status",
    title: "状态",
    minWidth: 100,
    formatter: ({ cellValue }) => (cellValue === 1 ? "正常" : "禁用"),
  },
  {
    field: "_action",
    title: "操作",
    minWidth: 140,
    fixed: "right",
    slots: {
      default: ({ row }) => (
        <ElButton type="primary" link onClick={() => handleReset(row)}>
          重置状态
        </ElButton>
      ),
    },
  },
];

function handleReset(row: Row) {
  row.status = 1;
  console.log("重置", row);
}
</script>

<template>
  <div style="height: 360px; display: flex; flex-direction: column">
    <FtEleVxeTable
      ref="tableRef"
      v-model:tableData="tableData"
      :columns="columns"
      hide-pagination
    >
      <template #pager>
        <div style="padding: 8px 0; text-align: right">
          <ElButton @click="tableRef?.refresh()">刷新</ElButton>
        </div>
      </template>
    </FtEleVxeTable>
  </div>
</template>
