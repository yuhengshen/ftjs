import { Refs, useFormItem, useLocale } from "@ftjs/core";
import { ElMention } from "element-plus";
import FtEleFormItem from "../form-item";
import { EleColumnBase, defineFormItem } from "../define";
import { useFormItemProps } from "../composables";
import { ComponentProps } from "vue-component-type-helpers";
import { ExtractEventsFromProps } from "../../type";

type MentionProps = ComponentProps<typeof ElMention>;
export interface FtFormColumnMention<T extends Record<string, any>>
  extends EleColumnBase<T> {
  /**
   * 提及
   */
  type: "mention";
  props?: Refs<MentionProps> & ExtractEventsFromProps<MentionProps>;
}

export default defineFormItem<FtFormColumnMention<any>>(props => {
  const { valueComputed } = useFormItem({ props });

  const formItemProps = useFormItemProps(props.column, valueComputed);
  const locale = useLocale();

  const renderText = () => {
    return valueComputed.value ?? "-";
  };

  return () => {
    return (
      <FtEleFormItem {...formItemProps.value}>
        {props.isView ? (
          renderText()
        ) : (
          <ElMention
            v-model={valueComputed.value}
            placeholder={locale.value.placeholder.input()}
            {...props.unrefsProps}
          />
        )}
      </FtEleFormItem>
    );
  };
});
