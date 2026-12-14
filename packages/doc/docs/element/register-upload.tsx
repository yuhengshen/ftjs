import { Refs, useFormItem, getField } from "@ftjs/core";
import {
  registerForm,
  defineFormItem,
  FtEleFormItem,
  type EleColumnBase,
} from "@ftjs/element";
import {
  ElUpload,
  ElButton,
  type UploadProps,
  type UploadProgressEvent,
  type UploadRequestOptions,
  type UploadUserFile,
} from "element-plus";
import { onBeforeUnmount, toValue } from "vue";

interface FtFormColumnCustomUpload<_FormData extends Record<string, any>>
  extends EleColumnBase<_FormData> {
  /**
   * 自定义文件上传
   */
  type: "custom-upload";
  /**
   * 这里的 props 全部可选，业务方按需传入即可
   */
  props?: Refs<Partial<UploadProps>>;
}

// 把新类型注册进表单系统的类型定义
declare module "@ftjs/element" {
  export interface RegisterColumnMap<FormData extends Record<string, any>> {
    "custom-upload": FtFormColumnCustomUpload<FormData>;
  }
}

/**
 * 本地模拟上传
 *
 * 直接把文件转成 objectURL，不会把文件发送到任何外部服务。
 * 真实项目中替换为调用自己的上传接口即可。
 *
 * 注意：只通过 resolve 返回结果即可，Element Plus 会在 then 里调用 onSuccess；
 * 不要再手动调用 onSuccess，否则成功回调会执行两次。
 */
/**
 * 自行创建的 objectURL，需要在组件卸载时释放
 */
const createdUrls = new Set<string>();

function mockUpload(options: UploadRequestOptions) {
  const { file, onProgress } = options;

  return new Promise<{ url: string }>(resolve => {
    let percent = 0;

    const timer = setInterval(() => {
      percent += 25;
      onProgress({ percent } as UploadProgressEvent);

      if (percent < 100) return;

      clearInterval(timer);
      const url = URL.createObjectURL(file);
      createdUrls.add(url);
      resolve({ url });
    }, 100);
  });
}

interface UploadResponse {
  url?: string;
}

/**
 * 预览地址
 *
 * ElUpload 在卸载时会释放它自己创建的 blob URL（file.url），
 * 因此优先使用上传响应里的地址，业务方需自行管理该 URL 的生命周期。
 */
function getPreviewUrl(file: UploadUserFile) {
  const response = file.response as UploadResponse | undefined;
  return response?.url ?? file.url;
}

let hasRegistered = false;

export default function register() {
  if (hasRegistered) {
    return;
  }
  hasRegistered = true;

  registerForm(
    "custom-upload",
    defineFormItem<FtFormColumnCustomUpload<any>>(columns => {
      const { valueComputed } = useFormItem({ props: columns });

      onBeforeUnmount(() => {
        createdUrls.forEach(url => URL.revokeObjectURL(url));
        createdUrls.clear();
      });

      return () => {
        const files = (valueComputed.value ?? []) as UploadUserFile[];
        return (
          <FtEleFormItem
            label={toValue(columns.column.title)}
            prop={getField(columns.column)}
            extra="自定义上传组件，支持查看模式下预览（本地模拟上传，不会发送到外部服务）"
          >
            {columns.isView ? (
              files.length ? (
                files.map(file => (
                  <a
                    key={file.uid ?? file.name}
                    href={getPreviewUrl(file)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "block",
                      color: "var(--el-color-primary)",
                    }}
                  >
                    {file.name}
                  </a>
                ))
              ) : (
                <span>-</span>
              )
            ) : (
              <ElUpload
                v-model:file-list={valueComputed.value}
                list-type="picture-card"
                http-request={mockUpload}
                {...columns.unrefsProps}
              >
                <ElButton type="primary" link>
                  + 上传
                </ElButton>
              </ElUpload>
            )}
          </FtEleFormItem>
        );
      };
    }),
  );
}
