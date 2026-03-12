<template>
  <div>
    <el-button type="primary" style="margin-bottom: 10px;" icon="el-icon-plus" @click="createRow">新增</el-button>
    <el-table
      :data="tableData"
      border
      stripe
      fit
      max-height="640"
      highlight-current-row
      class="admin_table">
      <el-table-column prop="materialName" :label="$t('messages.NameMaterialAuxiliaryMaterial_i18')" width="180" fixed/>
      <el-table-column prop="materialCode" :label="$t('messages.current_materialCode')" width="180"/>
      <el-table-column prop="specification" :label="$t('messages.MaterialSpec_i18')" width="200"/>
      <el-table-column prop="version" :label="$t('messages.current_version')"/>
      <el-table-column prop="xh" :label="$t('messages.materialXh')" width="200"/>
      <el-table-column prop="th" :label="$t('messages.materialTh')" width="200"/>
      <el-table-column prop="supplier" :label="$t('messages.supplier')" width="160"/>
      <el-table-column prop="materialUnitName" :label="$t('messages.unit')"/>
      <el-table-column prop="materialTypeName" :label="$t('messages.materialType')" min-width="120"/>
      <el-table-column prop="deviceTypeName" :label="$t('messages.DeviceType_I18')" min-width="120"/>
      <el-table-column prop="useLife" :label="$t('messages.RatedLife_i18')" min-width="90"/>
      <el-table-column prop="transMap.lifeTypeName" :label="$t('messages.TypeLifespan_i18')" width="120"/>
      <el-table-column prop="warning" :label="$t('messages.WhetherAlert_i18')" min-width="90">
        <template #default="{row}">
          {{ row.warning ? $t('messages.yes') : $t('messages.no') }}
        </template>
      </el-table-column>
      <el-table-column prop="warnTime" :label="$t('messages.warningTime_i18')" min-width="90"/>
      <el-table-column prop="unitPrice" :label="$t('messages.unitPrice_i18')" min-width="90"/>
      <el-table-column prop="createUserName" :label="$t('messages.createUser')" min-width="100"/>
      <el-table-column prop="createDate" :label="$t('messages.createTime')" min-width="160"/>
      <el-table-column prop="updateUserName" :label="$t('messages.Modifier_i18')" min-width="100"/>
      <el-table-column prop="updateDate" :label="$t('messages.EditTime_i18')" min-width="160"/>
      <el-table-column :label="$t('messages.current__operate')" min-width="70" fixed="right">
        <template #default="scope">
          <i class="el-icon-edit table-rowBtn" @click="editRow(scope.row)"/>
          <i class="el-icon-delete table-rowBtn table-delBtn" @click="deleteRow(scope.row)"/>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import * as Api from '@/api/factory/accessoriesLife'

const defaultForm = {
  materialCode:'',
  materialName:'',
  specification:'',
  xh:'',
  th:'',
  materialTypeName:'',
  materialTypeId:'',
  materialId:'',
  supplier:'',
  lifeType:'',
  materialUnitId:'',
  materialUnitName:'',
  unitName:'',
  unitPrice:'',
  deviceTypeId:'',
  deviceTypeName:'',
  useLife:'',
  warning:true,
  warnTime:''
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
    }
  },
  data() {
    return {
      windHeight: 0,
      dataFlag: '',
      printDialog:false,
      printData:{},
      materialSource_options:[]
    }
  },
  computed: {
    Height() {
      return this.windHeight - 260 + "px";
    },
  },
  mounted() {
    this.windHeight = document.body.clientHeight;
  },
  methods:{
    //删除
    deleteRow(row){
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteByIds(row.id).then(res => {
          this.$message({ type: 'success', message: this.$t('messages.current_page_del_success') })
          this.$parent.pageData.page = 1
          this.$emit('search')
        })
      }).catch(() => {
        this.$parent.pageData.page = 1
        this.$emit('search')
        this.$message({ type: 'info', message: this.$t('messages.current_page_del_clear') })
      })
    },
    //新增主数据
    createRow(){
      this.$emit('changeDialog',JSON.parse(JSON.stringify(defaultForm)))
    },
    //编辑
    editRow(row){
      this.$emit('changeDialog',JSON.parse(JSON.stringify(row)))
    }
  }
}
</script>
