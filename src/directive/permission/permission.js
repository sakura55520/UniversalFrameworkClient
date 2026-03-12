import store from '@/stores/index.js'

export default {
  inserted(el, binding, vnode) {
    const { value } = binding
    const permission = store.state && store.state.permission.arrButton

    if (value && typeof value === 'string' && value.length > 0) {
      const hasPermission = permission.includes(value)

      if (!hasPermission) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    } else {
      throw new Error(`need permission! Like v-permission="IndustryCreate"`)
    }
  },
}
