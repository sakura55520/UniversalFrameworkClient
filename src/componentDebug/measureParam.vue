<template>
  <h3 style="font-weight: bold">量测参数</h3>
  <div class="measure-table">
    <vxe-table
      class="virtual-table"
      :key="filterlSublotId"
      border
      max-height="400"
      :column-config="{resizable: true}"
      :virtual-y-config="{enabled: true, gt: 0}"
      :virtual-x-config="{enabled: true, gt: 0}"
      :data="filterTableList"
      :row-config="{ useKey: true, keyField: 'waferId' }"
      header-cell-class-name="table-header-cell"
    >
      <vxe-column field="subLotId" :title="$t('messages.SubBatchNo_i18')" align="center" min-width="100"></vxe-column>
      <vxe-column field="carrierId" :title="$t('messages.CarrierID_i18')" align="center" min-width="100"></vxe-column>
      <vxe-column field="slotNo" :title="$t('messages.SlotNO_i18')" align="center" min-width="100"></vxe-column>
      <vxe-column field="waferId" :title="$t('messages.WaferID_i18')" align="center" min-width="100"></vxe-column>

      <!-- 动态列组 -->
      <template v-for="(header, index) in dynamicHeaders" :key="index">
        <vxe-column :field="header.paramName" :title="`${header.paramName}(${header.unit || '-'})`" align="center" min-width="170">
          <template #default="scope">
            <div style="display: flex;align-items: center" class="param-value">
              <div>
                <el-button link type="primary" v-if="scope.row.paramList[index].showTooltip">{{ scope.row.paramList[index].tooltip }}</el-button>
                <el-input :id="`input-${uuid}-${index}-${scope.rowIndex}`" @keyup="(e) => handleKeyup(e, index, scope.rowIndex)" :style="{ '--textColor': scope.row.paramList[index]?.result == 'error' ? 'red' : '' }" v-model="scope.row.paramList[index].value" @change="checkValue(scope.rowIndex,index)" :disabled="scope.row.paramList[index].collectionMethod !== 1"/>
              </div>
              <el-button type="primary" :disabled="scope.row.paramList[index].collectionMethod !== 1" style="margin-left: 5px;" @click="()=>{valueDialog = true,rowIndex = scope.rowIndex,headerIndex = index}">+</el-button>
              <el-tooltip>
                <template #content>
                  <div>{{$t('messages.MeasurementPosition_i18')}}：{{ scope.row.paramList[index]?.location || '-' }}</div>
                  <div>{{$t('messages.DataType_i18')}}：{{ scope.row.paramList[index]?.dataTypeName || '-' }}</div>
                  <div>{{$t('messages.upperAndLowerLimits_i18')}}：{{ scope.row.paramList[index]?.minValue }} ~ {{ scope.row.paramList[index]?.maxValue }}</div>
                  <div>{{$t('messages.JudgmentResult_i18')}}：{{ scope.row.paramList[index]?.result || '-' }}</div>
                </template>
                <el-icon style="margin-left: 5px" :size="18"><Warning /></el-icon>
              </el-tooltip>
            </div>
          </template>
        </vxe-column>
      </template>
    </vxe-table>

    <!-- <el-table :key="filterlSublotId" :data="filterTableList" border style="width: 100%" max-height="400">
      <el-table-column prop="subLotId" :label="$t('messages.SubBatchNo_i18')" align="center" />
      <el-table-column prop="carrierId" :label="$t('messages.CarrierID_i18')" align="center" />
      <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" align="center" />
      <el-table-column prop="waferId" :label="$t('messages.WaferID_i18')" align="center" />

      <template v-for="(header, index) in dynamicHeaders" :key="index">
        <el-table-column :label="`${header.paramName}(${header.unit || '-'})`" align="center">
          <el-table-column label="参数值" align="center" min-width="170">
            <template #default="scope">
              <div style="display: flex;align-items: center" class="param-value">
                <el-input :id="`input-${uuid}-${index}-${scope.$index}`" @keyup="(e) => handleKeyup(e, index, scope.$index)" :style="{ '--textColor': scope.row.paramList[index]?.result == 'error' ? 'red' : '' }" v-model="scope.row.paramList[index].value" @change="checkValue(scope.$index,index)" :disabled="scope.row.paramList[index].collectionMethod !== 1"/>
                <el-button type="primary" :disabled="scope.row.paramList[index].collectionMethod !== 1" style="margin-left: 5px;" @click="()=>{valueDialog = true,rowIndex = scope.$index,headerIndex = index}">+</el-button>
                <el-tooltip>
                  <template #content>
                    <div>测量位置：{{ scope.row.paramList[index]?.location || '-' }}</div>
                    <div>数据类型：{{ scope.row.paramList[index]?.dataTypeName || '-' }}</div>
                    <div>上下限：{{ scope.row.paramList[index]?.minValue }} ~ {{ scope.row.paramList[index]?.maxValue }}</div>
                    <div>判定结果：{{ scope.row.paramList[index]?.result || '-' }}</div>
                  </template>
                  <el-icon style="margin-left: 5px" :size="18"><Warning /></el-icon>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table-column>
      </template>
    </el-table> -->

    <el-dialog v-model="valueDialog" append-to-body modal-append-to-body :title="`设置${type == 1 ? '量测' : '工艺'}参数值`" width="750px">
      <el-form :model="valueParam" ref="valueParam" inline :rules="rule" label-width="40px">
        <el-form-item label="正负" prop="symbol" label-width="60px">
          <el-select  v-model="valueParam.symbol" style="width: 100px">
            <el-option label="正" value="+"></el-option>
            <el-option label="负" value="-"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="度" prop="hour">
          <el-input-number :controls="false" :precision="0" v-model="valueParam.hour" style="width: 100px"/>
        </el-form-item>
        <el-form-item label="分" prop="minute">
          <el-input-number :controls="false" v-model="valueParam.minute" style="width: 100px"/>
        </el-form-item>
        <el-form-item label="秒" prop="second">
          <el-input-number :controls="false" v-model="valueParam.second" style="width: 100px"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="valueDialog = false">取消</el-button>
        <el-button type="primary" @click="configValue()">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>

