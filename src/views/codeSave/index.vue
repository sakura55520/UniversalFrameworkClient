<template>
  <div class="admin_search_form admin_wrapper">
    <el-form :model="searchForm" :inline="true" class="search-header-style">
      <el-form-item label="唯一标识">
        <el-input v-model="searchForm['versionKey.LIKE']" clearable></el-input>
      </el-form-item>
      <el-form-item label="组件名称">
        <el-input v-model="searchForm['name.LIKE']" clearable></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="listByPage"> <el-icon><Search/></el-icon> {{$t('messages.current_search')}}</el-button>
      </el-form-item>
    </el-form>
  </div>
  <div class="admin-table-wra">
    <el-button type="primary" style="margin-bottom: 8px" @click="handleCreate"> <el-icon><Plus/></el-icon> 新增</el-button>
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
      <el-table-column :label="$t('messages.codePlayground_uniqueIdentification')" prop="versionKey" min-width="150"></el-table-column>
      <el-table-column :label="$t('messages.codePlayground_componentName')" prop="name" min-width="120"></el-table-column>
      <el-table-column :label="$t('messages.codePlayground_usage')" prop="referred" min-width="120">
        <template #default="{row}">
          {{  row.referred.split(',').filter(Boolean).map(r => {return {page:'页面',station:'站点'}[r]}).join(',') }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('messages.current_version')" min-width="120">
        <template #default="{row}">
          <el-select v-model="row.selectVersion">
            <el-option label="草稿" :value="0"></el-option>
            <el-option :label="value.semanticVersion" :value="value.version" v-for="value in row.recentVersions" :key="value.version"></el-option>
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="version" prop="version" min-width="100"></el-table-column>
      <el-table-column :label="$t('messages.current_version')" prop="semanticVersion" min-width="200"></el-table-column>
      <el-table-column :label="$t('messages.codePlayground_instructions')" prop="manual" min-width="100"></el-table-column>
      <el-table-column :label="$t('messages.codePlayground_describe')" prop="description" min-width="100"></el-table-column>
      <el-table-column :label="$t('messages.current_operate')" width="170px">
        <template #default="{row}">
          <el-button link type="primary" size="small" @click="edit(row,'edit')">
            <el-icon><Edit></Edit></el-icon>
          </el-button>
          <el-button link type="primary" size="small" @click="edit(row,'editData')">
            修改数据
          </el-button>
          <el-button link type="primary" size="small" @click="deploy(row)">
            <el-icon><Promotion></Promotion></el-icon>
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
  <Dialog ref="componentRef" @listByPage="listByPage"></Dialog>
</template>
<script>
import * as Api from '@/api/codeOperate/detail'
import Dialog from './modules/dialog'
 export default {
  components:{
    Dialog
  },
  data(){
    return{
      searchForm:{
        'versionKey.LIKE':'',
        'name.LIKE':'',
      },
      tableHeight:0,
      total:0,
      rows:10,
      page:1,
      titleMap:{
        create:'create',
        update:'update'
      },
      tableData:[],
      rules:{
        name: { required: true, message: 'required', trigger: 'change' },
        code: { required: true, message: 'required', trigger: 'change' },
        versionKey: { required: true, message: 'required', trigger: 'change' }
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
    edit(row,status){
      Api.getDetail({versionKey:row.versionKey,version:row.selectVersion}).then(res => {
        this.$refs.componentRef.init(res.data,status)
      })
    },
    handleCreate(){
      this.$refs.componentRef.init({})
    },
    //发布组件
    deploy(data){
      this.$confirm('发布为当前版本为草稿的内容,是否要发布吗?', '提示', {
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
      this.$confirm('是否确定要删除？删除后无法恢复', '提示', {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteById(row).then(res => {
          if (res.code === 200) {
            this.$message({ type: 'success', message: '删除成功' })
            this.init()
          }
        })
      }).catch(() => {
        this.$message({ type: 'info', message: '已取消删除' })
      })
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
