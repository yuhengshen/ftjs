<script setup lang="ts" generic="F extends Record<string, any>">
import {
  getField,
  useForm,
  useLocale,
  type FtFormValidateResult,
} from "@ftjs/core";
import { FtTdFormSearchProps } from "./index";
import {
  FormProps,
  Tree,
  Button,
  FormItem,
  Form,
  Dialog,
  Badge,
  TreeOptionData,
  MessagePlugin,
} from "tdesign-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, toValue } from "vue";
import FormContent from "./form-content.vue";
import { SettingIcon, MoveIcon } from "tdesign-icons-vue-next";
import { useRules } from "./composables";

defineOptions({
  name: "FtTdFormSearch",
  inheritAttrs: false,
});

const props = withDefaults(defineProps<FtTdFormSearchProps<F>>(), {
  width: "280px",
  gap: "15px 20px",
});

const locale = useLocale();

const {
  visibleColumns,
  form,
  resetToDefault,
  getFormData,
  setFormData,
  columnsSort,
  columnsChecked,
  resetColumnsChecked,
  resetColumnsSort,
  setAsDefault,
  isPending,
} = useForm<FtTdFormSearchProps<F>>(props);

const formRef = ref<InstanceType<typeof Form>>();

const { rules } = useRules(props);

const blockIfPending = () => {
  if (!isPending?.value) return false;
  MessagePlugin.warning(
    locale.value.form.pending ?? "有操作正在进行，请等待完成后再提交",
  );
  return true;
};

/**
 * 包装 TDesign Form 实例的编程式 submit：
 * pending 时在进入 TDesign 内部前直接拦截，避免原生 submit 被捕获阶段阻止后
 * 残留内部 submitParams（showErrorMessage 等参数污染下一次提交）。
 */
