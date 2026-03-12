<template>
  <div class="admin_search_form admin_wrapper">
    <el-form :model="searchForm" :inline="true" class="search-header-style">
      <el-form-item :label="$t('messages.codePlayground_uniqueIdentification')">
        <el-input v-model="searchForm['versionKey.LIKE']" clearable></el-input>
      </el-form-item>
      <el-form-item :label="$t('messages.current_pageName')">
        <el-input v-model="searchForm['name.LIKE']" clearable></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="listByPage"> <el-icon><Search/></el-icon> {{$t('messages.current_search')}}</el-button>
      </el-form-item>
    </el-form>
  </div>
  <div class="admin-table-wra">
    <el-button type="primary" style="margin-bottom: 8px" @click="handleCreate"> <el-icon><Plus/></el-icon> {{$t('messages.current_create')}}</el-button>
    <el-table
      class="admin_table"
      :height="tableHeight-260"
      :data="tableData"
      auto-fit-column
      border
      stripe
      fit
      highlight-current-row>
      <el-table-column type="index" width="50"></el-table-column>
      <el-table-column :label="$t('messages.codePlayground_uniqueIdentification')" prop="versionKey" min-width="100"></el-table-column>
      <el-table-column :label="$t('messages.current_pageName')" prop="name" min-width="100"></el-table-column>
      <!-- <el-table-column label="使用方式" prop="referred" min-width="120">
        <template #default="{row}">
          {{  row.referred.split(',').filter(Boolean).map(r => {return {page:'页面',station:'站点'}[r]}).join(',') }}
        </template>
      </el-table-column> -->
      <el-table-column :label="$t('messages.current_version')" min-width="100">
        <template #default="{row}">
          <el-select v-model="row.selectVersion">
            <el-option label="草稿" :value="0"></el-option>
            <el-option :label="value.semanticVersion" :value="value.version" v-for="value in row.recentVersions" :key="value.version"></el-option>
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="version" prop="version" min-width="100"></el-table-column>
      <el-table-column :label="$t('messages.codePlayground_describe')" prop="description" min-width="200"></el-table-column>
      <el-table-column :label="$t('messages.current_operate')" width="180px">
        <template #default="{row}">
<!--          <el-button link type="primary" size="small" @click="editLatest(row)">-->
<!--            <el-icon><Edit></Edit></el-icon>编辑最新版-->
<!--          </el-button>-->
          <el-button link type="primary" size="small" @click="editDraft(row)">
            <el-icon><Edit></Edit></el-icon>
          </el-button>
          <el-button link type="primary" size="small" @click="deploy(row)">
            <el-icon><Promotion></Promotion></el-icon>
          </el-button>
          <el-button link type="primary" size="small" @click="editComponent(row)">
            {{ $t('messages.pageSetting_menu') }}
          </el-button>
          <el-button link type="danger" size="small" @click="deleteById(row)">
            <el-icon><Delete></Delete></el-icon>
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      style="margin-top: 10px;"
      v-model:current-page="page"
      v-model:page-size="rows"
      :page-sizes="[10, 20, 30, 50]"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
  <el-dialog v-model="componentDialog" :title="$t('messages.pageSetting_menu')" fullscreen destroy-on-close>
    <PageIntegration ref="pageIntegration"></PageIntegration>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="componentDialog = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="saveComponent()">
          {{$t('messages.current_confirm')}}
        </el-button>
      </div>
    </template>
  </el-dialog>

  <el-dialog v-model="fromDialog" :title="titleMap[title]" width="500px" :close-on-click-modal="false">
    <el-form :model="saveFrom" ref="ruleFormRef" :rules="rules" label-width="80px">
      <el-form-item :label="$t('messages.codePlayground_uniqueIdentification')" prop="versionKey">
        <el-input v-model="saveFrom.versionKey" :disabled="title === 'update'"></el-input>
      </el-form-item>
      <el-form-item :label="$t('messages.current_pageName')" prop="name">
        <el-input v-model="saveFrom.name"></el-input>
      </el-form-item>
      <el-form-item :label="$t('messages.codePlayground_describe')" prop="description">
        <el-input
          v-model="saveFrom.description"
          :rows="4"
          type="textarea"
          placeholder="Please input"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="fromDialog = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="configForm()">
          {{$t('messages.current_confirm')}}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
