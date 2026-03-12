<template>
  <el-dialog v-model="componentDialog" :title="`${status === 'editData' ? '修改数据' : titleMap[title]}${saveForm.name ? '【'+saveForm.name+'】' : ''}`" fullscreen destroy-on-close>
    <div style="margin-bottom: 5px; float: right;">
      <el-button  type="primary" @click="previewCode">预览</el-button>
      <el-button type="primary" @click="aiDialog">AI-CODE</el-button>
      <el-button @click="componentDialog = false">取消</el-button>
      <el-button type="primary" @click="fromDialog = true">
        确定
      </el-button>
    </div>
    <!-- <CodeAi v-model:draggableVisible="draggableVisible" :code="saveForm.code" :errorTip="errorTip"></CodeAi> -->
    <div style="width: 100%;display: flex;">
      <div style="width: 50%;margin-right: 10px;">
        <MonacoEditor 
          class="codeEditorStyle"
          :style="`height:${tableHeight-180}px;width:100%`"
          v-model:value="saveForm.code" 
          language="html" 
          theme="vs-dark" 
          :options="editorOptions" 
        />
      </div>
      <div style="width: 50%;">
        <RunCode
          ref="runCode"
          :code="saveForm.code"
          :pageVue="pageDataShareNode" 
          v-model:errorMessage="errorTip"
          :runElement="saveForm" 
          :pageConfig="saveForm.config"
          :componentFunctionConfig="saveForm.componentFunctionConfig || ''"/>
      </div>
    </div>
    <!-- <LogContainer></LogContainer> -->
    <el-dialog v-model="fromDialog" append-to-body width="500px" top="15vh" :close-on-click-modal="false">
      <el-form ref="ruleFormRef" :model="saveForm" :rules="rules" label-width="100px">
        <el-form-item label="唯一标识" prop="versionKey">
          <el-input v-model="saveForm.versionKey" @change="ruleKey" :disabled="title === 'update'"></el-input>
        </el-form-item>
        <el-form-item label="组件名称" prop="name">
          <el-input v-model="saveForm.name"></el-input>
        </el-form-item>
        <el-form-item label="使用方式" prop="referred">
          <el-select v-model="saveForm.referred" multiple>
            <el-option label="页面" value="page"></el-option>
            <el-option :label="$t('messages.jumpStation_station')" value="station"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="组件说明" prop="description">
          <el-input
            v-model="saveForm.description"
            :rows="4"
            type="textarea"
            placeholder="Please input"
          />
        </el-form-item>
        <el-form-item label="使用说明" prop="manual">
          <el-input
            v-model="saveForm.manual"
            :rows="4"
            type="textarea"
            placeholder="Please input"
          />
        </el-form-item>
        <el-form-item label="组件默认配置" prop="config">
          <el-input
            v-model="saveForm.config"
            :rows="4"
            type="textarea"
            placeholder="Please input"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="fromDialog = false">取消</el-button>
          <el-button type="primary" @click="configForm()">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </el-dialog>
</template>
<script>
import * as Api from '@/api/codeOperate/detail'
import MonacoEditor from '@/views/CodePlayground/modules/MonacoEditor.vue'
import { cloneDeep } from 'lodash-es'
import RunCode from '@/views/runCode/index.vue'
import CodeAi from '@/views/codeSave/modules/codeAi'
// import LogContainer from './logContainer'
const defaultForm = {
  name:'',
  versionKey:'',
  description:'',
  referred:[],
  dependency:'',
  manual:'',
  code:'',
  config:'{}'
}
 export default {
  components:{
    MonacoEditor,
    RunCode,
    CodeAi,
    // LogContainer
  },
  data(){
    return{
      saveForm:cloneDeep(defaultForm),
      pageDataShareNode:{},
      editorOptions:{
        fontSize: 14,
        minimap: { enabled: true },
        automaticLayout: true,
      },
      tableHeight:0,
      title:'create',
      componentDialog:false,
      fromDialog:false,
      draggableVisible:false,
      errorTip:'',
      status:'',
      titleMap:{
        create:'新增',
        update:'修改'
      },
      rules:{
        name: { required: true, message: '必填项', trigger: 'change' },
        code: { required: true, message: '必填项', trigger: 'change' },
        versionKey: { required: true, message: '必填项', trigger: 'change' }
      }
    }
  },
  mounted(){
    this.tableHeight = localStorage.getItem('clientHeight')
  },
  methods:{
    init(row,status){
      this.status = status
      this.componentDialog = true
      if(row.id){
        this.title = 'update'
        this.saveForm = cloneDeep(row)
        this.saveForm.referred = (this.saveForm.referred || '').split(',').filter(Boolean)
      }else{
        this.title = 'create'
        this.saveForm = cloneDeep(defaultForm)
        this.saveForm.versionKey = this.getDateString()
      }
    },
    //验证key
    ruleKey(val){
      if(val.includes('CC_')){
        this.saveForm.versionKey = ''
        this.$message.warning('组件key内不能包含CC_')
      }
    },

    aiDialog(){
      this.draggableVisible = !this.draggableVisible
    },
    //预览
    previewCode(){
      this.$refs.runCode.renderCode()
    },
    //保存页面基本信息
    configForm(){
      this.$refs.ruleFormRef.validate((valid) => {
        if (valid) {
          const saveData = cloneDeep(this.saveForm)
          saveData.referred = saveData.referred.join(',')
          saveData.extra = undefined
          const obj = {
            edit:'save',
            editData:'saveForVersion'
          }
          Api[obj[this.status] || 'save'](saveData).then(() => {
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.componentDialog = this.fromDialog = false
            this.$emit('listByPage')
          })
        }
      })
    },
    getDateString(){
      return 'component_' + new Date().getTime()
    }
  }
 }
</script>