export default {
  name: 'MeasureTable',

  data() {
    return {
      tableData: [],
      exponentialList: [],
      valueDialog:false,
      valueParam:{
        hour:undefined,
        minute:undefined,
        second:undefined,
        symbol:undefined,
      },
      rowIndex:undefined,
      headerIndex:undefined,
      // 结果类型映射
      resultTypeMap: {
        'success': 'success',
        'warn': 'warning',
        'error': 'danger'
      },
      filterlSublotId:'',
      rule:{
        symbol: [
          { required: true, message: '请选择正负', trigger: 'blur' }
        ],
        hour: [
          { required: true, message: '请输入度', trigger: 'blur' },
          { type: 'number', min: 0, max: 359, message: '度必须在0-359之间', trigger: 'blur' }
        ],
        minute: [
          { required: true, message: '请输入分', trigger: 'blur' },
          { type: 'number', min: 0, max: 59, message: '分必须在0-59之间', trigger: 'blur' }
        ],
        second: [
          { required: true, message: '请输入秒', trigger: 'blur' },
          { type: 'number', min: 0, max: 59, message: '秒必须在0-59之间', trigger: 'blur' }
        ]
      },
      uuid: new Date().getTime(),
      validMeasureParamData: false
    }
  },

  computed: {
    // 计算动态表头
    dynamicHeaders() {
      if (this.tableData.length === 0) return []
      return this.tableData[0].paramList
    },
    filterTableList(){
      return this.tableData.filter(item => item.subLotId === this.filterlSublotId)
    },
    exponentialNumber() {
      if(this.exponentialList.length === 0) return undefined
      return Number(this.exponentialList[0].value) || undefined
    },
  },

  methods: {
    // 处理表格选择变化
    configValue(){
      this.$refs.valueParam.validate(valid => {
        if (valid) {
          const { symbol, hour, minute, second } = this.valueParam
          const value =  hour + minute / 60 + second / 60 / 60
          this.filterTableList[this.rowIndex].paramList[this.headerIndex].value = (symbol === '+' ? '' : '-') + value.toFixed(3)
          this.valueParam = {
            hour: undefined,
            minute: undefined,
            second: undefined,
            symbol: undefined
          }
          this.valueDialog = false
        }
      })
    },
    // 获取判定结果的标签类型
    getResultType(tableIndex, headerIndex) {
      let result = "success"
      const { value, minValue, maxValue } = this.filterTableList[tableIndex].paramList[headerIndex]
      if(value || value == 0){
        if(Number(value) > Number(maxValue) || Number(value) < Number(minValue))
          result = "error"
      }else{
        result = '-'
      }
      this.filterTableList[tableIndex].paramList[headerIndex].result = result
      return result
    },
    valueRule() {
      if(!this.validMeasureParamData) return true
      let noDataList = []
      this.tableData.forEach(item => {
        item?.paramList?.forEach(ele => {
          if (!ele.value && ele.value !== 0) {
            let index = noDataList.findIndex(v => v.waferId == item.waferId)
            if(index == -1) noDataList.push({ ...item, paramList: [ ele.paramName ] })
            else
              noDataList[index]?.paramList.push(ele.paramName)
          }
        })
      })
      if(noDataList.length != 0) {
        let message = '<div>以下量测数据未填写完整：</div>'
        noDataList.slice(0, 5).forEach(item => {
          message += `<div>Sublot ID【${item.subLotId}】,Slot NO【${item.slotNo}】,Wafer ID【${item.waferId}】</div>`
          message += `<div>${item.paramList.join('、')}</div><br/>`
        })
        if(noDataList.length > 5)
          message += '<div>......</div>'
        this.$message({
          dangerouslyUseHTMLString: true,
          message,
          type: 'warning',
        });
        return false
      }
      return true
    },
    // 获取数据
    fetchData(row) {
      try {
        this.filterlSublotId = row.lotCode.code
        this.$nextTick(()=>{
          this.getStatus()
        })
      } catch (error) {
        console.error('获取数据失败:', error)
      }
    },
    valueGet(){
        this.tableData.forEach(item =>{
          item.paramList.forEach(e => {
            e.eqpId = this.pageVue.saveFromData.deviceId
            e.eqpCode = this.pageVue.saveFromData.eqpCode
						e.chamber = this.pageVue.saveFromData.chamber
          })
        })
        return JSON.stringify({
          paramsList: this.tableData
        })
    },
    valueSet(value){
      try {
        const data = JSON.parse(value)
        this.tableData = data
      } catch (error) {
        console.log(error);
      }
    },
    getStatus(){
      this.dynamicHeaders.forEach((header, index) => {
        this.filterTableList.forEach((row, rowIndex) => {
          this.checkValue(rowIndex, index)
        })
      })
    },
    checkValue(tableIndex, headerIndex) {
      let result = "success"
      const { value, minValue, maxValue, dataTypeName } = this.filterTableList[tableIndex].paramList[headerIndex]
      if(value){
        let minBol = false
        let maxBol = false
        if((minValue || minValue === 0)){
          minBol = Number(value) < Number(minValue)
        }
        if((maxValue || maxValue === 0)){
          maxBol = Number(value) > Number(maxValue)
        }
        if(minBol || maxBol)
          result = "error"
      }else{
        result = '-'
      }
      if(value != undefined && dataTypeName == 'int' && (!Number.isInteger(Number(value)) || value[0] == '.' || value[value.length -1] == '.')) {
        this.filterTableList[tableIndex].paramList[headerIndex].value = null
        result = "-"
        this.$message.warning(`数据类型为${dataTypeName}，请输入整数`)
      }
      if(value != undefined && (dataTypeName == 'float' || dataTypeName == 'double') && (isNaN(Number(value)) || value[0] == '.' || value[value.length -1] == '.')) {
        this.filterTableList[tableIndex].paramList[headerIndex].value = null
        result = "-"
        this.$message.warning(`数据类型为${dataTypeName}，请输入数字`)
      }
      if(this.filterTableList[tableIndex].paramList[headerIndex].value && this.filterTableList[tableIndex].paramList[headerIndex].value >= 10000){
        this.filterTableList[tableIndex].paramList[headerIndex].tooltip = Number(this.filterTableList[tableIndex].paramList[headerIndex].value).toExponential(this.exponentialNumber)
        this.filterTableList[tableIndex].paramList[headerIndex].showTooltip = true
      }else{
        this.filterTableList[tableIndex].paramList[headerIndex].tooltip = undefined
        this.filterTableList[tableIndex].paramList[headerIndex].showTooltip = false
      }
      this.filterTableList[tableIndex].paramList[headerIndex].result = result
    },
    handleKeyup(e, x, y) {
      if (e.keyCode === 39) {
        let dom = document.getElementById(`input-${this.uuid}-${x + 1}-${y}`);
        dom && dom.focus();
      }
      if (e.keyCode === 37) {
        let dom = document.getElementById(`input-${this.uuid}-${x - 1}-${y}`);
        dom && dom.focus();
      }
      if (e.keyCode === 38) {
        let dom = document.getElementById(`input-${this.uuid}-${x}-${y - 1}`);
        dom && dom.focus();
      }
      if (e.keyCode === 40) {
        let dom = document.getElementById(`input-${this.uuid}-${x}-${y + 1}`);
        dom && dom.focus();
      }
    },
  },

  // 组件挂载时获取数据
  mounted() {
    let requireMeasureProcessList = []
    this.getSelecteDatas('requireMeasureProcess', requireMeasureProcessList).then(() => {
      const matched = requireMeasureProcessList.find(item => item.value == this.lotInfo?.routerxProcessConfig$code)
      this.validMeasureParamData = matched ? true : false
    });
    this.pageVue.measurementFetchData = this.fetchData
    this.getSelecteDatas('exponential', this.exponentialList)
  }
}
</script>

<style lang="scss" scoped>
.measure-table {
  padding: 20px;
}

/* 使用深度选择器修改 Element Plus 组件样式 */
:deep(.el-table) {
  --el-table-border-color: #EBEEF5;
  --el-table-header-bg-color: #F5F7FA;
}

:deep(.el-table__header) {
  font-weight: bold;
}

:deep(.el-table-column--align-center) {
  text-align: center;
}

.param-value .el-input {
  .el-input__wrapper .el-input__inner {
    color: var(--textColor)
  }
  .el-input-group__append {
    padding: 0px 5px;
  }
}

.virtual-table {
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  ::-webkit-scrollbar-thumb {
    border-radius: 4px;
  }
  ::-webkit-scrollbar-track,
  ::-webkit-scrollbar-corner {
    background-color: #FFFFFF;
  }
  ::-webkit-scrollbar-thumb {
    background-color: #bfbfbf;
  }
  ::-webkit-scrollbar-thumb:hover,
  ::-webkit-scrollbar-thumb:active {
    background-color: #787878;
  }
}

.table-header-cell {
  background-color: #e2e5ea;
  color: #909399;
}
</style>
