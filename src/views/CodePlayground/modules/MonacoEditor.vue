<template>
  <div :id="id" class="editor-container"/>
</template>

<script>
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker'
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker'
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker'
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker'

self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'json') {
      return new jsonWorker()
    }
    if (label === 'css' || label === 'scss' || label === 'less') {
      return new cssWorker()
    }
    if (label === 'html' || label === 'handlebars' || label === 'razor') {
      return new htmlWorker()
    }
    if (label === 'typescript' || label === 'javascript') {
      return new tsWorker()
    }
    return new editorWorker()
  }
}


export default {
  name: 'MonacoEditor',
  props: {
    value: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'javascript',
    },
    theme: {
      type: String,
      default: 'vs-dark', // 可选主题：'vs', 'vs-dark', 'hc-black'
    },
    options: {
      type: Object,
      default: () => ({}),
    },
    id:{
      type: String,
      default: 'editor-container',
    }
  },
  emits: ['update:value'],
  mounted() {
    this.editor = monaco.editor.create(document.querySelector(`#${this.id}`), {
      value: this.value,
      language: this.language || 'html',
      theme: this.theme,
      ...this.options,
    });
    // monaco.editor.setTheme('vs-dark');
    // 监听内容变化事件
    this.editor.onDidChangeModelContent(() => {
      this.$emit('update:value', this.editor.getValue());
    });
  },
  beforeUnmount() {
    if (this.editor) {
      this.editor.dispose();
    }
  },
};
</script>

<style scoped>
.editor-container {
  width: 100%;
  height: 100%; /* 确保有足够的高度 */
  border: 1px solid #ddd;
}
</style>