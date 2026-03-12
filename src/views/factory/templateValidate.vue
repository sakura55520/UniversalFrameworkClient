<!-- 参数设置  -->
<template>
  <div class="admin_wrapper" style="background-color: #fff;height: 100%;">
    <el-form ref="form" :model="form" label-width="120px">
      <el-form-item label="脚本内容">
        <div style="width: 100%;">
          <codemirror
            style="width: 100%;height: 60vh;"
            v-model="form.templateTest"
            :options="options"
            class="code"
          ></codemirror>
        </div>
        <!-- <el-input type="textarea" :rows="10" v-model="form.templateTest" placeholder="Velocity脚本验证"></el-input> -->
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="saveConfirm">测试</el-button>
        <el-button icon="el-icon-refresh-left" @click="resetData">{{$t('messages.current_clear')}}</el-button>
      </el-form-item>
    </el-form>
    <div v-if="responseData" style="color: black;">
      <h3>Response Data</h3>
      <pre>{{ responseData }}</pre>
    </div>
  </div>
</template>
<script>
import * as Api from '@/api/dataConfig/templateValidate'
// import 'codemirror/lib/codemirror.css'
// import 'codemirror/mode/javascript/javascript.js'
// import 'codemirror/mode/velocity/velocity.js'
// import "codemirror/theme/blackboard.css";
// import "codemirror/mode/javascript/javascript.js";
// import "codemirror/mode/xml/xml.js";
// import "codemirror/mode/htmlmixed/htmlmixed.js";
// import "codemirror/mode/css/css.js";
// import "codemirror/mode/yaml/yaml.js";
// import "codemirror/mode/sql/sql.js";
// import "codemirror/mode/python/python.js";
// import "codemirror/mode/markdown/markdown.js";
// import "codemirror/addon/hint/show-hint.css";
// import "codemirror/addon/hint/show-hint.js";
// import "codemirror/addon/hint/javascript-hint.js";
// import "codemirror/addon/hint/xml-hint.js";
// import "codemirror/addon/hint/css-hint.js";
// import "codemirror/addon/hint/html-hint.js";
// import "codemirror/addon/hint/sql-hint.js";
// import "codemirror/addon/hint/anyword-hint.js";
// import "codemirror/addon/lint/lint.css";
// import "codemirror/addon/lint/lint.js";
// import "codemirror/addon/lint/json-lint";
// import "script-loader!jsonlint";
// import "codemirror/addon/lint/html-lint.js";
// import "codemirror/addon/lint/css-lint.js";
// import "codemirror/addon/lint/javascript-lint.js";
// import "codemirror/addon/fold/foldcode.js";
// import "codemirror/addon/fold/foldgutter.js";
// import "codemirror/addon/fold/foldgutter.css";
// import "codemirror/addon/fold/brace-fold.js";
// import "codemirror/addon/fold/xml-fold.js";
// import "codemirror/addon/fold/comment-fold.js";
// import "codemirror/addon/fold/markdown-fold.js";
// import "codemirror/addon/fold/indent-fold.js";
// import "codemirror/addon/edit/closebrackets.js";
// import "codemirror/addon/edit/closetag.js";
// import "codemirror/addon/edit/matchtags.js";
// import "codemirror/addon/edit/matchbrackets.js";
// import "codemirror/addon/selection/active-line.js";
// import "codemirror/addon/search/jump-to-line.js";
// import "codemirror/addon/dialog/dialog.js";
// import "codemirror/addon/dialog/dialog.css";
// import "codemirror/addon/search/searchcursor.js";
// import "codemirror/addon/search/search.js";
// import "codemirror/addon/display/autorefresh.js";
// import "codemirror/addon/selection/mark-selection.js";
// import "codemirror/addon/search/match-highlighter.js";

export default {
  name: 'RouterConfig',
  data() {
    return {
      form: {
        templateTest: ''
      },
      responseData: null,
      flowJsonData: {},
      options: {
                theme:"blackboard",
                mode:"text/velocity",
                lineWrapping: true,
                lineNumbers: true,
                autofocus: true,
                smartIndent: false,
                autocorrect: true,
                spellcheck: true,
                lint: true,
                gutters: [
                    "CodeMirror-lint-markers",
                    "CodeMirror-linenumbers",
                    "CodeMirror-foldgutter"
                ],
                foldGutter: true,
                autoCloseBrackets: true,
                autoCloseTags: true,
                matchTags: { bothTags: true },
                matchBrackets: true,
                styleActiveLine: true,
                autoRefresh: true,
                highlightSelectionMatches: {
                    minChars: 2,
                    style: "matchhighlight",
                    showToken: true
                },
                styleSelectedText: true,
                enableAutoFormatJson:true,
                defaultJsonIndentation:2
            }
    }
  },
  methods: {
    resetData() {
      this.form = {
        templateTest: ''
      }
      this.responseData = null
    },
    saveConfirm() {
      Api.save({data:this.form.templateTest}).then(res => {
        this.responseData = res.data
      }).catch(error => {
        this.responseData = error
      })
    }
  }
}
</script>
<style>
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
