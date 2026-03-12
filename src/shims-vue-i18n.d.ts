import { ComponentCustomProperties } from 'vue'
import { I18n } from 'vue-i18n'

// 为 Vue 实例添加 `$t` 和 `$message` 属性
declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $t: I18n['t']
    $message: any // 这里可以根据你的需求指定 $message 的类型
  }
}
