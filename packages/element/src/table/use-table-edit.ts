import { get, flattenTableColumns } from "@ftjs/core";
import {
  computed,
  nextTick,
  reactive,
  ref,
  shallowRef,
  toRaw,
  toValue,
  watch,
  type Ref,
} from "vue";
import type { FormInstance } from "element-plus";
import type { FtEleTableProps } from "./types";
import type { EditConfig, FtEleTableColumn } from "./column-edit";

export interface EditSession<T extends Record<string, any>> {
  key: any;
  /**
   * 正在编辑的行（原始对象）
   */
  row: T;
  /**
   * 进入编辑时的快照，用于取消编辑时回滚
   */
  backup: T;
}

/**
 * 深拷贝行数据，优先使用 structuredClone 以保留 Date / undefined / BigInt
 */
function snapshotRow<V>(value: V): V {
  const raw = toRaw(value as any);
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(raw) as V;
    } catch {
      // 含有无法克隆的值时降级
    }
  }
  return JSON.parse(JSON.stringify(raw)) as V;
}

/**
 * 行内编辑
 *
 * 编辑直接作用于原始行数据（与 vxe-table 行为一致），因此：
 * - 校验使用常驻隐藏表单，虚拟滚动卸载单元格后仍可校验
 * - 保存前比对会话引用与数据版本号，异步校验期间切换行或改数据都会放弃保存
 * - 对象身份比较统一走 toRaw，写入走响应式代理
 */
export function useTableEdit<
  T extends Record<string, any>,
  S extends Record<string, any>,
