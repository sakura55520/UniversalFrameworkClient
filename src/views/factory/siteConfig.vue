<!-- 参数设置  -->
<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" style="width:100%">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.current_siteName')">
          <el-input v-model="searchForm.name"/>
        </el-form-item>
        <el-form-item :label="$t('messages.siteConfig_code')">
          <el-input v-model="searchForm.code"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">
            <el-icon><Search></Search></el-icon>
            {{ $t('messages.current_search') }}</el-button>
          <el-button @click="resetData">
            <el-icon><RefreshLeft></RefreshLeft></el-icon>
            {{ $t('messages.current_clear') }}</el-button>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <div style="margin-bottom: 8px">
        <el-button type="primary" @click="handleCreate">
          <el-icon><Plus></Plus></el-icon>
          {{ $t('messages.current_create') }}</el-button>
      </div>
      <el-table
        :data="tableData"
        border
        :height="(tableHeight - 260) +'px'"
        stripe
        fit
        highlight-current-row
        row-key="kId"
        lazy
        :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
        :load="load"
        class="admin_table">
        <el-table-column type="index" width="50"/>
        <el-table-column prop="id" :label="$t('messages.siteConfig_ID')" min-width="100px"/>
        <el-table-column prop="name" :label="$t('messages.current_siteName')" min-width="200px"/>
        <el-table-column prop="code" :label="$t('messages.siteConfig_code')" min-width="200px"/>
        <el-table-column prop="versionN" :label="$t('messages.current_version')" min-width="100px"/>
        <el-table-column :label="$t('messages.current__operate')" width="120" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleEdit(scope.row,'copy')">
              {{ $t('messages.craft_materialMatchingPlan_status_copy') }}
            </el-button>
            <el-button v-if="scope.row.hasChildren" link type="primary" @click="handleEdit(scope.row,'update')">
              <el-icon><Edit></Edit></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog 
      v-model="dialogVisible" 
      :title="$t(`messages.${textMap[dialogStatus]}`)" 
      fullscreen>
      <h3 class="title">{{ $t('messages.pageConfig_baseConfig') }}</h3>
      <el-form ref="dataForm" :rules="rules" :model="saveForm" inline label-width="170px">
        <el-form-item :label="$t('messages.current_siteName')" prop="name">
          <el-input v-model="saveForm.name"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_siteCode')" prop="code">
          <el-input v-model="saveForm.code" @change="getFromCode" :disabled="dialogStatus === 'update'"/>
        </el-form-item>
        <el-form-item :label="`${$t('messages.BatchInformation_inStation')}code`" prop="inFormCode">
          <el-input v-model="saveForm.inFormCode" readonly/>
        </el-form-item>
        <el-form-item :label="`${$t('messages.BatchInformation_outStation')}code`" prop="outFormCode">
          <el-input v-model="saveForm.outFormCode" readonly/>
        </el-form-item>
        <el-form-item label="in Table Name">
          <el-input v-model="inTableName" readonly/>
        </el-form-item>
        <el-form-item label="out Table Name" prop="outFormCode">
          <el-input v-model="outTableName" readonly/>
        </el-form-item>
        <el-form-item label="to" prop="to">
          <el-input v-model="saveForm.extra.to" style="width: 400px;"/>
        </el-form-item>
        <el-form-item label="cc" prop="cc">
          <el-input v-model="saveForm.extra.cc" style="width: 400px;"/>
        </el-form-item>
        <br>
        <el-form-item :label="$t('messages.siteConfig_pluginList')" prop="plugins">
          <el-select v-model="selectedPlugins" multiple :placeholder="$t('messages.current_select_placeholder')" clearable style="width: 800px;">
            <el-option v-for="item in pluginDictList" :label="item.name" :value="item.value" :key="item.value"/>
          </el-select>
        </el-form-item>
        <br>
        <el-form-item label="Groovy Process Config" prop="process_value_config_groovy">
          <el-select v-model="saveForm.extra.process_value_config_groovy"  :placeholder="$t('messages.current_select_placeholder')" clearable style="width: 800px;margin-bottom: 10px;" @change="showDraft">
            <el-option v-for="item in groovyActionletList" :label="item.versionKey-item.semanticVersion" :value="item.versionKey+'#'+item.version" :key="item.versionKey"/>
          </el-select>
          <br>
          <codemirror v-model="groovyCode" style="width: 1000px;height: 150px;" :disabled="true"/>
        </el-form-item>
       
        <el-form-item label="process_value_config" prop="process_value_config">
          <div style="position: relative;">
            <el-button link type="primary" round v-clipboard:copy="saveForm.extra.process_value_config" @click="copyResult" title="copy" class="copy_main">
              <el-icon><DocumentCopy></DocumentCopy></el-icon>
            </el-button>
            <codemirror v-model="saveForm.extra.process_value_config" style="width: 1000px;height: 150px;"/>
          </div>
        </el-form-item>
      </el-form>
      <h3 class="title">{{$t('messages.siteConfig_passingRule')}}</h3>
      <el-tabs v-model="activeName">
        <el-tab-pane :label="$t('messages.siteConfig_entryForm')" name="inForm">
          <GenerateFromConfig ref="inForm" v-if="dialogVisible" :key="'inForm'"/>
        </el-tab-pane>
        <el-tab-pane :label="$t('messages.siteConfig_outboundForm')" name="outForm">
          <GenerateFromConfig ref="outForm" v-if="dialogVisible" :key="'outForm'"/>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="" @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="saveConfirm">{{$t('messages.current_confirm')}}</el-button>
        </div>
      </template>
    </el-dialog>

  </div>
