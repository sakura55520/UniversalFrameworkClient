<template>
  <div>
    <!-- 日志显示容器 -->
    <div ref="logDiv" class="log-container"></div>
  </div>
</template>

<script>
import Logdown from 'logdown';

export default {
  data() {
    return {
      logMessages: [], // 存储日志的数组
      logger: null     // Logdown 实例
    };
  },
  mounted() {
    // 初始化日志系统
    this.initLogger();
    // 测试日志
    this.testLogs();
  },
  methods: {
    initLogger() {
      // 创建 Logdown 实例
      this.logger = new Logdown({ prefix: 'MyApp' });
      
      // 保存原始 log 方法
      const originalLog = this.logger.log;
      
      // 重写 log 方法
      this.logger.log = (...args) => {
        // 调用原始方法保持控制台输出
        originalLog.apply(this.logger, args);
        // 处理并存储日志
        const message = args.join(' ');
        this.logMessages.push(message);
        // 更新 DOM
        this.$nextTick(() => {
          this.$refs.logDiv.innerHTML += `<div>${message}</div>`;
          // 自动滚动到底部
          this.$refs.logDiv.scrollTop = this.$refs.logDiv.scrollHeight;
        });
      };
    },
    testLogs() {
      // 发送测试日志
      this.logger.info('组件已挂载');
      this.logger.warn('这是一个警告');
      this.logger.error('模拟错误');
    }
  }
};
</script>

<style>
.log-container {
  height: 300px;
  overflow-y: auto;
  border: 1px solid #ccc;
  padding: 10px;
  font-family: monospace;
}
</style>