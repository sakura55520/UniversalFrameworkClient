<template>
  <div>
    <!-- <el-button type="primary" v-show="!introduce" style="margin-bottom: 10px;" icon="el-icon-plus" @click="createRow">新增</el-button> -->
    <el-table
      :data="tableData"
      border
      stripe
      fit
      max-height="666"
      highlight-current-row
      class="admin_table"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" v-if="introduce"/>
      <el-table-column type="index" width="40"/>
      <el-table-column prop="factoryName" :label="$t('messages.factoryArea')" width="200"/>
      <el-table-column prop="warehouseName" :label="$t('messages.warehouse')" min-width="100"/>
      <el-table-column prop="areaName" :label="$t('messages.storageArea')" min-width="100"/>
      <el-table-column prop="name" :label="$t('messages.storageLocation')" min-width="140"/>
      <el-table-column prop="code" :label="$t('messages.storageLocationCode')" min-width="100"/>
      <el-table-column prop="createUserName" :label="$t('messages.createUser')" width="140"/>
      <el-table-column prop="createTime" :label="$t('messages.createTime')" width="140"/>
      <el-table-column prop="updateUserName" :label="$t('messages.Modifier_i18')" width="140"/>
      <el-table-column prop="updateTime" :label="$t('messages.EditTime_i18')" width="140"/>
      <el-table-column :label="$t('messages.current__operate')" min-width="140" v-if="!introduce">
        <template #default="scope">
          <el-button :icon="Edit" v-permission="'lineSideWare_update_button'" class="el-icon-edit table-rowBtn" @click="editRow(scope.row)"/>
          <el-button :icon="Delete" v-permission="'lineSideWare_delete_button'" class="el-icon-delete table-rowBtn table-delBtn" @click="deleteRow(scope.row)"/>
          <el-button type="primary" v-permission="'lineSideWare_role_button'" link class="table-rowBtn" @click="bindRole(scope.row)">{{$t('messages.bindRole')}}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <AssignRole ref="assignRoleDialog" @fetchData="seachData"/>
  </div>
</template>

<script>
import * as Api from '@/api/lineSideWare/warehouseStructure'
import AssignRole from './assignRole'
import { Delete, Edit } from '@element-plus/icons-vue'

const defaultForm = {
    materialTypeId:'',
    code:'',
    specification:'',
    xh:'',
    th:'',
    supplier:'',
    unitId:'',
    remark:''
}
export default {
  components:{
    AssignRole
  },
  props: {
    tableData:{
      type: Array,
      required: true
    },
    updateRow:{
      type:Object,
      require:true
    },
    selectTreeData:{
      type:Object,
      require:true
    },
    introduce:{
      type:Boolean,
      require:true
    }
  },
  data() {
    return {
      Edit,Delete,
      windHeight: 0,
      dataFlag: '',
      materialSource_options:[]
    }
  },
  computed: {
    Height() {
      return this.windHeight - (!this.introduce ? 260 : 560) + "px";
    },
  },
  mounted() {
    this.windHeight = document.body.clientHeight;
  },
  methods:{
    //删除
    deleteRow(row){
      console.log(row,"row");
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteByIds( row.id ).then(res => {
          this.$message({ type: 'success', message: this.$t('messages.current_page_del_success') })
          this.$parent.pageData.page = 1
          this.$emit('search')
        })
      }).catch(() => {
        this.$parent.pageData.page = 1
        this.$emit('search')
        this.$message({ type: 'info', message: this.$t('messages.current_page_del_success') })
      })
    },
    //新增主数据
    createRow(){
      if(JSON.stringify(this.selectTreeData) === '{}') return this.$message.warning(this.$t('messages.selectMaterialType'))
      this.$emit('changeDialog',JSON.parse(JSON.stringify(defaultForm)))
    },
    //编辑
    editRow(row){
      this.$emit('changeDialog',JSON.parse(JSON.stringify(row)))
    },
    //多选
    handleSelectionChange(val){
      this.$emit('selectTable',val)
    },
    //绑定角色
    bindRole(row){
      this.$refs.assignRoleDialog.init(row)
    },
    seachData(){
      this.$emit('search')
    }
  }
}
</script>
