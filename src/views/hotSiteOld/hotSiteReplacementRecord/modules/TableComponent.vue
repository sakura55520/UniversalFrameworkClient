<template>
  <div class="tableContain">
    <div class="btnContain">
    </div>
    <el-table
      :data="tableData"
      border
      class="admin_table"
      style="width: 100%">
      <el-table-column type="index" label="Index" width="60"/>
      <el-table-column prop="equipmentCode" label="EQP" min-width="150"/>
      <el-table-column label="After">
        <el-table-column prop="switchItemRecordAfter.materialCode" label="Material Code" min-width="150"/>
        <el-table-column prop="switchItemRecordAfter.materialName" label="Material Name" min-width="260"/>
        <el-table-column prop="switchItemRecordAfter.uniqueCode" label="Unique Code" min-width="150"/>
        <!-- <el-table-column prop="switchItemRecordAfter.equipmentCode" label="Spec??" min-width="150"/>
        <el-table-column prop="switchItemRecordAfter.equipmentCode" label="Lot number??" min-width="150"/>
        <el-table-column prop="switchItemRecordAfter.equipmentCode" label="Factory??" min-width="150"/>
        <el-table-column prop="switchItemRecordAfter.lifeExtra.usedLife" label="Used life??" min-width="150"/>
        <el-table-column prop="switchItemRecordAfter.lifeExtra.remainingLife" label="Remaining life??" min-width="150"/> -->
        <el-table-column v-for="(val,key) in ((tableData && tableData[0] && tableData[0].switchItemRecordAfter && tableData[0].switchItemRecordAfter.lifeExtra && tableData[0].switchItemRecordAfter.lifeExtra !== '{}') ? tableData[0].switchItemRecordAfter.lifeExtra : {})" :key="key" :label="key"  min-width="100px">
          <template>
          {{ val }}
          </template>
        </el-table-column>
      </el-table-column>
      <el-table-column label="Before">
        <el-table-column prop="switchItemRecordBefore.materialCode" label="Material Code" min-width="150"/>
        <el-table-column prop="switchItemRecordBefore.materialName" label="Material Name" min-width="150"/>
        <el-table-column prop="switchItemRecordBefore.uniqueCode" label="Unique Code" min-width="150"/>
        <!-- <el-table-column prop="switchItemRecordBefore.equipmentCode" label="Spec??" min-width="150"/>
        <el-table-column prop="switchItemRecordBefore.equipmentCode" label="Lot number??" min-width="150"/>
        <el-table-column prop="switchItemRecordBefore.equipmentCode" label="Factory??" min-width="150"/>
        <el-table-column prop="switchItemRecordBefore.lifeExtra.usedLife" label="Used life" min-width="150"/>
        <el-table-column prop="switchItemRecordBefore.lifeExtra.remainingLife" label="Remaining life" min-width="150"/> -->
        <el-table-column v-for="(val,key) in ((tableData && tableData[0] && tableData[0].switchItemRecordBefore && tableData[0].switchItemRecordBefore.lifeExtra && tableData[0].switchItemRecordBefore.lifeExtra !== '{}') ? tableData[0].switchItemRecordBefore.lifeExtra : {})" :key="key" :label="key"  min-width="100px">
          <template>
          {{ val }}
          </template>
        </el-table-column>
      </el-table-column>
      <el-table-column prop="operator" label="Operator" min-width="150"/>
      <el-table-column prop="operatorTime" label="Operator time" min-width="150"/>
      <el-table-column prop="reason" label="Reason" min-width="150"/>
    </el-table>
  </div>
</template>

<script>
export default {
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
  }
}
</script>

<style scoped lang="less">
.btnContain{
  margin-bottom: 8px;
}
</style>
