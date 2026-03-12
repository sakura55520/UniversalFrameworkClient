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
      <el-table-column prop="inputBillNo" :label="$t('messages.inputOrderNo')" width="160" fixed/>
      <el-table-column prop="materialModelCode" :label="$t('messages.current_materialCode')" width="140"/>
      <el-table-column prop="materialModelName" :label="$t('messages.materialName')" width="160"/>
      <el-table-column prop="materialTypeName" :label="$t('messages.current_type')" width="160"/>
      <el-table-column prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="200"/>
      <el-table-column prop="batchNo" :label="$t('messages.print_batchNo')" width="140"/>
      <el-table-column prop="supplier" :label="$t('messages.supplier')" width="140"/>
      <el-table-column prop="specification" :label="$t('messages.specification')" width="200"/>
      <el-table-column prop="materialTh" :label="$t('messages.materialTh')" width="200"/>
      <el-table-column prop="count" :label="$t('messages.inputCount')"/>
      <el-table-column prop="unitName" :label="$t('messages.unit')"/>
      <el-table-column prop="type" :label="$t('messages.inputType')" width="140"/>
      <el-table-column prop="warehouseName" :label="$t('messages.storageLocation')" width="140"/>
      <el-table-column prop="warehouseName" :label="$t('messages.storageLocation')" width="140"/>
      <el-table-column key="subUnit" prop="subUnit" :label="$t('messages.subUnit')" min-width="130" />
      <el-table-column key="subQuantity" prop="subQuantity" :label="$t('messages.subQuantity')" min-width="130" />
      <el-table-column key="conversionRate" prop="conversionRate" :label="$t('messages.MainAuxiliaryConversionRate_i18')" min-width="130" />
      <el-table-column prop="userCreate" :label="$t('messages.createUser')"/>
      <el-table-column prop="gmtCreate" :label="$t('messages.createTime')" width="140"/>
      <el-table-column prop="userUpdate" :label="$t('messages.inputPerson')"/>
      <el-table-column prop="gmtUpdate" :label="$t('messages.inputTime')" width="140"/>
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
  data() {
    return {
      windHeight: 0,
      dataFlag: '',
      materialSource_options:[]
    }
  },
  mounted() {
    this.windHeight = document.body.clientHeight;
  },
  methods:{

  }
}
</script>
