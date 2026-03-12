<template>
  <div>
    <el-table
      :data="tableData"
      border
      stripe
      fit
      max-height="666"
      highlight-current-row
      class="admin_table"
    >
      <el-table-column type="index" width="40" fixed/>
      <el-table-column prop="outputBillNo" :label="$t('messages.outputBillNo')" width="160" fixed/>
      <el-table-column prop="materialModelCode" :label="$t('messages.current_materialCode')" width="140"/>
      <el-table-column prop="materialModelName" :label="$t('messages.materialName')" width="160"/>
      <el-table-column prop="materialTypeName" :label="$t('messages.current_type')" width="160"/>
      <el-table-column prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="200"/>
      <el-table-column prop="batchNo" :label="$t('messages.OriginalCatchNumber_i18')" width="140"/>
      <el-table-column prop="supplier" :label="$t('messages.supplier')" width="140"/>
      <el-table-column prop="specification" :label="$t('messages.specification')" width="200"/>
      <el-table-column prop="materialTh" :label="$t('messages.materialTh')" width="200"/>
      <el-table-column prop="outputCount" :label="$t('messages.outputCount')" width="120"/>
      <el-table-column prop="unitName" :label="$t('messages.unit')"/>
      <el-table-column prop="type" :label="$t('messages.outputType')" width="140"/>
      <el-table-column prop="destination" :label="$t('messages.destination')"/>
      <el-table-column prop="warehouseName" :label="$t('messages.storageLocation')" width="140"/>
      <el-table-column prop="subQuantity" key="subQuantity" :label="$t('messages.subQuantity')" width="120"/>
      <el-table-column prop="subUnit" key="subUnit" :label="$t('messages.subUnit')" width="120"/>
      <el-table-column prop="userCreate" :label="$t('messages.createUser')"/>
      <el-table-column prop="gmtCreate" :label="$t('messages.createTime')" width="140"/>
      <el-table-column prop="userUpdate" :label="$t('messages.userUpdate')"/>
      <el-table-column prop="gmtUpdate" :label="$t('messages.outTime')" width="140"/>
    </el-table>
  </div>
</template>

<script>
export default {
  props: {
    tableData:{
      type: Array,
      required: true
    },
  },
}
</script>
