// import Vue from 'vue'
// import SvgIcon from '@/components/SvgIcon.vue' // svg组件
import 'virtual:svg-icons-register'

// register globally
// Vue.component('svg-icon', SvgIcon)
const modules = import.meta.glob('./svg/*.svg')
for (const path in modules) {
  modules[path]()
}
