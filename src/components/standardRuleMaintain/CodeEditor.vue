<!-- 使用 vue2-ace-editor 插件实现 -->
<template>
  <div id="codeEditBox" :style="ownStyle" class="codeEditBox">
    <editor
      ref="editor"
      v-model="code"
      :options="editorOptions"
      lang="xml"
      theme="chrome"
      @init="editorInit"
      @input="codeChange"
    />
  </div>
</template>

<script>
import Editor from 'vue2-ace-editor'
// 语法提示工具
import 'brace/ext/language_tools' // language extension prerequsite...
import 'brace/ext/searchbox' // language extension prerequsite...
import 'brace/mode/javascript'
import 'brace/snippets/javascript' // snippet
import 'brace/theme/chrome'
import { setSourceData, MyCustomMode } from '@/components/standardRuleMaintain/myCustomMode'

const data = [
  // {caption: ' @温度 ', meta: '', value: ' @温度 '},
  // {caption: ' @径向电阻率T边缘1 ', meta: '', value: ' @径向电阻率T边缘1 '},
  // {caption: ' @尾温度 ', meta: '', value: ' @尾温度 '},
  { caption: ' IF', meta: 'IF(bool,true,false)', value: ' IF(,,) ' },
  { caption: ' MAX', meta: 'MAX(value1,value2,...)', value: ' MAX(,) ' },
  { caption: ' MIN', meta: 'MIN(value1,value2,...)', value: ' MIN(,) ' },
  { caption: ' LIKE ', meta: 'LIKE "%value%"', value: ' LIKE \'%%\' ' },
  { caption: ' NOT LIKE ', meta: '或者', value: ' NOT  LIKE \'%%\'  ' },
  { caption: ' AND ', meta: '并且', value: ' AND ' },
  { caption: ' OR ', meta: '或者', value: ' OR ' },
  { caption: '&&', meta: '并且', value: ' && ' },
  { caption: '\\|\\|', meta: '或者', value: ' || ' },
  { caption: ' BETWEEN ', meta: '在value1至value2 之间', value: ' BETWEEN ' },
  { caption: ' BETWEEN ', meta: '在value1至value2 之间', value: ' BETWEEN ' },
  { caption: ' IN', meta: '在value1至value2 之间', value: ' IN(,) ' },
  { caption: ' NOT IN', meta: '在value1至value2 之间', value: ' NOT IN(,) ' },
  { caption: ';', meta: 'LIKE "%value%"', value: ';' },
  { caption: ',', meta: 'LIKE "%value%"', value: ',' },
  { caption: '\'', meta: '', value: '\'' },
  { caption: '"', meta: '', value: '"' },
  { caption: '\\+', meta: '', value: '\\+' },
  { caption: '-', meta: '', value: '-' },
  { caption: '\\+', meta: '', value: '\\*' },
  { caption: '/', meta: '', value: '/' },
  { caption: '\\(', meta: '', value: '\\(' },
  { caption: '\\)', meta: '', value: '\\)' },
  { caption: '\=', meta: '', value: '\=' },
  { caption: '\!', meta: '', value: '\!' },
  { caption: '\>', meta: '', value: '\>' },
  { caption: '\<', meta: '', value: '\<' }
]

export default {
  name: 'CodeEditor',
  components: {
    Editor
  },
  props: {
    sourceList: {
      type: Array,
      default: () => { return [] }
    },
    value: {
      type: String,
      default: ''
    },
    readOnly: {
      type: Boolean,
      default: false
    },
    ownStyle: {
      type: Object,
      default: () => { return { height: '400px', border: '1px solid #EBEBEB' } }
    }
  },
  data() {
    return {
      code: '请输入计算公式',
      editorOptions: {
        // 设置代码编辑器的样式
        enableBasicAutocompletion: true, // 启用基本自动完成
        enableSnippets: true, // 启用代码段
        enableLiveAutocompletion: true, // 启用实时自动完成
        tabSize: 2, // 标签大小
        fontSize: 14, // 设置字号
        showPrintMargin: true, // 去除编辑器里的竖线
        wrap: 0 // 换行
      },
      codeSourceArr: []
    }
  },
  watch: {
    sourceList: {
      handler(val) {
        this.codeSourceArr = []
        this.codeSourceArr = [...val, ...data]
        // console.log(222, this.codeSourceArr)
        setSourceData(this.codeSourceArr)
        this.editor && this.setMode(this.editor.session)
      },
      deep: true,
      immediate: true
    },
    value: {
      handler(val) {
        this.$set(this, 'code', val)
      },
      immediate: true
    }
  },
  methods: {
    codeChange(val) {
      // console.log(val)
      this.$emit('input', val)
    },
    editorInit(editor) {
      editor.on('change', this.change)
      editor.commands.addCommand({
        name: 'save',
        bindKey: { win: 'Ctrl-S', mac: 'Command-S' },
        exec: editor => this.$emit('save-change', this.code, editor)
      })
      editor.commands.addCommand({
        name: 'formatter',
        bindKey: { win: 'Ctrl-Shift-F', mac: 'Command-Shift-F' },
        exec: () => this.$emit('formatter', this.editor)
      })
      // 加入自定义语法提示
      const that = this
      editor.completers = [{
        getCompletions(editor, session, pos, prefix, callback) {
          that.setCompletions(editor, session, pos, prefix, callback)
        }
      }]
      // 设置高亮
      this.setMode(editor.session)
      this.editor = editor
      editor.setReadOnly(this.readOnly)
    },
    // 加入自定义语法提示
    setCompletions(editor, session, pos, prefix, callback) {
      if (prefix.length === 0) {
        return callback(null, [])
      } else {
        return callback(null, this.codeSourceArr)
      }
    },
    change() {
      setTimeout(() => {
        this.$emit('editor-change', this.code)
      }, 10)
    },
    setMode(session) {
      // 增加自定义高亮和缩进规则
      const myCustomMode = new MyCustomMode()
      session.setMode(myCustomMode)
    }
  }
}
</script>

<style scoped>
.codeEditBox {
  width: 100%;
}
</style>

<style>
/*设置变量的字体颜色*/
#codeEditBox .ace_keyword {
  color: #66b1ff !important;
}

</style>
