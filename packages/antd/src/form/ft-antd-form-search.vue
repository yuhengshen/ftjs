<script setup lang="ts" generic="F extends Record<string, any>">
import {
  getField,
  useForm,
  useLocale,
  type FtFormValidateResult,
} from "@ftjs/core";
import { FtAntdFormSearchProps, useRules } from "./index";
import type { ValidateErrorEntity } from "ant-design-vue/es/form/interface";
import {
  FormInstance,
  FormProps,
  TreeProps,
  Tree,
  Button,
  Modal,
  FormItem,
  Badge,
  Form,
  message,
} from "ant-design-vue";
import { computed, ref, toValue, useId } from "vue";
import FormContent from "./form-content.vue";
import { SettingOutlined, SwapOutlined } from "@ant-design/icons-vue";

defineOptions({
  name: "FtAntdFormSearch",
  inheritAttrs: false,
});

const props = defineProps<FtAntdFormSearchProps<F>>();

const locale = useLocale();

const {
  visibleColumns,
  form,
  resetToDefault,
  getFormData,
  columnsSort,
  columnsChecked,
  resetColumnsChecked,
  resetColumnsSort,
  setAsDefault,
  setFormData,
  isPending,
} = useForm<FtAntdFormSearchProps<F>>(props);

const { rules } = useRules(props);

const formRef = ref<FormInstance>();

const blockIfPending = () => {
  if (!isPending?.value) return false;
  message.warning(
    locale.value.form.pending ?? "有操作正在进行，请等待完成后再提交",
  );
  return true;
};

const handleSubmitCapture = (event: Event) => {
  if (!blockIfPending()) return;
  event.preventDefault();
  event.stopImmediatePropagation();
};

/**
 * 校验表单并返回结果：
 * - pending：存在进行中的异步任务（如上传），已提示并拦截
 * - invalid：字段校验失败
 * - valid：校验通过（未挂载表单实例时也视为通过）
 */
const validate = async (): Promise<FtFormValidateResult> => {
  if (blockIfPending()) return "pending";
  if (!formRef.value) return "valid";
  try {
    await formRef.value.validate();
  } catch {
    return "invalid";
  }
  if (blockIfPending()) return "pending";
  return "valid";
};

/**
 * 与内置提交按钮保持同一路径：
 * 触发 onSubmit 回调 → 校验字段 → 通过时 onFinish / 失败时 onFinishFailed + scrollToFirstError。
 * 默认 onFinish 会调用 ftjs 的 onSubmit(getFormData())；internalFormProps 可覆盖各回调。
 */
const submit = async () => {
  if (blockIfPending()) return;
  const form = formRef.value;
  if (!form) return;
  const merged = formProps.value;
  const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
  merged.onSubmit?.(submitEvent);
  let values: Record<string, unknown>;
  try {
    values = await form.validate();
  } catch (errorInfo) {
    const info = errorInfo as ValidateErrorEntity;
    await merged.onFinishFailed?.(info);
    if (merged.scrollToFirstError && info?.errorFields?.length) {
      const options =
        typeof merged.scrollToFirstError === "object"
          ? merged.scrollToFirstError
          : {};
      form.scrollToField(info.errorFields[0].name, options);
    }
    return;
  }
  if (blockIfPending()) return;
  await merged.onFinish?.(values);
};

const formProps = computed<FormProps>(() => {
  return {
    layout: "inline",
    labelCol: {
      style: {
        width: "100px",
      },
    },
    wrapperCol: {
      style: {
        // 这样定义宽度，可以方便后续修改
        width: `var(--ft-form-control-width, 200px)`,
      },
    },
    ...props.internalFormProps,
    model: form.value,
    onFinish: async () => {
      if (blockIfPending()) return;
      const formData = getFormData();
      await props.onSubmit?.(formData);
    },
    rules: rules.value,
  };
});

const settingModal = ref(false);

type TreeNode = Exclude<TreeProps["treeData"], undefined>[number];

let oldSortList: TreeNode[] = [];
const createColumnsTree = () => {
  const treeData: TreeNode[] = [
    {
      title: locale.value.searchSettings.selectAll,
      key: "__all",
      children: [],
    },
  ];

  const children: TreeNode[] = [];

  for (const column of props.columns) {
    const key = getField(column);
    children.push({
      title: toValue(column.title),
      key: key,
      isLeaf: true,
    });
  }
  children.sort((a, b) => {
    const aSort = columnsSort.value[a.key]!;
    const bSort = columnsSort.value[b.key]!;
    return aSort - bSort;
  });
  oldSortList = [...children];
  treeData[0].children = children;
  return { treeData };
};

