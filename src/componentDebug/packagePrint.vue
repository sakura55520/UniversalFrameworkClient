<template>
  <template v-if="!isMobile">
    <h3 style="font-weight: bold">{{$t('messages.PackagePrinting_i18')}}</h3>
    <div class="search-header-style">
      <el-table
        :data="tableData"
        border
        @selection-change="handleSelectionChange"
        max-height="400px"
      >
        <el-table-column type="selection" width="55" :selectable="selectable" />
        <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="currentLotCode" min-width="150"> </el-table-column>
        <el-table-column :label="$t('messages.BasketNumber_i18')" prop="carrierCode" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.NumberPieces_i18')" prop="waferCount" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingStatus_i18')" min-width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.packageCode" type="success">{{$t('messages.Packaged_i18')}}</el-tag>
            <el-tag v-else type="info">{{$t('messages.Unpackaged_i18')}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.ShippingBarcode_i18')" prop="packageCode" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingTime_i18')" prop="operateTime" min-width="140"> </el-table-column>
        <el-table-column :label="$t('messages.PrintStatus_i18')" min-width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.printStatus == '0'" type="info">{{$t('messages.NotPrinted_i18')}}</el-tag>
            <el-tag v-if="scope.row.printStatus == '1'" type="success">{{$t('messages.Printed_i18')}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.printCount_i18')" prop="printTimes" min-width="120"> </el-table-column>
      </el-table>
      <div style="width: 100%; text-align: right">
        <el-button type="primary" style="margin-top: 10px" @click="handleCreatePackageCode">
          {{$t('messages.add')}}{{$t('messages.ShippingBarcode_i18')}}
        </el-button>
      </div>
      <el-form ref="formRef" :model="saveFromData" :rules="rules" :inline="true">
        <el-form-item :label="$t('messages.ShippingBarcode_i18')" prop="packageCode">
          <el-input
            disabled
            v-model="saveFromData['packageCode']"
            style="width: 200px"
            size="large"
            clearable
            :placeholder="$t('messages.ShippingBarcode_i18')"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.PackagingPersonnel_i18')" prop="operateUser">
          <el-select
            v-model="saveFromData['operateUser']"
            style="width: 200px"
            size="large"
            filterable
            :placeholder="$t('messages.PackagingPersonnel_i18')"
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
            :placeholder="$t('messages.PackagingTime_i18')"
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
              :placeholder="$t('messages.remark')"
            />
          </el-form-item>
        </div>
      </el-form>
      <el-table :data="packageTableData" border max-height="400px">
        <el-table-column width="60">
          <template #default="{ row }">
            <el-radio v-model="selected" :label="row">
              <span class="el-radio__label"> </span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.ShippingBarcode_i18')" prop="packageCode" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingTime_i18')" prop="operateTime" min-width="140"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingPersonnel_i18')" prop="operateUser" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="subLotCodes" min-width="300"> </el-table-column>
        <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="printQty" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.current_notes')" prop="remark" min-width="120"> </el-table-column>
      </el-table>
      <div style="width: 100%; text-align: right">
        <el-button type="primary" style="margin-top: 10px" @click="handlePrint">
          {{$t('messages.print')}}{{$t('messages.ShippingBarcode_i18')}}
        </el-button>
      </div>
    </div>
  </template>
  <template v-else>
    <div class="search-header-style">
      <el-table
        :data="tableData"
        border
        @selection-change="handleSelectionChange"
        max-height="400px"
      >
        <el-table-column type="selection" width="55" :selectable="selectable" />
        <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="currentLotCode" min-width="150"> </el-table-column>
        <el-table-column :label="$t('messages.BasketNumber_i18')" prop="carrierCode" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.NumberPieces_i18')" prop="waferCount" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingStatus_i18')" min-width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.packageCode" type="success">{{$t('messages.Packaged_i18')}}</el-tag>
            <el-tag v-else type="info">{{$t('messages.Unpackaged_i18')}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.ShippingBarcode_i18')" prop="packageCode" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingTime_i18')" prop="operateTime" min-width="140"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingStatus_i18')" min-width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.printStatus == '0'" type="info">{{$t('messages.NotPrinted_i18')}}</el-tag>
            <el-tag v-if="scope.row.printStatus == '1'" type="success">{{$t('messages.Printed_i18')}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.printCount_i18')" prop="printTimes" min-width="120"> </el-table-column>
      </el-table>
      <div style="width: 100%; text-align: right">
        <el-button type="primary" style="margin-top: 10px" @click="handleCreatePackageCode">
          {{$t('messages.add')}}{{$t('messages.ShippingBarcode_i18')}}
        </el-button>
      </div>
      <el-form ref="formRef" :model="saveFromData" :rules="rules" :inline="true">
        <el-form-item :label="$t('messages.ShippingBarcode_i18')" prop="packageCode">
          <el-input
            disabled
            v-model="saveFromData['packageCode']"
            style="width: 200px"
            size="large"
            clearable
            :placeholder="$t('messages.ShippingBarcode_i18')"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.PackagingPersonnel_i18')" prop="operateUser">
          <el-select
            v-model="saveFromData['operateUser']"
            style="width: 200px"
            size="large"
            filterable
            :placeholder="$t('messages.PackagingPersonnel_i18')"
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
            :placeholder="$t('messages.PackagingTime_i18')"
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
              :placeholder="$t('messages.remark')"
            />
          </el-form-item>
        </div>
      </el-form>
      <el-table :data="packageTableData" border max-height="400px">
        <el-table-column width="60">
          <template #default="{ row }">
            <el-radio v-model="selected" :label="row">
              <span class="el-radio__label"> </span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.ShippingBarcode_i18')" prop="packageCode" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingTime_i18')" prop="operateTime" min-width="140"> </el-table-column>
        <el-table-column :label="$t('messages.PackagingPersonnel_i18')" prop="operateUser" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="subLotCodes" min-width="300"> </el-table-column>
        <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="printQty" min-width="120"> </el-table-column>
        <el-table-column :label="$t('messages.current_notes')" prop="remark" min-width="120"> </el-table-column>
      </el-table>
      <div style="width: 100%; text-align: right">
        <el-button type="primary" style="margin-top: 10px" @click="handlePrint">
          {{$t('messages.print')}}{{$t('messages.ShippingBarcode_i18')}}
        </el-button>
      </div>
    </div>
  </template>
