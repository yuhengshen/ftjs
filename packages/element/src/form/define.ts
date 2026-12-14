import { FtFormColumnBase, Unrefs } from "@ftjs/core";
import {
  defineComponent,
  SetupContext,
  type MaybeRefOrGetter,
  type VNodeChild,
} from "vue";
import type { FormItemRule } from "element-plus";

export interface EleColumnBase<FormData extends Record<string, any>>
  extends FtFormColumnBase<FormData> {
  /**
   * 校验规则，支持响应式
   */
  rules?: MaybeRefOrGetter<FormItemRule | FormItemRule[]>;
  /**
   * 表单项下方的说明文字
   */
  extra?: MaybeRefOrGetter<VNodeChild>;
}

export interface FormItemProps<Column extends EleColumnBase<any>> {
  column: Column;
  isView: boolean;
  unrefsProps: Unrefs<Column["props"]>;
}

export function defineFormItem<Column extends EleColumnBase<any>>(
  setup: (props: FormItemProps<Column>, ctx: SetupContext) => any,
) {
  return defineComponent(setup, {
    props: {
      column: Object,
      isView: Boolean,
      unrefsProps: Object,
    } as any,
  });
}
