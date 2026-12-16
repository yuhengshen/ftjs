import { get } from "@ftjs/core";
import { toValue } from "vue";
import XEUtils from "xe-utils";
import type { VxeTableDefines, VxeTablePropTypes } from "vxe-table";
import { validators } from "vxe-table";
import type { EditConfig } from "./column-edit";

type ValidatorRule<T> = VxeTableDefines.ValidatorRule<T>;
type ValidatorParams<T> = VxeTableDefines.RuleValidatorParams<T>;

/**
 * 执行规则里的校验函数
 *
 * 兼容函数与全局注册的字符串校验器。
 */
const callRuleValidator = <T>(
  validator: ValidatorRule<T>["validator"],
  params: ValidatorParams<T>,
) => {
  if (typeof validator === "function") {
    return validator(params);
  }

  if (typeof validator === "string") {
    const handle = validators.get(validator) as any;
    const method =
      handle?.tableCellValidatorMethod || handle?.cellValidatorMethod;
    if (method) {
      return method(params);
    }
    console.warn(`[@ftjs/element] 未注册的校验器: ${validator}`);
  }

  return undefined;
};

/**
 * 按 vxe-table 内置规则校验单个值
 *
 * vxe 的 required / min / max / pattern / type 规则默认读取列 `field`
 * 对应的值，这里复刻它的判断逻辑以支持编辑字段与列字段不一致的场景。
 */
const validateBuiltinRule = <T>(
  rule: ValidatorRule<T>,
  cellValue: any,
): Error | undefined => {
  const { type, min, max, pattern, required } = rule;
  const isArrType = type === "array";
  const isArrVal = XEUtils.isArray(cellValue);

  let hasEmpty = true;
  if (isArrType || isArrVal) {
    hasEmpty = !isArrVal || !cellValue.length;
  } else if (XEUtils.isString(cellValue)) {
    hasEmpty = cellValue.trim() === "";
  } else {
    hasEmpty = cellValue === "" || XEUtils.eqNull(cellValue);
  }

  const isNumType = type === "number";
  const numVal = isNumType
    ? XEUtils.toNumber(cellValue)
    : XEUtils.getSize(cellValue);

  let invalidValue = false;
  if (isNumType && isNaN(cellValue)) {
    invalidValue = true;
  }
  if (!XEUtils.eqNull(min) && numVal < XEUtils.toNumber(min)) {
    invalidValue = true;
  }
  if (!XEUtils.eqNull(max) && numVal > XEUtils.toNumber(max)) {
    invalidValue = true;
  }
  if (pattern) {
    const reg = XEUtils.isRegExp(pattern) ? pattern : new RegExp(pattern);
    if (!reg.test(cellValue)) {
      invalidValue = true;
    }
  }

  const shouldError = required
    ? hasEmpty || invalidValue
    : !hasEmpty && invalidValue;

  if (!shouldError) return undefined;

  return new Error(rule.content ?? rule.message ?? "校验失败");
};

/**
 * 把规则改写到编辑字段上
 *
 * vxe 按列的 `field` 读取值并查找规则，配置 `edit.field` 后
 * 实际编辑的是另一个字段，因此需要把校验读取的值重定向到编辑字段。
 */
const remapRuleToEditField = <T>(
  rule: ValidatorRule<T>,
  editField: string,
): ValidatorRule<T> => {
  const originalValidator = rule.validator;

  return {
    ...rule,
    validator: (params: ValidatorParams<T>) => {
      const cellValue = get(params.row as Record<string, any>, editField);
      const nextParams = {
        ...params,
        cellValue,
        field: editField,
      };

      if (originalValidator) {
        return callRuleValidator(originalValidator, nextParams);
      }

      return validateBuiltinRule(rule, cellValue);
    },
  };
};

interface EditableColumn {
  field: string;
  children?: EditableColumn[];
  edit?: string | EditConfig;
}

/**
 * 生成 vxe 的 editRules
 *
 * - 键使用 `column.field`（vxe 按列字段查找规则）
 * - 配置了 `edit.field` 且与列字段不同时，转换规则使其校验编辑字段的值
 * - 递归收集分组表头内的叶子列
 */
export function createEditRules<T extends Record<string, any>>(
  columns: EditableColumn[],
): VxeTablePropTypes.EditRules<T> {
  const result: Record<string, any> = {};

  const walk = (list: EditableColumn[]) => {
    for (const column of list) {
      if (column.children?.length) {
        walk(column.children);
        continue;
      }

      const edit = column.edit as EditConfig | undefined;
      if (!edit || typeof edit === "string") continue;

      const rules = toValue(edit.rules);
      if (!rules?.length) continue;

      const field = column.field;
      const editField = edit.field;
      const finalRules =
        editField && editField !== field
          ? rules.map(rule => remapRuleToEditField(rule, editField))
          : rules;

      // 直接使用完整字段名作为键：vxe 查找规则时优先按完整键读取。
      // 不能用深路径赋值，否则 info 与 info.name 同时配置规则时会相互覆盖。
      result[field] = finalRules;
    }
  };

  walk(columns);
  return result as VxeTablePropTypes.EditRules<T>;
}