const columnsTree = ref<TreeNode[]>([]);
const columnsCheckedTree = ref<string[]>([]);
const setting = () => {
  const { treeData } = createColumnsTree();
  columnsTree.value = treeData;
  columnsCheckedTree.value = JSON.parse(JSON.stringify(columnsChecked.value));
  settingModal.value = true;
};

const onSettingOk = () => {
  settingModal.value = false;
  columnsChecked.value = columnsCheckedTree.value;
  // 重新整理排序
  const list = columnsTree.value[0].children!;
  const oldColumnsSort = {
    ...columnsSort.value,
  };
  const newColumnsSort: Record<string, number> = {};
  list.forEach((e, idx) => {
    const oldNode = oldSortList[idx];
    const oldField = oldNode.key;
    // 当前位置，旧的 sort 值
    const oldSort = oldColumnsSort[oldField]!;
    const curField = e.key;
    newColumnsSort[curField] = oldSort;
  });
  columnsSort.value = newColumnsSort;
};

const onCancel = () => {
  resetColumnsChecked();
  resetColumnsSort();
  settingModal.value = false;
};

const id = useId();

const allowDrop = ({ dropNode, dropPosition }) => {
  if (dropNode.isLeaf && dropPosition === 1) return true;
  if (dropNode.key === "__all" && dropPosition === 0) return true;
  return false;
};

const onDrop = info => {
  const dragNode = info.dragNode;
  const position = info.dropPosition;
  const list = columnsTree.value[0].children!;
  const fromIndex = list.findIndex(e => e.key === dragNode.key);
  const toIndex = position > fromIndex ? position - 1 : position;
  list.splice(fromIndex, 1);
  list.splice(toIndex, 0, dragNode);
};

const hideCountNum = computed<number>(() => {
  return props.cache ? props.columns.length - columnsChecked.value.length : 0;
});

defineExpose({
  formInstance: formRef,
  formData: form,
  resetToDefault,
  getFormData,
  setFormData,
  setAsDefault,
  isPending,
  validate,
  submit,
});
</script>

<template>
  <Modal
    v-model:open="settingModal"
    :mask="false"
    :width="260"
    :maskClosable="false"
    :z-index="modalZIndex"
    destroyOnClose
  >
    <template #title>
      <span>
        {{ locale.searchSettings.title }}
        <span style="font-size: 12px; color: gray">
          {{ locale.searchSettings.dragHint }}
        </span>
      </span>
    </template>
    <template #footer>
      <div style="text-align: center">
        <Button type="primary" danger @click="onCancel">
          {{ locale.searchSettings.reset }}
        </Button>
        <Button type="primary" @click="onSettingOk">
          {{ locale.searchSettings.save }}
        </Button>
      </div>
    </template>

    <Tree
      :treeData="columnsTree"
      v-model:checkedKeys="columnsCheckedTree"
      checkable
      :selectable="false"
      draggable
      blockNode
      :expandedKeys="['__all']"
      :virtual="false"
      :allowDrop="allowDrop"
      @drop="onDrop"
    >
      <template #title="node">
        <div style="display: flex">
          <span>{{ node.title }}</span>
          <SwapOutlined
            v-if="node.key !== '__all'"
            :rotate="90"
            style="margin-left: auto; color: gray"
          />
        </div>
      </template>
    </Tree>
  </Modal>

  <Form
    ref="formRef"
    :name="id"
    style="gap: 10px"
    v-bind="{ ...$attrs, ...formProps }"
    @submit.capture="handleSubmitCapture"
  >
    <FormContent :columns="visibleColumns" :is-view="isView" />

    <FormItem style="--ft-form-control-width: 220px">
      <div style="display: flex; gap: 10px">
        <Badge v-if="cache" :count="hideCountNum">
          <Button @click="setting">
            <template #icon>
              <SettingOutlined />
            </template>
            {{ locale.form.settings }}
          </Button>
        </Badge>
        <Button type="primary" htmlType="submit" :loading="loading">
          {{ locale.form.search }}
        </Button>
        <Button
          type="primary"
          danger
          htmlType="reset"
          @click="() => resetToDefault()"
        >
          {{ locale.form.reset }}
        </Button>
      </div>
    </FormItem>
  </Form>
</template>
