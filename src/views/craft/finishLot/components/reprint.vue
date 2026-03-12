<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen
  >
    <template #header>
      <div :style="{ fontSize: '18px' }">{{ title }}</div>
    </template>
    <div class="measurement-input">
      <el-row>
        <el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.batchInfo')}}</legend>
            <el-table
              :data="[lotInfo]"
              auto-fit-column
              border
              stripe
              fit
              height="67x"
              style="width: 100%"
              highlight-current-row
            >
              <el-table-column :label="$t('messages.print_batchNo')" prop="routerxLot$currentLotCode" min-width="120" />
              <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="120" />
              <el-table-column :label="$t('messages.numberPieces_i18')" prop="routerxLot$cnt" min-width="100" />
              <el-table-column :label="$t('messages.current_productCode')" prop="productCode" min-width="120" />
              <el-table-column :label="$t('messages.productType')" prop="productType" min-width="100" />
              <el-table-column :label="$t('messages.customerName')" prop="customerName" min-width="100" />
              <el-table-column :label="$t('messages.current_dopant')" prop="dopants" min-width="100" />
              <el-table-column :label="$t('messages.Process_Route')" prop="routerxRouterConfig$name" min-width="140">
                <template #default="scope">
                  <el-tag
                    >{{ scope.row.routerxRouterConfig$name }}:{{
                      scope.row.routerxRouterConfig$version
                    }}</el-tag
                  >
                </template>
              </el-table-column>
            </el-table>
          </fieldset>
        </el-col>
        <el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.PackagePrinting_i18')}}</legend>
            <el-table :data="tableData" border @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="55" />
              <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="currentLotCode" min-width="150">
              </el-table-column>
              <el-table-column :label="$t('messages.BasketNumber_i18')" prop="carrierCode" min-width="120">
              </el-table-column>
              <el-table-column :label="$t('messages.NumberPieces_i18')" prop="waferCount" min-width="120">
              </el-table-column>
              <el-table-column :label="$t('messages.PackagingStatus_i18')" min-width="100">
                <template #default="scope">
                  <el-tag v-if="!scope.row.packageCode" type="info">{{$t('messages.Unpackaged_i18')}}</el-tag>
                  <el-tag v-else type="success">{{$t('messages.Packaged_i18')}}</el-tag>
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.ShippingBarcode_i18')" prop="packageCode" min-width="120">
              </el-table-column>
              <el-table-column :label="$t('messages.PackagingTime_i18')" prop="operateTime" min-width="140">
              </el-table-column>
              <el-table-column :label="$t('messages.PrintStatus_i18')" min-width="100">
                <template #default="scope">
                  <el-tag v-if="scope.row.printStatus == '0'" type="info">{{$t('messages.NotPrinted_i18')}}</el-tag>
                  <el-tag v-if="scope.row.printStatus == '1'" type="success">{{$t('messages.Printed_i18')}}</el-tag>
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.printCount_i18')" prop="printTimes" min-width="120">
              </el-table-column>
            </el-table>
            <div style="width: 100%; text-align: right">
              <el-button type="primary" style="margin-top: 10px" @click="handlePrint">
                {{$t('messages.PackagingLabelReprint_i18')}}
              </el-button>
            </div>
            <el-form ref="formRef" :model="saveFromData" :rules="rules" :inline="true">
              <el-form-item :label="$t('messages.ReasonReprinting_i18')" prop="printReason">
                <el-select
                  v-model="saveFromData['printReason']"
                  style="width: 200px"
                  size="large"
                  filterable
                  clearable
                >
                  <el-option
                    v-for="(item, index) in printReasonList"
                    :key="index"
                    :label="item.label"
                    :value="item.value"
                  ></el-option>
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('messages.ShippingBarcode_i18')" prop="packageCode">
                <el-input
                  v-model="saveFromData['packageCode']"
                  style="width: 200px"
                  size="large"
                  clearable
                />
              </el-form-item>
              <el-form-item :label="$t('messages.PackagingPersonnel_i18')" prop="operateUser">
                <el-select
                  v-model="saveFromData['operateUser']"
                  style="width: 200px"
                  size="large"
                  filterable
                >
                  <el-option
                    v-for="(item, index) in userList"
                    :key="index"
                    :label="`${item.realName}(${item.workNo})`"
                    :value="item.realName"
                  ></el-option>
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('messages.PackagingTime_i18')" prop="operateTime">
                <el-date-picker
                  v-model="saveFromData['operateTime']"
                  type="datetime"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  style="width: 230px"
                  size="large"
                  disabled
                />
              </el-form-item>
              <div>
                <el-form-item :label="$t('messages.current_notes')" prop="remark">
                  <el-input
                    type="textarea"
                    v-model="saveFromData['remark']"
                    style="width: 400px"
                    size="large"
                    clearable
                  />
                </el-form-item>
              </div>
            </el-form>
          </fieldset>
        </el-col>
      </el-row>
    </div>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select' //字典接口
import dayjs from 'dayjs'
import { isEmpty } from 'lodash-es'

