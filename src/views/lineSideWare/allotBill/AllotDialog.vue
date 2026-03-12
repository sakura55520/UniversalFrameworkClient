<!--调拨单弹窗-->
<template>
  <el-dialog v-model="dialogFormVisible" :title="title" top="5vh" width="95%" append-to-body destroy-on-close>
    <el-form ref="dataForm" :model="temp" :rules="rules" label-width="100px" inline @submit.native.prevent>
      <el-form-item :label="$t('messages.allot_billName')" prop="billNo">
        <div style="width: 200px;">
          {{ isCreate ? $t('messages.autoGenerate') : temp.billNo }}
        </div>
      </el-form-item>
      <el-form-item :label="$t('messages.allot_allotWarehouseName')" prop="allotWarehouseName">
        <div style="min-width: 200px">
          <el-button class="table-rowBtn" type="text" @click="handleUpdateWarehouse">
            <span v-show="temp.allotWarehouseName">{{ temp.allotWarehouseName }}</span>
            <span>{{$t('messages.selectWarehouseTitle')}}</span>
          </el-button>
        </div>
      </el-form-item>
      <div>
        <el-form-item v-if="isCreate" :label="$t('messages.autoAudit')" prop="autoAudit">
          <el-switch v-model="temp.autoAudit"/>
          {{ temp.autoAudit ? $t('messages.allotLog_Yes') : $t('messages.no') }}
        </el-form-item>
        <el-form-item v-else :label="$t('messages.current_status')">
          <div style="width: 200px;">{{ temp.status }}</div>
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
        <el-form-item :label="$t('messages.gmtCreate')">
          <div style="width: 200px;">{{ temp.createTime }}</div>
        </el-form-item>
      </div>
      <br>

      <div class="title-bar">
        {{$t('messages.allotLog_materialInfo')}}
        <el-button v-if="isCreate" type="primary" style="float: right" @click="materialDialogVisible = true">{{$t('messages.selectInventory')}}</el-button>
      </div>
      <br>
      <el-table
        ref="plxTable"
        :data="temp.allotBillDetailDtos"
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
        <el-table-column prop="materialTypeName" :label="$t('messages.materialType')" width="160"/>
        <el-table-column prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" width="200"/>
        <el-table-column prop="batchNo" :label="$t('messages.print_batchNo')" width="200"/>
        <el-table-column prop="supplier" :label="$t('messages.supplier')" width="140"/>
        <el-table-column prop="specification" :label="$t('messages.specification')" width="140"/>
        <el-table-column prop="materialTh" :label="$t('messages.materialTh')" width="140"/>
        <el-table-column key="subUnit" prop="subUnit" :label="$t('messages.subUnit')" min-width="130" />
        <el-table-column key="subQuantity" prop="subQuantity" :label="$t('messages.subQuantity')" min-width="130" />
        <el-table-column key="conversionRate" prop="conversionRate" :label="$t('messages.MainAuxiliaryConversionRate_i18')" min-width="130" />
        <el-table-column prop="count" :label="$t('messages.allotLog_count')" width="140" :edit-render="{autofocus: '.el-input__inner'}" fixed="right">
          <template #default="{ row }">
            <div :class="[!row.count ? 'required-input' : '']">
              <el-input v-trim v-model="row.count" type="number" @blur="fnValid"></el-input>
            </div>
          </template>
          <!-- <template #default="{ row }">
            <span :class="[!row.count ? 'required-input' : '']" class="my-input-sc">{{ row.count }}</span>
          </template> -->
        </el-table-column>

        <el-table-column prop="unitName" :label="$t('messages.unit')" width="100" fixed="right"/>

        <el-table-column prop="warehouseName" :label="$t('messages.storageLocation')" width="140" fixed="right">
          <template #default="scope">
            {{ scope.row.warehouseName }}
          </template>
        </el-table-column>

        <el-table-column key="handle" :label="$t('messages.current__operate')" width="60" fixed="right">
          <template #default="scope">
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
      <template v-else>
        <el-button type="danger" plain @click="openRejectConfirm">{{$t('messages.common_Reject')}}</el-button>
        <el-button type="success" @click="handleReceive">{{$t('messages.common_Receive')}}</el-button>
      </template>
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
      v-model:visible="warehouseDialogVisible"
      :warehouse-id="temp.allotWarehouseId"
      @has-confirm="handleWarehouseConfirm"
    />

    <!--弹窗: 拒收-->
    <el-dialog
      :title="$t('messages.common_Reject')"
      v-model="rejectVisible"
      width="500px"
      append-to-body
    >
      <el-form ref="dataForm" :model="temp" :rules="rules" label-width="80px">
        <el-form-item :label="$t('messages.allot_billName')" prop="billNo">
          <div style="width: 200px;">
            {{ temp.billNo }}
          </div>
        </el-form-item>
        <el-form-item :label="$t('messages.allot_rejectReason')" prop="rejectReason" dict-code="lineSiedRejectReason">
          <el-autocomplete
            v-model="temp.rejectReason"
            :fetch-suggestions="queryRejectReason"
            :placeholder="$t('messages.common_inputText')"
            style="width: 100%;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.rejectRemark')">
          <el-input v-trim v-model="temp.rejectReasonRemark" :rows="3" type="textarea"/>
        </el-form-item>
      </el-form>

      <template #footer class="dialog-footer">
        <el-button @click="rejectVisible=false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="handleReject">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script>
