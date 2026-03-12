<!--出库单弹窗-->
<template>
  <el-dialog v-model="dialogFormVisible" :title="title" top="5vh" width="95%" append-to-body destroy-on-close>
    <el-form ref="dataForm" :model="temp" :rules="rules" label-width="100px" inline @submit.native.prevent>
      <el-form-item :label="$t('messages.outputBillNo')" prop="billNo">
        <div style="width: 200px;">
          {{ isCreate ? $t('messages.autoGenerate') : temp.billNo }}
        </div>
      </el-form-item>
      <el-form-item :label="$t('messages.outputType')" prop="type" dict-code="warehouseOutputType">
        <el-select v-if="isCreate" v-model="temp.type" style="width: 200px;" @change="handleTypeChange">
          <el-option v-for="(item, index) in typeList" :value="item.value" :label="item.lable" :key="index"/>
        </el-select>
        <div v-else style="width: 200px;">{{ temp.type }}</div>
      </el-form-item>
      <el-form-item v-if="isCreate" :label="$t('messages.autoAudit')" prop="autoAudit">
        <el-switch v-model="temp.autoAudit"/>
        {{ temp.autoAudit ? $t('messages.yes') : $t('messages.no') }}
      </el-form-item>
      <el-form-item v-if="!isCreate" :label="$t('messages.current_status')">
        <div style="width: 200px;">{{ temp.status }}</div>
      </el-form-item>
      <div>
        <el-form-item :label="$t('messages.destination')" prop="destination" dict-code="outputDestination">
          <el-select v-if="isCreate" v-model="temp.destination" style="width: 200px;">
            <el-option v-for="(item, index) in destinationList" :value="item.value" :lable="item.label" :key="index"/>
          </el-select>
          <div v-else style="width: 200px;">{{ temp.destination }}</div>
        </el-form-item>
        <el-form-item v-if="deptVisible" :label="$t('messages.ncDept')" prop="outputDept" dict-code="ncDepartment">
          <el-select v-model="temp.outputDept" style="width: 200px;" clearable>
            <el-option v-for="(item, index) in deptMap" :value="item.value" :label="item.label" :key="index"/>
          </el-select>
        </el-form-item>
      </div>
      <div>
        <el-form-item :label="$t('messages.current_notes')" prop="remark">
          <el-input v-trim v-model="temp.remark" :rows="3" type="textarea" style="width: 510px;"/>
        </el-form-item>
      </div>
      <div v-show="!isCreate">
        <el-form-item :label="$t('messages.createUser')">
          <div style="width: 200px;">{{ temp.createUserName }}</div>
        </el-form-item>
        <el-form-item :label="$t('messages.createTime')">
          <div style="width: 200px;">{{ temp.createTime }}</div>
        </el-form-item>
      </div>
      <br>

      <div class="title-bar">
        {{$t('messages.selectAtLeastOne')}}
        <el-button :disabled="inventoryDisabled" type="primary" style="float: right" @click="materialDialogVisible = true">{{$t('messages.selectInventory')}}</el-button>
      </div>
      <div>
        <el-form-item :label="$t('messages.scanMaterialCode')" label-width="180px">
          <el-input
            ref="scanCode"
            v-model.trim="scanCode"
            placeholder="扫描后按下回车即可查询"
            style="width: 260px;"
            @keyup.enter.native.stop="handleScan"
          />
        </el-form-item>
      </div>
      <el-table
        ref="plxTable"
        :data="temp.outputBillDetails"
        :highlightCurrentRow="false"
        :edit-config="{trigger: 'click', mode: 'cell'}"
        border
        show-overflow
        keep-source
        max-height="500"
        size="small"
      >
        <el-table-column type="index" width="50" fixed="left"/>
        <el-table-column prop="materialModelCode" :label="$t('messages.current_materialCode')" width="140" fixed="left"/>
        <el-table-column prop="materialModelName" :label="$t('messages.materialName')" width="160"/>
        <el-table-column prop="materialCategoryName" :label="$t('messages.materialCategory')" width="160"/>
