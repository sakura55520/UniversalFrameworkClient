import 'vue'
import { ElMessage } from 'element-plus'

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $message: typeof ElMessage
  }
}
interface ImportMeta {
  glob: (glob: string) => Record<string, () => Promise<any>>
}
