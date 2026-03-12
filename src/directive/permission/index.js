import store from '@/stores/index.js'
export const permission = {
  mounted(el, binding) {
    // 获取指令绑定的值，可以是字符串或数组
    const requiredPermissions = binding.value;
    
    // 如果没有设置权限，直接显示
    if (!requiredPermissions) {
      return;
    }
    
    const userPermissions = store.state && store.state.permission.arrButton
    
    // 判断权限
    let hasPermission = userPermissions.includes(requiredPermissions);
    
    // 如果没有权限，则移除该元素
    if (!hasPermission) {
      el.parentNode && el.parentNode.removeChild(el);
    }
  }
};