</template>
<script>
export default {
  data() {
    return {
      tableData: [],
      saveFromData: {},
      rules: {
        operateUser: [{ required: true, message: this.$t('messages.required'), trigger: 'blur' }],
      },
      multipleSelection: [],
      timer: null,
      userList: [],
      printPropertySet: [],
      pluginSwitch: [],
      packageTemplate: {},
      packageTableData: [],
      selected: null,
    }
  },
  computed: {
    printProperty() {
      return {
        documentMouldList: this.packageTemplate?.printTemplateNameList || [],
        printNum: this.packageTemplate?.printCopies || 2,
        selectMax: this.packageTemplate?.packageSublotNum || 4,
      }
    },
    residueNum() {
      return this.tableData.filter((item) => !item.packageCode).length
    },
  },
  methods: {
    valueGet() {
      return JSON.stringify(this.saveFromData)
    },
    valueSet(value) {
      try {
        // const data = JSON.parse(value)
        // this.saveFromData = data
      } catch (error) {
        console.log(error)
      }
    },
    async valueRule() {
      if (this.tableData.some((item) => !item.packageCode)) {
        this.$message.warning(this.$t('messages.PackPrintTip1_i18'))
        return false
      }
      let matched = this.pluginSwitch.find((item) => item.name == 'packagePrint')
      if (matched?.value == 'on' && this.tableData.some((item) => item.printStatus != 1)) {
        this.$message.warning(this.$t('messages.PackPrintTip2_i18'))
        return false
      }
      return true
    },
    getPackageCode() {
      if (!this.packageTemplate.ruleId) return
      this.currencyApi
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
    },
    refreshPackageTime() {
      this.timer = setInterval(() => {
        this.saveFromData.operateTime = this.dayjs().format('YYYY-MM-DD HH:mm:ss')
      }, 1000)
    },
    getUserList() {
      this.currencyApi.currencyPost('/AuthUserController/selectList', {}).then((res) => {
        this.userList = res.data
      })
    },
    getSubLots() {
      this.currencyApi
        .currencyGet(`/OperationLotPackage/subLotPrintList`, { parentId: this.lotInfo.id })
        .then((res) => {
          this.tableData = res.data || []
          let map = {}
          this.tableData.forEach((item) => {
            if (!item.packageCode) return
            if (!map[item.packageCode]) {
              map[item.packageCode] = {
                ...item,
                subLotCodes: [],
              }
            }
            map[item.packageCode].subLotCodes.push(item.currentLotCode)
          })
          this.packageTableData = Object.values(map).map((value) => {
            return {
              ...value,
              subLotCodes: value.subLotCodes.join(','),
            }
          })
          this.selected = null
          this.getPackageCode()
        })
    },
    async getPackageTemplate() {
      await this.currencyApi
        .currencyGet(`/OperationLotPrintTemplate/getPrintTemplate`, {
          parentLotCode: this.lotInfo.routerxLot$currentLotCode,
        })
        .then((res) => {
          this.packageTemplate = res.data || {}
          this.getPrintTemplateList()
        })
    },
    getPrintTemplateList() {
      this.currencyApi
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
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    async handleCreatePackageCode() {
      if (this.printProperty.documentMouldList?.length == 0)
        return this.$message.warning(this.$t('messages.PackPrintTip3_i18'))
      let valid = await this.$refs['formRef'].validate().catch(() => {})
      if (!valid) return
      if (this.multipleSelection.length == 0) return this.$message.warning(this.$t('messages.ReprintRule_i18'))
      if (
        this.residueNum >= Number(this.printProperty.selectMax) &&
        this.multipleSelection.length != Number(this.printProperty.selectMax)
      )
        return this.$message.warning(
          `${this.$t('messages.PackPrintTip5_i18')}${this.printProperty.selectMax}${this.$t('messages.PackPrintTip4_i18')}`
        )
      if (
        this.residueNum < Number(this.printProperty.selectMax) &&
        this.multipleSelection.length != this.residueNum
      )
        return this.$message.warning(`${this.$t('messages.PackPrintTip5_i18')}${this.residueNum}${this.$t('messages.PackPrintTip4_i18')}`)

      let printQty = this.multipleSelection.reduce((acc, cur) => {
        return acc + cur.waferCount
      }, 0)
      let subLotCodes = this.multipleSelection.map((item) => item.currentLotCode)
      let data = {
        ...this.saveFromData,
        printType: 0,
        parentId: this.lotInfo.id,
        parentLotCode: this.lotInfo.routerxLot$currentLotCode,
        printQty,
        subLotCodes,
        printTemplate: this.packageTemplate,
        productId: this.lotInfo.productModel?.id,
      }
      this.currencyApi
        .currencyPost('/OperationLotPackage/createPackageInfo', {
          type: 1,
          documentMould: null,
          data,
          printNum: Number(this.printProperty.printNum),
          code: this.saveFromData.packageCode,
        })
        .then((res) => {
          this.$message.success(this.$t('messages.PackPrintTip6_i18'))
          this.getSubLots()
        })
    },
    async handlePrint() {
      if (!this.selected) return this.$message.warning(this.$t('messages.PatchText_i18'))
      let data = {
        printType: 0,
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
      if (this.printProperty.documentMouldList?.length == 0)
        return this.$message.warning(this.$t('messages.ReprintRule2_i18'))
      Promise.all(
        this.printProperty.documentMouldList.map((item) => {
          data.printTemplate = {
            ...this.packageTemplate,
            ...item,
          }
          return this.currencyApi.currencyPost('/OperationLotPackage/print', {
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
    selectable(row, index) {
      if (!row.packageCode) {
        return true
      }
      return false
    },
  },
  async mounted() {
    this.getSelecteDatas('PrintPropertySet', this.printPropertySet)
    this.getSelecteDatas('pluginSwitch', this.pluginSwitch)
    await this.getPackageTemplate()
    this.refreshPackageTime()
    this.getUserList()
    this.getSubLots()
  },
  unMounted() {
    clearInterval(this.timer)
  },
}
</script>
<style>
.search-header-style {
  width: 100%;
  height: 100%;
  color: black;
  background: #fff;
}
</style>