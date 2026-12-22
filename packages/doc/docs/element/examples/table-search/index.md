# 表格搜索与分页

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示 `FtEleVxeTable` 的搜索表单、额外搜索列、分页与刷新。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- 表格列的 `search` 会自动生成搜索表单，`searchColumns` 可追加额外搜索项
- `@search` 回调携带 `trigger`：`init` / `refresh` / `pagination`
- 分页参数通过 `getPagination()` 获取，搜索条件通过 `getSearchInfo()` 获取
- 传入 `cache` 后开启搜索项配置缓存与 vxe 列配置持久化
- 搜索表单默认使用浮动标签布局（`labelMode="floating"`），可传 `internalFormProps` 覆盖
- 更多说明见 [FtEleVxeTable](/element/components/table/)
