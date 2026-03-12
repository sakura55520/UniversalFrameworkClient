<template>
  <h3 style="font-weight: bold">不良品信息录入</h3>
  <div class="btn-group">
    <template v-if="markEnable">
      <span style="margin-right: 12px;">最新标码：{{ lastMarkCode || '暂无' }}</span>
      <el-button type="primary" @click="confirmMark" :disabled="confirmDisabled"
        >确认打标</el-button
      >
      <el-button type="primary" @click="createMarkCode" :disabled="createDisabled"
        >生成打标码</el-button
      >
    </template>
    <el-button type="primary" @click="setAllBad(2)">批量不良</el-button>
    <el-button type="primary" @click="setAllBad(9)">批量loss</el-button>
  </div>
  <el-table
    ref="tableDataRef"
    :data="measurementTableData"
    border
    style="width: 100%"
    max-height="300"
    @selection-change="handleSelectionChange"
  >
    <el-table-column v-if="markEnable" type="selection" width="55" />
    <el-table-column prop="subLotId" :label="$t('messages.SubBatchNo_i18')" align="center" width="100" />
    <el-table-column prop="carrierCode" :label="$t('messages.CarrierID_i18')" align="center" width="100" />
    <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" align="center" width="100" />
    <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" align="center" min-width="100" />
    <el-table-column prop="exist" label="等级" align="center" min-width="100">
      <template #default="{ row }">
        <el-select v-model="row.level" clearable @change="row.ngCode = ''" :disabled="!row.id">
          <el-option
            v-for="item in newSortLevelMap"
            :key="item.id"
            :label="item.name"
            :disabled="item.disabled"
            :value="Number(item.value)"
          ></el-option>
        </el-select>
      </template>
    </el-table-column>
    <el-table-column prop="ngCode" label="不良原因" align="center" min-width="100">
      <template #default="{ row }">
        <el-select v-model="row.ngCode" :disabled="!row.id">
          <el-option
            :label="item.name"
            :value="item.code"
            v-for="item in customerMap.filter((item) => item.ngType == row.level)"
            :key="item.id"
          ></el-option>
        </el-select>
      </template>
    </el-table-column>
    <template v-if="markEnable">
      <el-table-column label="打标状态" align="center" width="100">
        <template #default="{ row }">
          <el-tag type="primary" v-if="row.status == '1'">已生成码</el-tag>
          <el-tag type="success" v-else-if="row.status == '2'">已完成</el-tag>
          <el-tag type="info" v-else>待打标</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="打标码" prop="code" align="center" min-width="100">
        <template #default="{ row }">
          <el-input v-model="row.code" :disabled="row.status != '1'" />
        </template>
      </el-table-column>
    </template>
  </el-table>
  <el-dialog v-model="dialogVisible" title="设置不良原因" width="500">
    <el-form :model="temp" label-width="auto" style="max-width: 600px">
      <el-form-item label="不良原因" prop="ngCode">
        <el-select v-model="temp.ngCode" clearable>
          <el-option
            :label="item.name"
            :value="item.code"
            v-for="item in customerMap.filter((item) => item.ngType == temp.level)"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="setBad"> 提 交 </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      lotId: undefined,
      measurementTableData: [],
      sortLevelMap: [],
      customerMap: [],
      selectTableData: {},
      dialogVisible: false,
      temp: {},
      capacity: 25,
      multipleSelection: [],
      lastMarkCode: null,
    }
  },
  computed: {
    newSortLevelMap() {
      const list = JSON.parse(JSON.stringify(this.sortLevelMap))
      list.forEach((element) => {
        if (element.value == 1) {
          element.disabled = true
        }
      })
      return list
    },
    wafers() {
      let list = []
      const keys = Object.keys(this.selectTableData)
      if (keys.length === 0) {
        list = this.measurementTableData
      } else {
        if (!keys.includes(this.lotId + '')) {
          list = this.measurementTableData
        }
        for (const key in this.selectTableData) {
          if (key == this.lotId) {
            list = list.concat(this.measurementTableData)
          } else {
            list = list.concat(this.selectTableData[key])
          }
        }
      }
      list = list.filter((item) => item.id)
      return list
    },
    markEnable() {
      return this.pageConfig?.markEnable || false
    },
    confirmDisabled() {
      return (
        this.multipleSelection.length == 0 ||
        this.multipleSelection.some((item) => item.status != '1') ||
        this.multipleSelection.some((item) => !item.code) ||
        this.multipleSelection.some((item) => !item.waferCode)
      )
    },
    createDisabled() {
      return (
        this.multipleSelection.length == 0 ||
        this.multipleSelection.some((item) => item.status == '1' || item.status == '2') ||
        this.multipleSelection.some((item) => item.code) ||
        this.multipleSelection.some((item) => !item.waferCode)
      )
    },
    markRuleId() {
      return this.lotInfo?.productModel?.extra?.markRuleId
    },
  },
  methods: {
    valueGet() {
      return JSON.stringify(this.wafers)
    },
    valueSet(value) {
      try {
      } catch (error) {
        console.log(error)
      }
    },
    async valueRule() {
      const ngList = this.wafers.filter((item) => item.level && item.level != 1 && !item.ngCode)
      if (ngList.length > 0) {
        this.$message.warning('有非GOOD数据未填写不良原因')
        return false
      }
      return true
    },
    setAllBad(level) {
      this.temp = {
        level,
        ngCode: this.customerMap.filter((el) => el.ngType == level)?.[0]?.code,
      }
      this.dialogVisible = true
    },
    setBad() {
      this.measurementTableData.forEach((item) => {
        if (item.waferCode) {
          item.level = this.temp.level
          item.ngCode = this.temp.ngCode
        }
      })
      this.dialogVisible = false
    },
    fetchData(row) {
      if (this.lotId) {
        this.selectTableData[this.lotId] = this.measurementTableData
      }
      this.lotId = row.routerxLot$currentLotCode
      const tableList = this.selectTableData[row.routerxLot$currentLotCode]
      if (tableList && tableList.length > 0) {
        this.measurementTableData = tableList
        this.getMarkRecord()
        this.$refs.tableDataRef?.clearSelection()
        return
      }
      const list = []
      const waferList = row.wafers || []
      for (let index = this.capacity; index >= 1; index--) {
        const data = waferList.find((item) => item.slotNo == index)
        if (data) {
          list.push(data)
        } else {
          list.push({ slotNo: index })
        }
      }
      this.measurementTableData = list
      this.getMarkRecord()
      this.$refs.tableDataRef?.clearSelection()
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    async createMarkCode() {
      if (!this.markRuleId) return this.$message.warning('请先配置打标规则')
      try {
        for (const item of this.multipleSelection) {
          await this.currencyApi.currencyPost(
            `/MarkCodeGenController/generate?id=${this.markRuleId}`,
            {
              productModelId: this.lotInfo.routerxLot$productId,
              lotId: this.lotInfo.routerxLot$currentLotCode,
              subLotId: this.lotId,
              waferCode: item.waferCode,
            }
          )
        }
        this.$message.success('生成打标码成功')
      } catch (err) {
        this.$message.warning('生成打标码失败')
      }
      this.getMarkRecord()
      this.$refs.tableDataRef?.clearSelection()
    },
    async confirmMark() {
      if (!this.markRuleId) return this.$message.warning('请先配置打标规则')
      const data = this.multipleSelection.map((item) => {
        return {
          ruleId: this.markRuleId,
          code: item.originalCode,
          confirmCode: item.code,
          lotId: this.lotInfo.routerxLot$currentLotCode,
          subLotId: this.lotId,
          waferCode: item.waferCode,
          status: item.status,
          id: item.markRecordId,
        }
      })
      const res = await this.currencyApi.currencyPost('/MarkGenCodeRecordController/confirm', data)
      if (res.code == 200) {
        this.$message.success('确认打标成功')
      }
      this.getMarkRecord()
      this.$refs.tableDataRef?.clearSelection()
    },
    getMarkRecord() {
      if (!this.markEnable) return
      this.currencyApi
        .currencyPost('/MarkGenCodeRecordController/listWaferCodeRecords', (this.measurementTableData || []).map(item => item.waferCode).filter(item => item))
        .then((res) => {
          const markRecord = res.data || []
          this.measurementTableData.forEach((item) => {
            const matched = markRecord.find((ele) => item.waferCode == ele.waferCode)
            item.status = matched ? matched.status : ''
            item.code = matched ? (matched.confirmCode || matched.code) : ''
            item.originalCode = matched ? matched.code : ''
            item.markRecordId = matched ? matched.id : ''
          })
        })
      if (!this.markRuleId) return
      this.currencyApi
        .currencyGet(`/MarkGenCodeRecordController/lastCode/${this.markRuleId}`).then((res) => {
          this.lastMarkCode = res?.data?.confirmCode || res?.data?.code
        })
    },
  },
  async mounted() {
    this.getSelecteDatas('sortLevel', this.sortLevelMap)
    this.currencyApi
      .currencyGet('BizLotController/listReasonByProcess', {
        type: 3,
        processCode: this.lotInfo.routerxProcessConfig$code,
      })
      .then((res) => {
        this.customerMap = res.data || []
      })
    this.currencyApi
      .currencyGet('BizStationController/getCarrierCapacityByProcessCode', {
        processCode: this.lotInfo.routerxProcessConfig$code,
      })
      .then((res) => {
        this.capacity = res.data || 25
      })
    this.pageVue.defectiveFetchData = this.fetchData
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

.btn-group {
  margin-bottom: 10px;
  text-align: right;
  width: 100%;
}
</style>