</template>
<script>
import * as Api from '@/api/dataConfig/siteConfig'
import GenerateFromConfig from '@/views/dataConfig/generateFromConfig'
import {getBase64, getAtobBase64} from '@/utils'
import {cloneDeep} from 'lodash-es'
import {getSelecteDatas} from '@/utils/select'
import {selectList} from '@/api/dataConfig/codeExecute'
import { useStore } from 'vuex'

const defaultFrom = {
  name: '',
  code: '',
  executor: '',
  inFormCode: '',
  outFormCode: '',
  extra:{
    to: '',
    cc: '',
    process_value_config:'',
    process_value_config_groovy: ''
  },
  plugins: []
}
export default {
  components:{
    GenerateFromConfig
  },
  name: 'SiteConfig',
  data() {
    return {
      searchForm: {},
      tableData: [],
      pluginDictList: [],
      selectedPlugins: [],
      groovySelectedList: [],
      groovyActionletList: [],
      groovyCode: '',
      textMap:{
        update:'current_update',
        save:'current_create',
        copy:'craft_materialMatchingPlan_status_copy'
      },
      inFromBase64:'',
      outFromBase64:'',
      tableHeight:0,
      dialogStatus:'',
      activeName:'inForm',
      dialogVisible: false,
      saveForm: {
        extra:{
          to: '',
          cc: '',
          process_value_config:'',
          process_value_config_groovy:''
        },
      },
      maps:new Map()
    }
  },
  computed:{
    windowHeight() {
      return this.$store.getters.windowSize.height
    },
    rules(){
      const validateEmail = (rule, value, callback) => {
        if(!value){
          callback();
        }else{
          const emailRegex = /^([\w\.-]+)@([\w-]+)\.([\w]{2,})$/;
          const emails = value.split(';')
          let str = ''
          for (const email of emails) {
            if (!emailRegex.test(email.trim())) {
              str += email + " Not a valid email address";
            }
          }
          if(str){
            callback(new Error(str))
          }else{
            callback();
          }
        }
      };
      const validateSiteCode = (rule, value, callback) => {
        if(!value){
          callback(this.$t('messages.common_necessaryInput'));
        }else{
          const reg = new RegExp("[\\u4E00-\\u9FFF]+", "g");
          if(reg.test(value)){
            callback(new Error(this.$t('messages.siteConfig_tip2')))
          }else{
            callback();
          }
        }
      };
      return {
        name: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        code: [{ required: true, validator:validateSiteCode, trigger: 'blur' }],
        to: [{ validator:validateEmail, trigger: 'blur' }],
        cc: [{ validator:validateEmail, trigger: 'blur' }],
      }
    },
    inTableName(){
      return `z_form_${this.saveForm.code}_${this.saveForm.inFormCode}`
    },
    outTableName(){
      return `z_form_${this.saveForm.code}_${this.saveForm.outFormCode}`
    }
  },
  mounted() {
    this.fetchData()
    getSelecteDatas('ProcessPluginList', this.pluginDictList)
    this.getGroovyConfigList()
    const store = useStore()
    this.tableHeight = store.getters.windowSize.height
  },
  methods: {
    //复制内容
    copyResult() {
      this.$message.success('copy success')
    },
    //生成fromCode
    getFromCode(){
      const random = Math.floor(Math.random() * (999999 - 100000 + 1)) + 100000
      if(!this.saveForm.inFormCode) this.saveForm.inFormCode = `inForm${random}`
      if(!this.saveForm.outFormCode) this.saveForm.outFormCode = `outForm${random}`
    },
    //加载表格展开数据
    load(row, treeNode, resolve){
      Api.getByCode({code:row.code}).then(res => {
        res.data.forEach(item => {
          item.kId = item.id + '0'
        })
        resolve(res.data)
        this.maps.set(row.code,{row, treeNode, resolve})
      })
    },
    resetData() {
      this.searchForm = {}
      this.fetchData()
    },
    async fetchData() {
      try {
        const res = await Api.selectPage(this.searchForm)
        if(!res.data) {
          this.tableData = []
          return
        }
        res.data.forEach(element => {
          element.hasChildren = true
          element.kId = element.id
        });
        this.tableData = res.data
      } catch (error) {
        this.$message.error(error.message)
      }
    },
    handleCreate() {
      this.dialogStatus = 'save'
      this.dialogVisible = true
      this.saveForm = cloneDeep(defaultFrom)
    },
    saveConfirm() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          const list = []
          const inWidgetList = []
          const outWidgetList = []
          this.inFromBase64 = ''
          this.outFromBase64 = ''
          const inFromComponentObj = this.$refs.inForm.getReturnData()
          if(inFromComponentObj.componentList.length > 0){
            const bol = this.ruleComponentList(inFromComponentObj.componentList)
            if(!bol)return
            this.getWidgetList(inWidgetList,inFromComponentObj.componentList)
            list.push(getBase64(inFromComponentObj))
          }
          const outFromComponentObj = this.$refs.outForm.getReturnData()
          if(outFromComponentObj.componentList.length > 0){
            const bol1 = this.ruleComponentList(outFromComponentObj.componentList)
            if(!bol1)return
            this.getWidgetList(outWidgetList,outFromComponentObj.componentList)
            list.push(getBase64(outFromComponentObj))
          }
          // 在提交前转换plugin为需要的结构
          if (this.selectedPlugins) this.saveForm.plugins = this.selectedPlugins.map(plugin => ({code: plugin}));
          Promise.all(list).then(res => {
            if(list.length === 2){
              this.inFromBase64 = res[0]
              this.outFromBase64 = res[1]
            }else if(list.length === 1) {
              inFromComponentObj.componentList.length > 0 ? this.inFromBase64 = res[0] :  this.outFromBase64 = res[0]
            }
            const params = cloneDeep(this.saveForm)
            delete params.inForm
            delete params.outForm
            if(inWidgetList.length > 0){
              params.inForm = {
                type:0,
                code:this.saveForm.inFormCode,
                frontConfig:this.inFromBase64,
                widgetList:inWidgetList,
              }
              if(this.saveForm.inForm && this.saveForm.inForm.id)params.inForm.id = this.saveForm.inForm.id
            }else{
              params.inFormCode = undefined
            }
            if(outWidgetList.length > 0){
              params.outForm = {
                type:1,
                code:this.saveForm.outFormCode,
                frontConfig:this.outFromBase64,
                widgetList:outWidgetList,
              }
              if(this.saveForm.outForm && this.saveForm.outForm.id)params.outForm.id = this.saveForm.outForm.id
            }else{
              params.outFormCode = undefined
            }
            const apiName = {
              copy:'save',
              save:'save',
              update:'update'
            }[this.dialogStatus]
            Api[apiName](params).then(res => {
              this.dialogVisible = false
              this.$message.success(this.$t(`messages.${this.textMap[this.dialogStatus]}`) + this.$t('messages.current_success'))
              this.fetchData()
              if(this.dialogStatus === 'update')this.refresh(params.code)
            })
          })
        }
      })
    },
    //新增修改后刷新子节点数据
    refresh(code){
      const data = this.tableData.find(item => item.code === code)
      if(!data)return
      const codeData = this.maps.get(code)
      if(!codeData)return
      const {row, treeNode, resolve} = codeData
      Api.getByCode({code}).then(res => {
        res.data.forEach(item => {
          item.kId = item.id + '0'
        })
        resolve(res.data)
      })
    },
    //验证所有普通组件是否绑定关键字段
    ruleComponentList(componentList){
      let bol = true
      const list = []
      componentList.forEach(element => {
        if(element.componentType === 'component' && (!element.code)){
          list.push(element.label)
          bol = false
        }else if(element.componentType === 'container'){
          this.ruleComponentList(element.frameList)
        }
      })
      if(list.length > 0) this.$message.warning(`${list.join(',')}${this.$t('messages.siteConfig_tip1')}`)
      return bol
    },
    //获取所有widgetList
    getWidgetList(widgetList,componentList,index){
      componentList.forEach((element,i) => {
        if(element.componentType === 'component' || element.componentType === 'custom'){
          widgetList.push({
            code:element.code,
            alias:element.label,
            description:element.description,
            order: index || index === 0 ? `${index}_${i}` : i,
            value:element.componentType === 'custom' || element.name === 'table' ? JSON.stringify(element.value) : (this.isMultiple(element) ? element.value.join(',') : element.value),
            field:element.field,
            valueType:element.componentType === 'custom' ? 'Object' : element.valueType,
            valueConfigType:Number(element.valueConfigType),
            valueConfig:element.valueConfig,
            widgetClz:element.widgetClz,
            validateConfig: element.validateConfig,
          })
        }else if(element.componentType === 'container'){
          const containerData = cloneDeep(element)
          this.getWidgetList(widgetList,containerData.frameList,index)
        }
      });
    },
    //判断是否是多选
    isMultiple(element){
      return (element.name === 'select' && element.multiple) || element.name === 'checkbox'
    },
    handleEdit(row,title) {
      Api.getDetailById(row.id).then(res => {
        this.dialogStatus = title
        this.saveForm = cloneDeep(res.data)
        if(!this.saveForm.extra) {
          this.saveForm.extra = { 
            to: '', 
            cc: '',
            process_value_config:''
          }
        }
        if(!this.saveForm.extra.process_value_config) {
          this.saveForm.extra.process_value_config = ''
        }
        if(!this.saveForm.extra.process_value_config_groovy) {
          this.saveForm.extra.process_value_config_groovy = ''
        }
        this.showDraft(this.saveForm.extra.process_value_config_groovy)
        this.dialogVisible = true
        this.selectedPlugins = res.data.plugins ? res.data.plugins.map(item => item.code) : null
        this.saveForm.inFormCode = res.data.inForm ? res.data.inForm.code : null
        this.saveForm.outFormCode = res.data.outForm ? res.data.outForm.code : null
        this.inFromBase64 = res.data.inForm ? res.data.inForm.frontConfig : null
        this.outFromBase64 = res.data.outForm ? res.data.outForm.frontConfig : null
        if(title === 'copy') {
          this.saveForm.id = undefined
          this.saveForm.code = undefined
          this.saveForm.inFormCode = undefined
          this.saveForm.outFormCode = undefined
        }
        this.$nextTick(()=>{
          if(this.inFromBase64){
            const inObj = getAtobBase64(this.inFromBase64)
            inObj.componentList.forEach(element => {
              if(!element.hasOwnProperty('show')){
                element.show = true
              }
            });
            this.$refs.inForm.setComponentList(inObj)
          }
          if(this.outFromBase64){
            const outObj = getAtobBase64(this.outFromBase64)
            outObj.componentList.forEach(element => {
              if(!element.hasOwnProperty('show')){
                element.show = true
              }
            });
            this.$refs.outForm.setComponentList(outObj)
          }
          this.getFromCode()
        })
      })
    },
    getGroovyConfigList(){//获取groovy列表
      selectList({'language.EQ':"groovy"}).then(res=>{
        if (res.code == 200) {
            this.groovyActionletList = res.data
         }
      })
    },
    showDraft(val) {
      if(!val) return this.groovyCode = ''
      const data = this.groovyActionletList.find(item => (item.versionKey+'#'+item.version) === val) 
      this.groovyCode = data.draft
    }
  }
}
</script>
<style lang="less" scoped>
.title{
  color: var(--el-color-primary);
}
.copy_main{
  position: absolute;
  top: -4px;
  right: -4px;
  z-index: 10;
}
</style>
