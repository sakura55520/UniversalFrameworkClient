const clipboard = {
  // 当指令绑定到元素上时调用
  mounted(el, binding) {
    const value = binding.arg === 'copy' ? binding.value : null;
    const handleClick = async () => {
      if (value) {
        try {
          // 使用 Clipboard API 复制文本
          await navigator.clipboard.writeText(value);
        } catch (error) {
          console.error('复制失败:', error);
        }
      }
    };
    // 为元素添加点击事件监听器
    el.addEventListener('click', handleClick);
    // 将点击事件处理函数存储在元素的自定义属性中，以便在 unmounted 钩子中移除
    el.__clipboardClickHandler = handleClick;
  },
  // 当指令所在组件的 VNode 更新时调用
  updated(el, binding) {
    const value = binding.arg === 'copy' ? binding.value : null;
    const handleClick = async () => {
      if (value) {
        try {
          await navigator.clipboard.writeText(value);
        } catch (error) {
          console.error('复制失败:', error);
        }
      }
    };
    // 移除旧的点击事件监听器
    if (el.__clipboardClickHandler) {
      el.removeEventListener('click', el.__clipboardClickHandler);
    }
    // 添加新的点击事件监听器
    el.addEventListener('click', handleClick);
    el.__clipboardClickHandler = handleClick;
  },
  // 当指令与元素解绑时调用
  unmounted(el) {
    // 移除点击事件监听器
    if (el.__clipboardClickHandler) {
      el.removeEventListener('click', el.__clipboardClickHandler);
      delete el.__clipboardClickHandler;
    }
  }
};

export default clipboard;
