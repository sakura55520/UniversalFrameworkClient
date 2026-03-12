<template>
  <div>
    <h2 ref="testRef">动态代码测试</h2>
    <p>动态计数: {{ dynamicCount }}</p>
    <button @click="increment">增加计数</button>
    <button @click="showDynamicMessage">显示消息</button>

    <div v-if="loading" class="loading">加载中...</div>
    <div v-if="error" class="error">{{ error }}</div>
  </div>
</template>

<script>
import { loadAndExecuteDynamicCode } from './commonFunction.js'

export default {
  data() {
    return {
      dynamicCount: 0,
      loading: false,
      error: null,
      dynamicModule: null,
    }
  },
  async created() {
    await this.loadDynamicCode()
  },
  async beforeCreate() {
    // await this.loadDynamicCode()
  },
  methods: {
    increment() {
      console.log('test本地代码')
      if (this.dynamicModule?.methods?.incrementDynamic) {
        // 调用动态方法
        this.dynamicModule.methods.incrementDynamic.call(this, '来自动态代码的消息')
      }
    },
    async loadDynamicCode() {
      this.loading = true
      this.error = null
      try {
        // 加载动态代码
        this.dynamicModule = await loadAndExecuteDynamicCode('/api/dynamic-code')

        // 将动态方法混入当前实例
        if (this.dynamicModule.methods) {
          console.log('dynamicModuleMethods', this.dynamicModule.methods)
          // Object.assign(this.$options.methods, this.dynamicModule.methods)
          console.log('combineData', this)
        }

        // 响应式合并data
        if (this.dynamicModule.data) {
          Object.assign(this.$data, this.dynamicModule.data())
        }

        // 调用动态created钩子
        if (this.dynamicModule.created) {
          this.dynamicModule.created.call(this)
        }
      } catch (err) {
        console.error('动态代码加载失败:', err)
        this.error = '动态功能加载失败，请刷新重试'
      } finally {
        this.loading = false
      }
    },

    // 本地方法可以覆盖动态方法
    showDynamicMessage() {
      console.log('显示异步信息本地方法', this.testData)
      if (this.dynamicModule?.methods?.showDynamicMessage) {
        // 调用动态方法
        this.dynamicModule.methods.showDynamicMessage.call(this, '来自动态代码的消息')
      }
    },
  },
}
</script>

<style scoped>
.loading {
  color: blue;
}
.error {
  color: red;
}
</style>
