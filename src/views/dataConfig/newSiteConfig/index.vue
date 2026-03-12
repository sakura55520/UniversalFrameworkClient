<!-- 参数设置  -->
<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" style="width:100%">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.current_siteName')">
          <el-input @keyup.enter="fetchData" v-model="searchForm.name"/>
        </el-form-item>
        <el-form-item :label="$t('messages.siteConfig_code')">
          <el-input @keyup.enter="fetchData" v-model="searchForm.code"/>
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
        <el-button type="primary" @click="saveDialog(undefined,'save')">
          <el-icon><Plus></Plus></el-icon>
          {{ $t('messages.current_create') }}</el-button>
      </div>
      <el-table
        :data="tableData"
        border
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
        <el-table-column prop="version" :label="$t('messages.current_version')" min-width="100px"/>
        <el-table-column :label="$t('messages.current__operate')" min-width="200" fixed="right">
          <template #default="scope">
            <el-button link type="primary" class="table-rowBtn" @click="saveDialog(scope.row,'copy')">
              {{ $t('messages.craft_materialMatchingPlan_status_copy') }}
            </el-button>
            <el-button v-if="scope.row.hasChildren" class="table-rowBtn" link type="primary" @click="saveDialog(scope.row,'update')">
              <el-icon><Edit></Edit></el-icon>
            </el-button>
            <el-button type="primary" link class="table-rowBtn" @click="saveDialog(scope.row,'updateData')">{{$t('messages.updateData')}}</el-button>
            <el-button type="primary" link class="table-rowBtn" @click="bindRole(scope.row)">{{$t('messages.bindRole')}}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <Dialog ref="stieDialog" v-if="dialogVisible" v-model:visible="dialogVisible" @fetchData="fetchData" @refresh="refresh"/>
    <SiteRole ref="siteRoleDialog" @fetchData="fetchData"/>
  </div>
</template>
<script>
import * as Api from '@/api/dataConfig/siteConfigV2'
import Dialog from './dialog.vue'
import SiteRole from './siteRole.vue'

export default {
  name: 'SiteConfig',
  components:{Dialog,SiteRole},
  data() {
    return {
      searchForm: {},
      tableData: [],
      dialogVisible: false,
      maps:new Map()
    }
  },
  mounted() {
    this.fetchData()
  },
  methods: {
    saveDialog(row,title){
      this.dialogVisible = true
      this.$nextTick(()=>{
        this.$refs.stieDialog.initData(row,title)
      })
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
      this.dialogVisible = true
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
    //绑定角色
    bindRole(row){
      this.$refs.siteRoleDialog.init(row)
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
