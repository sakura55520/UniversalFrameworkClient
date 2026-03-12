declare module './modules/MonacoEditor.vue' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent<{
    value: string;
    language: string;
    theme: string;
    options: Record<string, any>;
  }>
  export default component
} 