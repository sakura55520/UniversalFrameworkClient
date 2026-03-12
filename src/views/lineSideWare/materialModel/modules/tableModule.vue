<template>
  <div>
    <el-button v-permission="'housematerial_create_button'" type="primary" v-show="!introduce" v-if="sclectstatus" style="margin-bottom: 10px;" @click="createRow">
      新增物料模型
    </el-button>
    <el-table
      :data="tableData"
      border
      stripe
      fit
      height="600px"
      highlight-current-row
      class="admin_table"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" v-if="introduce"/>
      <el-table-column type="index" width="40" fixed="left"/>
      <el-table-column prop="materialCode"  :formatter="getMaterialCode" :label="$t('messages.current_materialCode')" width="200" fixed="left"/>
      <el-table-column prop="materialName" :formatter="getMaterialName" :label="$t('messages.materialName')" width="200"/>
      <el-table-column prop="materialTypeName" :formatter="getMaterialTypeName" :label="$t('messages.MaterialTypeName_i18')" width="200"/>
      <el-table-column prop="materialUnit" :formatter="getMaterialUnit" :label="$t('messages.unit')" width="55"/>
      <el-table-column prop="safetyStock" :label="$t('messages.warehouseName')"/>
      <el-table-column prop="subUnit" :label="$t('messages.subUnit')"/>
      <el-table-column prop="conversionRate" :label="$t('messages.conversionRate_i18')"/>
      <el-table-column prop="residenceTime" :label="$t('messages.residenceTime')" width="120"/>
      <el-table-column prop="defaultLocation"  :label="$t('messages.defaultLocation')" width="120" />
      <el-table-column prop="batch" :label="$t('messages.batchManagement')" width="140">
         <template #default="scope">
           {{ scope.row.batch?$t('messages.yes'):$t('messages.no') }}
          </template>
        </el-table-column>
      <el-table-column prop="uniqueCode" :label="$t('messages.uniqueCodeManagement')" width="160">
         <template #default="scope">
            {{ scope.row.uniqueCode?$t('messages.yes'):$t('messages.no') }}
          </template>
        </el-table-column>
      <!-- <el-table-column prop="remark" :label="$t('messages.current_notes')"/> -->
      <el-table-column :label="$t('messages.current__operate')" width="70" fixed="right" v-if="!introduce">
        <template #default="scope">
          <el-button :icon="Edit" v-permission="'housematerial_update_button'" class="el-icon-edit table-rowBtn" @click="editRow(scope.row)"/>
          <el-button :icon="Delete" v-permission="'housematerial_delete_button'" class="el-icon-delete table-rowBtn table-delBtn" @click="deleteRow(scope.row)"/>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import { Delete, Edit } from '@element-plus/icons-vue'
import * as Api from '@/api/lineSideWare/materialModel'
import * as Apio from '@/api/lineSideWare/warehouseStructure'
const defaultForm = {
    materialTypeId:'',
    code:'',
    specification:'',
    xh:'',
    th:'',
    supplier:'',
    unitId:'',
    remark:'',
    batch:true,
    uniqueCode:true
}
export default {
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
    },
    sclectstatus:{
      type:Boolean,
      require:true
    },

  },
  data() {
    return {
      Edit,Delete,
      windHeight: 0,
      dataFlag: '',
      materialSource_options:[],
      factoryTree:[]
    }
  },
  computed: {
    Height() {
      return this.windHeight - (!this.introduce ? 260 : 560) + "px";
    },
  },
  mounted() {
    this.windHeight = document.body.clientHeight;
    this.getTree()
  },
  methods:{

    getMaterialCode(row) {
      if (row.materials) {
        return row.materials[0].code
      } else  {
        return ''
      }
    },
    getMaterialName(row) {
      if (row.materials) {
        return row.materials[0].name
      } else  {
        return ''
      }
    },
    getMaterialTypeName(row) {
      if (row.materials) {
        return row.materials[0].materialTypeName
      } else  {
        return ''
      }
    },
    getMaterialUnit(row) {
      if (row.materials) {
        return row.materials[0].unitName
      } else  {
        return ''
      }
    },

    findType(v) {
      console.log(v,"v");
      console.log( this.factoryTree,"this.selectTreeData");
      this.factoryTree.map(res=>{
          res.children.map((al)=>{
           al.children.map((el=>{
             console.log(el.children,"el.children");
            const matched =  el.children.find(am => am.id === v.toString())
            console.log(matched,"matched");
          }))
        })
      })
      // const matched = this.selectTreeData.find(item => item.value === v.toString())
      return matched || []
    },
    getTree(){
     Apio.getPermissionWarehouseTree().then(res => {
       console.log(res,"res");
        this.factoryTree = res.data
      })
    },
    //删除
    deleteRow(row){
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
      // if(JSON.stringify(this.selectTreeData) === '{}') return this.$message.warning('请选择物料类型')
      this.$emit('changeDialog',JSON.parse(JSON.stringify(defaultForm)))
    },
    //编辑
    editRow(row){
      this.$emit('changeDialog',JSON.parse(JSON.stringify(row)))
      console.log(row,"doiwej");
    },
    //多选
    handleSelectionChange(val){
      this.$emit('selectTable',val)
    }
  }

}
</script>
