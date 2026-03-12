<!-- 参数设置  -->
<template>
  <Codemirror
    ref="myCodeMirror"
    v-model="codemirrorValue"
    :options="options"
    :extensions="[ oneDark,javascript(),xml(),css()]"
    @change="updateValue"
    class="code"
  />
</template>
<script>
import { Codemirror } from 'vue-codemirror'
// import 'codemirror/lib/codemirror.css'
// import "codemirror/theme/blackboard.css"
// import 'codemirror/mode/javascript/javascript.js'
import {javascript} from '@codemirror/lang-javascript'
// import 'codemirror/mode/xml/xml.js'
import { xml } from '@codemirror/lang-xml'
// import 'codemirror/mode/css/css.js'
import { css } from '@codemirror/lang-css'
import {oneDark} from "@codemirror/theme-one-dark";

export default {
  name: 'RouterConfig',
  components: {
    Codemirror
  },
  props: ['value'],
  data() {
    return {
      form: {
        templateTest: ''
      },
      javascript,
      xml,
      css,
      oneDark,
      responseData: null,
      flowJsonData: {},
      options: {
        theme: "blackboard",
        mode: "text/javascript",
        lineNumbers: true,
        line: true,
        lineWrapping: true,
        autoCloseBrackets: true,
        matchBrackets: true,
        styleActiveLine: true
      }
    }
  },
  computed: {
    codemirrorValue: {
      get() {
        return this.value
      },
      set(value) {
        this.$emit('input', value)
      }
    }
  },
  methods:{
    updateValue(value){
      this.$emit('input', value);
    }
  }
}
</script>
<style>
.CodeMirror-hints {
  z-index: 2000 !important;
}
.CodeMirror{
  height: 100% !important;
}
.CodeMirror-selected {
    background-color: blue !important;
}
.CodeMirror-selectedtext {
    color: white !important;
}
.cm-matchhighlight {
    background-color: #ae00ae;
}
.CodeMirror-hints {
  z-index: 2000 !important;
}
.CodeMirror{
  height: 100% !important;
}
</style>
