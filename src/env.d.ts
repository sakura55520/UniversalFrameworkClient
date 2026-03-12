// src/env.d.ts 或 src/shims-vite.d.ts
interface ImportMetaEnv {
  VITE_BASE_URL: string // 根据你的环境变量定义
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
