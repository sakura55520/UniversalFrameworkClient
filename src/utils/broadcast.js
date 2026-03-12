
// 创建一个自定义事件
var broadcastEvent = new CustomEvent("broadcast", {
  detail: {
    key: "",
    value: ""
  }
});
// 注册自定义属性，发布广播
export const sendBroadcast = (key, sendValue) => {
  // 设置事件detail的值
  broadcastEvent.detail.key = key;
  broadcastEvent.detail.value = sendValue;
  // 发布自定义事件
  window.dispatchEvent(broadcastEvent);
};

// 注册自定义属性，接收广播 key：事件detail的key，callback：回调函数
export const receiveBroadcast = (key, callback) => {
  // 定义事件监听器函数
  const eventListener = (event) => {
    if (event.detail.key === key) {
      callback(event.detail.value);
    }
  };

  // 添加事件监听器
  window.addEventListener("broadcast", eventListener, true);

  // 返回一个卸载函数
  return () => {
    // 移除事件监听器
    window.removeEventListener("broadcast", eventListener, true);
  };
};