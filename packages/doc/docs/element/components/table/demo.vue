<script setup lang="tsx">
import { FtEleTable, FtEleTableProps } from "@ftjs/element";
import { ref, useTemplateRef } from "vue";
import { ElButton, ElButtonGroup, ElMessage, ElTag } from "element-plus";

interface TableData {
  id: number;
  name: string;
  age: number;
  address: string;
  status: number;
  tags: string[];
}

interface SearchData {
  name?: string;
  status?: number;
}

const columns: FtEleTableProps<TableData, SearchData>["columns"] = [
  {
    field: "name",
    title: "姓名",
    width: 160,
    fixed: "left",
    search: "input",
    edit: {
      type: "input",
      rules: [{ required: true, message: "请输入姓名" }],
    },
  },
  {
    field: "age",
    title: "年龄",
    width: 120,
    sortable: true,
    search: "input-number",
    edit: {
      type: "input-number",
      rules: [
        {
          validator: (_rule, value, callback) => {
            if (value != null && value > 100) {
              callback(new Error("年龄不能大于 100"));
              return;
            }
            callback();
          },
        },
      ],
    },
  },
  {
    field: "_base",
    title: "基本信息",
    children: [
      {
        field: "address",
        title: "地址",
        width: 200,
        edit: "input",
      },
      {
        field: "status",
        title: "状态",
        width: 120,
        search: {
          type: "select",
          props: {
            options: [
              { label: "正常", value: 1 },
              { label: "禁用", value: 0 },
            ],
          },
        },
        formatter: ({ cellValue }) => {
          return cellValue === 1 ? "正常" : "禁用";
        },
        edit: {
          type: "select",
          props: {
            options: [
              { label: "正常", value: 1 },
              { label: "禁用", value: 0 },
            ],
          },
        },
      },
    ],
  },
  {
    field: "tags",
    title: "标签",
    width: 220,
    slots: {
      default: ({ row }) => {
        return row.tags?.map(tag => <ElTag>{tag}</ElTag>);
      },
    },
  },
  {
    field: "_action",
    title: "操作",
    width: 160,
    fixed: "right",
    slots: {
      default: ({ row }) => {
        return (
          <ElButtonGroup>
            <ElButton type="primary" link onClick={() => handleEdit(row)}>
              编辑
            </ElButton>
          </ElButtonGroup>
        );
      },
      edit: ({ row }) => {
        return (
          <ElButtonGroup>
            <ElButton type="primary" link onClick={() => handleSave(row)}>
              保存
            </ElButton>
            <ElButton type="danger" link onClick={handleCancel}>
              取消
            </ElButton>
          </ElButtonGroup>
        );
      },
    },
  },
];

const createTableData = () => {
  return Array.from({ length: 20 }, (_, index) => ({
    id: index + 1,
    name: `用户${index + 1}`,
    age: 20 + (index % 20),
    address: `北京市朝阳区第${index + 1}街道`,
    status: index % 3 === 0 ? 0 : 1,
    tags: [`标签${(index % 5) + 1}`],
  }));
};

const tableData = ref<TableData[]>(createTableData());
const loading = ref(false);
const total = ref(200);

const tableRef = useTemplateRef("table");

const handleSearch = () => {
  loading.value = true;
  const pagination = tableRef.value?.getPagination();
  const searchInfo = tableRef.value?.getSearchInfo();
  console.log("search", pagination, searchInfo);

  setTimeout(() => {
    tableData.value = createTableData();
    loading.value = false;
  }, 600);
};

const handleEdit = (row: TableData) => {
  tableRef.value?.startEdit(row);
};

const handleSave = async (row: TableData) => {
  const saved = await tableRef.value?.saveEdit();
  if (saved) {
    ElMessage.success(`已保存 ${row.name}`);
  } else {
    ElMessage.error("请先修正校验错误");
  }
};

const handleCancel = () => {
  tableRef.value?.cancelEdit();
};
</script>

<template>
  <div style="height: 560px">
    <FtEleTable
      ref="table"
      v-model:tableData="tableData"
      :columns
      :loading
      :total
      cache="element-table-demo"
      column-settings
      @search="handleSearch"
    />
  </div>
</template>