>(props: FtEleTableProps<T, S>) {
  const rowKey = computed(() => props.keyField ?? "id");

  const getRowKey = (row: T) => get(row, rowKey.value);

  const findRow = (key: any) => {
    const row = props.tableData.find(row => getRowKey(row) === key);
    return row == null ? undefined : (toRaw(row) as T);
  };

  const session = shallowRef<EditSession<T> | null>(
    null,
  ) as Ref<EditSession<T> | null>;

  /**
   * 数据版本号，校验期间数据变化即作废校验结果
   */
  const version = ref(0);

  const formRef = ref<FormInstance>();

  const errors = ref<Record<string, string>>({});

  /**
   * 当前编辑行（响应式代理，保证 shallowRef 数据源也能被校验感知）
   */
  const editingRow = computed<T | undefined>(() => {
    if (!session.value) return undefined;
    const row = findRow(session.value.key);
    return row ? (reactive(row) as T) : undefined;
  });

  /**
   * 可编辑字段及其校验规则
   */
  const editableFields = computed(() => {
    const fields: { field: string; rules: any }[] = [];

    const columns = flattenTableColumns(
      props.columns as any,
    ) as FtEleTableColumn<T, S>[];

    for (const column of columns) {
      const edit = column.edit as EditConfig | undefined;
      if (!edit || typeof edit === "string") continue;

      const field = (edit.field ?? column.field) as string;
      if (!field) continue;

      fields.push({ field, rules: toValue(edit.rules) });
    }

    return fields;
  });

  /**
   * 隐藏表单的校验规则
   *
   * 只在这里声明规则，避免 FormItem 重复注册导致 validator 执行两次。
   */
  const rules = computed(() => {
    const result: Record<string, any> = {};
    for (const item of editableFields.value) {
      if (item.rules) result[item.field] = item.rules;
    }
    return result;
  });

  const isEditing = (row: T) => {
    return session.value != null && session.value.key === getRowKey(row);
  };

  const clearError = (field: string) => {
    if (!errors.value[field]) return;
    const next = { ...errors.value };
    delete next[field];
    errors.value = next;
  };

  /**
   * 通知数据已变更，让进行中的校验失效
   */
  const touch = () => {
    version.value++;
  };

  const reset = () => {
    session.value = null;
    errors.value = {};
  };

  const startEdit = async (row: T) => {
    const key = getRowKey(row);
    if (key == null) {
      console.warn("[@ftjs/element] 行内编辑需要设置 keyField 或行数据包含 id");
      return;
    }
    if (session.value?.key === key) return;
    if (session.value) cancelEdit();

    session.value = {
      key,
      row: toRaw(row) as T,
      backup: snapshotRow(row),
    };
    errors.value = {};
    version.value = 0;
    await nextTick();
  };

  const cancelEdit = () => {
    const current = session.value;
    if (!current) return;

    // 只有当前行仍是进入编辑时的对象才回滚，避免覆盖刷新后的新数据。
    // 比较用原始对象，写入用响应式代理，保证外部 computed / 排序能感知回滚。
    const raw = findRow(current.key);
    if (raw && raw === current.row) {
      const row = reactive(raw) as Record<string, any>;
      Object.keys(row).forEach(key => {
        delete row[key];
      });
      Object.assign(row, current.backup);
    }

    reset();
  };

  /**
   * 校验编辑行
   *
   * 默认启用版本检测：校验期间数据发生变化或编辑会话已切换时，
   * 校验结果不可信，不写回错误提示并直接返回 `false`。
   */
  const validateEdit = async () => {
    const target = session.value;
    if (!target) return true;
    await nextTick();

    // 先让排队中的数据变更 watcher 执行完再记录版本号，
    // 否则「改完值立刻校验」会被误判成校验期间的变化
    const baseVersion = version.value;

    let form = formRef.value;
    if (!form) {
      // 表单首次渲染可能晚于一次 nextTick
      await nextTick();
      form = formRef.value;
    }

    // 没有校验规则时无需等待表单
    if (!form) return Object.keys(rules.value).length === 0;

    const nextErrors: Record<string, string> = {};

    try {
      await form.validate();
    } catch (e: any) {
      const fields = e && typeof e === "object" ? e : {};
      for (const [field, value] of Object.entries(fields)) {
        const first = Array.isArray(value) ? value[0] : value;
        nextErrors[field] =
          (first as any)?.message ?? "校验失败，请检查填写内容";
      }
      if (!Object.keys(nextErrors).length) {
        nextErrors[editableFields.value[0]?.field ?? "unknown"] =
          "校验失败，请检查填写内容";
      }
    }

    // 会话已切换或数据已变化：结果作废，既不写错误也不算通过
    if (session.value !== target || version.value !== baseVersion) {
      return false;
    }

    errors.value = nextErrors;
    return Object.keys(nextErrors).length === 0;
  };

  const saveEdit = async () => {
    const current = session.value;
    if (!current) return true;

    // 记录保存开始时的数据版本，校验期间数据变化则放弃本次保存
    await nextTick();
    const baseVersion = version.value;

    const valid = await validateEdit();

    if (session.value !== current) return false;
    if (!valid) return false;
    if (version.value !== baseVersion) return false;
    // 兜底：行对象可能在等待期间被替换
    if (findRow(current.key) !== current.row) return false;

    reset();

    props.onEditSave?.(reactive(current.row) as T);
    props["onUpdate:tableData"]?.([...props.tableData]);

    return true;
  };

  /**
   * 获取当前编辑行（响应式代理，业务修改会触发版本号递增）
   */
  const getEditingRow = () => editingRow.value;

  // 监听编辑行：被删除或被新对象替换时结束会话，数据变更时递增版本号。
  // 复用 editingRow（响应式代理），不再重复查找行对象。
  watch(
    editingRow,
    row => {
      const current = session.value;
      if (!current) return;

      if (!row || (toRaw(row) as T) !== current.row) {
        reset();
        return;
      }

      touch();
    },
    { deep: true },
  );

  return {
    editingRow,
    editableFields,
    rules,
    formRef,
    errors,
    isEditing,
    clearError,
    touch,
    startEdit,
    cancelEdit,
    validateEdit,
    saveEdit,
    getEditingRow,
    getRowKey,
  };
}
