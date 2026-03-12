<template>
  <div class="tableContain">
    <div class="btnContain">
      <!-- <el-button @click="handle('','新建')" icon="el-icon-plus" type="primary">新增配方</el-button> -->
    </div>
    <el-table
      :data="tableData"
      border
      fit
      class="admin_table"
      style="width: 100%">
      <el-table-column type="index" width="55"/>
      <el-table-column prop="equipmentCode" :label="$t('messages.growthYield_equipmentCode')" width="150"/>
      <el-table-column prop="materialTypeOld" :label="$t('messages.AuxiliaryMaterialTypeFront_i18')"  width="150"/>
      <el-table-column prop="materialCodeOld" :label="$t('messages.LtemNumberFront_i18')"  width="150"/>
      <el-table-column prop="materialNameOld" :label="$t('messages.NameFormer_i18')"  width="150"/>
      <el-table-column prop="batchCodeOld" :label="$t('messages.BatchNumberPrevious_i18')"  width="150"/>
      <el-table-column prop="uniqueCodeOld" :label="$t('messages.UniqueCodeFront_i18')"  width="150"/>
      <el-table-column prop="ratedLifeOld" :label="$t('messages.RatedLifespanPrevious_i18')"  width="150"/>
      <el-table-column prop="usefulLifeOld" :label="$t('messages.UsedLifePrevious_i18')"  width="150"/>
      <el-table-column prop="remainingLifeOld" :label="$t('messages.RemainingLifespanPrevious_i18')"  width="150"/>
      <el-table-column prop="specificationOld" :label="$t('messages.SpecificationFront_i18')"  width="150"/>
      <el-table-column prop="supplierOld" :label="$t('messages.ManufacturerFormer_i18')"  width="150"/>

      <el-table-column prop="materialType" :label="$t('messages.AuxiliaryMaterialTypeLater_i18')"  width="150"/>
      <el-table-column prop="materialCode" :label="$t('messages.ItemNumberLater_i18')"  width="150"/>
      <el-table-column prop="materialName" :label="$t('messages.NameLater_i18')"  width="150"/>
      <el-table-column prop="batchCode" :label="$t('messages.BatchNumberLater_i18')"  width="150"/>
      <el-table-column prop="uniqueCode" :label="$t('messages.UniqueCodeRear_i18')"  width="150"/>
      <el-table-column prop="ratedLife" :label="$t('messages.RatedLifespanLater_i18')"  width="150"/>
      <el-table-column prop="usefulLife" :label="$t('messages.UsedLifeLater_i18')"  width="150"/>
      <el-table-column prop="remainingLife" :label="$t('messages.RemainingLifespanLater_i18')"  width="150"/>
      <el-table-column prop="specification" :label="$t('messages.SpecificationsLater_i18')"  width="150"/>
      <el-table-column prop="supplier" :label="$t('messages.ManufacturerLater_i18')"  width="150"/>

      <el-table-column prop="replaceTime" :label="$t('messages.changeRecord_changeTime')"  width="150"/>
      <el-table-column prop="replaceUser" :label="$t('messages.ReplaceServants_i18')"  width="150"/>
      <el-table-column prop="changeTime" :label="$t('messages.ChangeTheTime_i18')"  width="150"/>
      <el-table-column prop="changeUser" :label="$t('messages.ReplaceThePerson_i18')"  width="150"/>
      <el-table-column prop="number" :label="$t('messages.ReplacementQuantity_i18')"  width="150"/>
      <el-table-column prop="reason" :label="$t('messages.ReasonReplacement_i18')"  width="150"/>
      <el-table-column prop="remark" :label="$t('messages.current_notes')"  width=""/>

      <!-- <el-table-column fixed="right" :label="$t('messages.current__operate')" width="100">
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="handle(scope.row,'新建（复制）')">复制</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'删除')">删除</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'修改')">修改</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'查看')">查看</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'关闭')">关闭</el-button>
          <el-button type="text" size="small" @click="handle(scope.row,'启动')">启动</el-button>
        </template>
      </el-table-column> -->
    </el-table>
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/hotSiteReplacementRecord'
export default {
  components: {

  },
  props: {
    // 修改表格数据
    tableData: {
      type: Array,
      required: true
    },
    changeParentData: {
      type: Function,
      required: true
    },
    getList:{
      type: Function,
      required: true
    }
  },
  data() {
    return {
    }
  },
  methods: {
    handle(val,state='新建'){
      if(state==='新建'){
        this.changeParentData('dialogState', state)
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogForm', {})
        return
      }

      if(state==='新建（复制）'){
        this.changeParentData('dialogVisible', true)
        let dataBack = {
          ...val
        }
        delete dataBack.id
        this.changeParentData('dialogState', state)
        this.changeParentData('dialogForm', JSON.parse(JSON.stringify(dataBack)))
        return
      }

      if(state==='删除'){
        this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning'
        }).then(() => {
          Api.deleteById(val.id).then(res=>{
            this.$message.success(this.$t('messages.current_page_del_success'))
            this.getList()
          })
        }).catch(() => {
          // this.$message({type: 'info', message: '已取消删除'})
        })
        return
      }

      if(state==='修改' || state==='查看'){
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogState', state)
        this.changeParentData('dialogForm', JSON.parse(JSON.stringify(val)))
        return
      }

      if(state==='启动' || state==='关闭'){
        Api.delete(val.id).then(res=>{
          this.$message.success(`${state}成功`)
          this.getList()
        })
        return
      }
    },
  }
}
</script>

<style scoped lang="less">
.btnContain{
  margin-bottom: 8px;
}
</style>
