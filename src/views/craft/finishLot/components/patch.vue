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
            <legend>{{$t('messages.PatchText_i18')}}</legend>
            <el-table :data="tableData" border>
              <el-table-column width="60">
                <template #default="{ row }">
                  <el-radio v-model="selected" :label="row">
                    <span class="el-radio__label"> </span>
                  </el-radio>
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.ShippingBarcode_i18')" prop="packageCode" min-width="120">
              </el-table-column>
              <el-table-column :label="$t('messages.PackagingTime_i18')" prop="operateTime" min-width="140">
              </el-table-column>
              <el-table-column :label="$t('messages.PackagingPersonnel_i18')" prop="operateUser" min-width="120">
              </el-table-column>
              <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="subLotCodes" min-width="300">
              </el-table-column>
              <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="printQty" min-width="120">
              </el-table-column>
            </el-table>
            <div style="text-align: right; margin-top: 10px">
              <el-button type="primary" @click="handlePrint"> {{$t('messages.SupplementaryPrintPackagLabel_i18')}} </el-button>
            </div>
          </fieldset>
        </el-col>
      </el-row>
    </div>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select' //字典接口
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
      selected: null,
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
  mounted() {
    getSelecteDatas('PrintPropertySet', this.printPropertySet)
    this.init()
  },
  methods: {
    async init() {
      await this.getPackageTemplate()
      this.getSubLots()
    },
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
    getSubLots() {
      currencyApi
        .currencyGet(`/OperationLotPackage/subLotPrintList`, {
          parentId: this.lotInfo.id,
          statuses: 100,
          processId: this.lotInfo.routerxProcessConfig$id,
        })
        .then((res) => {
          let map = {}
          ;(res.data || []).forEach((item) => {
            if (!item.packageCode) return
            if (!map[item.packageCode]) {
              map[item.packageCode] = {
                ...item,
                subLotCodes: [],
              }
            }
            map[item.packageCode].subLotCodes.push(item.currentLotCode)
          })
          this.tableData = Object.values(map).map((value) => {
            return {
              ...value,
              subLotCodes: value.subLotCodes.join(','),
            }
          })
        })
    },
    handlePrint() {
      if (!this.selected) return this.$message.warning(this.$t('messages.PatchText_i18'))
      let data = {
        printType: 1,
        parentId: this.lotInfo.id,
        parentLotCode: this.lotInfo.routerxLot$currentLotCode,
        packageCode: this.selected.packageCode,
        operateUser: this.selected.operateUser,
        operateTime: this.selected.operateTime,
        remark: this.selected.remark,
        printQty: this.selected.printQty,
        subLotCodes: (this.selected.subLotCodes || '').split(',').filter((item) => item),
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
          return currencyApi.currencyPost('/OperationLotPackage/reprint', {
            type: 1,
            documentMould: item.printTemplateName,
            data,
            printNum: Number(this.printProperty.printNum),
            code: this.selected.packageCode,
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