import * as Api from '@/api/lineSideWare/allotBill'
import InventoryQuery from "@/views/lineSideWare/inventoryQuery/index.vue";
import SelectWarehouseDialog from "@/views/lineSideWare/components/SelectWarehouseDialog.vue";
import {getSelecteDatas} from "@/utils/select";

const defaultOutputBillItem = {
  // uniqueCode: null, // 物料条码(唯一码)
  // batchNo: null, // 批次号
  count: null, // 需求数量
  // warehouseName: null, // 库位
  // warehouseId: null, // 库位
}

const defaultForm = {
  billNo: null, // 调拨单
  allotWarehouseId: null, // 调拨库位id
  allotWarehouseName: null, // 调拨库位
  autoAudit: false, // 自动审核
  allotBillDetailDtos: [], // 出库明细
  remark: null, // 备注
}

export default {
  name: 'AllotDialog',
  components: {
    InventoryQuery,
    SelectWarehouseDialog,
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
        allotWarehouseName: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
      },
      textMap: {
        create: this.$t('messages.allotBill_create_button'),
        check: this.$t('messages.allotBill_check_title'),
      },
      materialDialogVisible: false,
      selectCodeList: [],
      rejectVisible: false,
      rejectReasonList: [], // 拒收原因list
      rowIndex: null,
      warehouseDialogVisible: false, // 弹窗: 选择线边仓库位
      errorTips: '',
      warehouseId:null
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
  },
  watch: {
    visible: {
      immediate: true,
      handler(visible) {
        if (!visible) return
        this.init()
      }
    }
  },
  methods: {
    async init() {
      if (this.isCreate) {
        this.temp = Object.assign({}, JSON.parse(JSON.stringify(defaultForm)))
      } else {
        this.temp = Object.assign({}, JSON.parse(JSON.stringify(defaultForm)), this.row)
        this.temp.allotBillDetailDtos = []
        Api.fetchDetail({
          search_EQ_allotBillNo: this.row.billNo,
          rows: 1000,
          page: 1
        }).then(res => {
          this.temp.allotBillDetailDtos = res.data.rows || []
          this.$nextTick(() => {
            // this.$refs.detailList.doLayout()
          })
        })
      }
      this.errorTips = ''
      this.$nextTick(() => {
        this.$refs.dataForm.clearValidate()
      })
    },
    fnValid() {
      this.errorTips = ''
      const details = this.temp.allotBillDetailDtos
      if (!Array.isArray(details) || !details.length) {
        this.errorTips = '至少选择一条出库物料信息!'
        return false
      }
      for (let i = 0; i < details.length; i++) {
        const { uniqueCode, count } = details[i]
        if (count <= 0) {
          this.errorTips = `第${i+1}行: [调拨数量] 必须 ≥ 0 !`
          return false
        }
        if (uniqueCode && Number(count) !== 1) {
          this.errorTips = `第${i+1}行: 有[物料条码(唯一码)]时, [调拨数量] 必须 = 1 !`
          return false
        }
      }

      return true
    },
    handleConfirm() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid && this.fnValid()) {
          const options = this.transform()
          Api.createData(options).then(res => {
            this.$message({ type: 'success', message: this.$t('messages.createSuccess') })
            this.dialogFormVisible = false
            this.$emit('has-confirm')
          })
        }
      })
    },
    openRejectConfirm() {
      this.rejectVisible = true
      if (!this.rejectReasonList.length) {
        getSelecteDatas('lineSiedRejectReason', this.rejectReasonList)
      }
    },
    handleReject() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          const options = this.transform()
          Api.rejection(options).then(res => {
            this.$message({ type: 'success', message: '已拒收' })
            this.dialogFormVisible = false
            this.rejectVisible = false
            this.$emit('has-confirm')
          })
        }
      })
    },
    handleReceive() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid && this.fnValid()) {
          const options = this.transform()
          Api.receive(options).then(res => {
            this.$message({ type: 'success', message: '已接收' })
            this.dialogFormVisible = false
            this.$emit('has-confirm')
          })
        }
      })
    },
    transform() {
      const options = { ...this.temp }
      options.allotBillDetailDtos.forEach(row => {
        row.allotWarehouseId = this.warehouseId // 调拨库位id
        row.allotWarehouseName = options.allotWarehouseName // 调拨库位名称
      })
      return options
    },
    handleDelete(index) {
      this.temp.allotBillDetailDtos.splice(index, 1)
    },
    selectMaterialConfirm() {
      this.materialDialogVisible = false
      if (this.isCreate) {
        // 创建调拨单时
        this.selectCodeList.forEach(({ id, ...row }) => {
          if (!this.isExistUniqueCode(row.uniqueCode)) {
            // 添加新勾选的物料
            const count = row.uniqueCode ? 1 : null
            this.temp.allotBillDetailDtos.push({
              ...row,
              ...defaultOutputBillItem,
              count, // 调拨数量
              inventoryId: id,
            })
          }
        })
        this.$forceUpdate()
      }
      this.fnValid()
    },
    // 修改库位
    handleUpdateWarehouse() {
      this.warehouseDialogVisible = true
    },
    handleWarehouseConfirm({ id, name }) {
      this.temp.allotWarehouseName = name
      this.warehouseId = Number(id)
      return

      // this.warehouseDialogVisible = false;
      // if (this.batchSelectWarehouse) {
      //   let list = this.temp.inputBillDetails.map((item) => ({
      //     ...item,
      //     warehouseId: id,
      //     warehouseName: name,
      //   }));
      //   this.temp.inputBillDetails = list;
      // } else {
      //   this.temp.inputBillDetails[this.rowIndex].warehouseId = id;
      //   this.temp.inputBillDetails[this.rowIndex].warehouseName = name;
      // }
      this.fnValid();
    },
    isExistUniqueCode(propUniqueCode) {
      if (!propUniqueCode) return false
      return this.temp.allotBillDetailDtos.some(({ uniqueCode, materialModelCode }) => (
        uniqueCode === propUniqueCode
      ))
    },
    queryRejectReason(queryString, cb) {
      const results = queryString ? this.rejectReasonList.filter(item => item.value.includes(queryString)) : this.rejectReasonList
      cb(results)
    }
  }
}
</script>
