<template>
  <div class="admin-table-wrap">
    <el-table
      :data="tableData"
      border
      class="admin_table"
      tooltip-effect="dark"
      auto-fit-column stripe fit highlight-current-row
      style="width: 100%;">
      <el-table-column type="index" width="50" fixed="left"/>
      <el-table-column prop="equipmentCode" label="EQP" min-width="100px" fixed="left"/>
      <el-table-column prop="materialCode" label="Material Code" min-width="125px" fixed="left" />
      <el-table-column prop="materialName" label="Material Name" min-width="130px" fixed="left" />
      <el-table-column prop="uniqueCode" label="Material Unique Code" min-width="200px" fixed="left" />
      <el-table-column prop="accessoryStatus" label="Alert Status" min-width="115px" fixed="left">
        <el-table-column prop="batchCode" label="Batch Number" min-width="150px" />
        <!-- <template #default="scope">
          <StatusEllipse :text="formateState(scope.row.accessoryStatus).text" :type="formateState(scope.row.accessoryStatus).type" />
        </template> -->
      </el-table-column>
      <el-table-column prop="recipeName" label="Lot number??" min-width="100px" />
      <el-table-column prop="usedLife" label="Used life" min-width="100px" />
      <el-table-column prop="remainingLife" label="Remaining life" min-width="100px" />
      <!-- <el-table-column prop="recipeName" label="Factory??" min-width="100px" /> -->
      <el-table-column prop="gmtCreate" label="Operator" min-width="100px" />
      <!-- <el-table-column prop="recipeName" label="Installation time??" min-width="100px" /> -->
      <el-table-column v-for="(val,key) in ((tableData && tableData[0] && tableData[0].extra && tableData[0].extra !== '{}') ? tableData[0].extra : {})" :key="key" :label="key"  min-width="100px">
        <template #default="scope">
        {{ scope.row.extra? scope.row.extra[key]: '' }}
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="Handle" width="140">
        <template #default="scope">
          <el-button type="text" size="small" @click="showDialog('replace', scope.row)">Replace</el-button>
          <el-button type="text" size="small" @click="showDialog('remove', scope.row)">Remove</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 替换 -->
    <ReplaceItemDialog
      v-model:replaceDialogVisible="replaceDialogVisible"
      :rowData="rowData"
      :submitSearch="submitSearch"
      :deviceCodeIsDisable="true"
      :materialStatusMap="materialStatusMap"
    />
    <!-- 移除 -->
    <RemoveItemDialog
      v-model:replaceDialogVisible="removeVisible"
      :rowData="rowData"
      :submitSearch="submitSearch"
      :deviceCodeIsDisable="true"
      :materialStatusMap="materialStatusMap"
    />
  </div>
</template>

<script>
import ReplaceItemDialog from './ReplaceItem.vue'
import RemoveItemDialog from './RemoveItem.vue'
export default {
  components: {
    ReplaceItemDialog,
    RemoveItemDialog
  },
  props: {
    tableData: {
      type: Array,
      required: true
    },
    submitSearch: {
      type: Function,
      required: true
    },
    // 辅料的物料状态
    materialStatusMap: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      replaceDialogVisible:false,
      removeVisible:false,
      rowData: {}
    }
  },
  computed: {

  },
  watch: {

  },
  created() {

  },
  mounted() {

  },
  methods: {
    formateState() {

    },
    showDialog(type, row) {
      this.rowData = row
      if(type == 'replace') {
        this.replaceDialogVisible = true
      } else if(type == 'remove') {
        this.removeVisible = true
      }
    }
  }
}
</script>

<style scoped lang="less">

</style>