<!--        <el-table-column prop="materialTypeName" :label="$t('messages.materialType')" width="160"/>-->
        <el-table-column prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="200"/>
        <el-table-column prop="batchNo" :label="$t('messages.print_batchNo')" width="200"/>
        <el-table-column prop="supplier" :label="$t('messages.supplier')" width="140"/>
        <el-table-column prop="specification" :label="$t('messages.specification')" width="160"/>
        <el-table-column prop="materialTh" :label="$t('messages.materialTh')" width="160"/>

        <template v-if="isCreate">
          <el-table-column key="requireCount" prop="requireCount" :label="$t('messages.outputCount')" width="140" :edit-render="{autofocus: '.el-input__inner'}" fixed="right">
            <template #default="{ row }">
              <div :class="[!row.requireCount ? 'required-input' : '']">
                <el-input v-trim v-model="row.requireCount" type="number" @blur="fnValid"></el-input>
              </div>
            </template>
            <!-- <template #default="{ row }">
              <span :class="[!row.requireCount ? 'required-input' : '']" class="my-input-sc">{{ row.requireCount }}</span>
            </template> -->
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column key="requireCount-show" prop="requireCount" :label="$t('messages.requireQuantity')" width="140" fixed="right"/>
        </template>

        <template v-if="!isCreate">
          <el-table-column key="outputCount" prop="outputCount" :label="$t('messages.outputCount')" width="140" :edit-render="{autofocus: '.el-input__inner'}" fixed="right">
            <template #default="{ row }">
              <div :class="[!row.outputCount ? 'required-input' : '']">
                <el-input v-trim v-model="row.outputCount" type="number" @blur="fnValid"></el-input>
              </div>
            </template>
            <!-- <template #default="{ row }">
              <span :class="[!row.outputCount ? 'required-input' : '']" class="my-input-sc">{{ row.outputCount }}</span>
            </template> -->
          </el-table-column>

          <el-table-column key="quantity" prop="quantity" width="100" fixed="right">
            <template #header="scope">
              {{$t('messages.inventoryQuantity')}}
              <el-tooltip v-show="!isCreate" :content="refreshDisabled ? '指定库位后可刷新' : '点击刷新库存'" placement="top">
                <el-button :disabled="refreshDisabled" type="text" @click="handleRefreshQuantity">
                  <el-icon><RefreshRight /></el-icon>
                </el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </template>

        <el-table-column prop="unitName" :label="$t('messages.unit')" width="100" fixed="right"/>

        <el-table-column prop="warehouseName" :label="$t('messages.storageLocation')" width="140" fixed="right">
          <template #default="scope">
            {{ scope.row.warehouseName }}
            <i v-if="!isCreate && !scope.row.warehouseName" class="i-tips">根据扫码获取</i>
          </template>
        </el-table-column>

        <el-table-column key="handle" :label="$t('messages.current__operate')" width="100" fixed="right">
          <template v-slot="scope">
            <el-button v-if="isCreate && copyDisabled(scope.row)" class="table-rowBtn" type="text" @click="handleCopy(scope.$index, scope.row)">{{$t('messages.copy')}}</el-button>
            <el-button class="table-rowBtn table-delBtn" type="text" @click="handleDelete(scope.$index)">{{$t('messages.delete')}}</el-button>
          </template>
        </el-table-column>
      </el-table>

    </el-form>

    <!--  显示提示  -->
    <el-alert v-show="errorTips" :title="errorTips" :closable="false" type="error" style="margin-top: 12px;"/>

    <template #footer class="dialog-footer">
      <el-button @click="dialogFormVisible=false">{{$t('messages.current_close')}}</el-button>
      <el-button v-if="isCreate" type="primary" @click="handleConfirm">{{$t('messages.current_confirm')}}</el-button>
      <el-button v-if="!isCreate"  type="warning" @click="cancelOutWarehouse">{{$t('messages.CancelOutWarehouse_i18')}}</el-button>
      <el-button v-if="!isCreate"  type="danger" @click="refuseOutWarehouse">{{$t('messages.RefuseOutWarehouse_i18')}}</el-button>
      <el-button v-if="!isCreate"  type="primary" @click="handleOutput">{{$t('messages.inventoryTransactions_OUT')}}</el-button>
    </template>

    <!--弹窗: 选择库存-->
    <el-dialog
      :title="$t('messages.selectInventory')"
      v-model="materialDialogVisible"
      width="95%"
      top="5vh"
      append-to-body
      destroy-on-close
    >
      <!--选择库存的组件-->
      <InventoryQuery
        v-model:selectCodeList="selectCodeList"
        introduce
        is-batch
      />
      <template #footer class="dialog-footer">
        <el-button @click="materialDialogVisible=false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="selectMaterialConfirm">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>

    <!--弹窗: 选择线边仓库位-->
    <SelectWarehouseDialog
      v-mode:visiblel="warehouseDialogVisible"
      :warehouse-id="warehouseId"
      @has-confirm="handleWarehouseConfirm"
    />

    <!--扫码后显示弹窗: 选择物料-->
    <ScanSelectDialog
      v-model="scanDialogVisible"
      :list="scanResult"
      is-batch
      @has-confirm="updateBills"
    />
  </el-dialog>