const formInstance = computed(() => {
  const instance = formRef.value;
  if (!instance) return undefined;
  return new Proxy(instance, {
    get(target, prop) {
      if (prop === "submit") {
        return (params?: { showErrorMessage?: boolean }) => {
          if (blockIfPending()) return;
          return (
            target as unknown as {
              submit: (p?: typeof params) => unknown;
            }
          ).submit(params);
        };
      }
      const value = Reflect.get(target, prop, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
});

let formEl: HTMLElement | null = null;

/**
 * 在表单元素的捕获阶段拦截原生 submit：
 * 捕获监听先于 TDesign 内部注册的冒泡监听执行，pending 时直接阻止校验与提交。
 * 直接绑定在 formEl 上，兼容 Shadow DOM 与未挂载到 document 的场景。
 * （TDesign 的 Form 把 onSubmit 声明为校验回调，无法在模板上直接绑定 @submit.capture）
 */
const handleSubmitCapture = (event: Event) => {
  if (!formEl || event.target !== formEl) return;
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
  const instance = formRef.value as unknown as
    | { validate?: () => Promise<boolean | Record<string, unknown>> }
    | undefined;
  if (!instance?.validate) return "valid";
  try {
    const result = await instance.validate();
    if (result !== true) return "invalid";
  } catch {
    return "invalid";
  }
  if (blockIfPending()) return "pending";
  return "valid";
};

const extractFirstError = (result: unknown): string => {
  if (!result || typeof result !== "object") return "";
  const [firstKey] = Object.keys(result);
  if (!firstKey) return "";
  const resArr = (result as Record<string, unknown>)[firstKey];
  if (!Array.isArray(resArr)) return "";
  const firstError = resArr.find(
    item =>
      item &&
      typeof item === "object" &&
      (item as { result?: boolean }).result === false,
  );
  return firstError
    ? String((firstError as { message?: unknown }).message ?? "")
    : "";
};

/**
 * 与内置提交按钮保持同一路径：
 * 使用 TDesign validate 结果生成 onSubmit context（含 firstError）；
 * internalFormProps.onSubmit 可覆盖默认的 ftjs onSubmit(getFormData()) 处理。
 */
const submit = async () => {
  if (blockIfPending()) return;
  const instance = formRef.value as unknown as
    | { validate?: () => Promise<boolean | Record<string, unknown>> }
    | undefined;
  if (!instance?.validate) return;
  let result: boolean | Record<string, unknown>;
  try {
    result = await instance.validate();
  } catch {
    return;
  }
  if (blockIfPending()) return;
  await formProps.value.onSubmit?.({
    validateResult: result,
    firstError: extractFirstError(result),
    e:
      typeof Event !== "undefined"
        ? new Event("submit", { bubbles: true, cancelable: true })
        : undefined,
  } as never);
};

onMounted(() => {
  const instance = formRef.value as unknown as { $el?: Element } | undefined;
  const el = instance?.$el;
  if (!(el instanceof HTMLElement)) return;
  formEl = el;
  formEl.addEventListener("submit", handleSubmitCapture, true);
});

onBeforeUnmount(() => {
  formEl?.removeEventListener("submit", handleSubmitCapture, true);
  formEl = null;
});

const formProps = computed<FormProps>(() => {
  return {
    layout: "inline",
    ...props.internalFormProps,
    data: form.value,
    onSubmit: async context => {
      if (blockIfPending()) return;
      if (context.validateResult !== true) return;
      const formData = getFormData();
      await props.onSubmit?.(formData);
    },
  };
});

const settingModal = ref(false);

let oldSortList: TreeOptionData[] = [];

const createColumnsTree = () => {
  const treeData: TreeOptionData[] = [
    {
      label: locale.value.searchSettings.selectAll,
      value: "__all",
      draggable: false,
      children: [],
    },
  ];

  const children: TreeOptionData[] = [];

  for (const column of props.columns) {
    const key = getField(column);
    children.push({
      label: toValue(column.title),
      value: key,
    });
  }
  children.sort((a, b) => {
    const aSort = columnsSort.value[a.value!];
    const bSort = columnsSort.value[b.value!];
    return aSort - bSort;
  });
  oldSortList = [...children];
  treeData[0].children = children;
  return { treeData };
};

const columnsTree = ref<TreeOptionData[]>([]);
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
  const list = columnsTree.value[0].children as TreeOptionData[];
  const oldColumnsSort = {
    ...columnsSort.value,
  };
  const newColumnsSort: Record<string, number> = {};
  list.forEach((e, idx) => {
    const oldNode = oldSortList[idx];
    const oldField = oldNode.value!;
    // 当前位置，旧的 sort 值
    const oldSort = oldColumnsSort[oldField];
    const curField = e.value!;
    newColumnsSort[curField] = oldSort;
  });
  columnsSort.value = newColumnsSort;
};

const onReset = () => {
  resetColumnsChecked();
  resetColumnsSort();
  settingModal.value = false;
};

const allowDrop = ({ dropNode, dropPosition }) => {
  if (dropNode.value === "__all") return false;
  if (dropPosition === 0) return false;
  return true;
};

const onDrop = ({ dragNode, dropPosition, dropNode }) => {
  const list = columnsTree.value[0].children as TreeOptionData[];
  const fromIndex = list.findIndex(e => e.value === dragNode.value);
  const dragItem = list[fromIndex];
  list.splice(fromIndex, 1);
  const dropNodeIndex = list.findIndex(e => e.value === dropNode.value);
  const toIndex =
    dropPosition > 0 ? dropNodeIndex + dropPosition : dropNodeIndex;
  list.splice(toIndex, 0, dragItem);
};

const hideCountNum = computed<number>(() => {
  return props.cache ? props.columns.length - columnsChecked.value.length : 0;
});

defineExpose({
  formInstance,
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
  <Dialog
    v-model:visible="settingModal"
    mode="modeless"
    :width="260"
    destroyOnClose
  >
    <template #header>
      <span>
        {{ locale.searchSettings.title }}
        <span style="font-size: 12px; color: gray">
          {{ locale.searchSettings.dragHint }}
        </span>
      </span>
    </template>
    <template #footer>
      <div style="text-align: center">
        <Button theme="danger" @click="onReset">
          {{ locale.searchSettings.reset }}
        </Button>
        <Button theme="primary" @click="onSettingOk">
          {{ locale.searchSettings.save }}
        </Button>
      </div>
    </template>

    <Tree
      :data="columnsTree"
      v-model="columnsCheckedTree"
      :expanded="['__all']"
      checkable
      draggable
      line
      style="--td-brand-color-light: none"
      :allowDrop="allowDrop"
      @drop="onDrop"
    >
      <template #operations="{ node }">
        <MoveIcon v-if="node.value !== '__all'" />
      </template>
    </Tree>
  </Dialog>

  <Form
    ref="formRef"
    :style="{
      gap,
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fill, ${width})`,
      '--td-comp-margin-xxl': 0,
    }"
    :rules="rules"
    v-bind="{ ...$attrs, ...formProps }"
  >
    <FormContent :columns="visibleColumns" :is-view="isView" is-search />

    <FormItem>
      <div style="display: flex; gap: 10px">
        <Badge v-if="cache" :count="hideCountNum">
          <Button v-if="cache" theme="primary" ghost @click="setting">
            <template #icon>
              <SettingIcon />
            </template>
            {{ locale.form.settings }}
          </Button>
        </Badge>
        <Button theme="primary" type="submit">
          {{ locale.form.search }}
        </Button>
        <Button theme="danger" @click="() => resetToDefault()">
          {{ locale.form.reset }}
        </Button>
      </div>
    </FormItem>
  </Form>
</template>