import * as Api from '@/api/codeOperate/index'
import PageIntegration from './modules/pageIntegration'
import { cloneDeep } from 'lodash-es'
const deflutForm = {
  name:'',
  versionKey:'',
  description:'',
  draft:'',
  referred:[],
  componentConfig:'[]',
  pageConfig:'{}'
}
 export default {
  components:{
    PageIntegration
  },
  data(){
    return{
      searchForm:{
        'versionKey.LIKE':'',
        'name.LIKE':'',
      },
      saveFrom:cloneDeep(deflutForm),
      mainId:undefined,
      tableHeight:0,
      total:0,
      rows:10,
      page:1,
      title:'create',
      fromDialog:false,
      componentDialog:false,
      titleMap:{
        create:this.$t('messages.common_add'),
        update:this.$t('messages.edit')
      },
      tableData:[],
      rules:{
        name: { required: true, message: this.$t('messages.current_required'), trigger: 'change' },
        versionKey: { required: true, message: this.$t('messages.current_required'), trigger: 'change' }
      }
    }
  },
  mounted(){
    this.tableHeight = localStorage.getItem('clientHeight')
    this.init()
  },
  methods:{
    listByPage(){
      Api.selectPage({page:this.page,rows:this.rows,...this.searchForm}).then(res => {
        res.data.forEach(element => {
          element.selectVersion = element.version
        });
        this.tableData = res.data
        this.total = res.total || 0
      })
    },
    editComponent(row){
      //通过id获取页面对应的组件信息
      this.componentDialog = true
      this.selectRow = cloneDeep(row)
      Api.getDetail({versionKey:row.versionKey,version:row.selectVersion }).then(res => {
        const list = cloneDeep(res.data ? res.data.components : [])
        const configList = res.data ? res.data.componentConfig : ''
        let objConfigList
        try{
          objConfigList = JSON.parse(configList)
        }catch(e){
          objConfigList = []
        }
        this.$refs.pageIntegration.initRunPage(list,objConfigList,res.data.pageConfig)
      })
    },
    editLatest(row){
      this.title = 'update'
      this.fromDialog = true
      this.saveFrom = cloneDeep(row)
      this.saveFrom.referred = (this.saveFrom.referred || '').split(',').filter(Boolean)
      this.$nextTick(()=>{
        this.$refs.ruleFormRef.clearValidate()
      })
    },
    editDraft(row){
      this.title = 'update'
      this.fromDialog = true
      this.saveFrom = cloneDeep(row)
      this.saveFrom.referred = (this.saveFrom.referred || '').split(',').filter(Boolean)
      this.$nextTick(()=>{
        this.$refs.ruleFormRef.clearValidate()
      })
    },
    handleCreate(){
      this.title = 'create'
      this.fromDialog = true
      this.saveFrom = cloneDeep(deflutForm)
      this.saveFrom.versionKey = this.getDateString()
      this.$nextTick(()=>{
        this.$refs.ruleFormRef.clearValidate()
      })
    },
    //保存页面基本信息
    configForm(){
      this.$refs.ruleFormRef.validate((valid) => {
        if (valid) {
          const saveData = cloneDeep(this.saveFrom)
          saveData.referred = saveData.referred.join(',')
          Api.save(saveData).then(() => {
            this.fromDialog = false
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.init()
          })
        }
      })
    },
    //保存页面组件信息
    saveComponent(){
      const {list,pageConfig} = this.$refs.pageIntegration.getRunPageList()
      if(list.length === 0)return this.$message.warning('页面组件不能为空')
      const configList = list.map(item => {
        return {
          versionKey:item.versionKey,
          version:item.version || 0,
          name:item.name,
          config:item.config || '{}',
          official:item.official,
          componentFunctionConfig:item.componentFunctionConfig || '',
          currencyConfigForm:item.currencyConfigForm,
          ...(item.currencyConfigForm || {})
        }
      })
      this.selectRow.componentConfig = JSON.stringify(configList)
      this.selectRow.pageConfig = pageConfig
      this.selectRow.components = configList
      this.selectRow.extra = undefined
      const notFieldTypeList = configList.filter(item => !item.fieldType)
      const componentKeyList = notFieldTypeList.map((item,i) => i)
      if(componentKeyList.length > 0){
        this.$confirm(`第[${componentKeyList.join(',')}]个组件的fieldType未填写`, '提示', {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning'
        }).then(() => {
          this.savePage()
        }).catch()
      }else{
        this.savePage()
      }
    },
    savePage(){
      Api.save(this.selectRow).then(() => {
        this.componentDialog = false
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.listByPage()
      })
    },
    //发布组件
    deploy(data){
      this.$confirm('发布为当前版本为草稿的内容,是否要发布吗?', this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deploy({versionKey:data.versionKey}).then(res => {
          this.$message.success('发布成功')
          this.listByPage()
        })
      }).catch()
    },
    deleteById(row){
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteById(row).then(res => {
          if (res.code === 200) {
            this.$message({ type: 'success', message: this.$t('messages.sys_$message_success_delete') })
            this.init()
          }
        })
      }).catch(() => {
        this.$message({ type: 'info', message: this.$t('messages.sys_$message_cancel_delete') })
      })
    },
    getDateString(){
      return 'page_' + new Date().getTime()
    },
    handleSizeChange(val){
      this.rows = val
      this.listByPage()
    },
    handleCurrentChange(val){
      this.page = val
      this.listByPage()
    },
    init(){
      this.page = 1
      this.listByPage()
    }
  }
 }
</script>