</template>

<script>
import * as Api from '@/api/lineSideWare/warehouseOutput'
import InventoryQuery from "@/views/lineSideWare/inventoryQuery/index.vue";
import SelectWarehouseDialog from "@/views/lineSideWare/components/SelectWarehouseDialog.vue";
import ScanSelectDialog from './ScanSelectDialog.vue'
import { getSelecteDatas } from '@/utils/select'

const defaultForm = {
  billNo: null, // 出库单
  type: null, // 出库类型
  destination: '', // 去向
  outputDept: null, // NC部门
  autoAudit: false, // 自动审核
  outputBillDetails: [], // 出库明细
  remark: null, // 备注
}

export default {
  name: 'OutputDialog',
  components: {
    InventoryQuery,
    SelectWarehouseDialog,
    ScanSelectDialog,
  },
  props: {
    visible: {
      required: true,
      type: Boolean
    },
    // 弹窗状态 create, check
    dialogStatus: {
      type: String,
      required: true
    },
    // 编辑时使用, 传入当前行数据
    row: {
      type: Object,
      require: true
    },
  },
  data() {
    return {
      temp: Object.assign({}, JSON.parse(JSON.stringify(defaultForm))),
      rules: {
        type: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
        destination: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
        outputDept: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
      },
      textMap: {
        create: this.$t('messages.createBill'),
        check: this.$t('messages.OutboundOrderOutbound_i18'),
      },
      typeList: [],
      destinationList: [], // 去向
      deptMap: [], // NC部门
      materialDialogVisible: false,
      selectCodeList: [],
      scanCode: '',
      rowIndex: null,
      warehouseId: null, // 库位id
      warehouseDialogVisible: false, // 弹窗: 选择线边仓库位
      scanDialogVisible: false, // 扫码后显示弹窗: 选择物料
      scanResult: [],
      errorTips: ''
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
    },
    title() {
      let title = this.textMap[this.dialogStatus]
      if (!this.isCreate) title += `【${this.row.billNo}】`
      return title
    },
    isCreate() {
      return this.dialogStatus === 'create'
    },
    deptVisible() {
      const { type, autoAudit } = this.temp
      return type && type.includes('NC') && (this.isCreate && autoAudit || !this.isCreate)
    },
    // 选择库存 按钮
    inventoryDisabled() {
      const { type, destination } = this.temp
      return !type || !destination
    },
    refreshDisabled() {
      const list = (this.temp.outputBillDetails || []).filter(({ warehouseId }) => warehouseId)
      return !list.length
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(visible) {
        if (!visible) return
        this.init()
      }
    },
    deptVisible(visible) {
      if (!visible) this.temp.outputDept = null
    }
  },
  methods: {
    async init() {
      if (this.isCreate) {
        getSelecteDatas('outputDestination', this.destinationList) // 去向
        getSelecteDatas('ncDepartment', this.deptMap) // NC部门
        await getSelecteDatas('warehouseOutputType', this.typeList) // 出库类型
        this.temp = Object.assign({}, JSON.parse(JSON.stringify(defaultForm)))
      } else {
        this.temp = Object.assign({}, JSON.parse(JSON.stringify(defaultForm)), this.row)
        this.temp.outputBillDetails = []
        Api.fetchDetail(this.row.id).then(res => {
          this.temp.outputBillDetails = res.data.outputBillDetails || []
          this.$nextTick(() => {
            // this.$refs.detailList.doLayout()
          })
        })
      }
      this.scanCode = ''
      this.errorTips = ''
      this.$nextTick(() => {
        this.$refs.dataForm.clearValidate()
      })
    },
    fnValid() {
      this.errorTips = ''
      const details = this.temp.outputBillDetails
      if (!Array.isArray(details) || !details.length) {
        this.errorTips = '至少选择一条出库物料信息!'
        return false
      }

      const uniqueCodeMap = {}
      for (let i = 0; i < details.length; i++) {
        const { uniqueCode, requireCount, outputCount, warehouseId } = details[i]
        if (uniqueCode) {
          if (typeof uniqueCodeMap[uniqueCode] === 'number') {
            this.errorTips = `第${i+1}行: [物料条码(唯一码)] 与第${uniqueCodeMap[uniqueCode] + 1}行重复了 !`
            return false
          }
          uniqueCodeMap[uniqueCode] = i
        }

        if (this.isCreate) {
          // 创建出库单时
          if (requireCount <= 0) {
            this.errorTips = `第${i+1}行: [出库数量] 必须 > 0 !`
            return false
          }
          if (uniqueCode && Number(requireCount) !== 1) {
            this.errorTips = `第${i+1}行: 有[物料条码(唯一码)]时, [出库数量] 必须 = 1 !`
            return false
          }
        } else {
          // 出库操作时
          if (outputCount <= 0) {
            this.errorTips = `第${i+1}行: [出库数量] 必须 > 0 !`
            return false
          }
          if (uniqueCode && Number(outputCount) !== 1) {
            this.errorTips = `第${i+1}行: 有[物料条码(唯一码)]时, [出库数量] 必须 = 1 !`
            return false
          }
          if (!warehouseId) {
            this.errorTips = `第${i+1}行: 未选择[库位] !`
            return false
          }
        }
      }

      return true
    },
    handleConfirm() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid && this.fnValid()) {
          const options = this.transform()
          Api.createData(options).then(res => {
            this.$message({ type: 'success', message: this.$t('messages.sys_$message_success_save') })
            this.dialogFormVisible = false
            this.$emit('has-confirm')
          })
        }
      })
    },
    handleOutput() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid && this.fnValid()) {
          const options = this.transform()
          Api.deduction(options).then(res => {
            this.$message({ type: 'success', message: this.$t('messages.DeliverySuccess_i18') })
            this.dialogFormVisible = false
            this.$emit('has-confirm')
          })
        }
      })
    },
    refuseOutWarehouse() {
      const options = this.transform()
      Api.rejection({billNo:options.billNo}).then(res => {
        this.$message({ type: 'success', message: this.$t('messages.RefusalReleaseSuccess_i18') })
        this.dialogFormVisible = false
        this.$emit('has-confirm')
      })
    },
    cancelOutWarehouse() {
      const options = this.transform()
      Api.cancel({billNo:options.billNo}).then(res => {
        this.$message({ type: 'success', message: this.$t('messages.CancelOutboundSuccess_i18') })
        this.dialogFormVisible = false
        this.$emit('has-confirm')
      })
    },
    transform() {
      const options = { ...this.temp }
      options.outputBillDetails.forEach(row => {
        row.type = options.type // 出库类型
        row.destination = options.destination // 去向
      })
      return options
    },
    handleCopy(index, row) {
      this.temp.outputBillDetails.splice(index, 0, { ...row })
    },
    handleDelete(index) {
      this.temp.outputBillDetails.splice(index, 1)
    },
    // 判断是否为辅料
    copyDisabled({ materialCategoryName, uniqueCode }) {
      return materialCategoryName && materialCategoryName.includes('辅料') && !uniqueCode
    },
    // 选择库存弹窗 - 确认
    selectMaterialConfirm() {
      this.materialDialogVisible = false
      this.updateBills(this.selectCodeList)
    },
    // 修改库位
    handleUpdateWarehouse(rowIndex) {
      this.warehouseDialogVisible = true
      this.rowIndex = rowIndex
      this.warehouseId = this.temp.inputBillDetails[rowIndex].warehouseId
    },
    handleWarehouseConfirm({ id, name }) {
      this.warehouseDialogVisible = false
      this.temp.inputBillDetails[this.rowIndex].warehouseId = id
      this.temp.inputBillDetails[this.rowIndex].warehouseName = name
      this.fnValid()
    },
    isExistUniqueCode(propUniqueCode) {
      if (!propUniqueCode) return false
      return this.temp.outputBillDetails.some(({ uniqueCode, materialModelCode }) => (
        uniqueCode === propUniqueCode
      ))
    },
    // 扫码
    handleScan() {
      const scanCode = this.scanCode
      if (!scanCode) return this.$message({ type: 'error', message: '请扫描物料料号/条码/批次号' })
      Api.scan({ scanCode }).then(res => {
        this.scanCode = ''

        // 只保留出库单中存在的料号
        this.scanResult = this.isCreate ? res.data : this.filterScanResult(res.data)
        if (!Array.isArray(this.scanResult) || !this.scanResult.length) return this.$message('无效码, 请重新扫描!')

        this.$message.success(`扫描${scanCode}, 查询物料成功`)

        if (this.scanResult.length === 1) {
          // 扫码结果只有1条时, 直接添加进'出库物料信息'list中
          this.updateBills(this.scanResult)
        } else {
          this.scanDialogVisible = true
        }
      }).catch(() => {
        this.scanCode = ''
      })
    },
    // 只保留出库单中存在的料号
    filterScanResult(list) {
      const codeMap = {} // 料号map
      this.temp.outputBillDetails.forEach(({ materialModelCode }) => codeMap[materialModelCode] = true)
      return list.filter(({ materialModelCode }) => codeMap[materialModelCode])
    },
    createBillItem(row) {
      if (this.isExistUniqueCode(row.uniqueCode)) return
      this.temp.outputBillDetails.push({
        ...row,
        requireCount: row.uniqueCode ? 1 : null, // 出库数量
      })
    },
    checkBillItem(row, result) {
      if (!row || !result) return
      row.uniqueCode = result.uniqueCode // 物料条码(唯一码)
      row.batchNo = result.batchNo // 批次号
      row.warehouseName = result.warehouseName // 库位
      row.warehouseId = result.warehouseId
    },
    updateBills(selectedList) {
      if (!Array.isArray(selectedList) || !selectedList.length) return

      if (this.isCreate) {
        // 创建出库单时
        selectedList.forEach(({ id, ...row }) => {
          this.createBillItem(row)
        })
      } else {
        // 出库操作时, 更新出库物料信息
        const uniqueCodeMap = {}
        const batchNoMap = {}
        this.temp.outputBillDetails.forEach(row => {
          if (row.uniqueCode) uniqueCodeMap[row.uniqueCode] = true
          if (row.batchNo) batchNoMap[row.batchNo] = true
        })

        let noMatchList = []

        selectedList.forEach(result => {
          if (result.uniqueCode && uniqueCodeMap[result.uniqueCode]) return

          const rowIdx = this.temp.outputBillDetails.findIndex(row => {
            return !row.uniqueCode
              && row.materialModelId === result.materialModelId
              && (!batchNoMap[result.batchNo] || row.batchNo === result.batchNo || !row.batchNo)
          })
          if (rowIdx < 0) {
            noMatchList.push(result)
            return
          }

          const row = this.temp.outputBillDetails[rowIdx]
          const { requireCount } = row
          if (result.uniqueCode && requireCount > 1) {
            // 有唯一码 && 需求数量 > 1 时
            row.requireCount = 1
            this.temp.outputBillDetails.splice(rowIdx + 1, 0, {
              ...row,
              uniqueCode: null,
              requireCount: requireCount - 1
            })
          }
          this.checkBillItem(row, result)
        })
        if(noMatchList.length > 0) {
          let message = '<div>以下物料未在出库物料列表中：</div><br/>'
          noMatchList.forEach(item => {
            message += `<div>${item.materialModelCode}/${item.materialModelName}</div>`
          })
          this.$message({
            type: 'warning',
            dangerouslyUseHTMLString: true,
            message
          })
        }
      }
      this.fnValid()
      this.$forceUpdate()
    },
    handleRefreshQuantity() {
      const list = (this.temp.outputBillDetails || []).filter(({ warehouseId }) => warehouseId)
      if (!list.length) return
      Api.refreshWarehouse(list).then(res => {
        if (!res.data) return
        this.$message.success('已刷新库存!')
        this.temp.outputBillDetails.forEach(row => {
          const { warehouseId } = row
          if (!warehouseId) return
          const key = this.matchQuantityValue(row)
          if (key && res.data[key]) {
            row.quantity = res.data[key]
          }
        })
        this.$forceUpdate()
      })
    },
    matchQuantityValue(row) {
      const { warehouseId, uniqueCode, batchNo, materialModelId } = row
      if (uniqueCode) return uniqueCode

      const arrKey = [batchNo, materialModelId, warehouseId].filter(x => x) // 去掉空值
      return arrKey.join('-')
    },
    handleTypeChange(type) {
      if (!type) return
      this.temp.destination = type.includes('NC') ? 'NC' : '车间'
    }
  }
}
</script>
