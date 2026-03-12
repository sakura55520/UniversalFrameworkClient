<template>
  <div>
    <el-button type="primary" v-show="!introduce" v-if="sclectstatus" style="margin-bottom: 10px;" icon="el-icon-plus" @click="createRow">
      新增物料模型
    </el-button>
    <el-table
      :data="tableData"
      border
      stripe
      fit
      height="450px"
      highlight-current-row
      class="admin_table"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" v-if="!introduce"/>
      <el-table-column type="index" width="40"/>
       <el-table-column prop="materialName" :label="$t('messages.materialName')"/>
      <el-table-column prop="materialNo" :label="$t('messages.current_materialCode')"/>
      <el-table-column prop="materialSpec" :label="$t('messages.MaterialSpec_i18')"/>
      <el-table-column prop="materialType" :label="$t('messages.materialType')"/>
      <el-table-column prop="materialVersion" :label="$t('messages.materialVersion')"/>
      <el-table-column prop="unit" :label="$t('messages.unit')" width="50"/>
      <el-table-column prop="remark" :label="$t('messages.current_notes')"/>
    </el-table>
  </div>
</template>

<script>
import * as Api from '@/api/lineSideWare/materialModel'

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
    }
  },
  data() {
    return {
      windHeight: 0,
      dataFlag: '',
      materialSource_options:[],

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
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.deleteByIds({ 'ids': row.id }).then(res => {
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
      this.formData.batch = true
        this.formData.uniqueCode = true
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

    }
  }
}
</script>
<style scoped>
.admin_table {
    width: 900px;
  }

</style>