export default {
  name: 'MeasurementInput',
  components: {},
  props: {
    visible: {
      type: Boolean,
    },
    type: {
      type: String,
    },
    title: {
      type: String,
    },
    lotInfo: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      tableData: [],
      saveFromData: {},
      rules: {
        printReason: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        packageCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        operateUser: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      },
      multipleSelection: [],
      timer: null,
      userList: [],
      printReasonList: [],
      printPropertySet: [],
      packageTemplate: {},
    }
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      },
    },
    printProperty() {
      return {
        documentMouldList: this.packageTemplate?.printTemplateNameList || [],
        printNum: this.packageTemplate?.printCopies || 2,
        selectMax: this.packageTemplate?.packageSublotNum || 4,
      }
    },
  },
  async mounted() {
    getSelecteDatas('printReason', this.printReasonList)
    getSelecteDatas('PrintPropertySet', this.printPropertySet)
    await this.getPackageTemplate()
    this.refreshPackageTime()
    this.getUserList()
    this.getSubLots()
  },
  unMounted() {
    clearInterval(this.timer)
  },
  methods: {
    async getPackageTemplate() {
      await currencyApi
        .currencyGet(`/OperationLotPrintTemplate/getPrintTemplate`, {
          parentLotCode: this.lotInfo.routerxLot$currentLotCode,
        })
        .then((res) => {
          this.packageTemplate = res.data || {}
          this.getPrintTemplateList()
        })
    },
    getPrintTemplateList() {
      currencyApi
        .currencyPost(`GeneralController/selectList?pageKey=2c9a682a`, {
          pageKey: '2c9a682a',
        })
        .then((res) => {
          this.packageTemplate.printTemplateNameList = (
            this.packageTemplate.extra?.printList || []
          ).map((item) => {
            const matched = (res.data || []).find((ele) => ele.id == item.printTemplateId)
            return {
              ...item,
              printTemplateName: matched?.documentMould || item.printTemplateName,
            }
          })
        })
    },
    getPackageCode() {
      if (this.multipleSelection.length == 0) {
        this.saveFromData.packageCode = ''
      } else if (this.multipleSelection[0].packageCode) {
        this.saveFromData.packageCode = this.multipleSelection[0].packageCode
      } else {
        if (!this.packageTemplate.ruleId) return
        if (!this.packageTemplate.ruleGroovyScriptName) return this.$message.warning('包装打印模板缺少编码脚本')
        currencyApi
          .currencyPost('/OperationLotPrintTemplate/getNewPackageCodeWithGroovy', {
            ruleId: this.packageTemplate.ruleId,
            productId: this.lotInfo.productModel?.id,
            parentLotCode: this.lotInfo.routerxLot$currentLotCode,
            ruleGroovyScriptId: this.packageTemplate.ruleGroovyScriptId,
            ruleGroovyScriptName: this.packageTemplate.ruleGroovyScriptName,
            ruleGroovyScriptVersion: this.packageTemplate.ruleGroovyScriptVersion,
          })
          .then((res) => {
            this.saveFromData.packageCode = res.data
          })
      }
    },
    refreshPackageTime() {
      this.timer = setInterval(() => {
        this.saveFromData.operateTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
      }, 1000)
    },
    getUserList() {
      currencyApi.currencyPost('/AuthUserController/selectList', {}).then((res) => {
        this.userList = res.data
      })
    },
    getSubLots() {
      currencyApi
        .currencyGet(`/OperationLotPackage/subLotPrintList`, {
          parentId: this.lotInfo.id,
          statuses: 100,
          processId: this.lotInfo.routerxProcessConfig$id,
        })
        .then((res) => {
          this.tableData = res.data
        })
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
      this.getPackageCode()
    },
    async handlePrint() {
      let valid = await this.$refs['formRef'].validate().catch(() => {})
      if (!valid) return
      if (this.multipleSelection.length == 0) return this.$message.warning(this.$t('messages.ReprintRule_i18'))
      if (this.multipleSelection.length > Number(this.printProperty.selectMax))
        return this.$message.warning(`${this.$t('messages.ReprintRule4_i18')}${this.printProperty.selectMax}${this.$t('messages.ReprintRule1_i18')}`)

      let printQty = this.multipleSelection.reduce((acc, cur) => {
        return acc + cur.waferCount
      }, 0)
      let subLotCodes = this.multipleSelection.map((item) => item.currentLotCode)
      let data = {
        ...this.saveFromData,
        printType: 2,
        parentId: this.lotInfo.id,
        parentLotCode: this.lotInfo.routerxLot$currentLotCode,
        printQty,
        subLotCodes,
        printTemplate: this.packageTemplate,
        productId: this.lotInfo.productModel?.id,
      }
      if (isEmpty(this.printProperty.documentMouldList))
        return this.$message.warning(this.$t('messages.PatchText1_i18'))
      Promise.all(
        this.printProperty.documentMouldList.map((item) => {
          data.printTemplate = {
            ...this.packageTemplate,
            ...item,
          }
          return currencyApi.currencyPost('/OperationLotPackage/printAgain', {
            type: 1,
            documentMould: item.printTemplateName,
            data,
            printNum: Number(this.printProperty.printNum),
            code: this.saveFromData.packageCode,
          })
        })
      ).then((res) => {
        this.$message.success(this.$t('messages.ReprintRule3_i18'))
        this.getSubLots()
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    min-width: 100%;
    border: 1px solid #333; /* 粗边框 */
    border-radius: 8px; /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}
.flow-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .tags {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  margin-bottom: 20px;
}
</style>
