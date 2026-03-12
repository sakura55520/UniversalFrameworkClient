import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import { resolve } from 'path'
// https://vite.dev/config/
export default defineConfig({
  build: {
    minify: 'terser', // 使用 terser 进行压缩
    terserOptions: {
      compress: {
        drop_console: true, // 移除所有 console.log
        drop_debugger: true, // 移除所有 debugger 语句
      },
    },
  },
  // esbuild: {
  //   // 跳过 TypeScript 类型检查
  //   loader: 'ts',
  //   target: 'esnext',
  //   tsconfigRaw: {
  //     compilerOptions: {
  //       alwaysStrict: false, // 不强制使用严格模式
  //       skipLibCheck: true, // 跳过库的类型检查
  //       noEmitOnError: false, // 即使有错误也继续打包
  //     },
  //   },
  // },
  optimizeDeps: {
    include: ['@kangc/v-md-editor', 'prismjs'],
  },
  plugins: [
    vue(),
    vueJsx(),
    vueDevTools(),
    createSvgIconsPlugin({
      // 指定要缓存的图标文件夹
      iconDirs: [resolve(process.cwd(), './src/icons/svg')],
      // 执行icon name的格式
      symbolId: 'icon-svg-[name]',
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@assets': fileURLToPath(new URL('./src/assets', import.meta.url)),
      'vue-i18n': 'vue-i18n/dist/vue-i18n.cjs.js', //remove i18n waring
      vue: 'vue/dist/vue.esm-bundler.js',
      // '@assets': path.resolve(__dirname, './src/assets'),
      // '@': path.resolve(__dirname, 'src'),
    },
    extensions: ['.js', '.ts', '.vue'], // 添加 .vue 到文件扩展名列表
  },
})
