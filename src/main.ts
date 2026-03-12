import './assets/main.css'

import { createApp } from 'vue'
import { Split } from 'view-ui-plus';
// import { createPinia } from 'pinia'
// 引入状态管理
import { setupStore } from '@/storePinia'
// 引入Element Plus
import ElementPlus, { ElDialog } from 'element-plus'
import 'element-plus/dist/index.css'
import vDrag from './utils/dragCommand'
import clipboard from './utils/clipboard'
import {permission} from '@/directive/permission' // 权限判断指令
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
// 引入vuex
import store from '@/stores/index.js'
import {subtract} from '@/utils'
// 引入svg
import SvgIcon from '@/components/SvgIcon/index.vue'
// 引入组件
import ContentWrap from '@/components/ContentWrap/src/ContentWrap'
import MobileList from '@/components/MobileList'
// 引入css样式
import '@/styles/index.scss' // global css
import '@/styles/myStyle.scss' // global css
import '@/styles/lee.scss'
import '@/styles/mobile.scss'
import App from './App.vue'
import router from './router'
import { i18n } from '@/i18n/index'
import * as echarts from 'echarts'
import VMdEditor from '@kangc/v-md-editor'
import '@kangc/v-md-editor/lib/style/base-editor.css'
import vuepressTheme from '@kangc/v-md-editor/lib/theme/vuepress.js'
import '@kangc/v-md-editor/lib/theme/style/vuepress.css'
import resignComponent from '@/views/dataConfig/componentConfig/template/index' // 引入注册所有基本的模板组件
import { scanComponent } from '@/utils/scanGlobalComponent.ts'
// Prism
import Prism from 'prismjs'
// highlight code
import 'prismjs/components/prism-json'
import VxeUITable from 'vxe-table'
import 'vxe-table/lib/style.css'
import VxeUIAll from 'vxe-pc-ui'
import 'vxe-pc-ui/lib/style.css'
import trim from '@/directive/trim/trim.js' // 去除两边空格
import querystring from 'querystring'
import zhCn from 'element-plus/es/locale/lang/zh-cn';
window.querystring = querystring

VMdEditor.use(vuepressTheme, {
  Prism,
})
const app = createApp(App);
app.use(ElementPlus, {
  locale: zhCn,
});
// 注册根据model渲染的基础组件
resignComponent(app)
//注册官方组件基础组件
scanComponent(app)
app.use(VMdEditor)
app.config.globalProperties.$subtract = subtract
app.directive('clipboard', clipboard)
app.directive('permission', permission)
app.directive('trim', trim)
ElDialog.props.closeOnClickModal.default = false;
app.use(store)
app.use(i18n)
app.use(VxeUITable)
app.use(VxeUIAll)
app.component('svg-icon', SvgIcon)
app.component('ContentWrap', ContentWrap)
app.component('mobile-list', MobileList)
app.component('Split', Split)
app.use(router)
setupStore(app)
// 全局注册v-drag指令
app.directive('drag', vDrag)

app.mount('#app')
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
