<!--扫码后显示弹窗: 选择物料-->
<template>
  <el-dialog v-model="dialogFormVisible" :title="$t('messages.SelectMaterial_i18')" width="95%" append-to-body destroy-on-close top="5vh">
    <el-table
      ref="table"
      :data="list"
      class="admin_table"
      border
      stripe
      fit
      max-height="670"
      highlight-current-row
      row-key="id"
      @row-click="rowClick"
      @selection-change="handleSelectionChange"
    >
      <el-table-column v-if="isBatch" key="checkbox" type="selection" reserve-selection width="50" fixed/>
      <el-table-column v-else key="radio" :label="$t('messages.craft_materialMatchingPlan_dialog_SelectDataDialog_select')" width="50" fixed>
        <template #default="scope">
          <el-radio v-model="formulaRadio" :label="scope.row.id"
          ><i
          /></el-radio>
        </template>
      </el-table-column>
      <el-table-column key="materialModelCode" prop="materialModelCode" :label="$t('messages.current_materialCode')" width="140" fixed/>
      <el-table-column key="materialModelName" prop="materialModelName" :label="$t('messages.materialName')" width="300" fixed/>
      <el-table-column key="materialCategoryName" prop="materialCategoryName" :label="$t('messages.materialCategory')" width="160"/>
      <el-table-column key="materialTypeName" prop="materialTypeName" :label="$t('messages.materialType')" width="160"/>
      <el-table-column key="uniqueCode" prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="160"/>
      <el-table-column key="batchNo" prop="batchNo" :label="$t('messages.print_batchNo')" width="160"/>
      <el-table-column key="supplier" prop="supplier" :label="$t('messages.supplier')" width="140"/>
      <el-table-column key="specification" prop="specification" :label="$t('messages.specification')" width="160"/>
      <el-table-column key="materialTh" prop="materialTh" :label="$t('messages.materialTh')" width="160"/>
      <el-table-column key="materialXh" prop="materialXh" :label="$t('messages.materialXh')" min-width="160"/>
      <el-table-column key="materialModelVersion" prop="materialModelVersion" :label="$t('messages.versionNo')"/>
      <el-table-column key="quantity" prop="quantity" :label="$t('messages.inventoryQuantity')" width="100" fixed="right"/>
      <el-table-column key="warehouseName" prop="warehouseName" :label="$t('messages.storageLocation')" width="160" fixed="right"/>
    </el-table>

    <template #footer class="dialog-footer">
      <el-button @click="dialogFormVisible=false">{{$t('messages.current_close')}}</el-button>
      <el-button type="primary" @click="handleConfirm">{{$t('messages.current_confirm')}}</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { cloneDeep } from 'lodash-es'

export default {
  name: 'ScanSelectDialog',
  props: {
    visible: {
      required: true,
      type: Boolean
    },
    list: {
      required: true,
      type: Array
    },
    // 是多选操作
    isBatch: {
      type: Boolean,
      default: false
    },
  },
  data() {
    return {
      multipleSelection: [],
      formulaRadio: null,
    }
  },
  computed: {
    dialogFormVisible: {
      get() {
        return this.visible
      },
      set(visible) {
        this.$emit('update:visible', visible)
      }
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(visible) {
        if (visible) this.init()
      }
    }
  },
  methods: {
    init() {
      this.multipleSelection = []
      this.$nextTick(() => {
        this.$refs.table.clearSelection()
      })
    },
    handleConfirm() {
      if (!this.multipleSelection.length) return this.$message.error('请至少选择一个物料!')
      this.dialogFormVisible = false
      this.$emit('has-confirm', cloneDeep(this.multipleSelection))
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    rowClick(row) {
      this.formulaRadio = row.id;
      this.multipleSelection = [row]
    },
  }
}
</script>
