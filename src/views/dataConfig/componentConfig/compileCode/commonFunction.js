const defaultMixinCode = `
  export default {
    data() {
      return {
        dynamicCount: 0,
        testData: 123
      }
    },
    methods: {
      incrementDynamic() {
        this.dynamicCount++;
        console.log('Dynamic count:');
      },
      showDynamicMessage(message) {
        console.log('查看能否获取到this', this.dynamicCount)
        alert('Dynamic message: ' + message);
      }
    },
    created() {
      console.log('Dynamic mixin created!');
    }
  }
`
export async function loadAndExecuteDynamicCode(vueMixinCode = defaultMixinCode) {
  try {
    // 1. 获取代码
    // const response = await fetch(url)
    // const { code, signature, timestamp } = await response.json()

    // 2. 验证代码安全性（生产环境必须）
    // if (!verifySignature(code, signature, timestamp)) {
    //   throw new Error('Invalid code signature')
    // }

    // 3. 创建独立的Blob URL
    // const blob = new Blob([code], { type: 'application/javascript' })
    const blob = new Blob([vueMixinCode], { type: 'application/javascript' })
    const blobUrl = URL.createObjectURL(blob)

    try {
      // 4. 动态导入（webpackIgnore禁止webpack处理此导入, vite-ignore禁止webpack处理此导入）
      //webpackIgnore: true, 如果后面要改成webpack打包，就用这个，不过一般不会改了
      const module = await import(/*  @vite-ignore */ blobUrl)

      // 5. 返回模块内容
      return module.default || module
    } finally {
      // 6. 清理URL对象
      URL.revokeObjectURL(blobUrl)
    }
  } catch (error) {
    console.error('动态代码加载失败:', error)
    throw error
  }
}
// 签名验证工具
export function verifySignature(code, signature, timestamp) {
  // 生产环境实现示例：
  // 1. 检查时间戳是否在有效期内
  const now = Date.now()
  if (now - timestamp > 1000 * 60 * 5) {
    // 5分钟有效期
    return false
  }

  // 2. 重新计算签名
  const expectedSignature = generateCodeSignature(code)
  return signature === expectedSignature
}
