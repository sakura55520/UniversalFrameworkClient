<template>
  <h3 style="font-weight: bold">量测参数</h3>
  <div class="measure-table">
    <el-table :data="tableData" border style="width: 100%">
      <!-- 固定列 -->
      <el-table-column prop="subLotId" :label="$t('messages.SubBatchNo_i18')" align="center" />
      <el-table-column prop="carrierId" :label="$t('messages.CarrierID_i18')" align="center" />
      <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" align="center" />
      <el-table-column prop="waferId" :label="$t('messages.WaferID_i18')" align="center" />

      <!-- 动态列组 -->
      <template v-for="(header, index) in dynamicHeaders" :key="index">
        <el-table-column :label="header.paramName" align="center">
          <!-- 参数值 -->
          <el-table-column label="参数值" align="center" min-width="120">
            <template #default="scope">
              <div style="display: flex;">
                <el-input-number :controls="false" v-model="scope.row.paramList[index].value" @change="checkValue(scope.$index,index)" :disabled="scope.row.paramList[index].collectionMethod !== 1"/>
                <el-button type="primary" :disabled="scope.row.paramList[index].collectionMethod !== 1" style="margin-left: 5px;" @click="()=>{valueDialog = true,rowIndex = scope.$index,headerIndex = index}">+</el-button>
              </div>
            </template>
          </el-table-column>

          <!-- 单位 -->
          <el-table-column :label="$t('messages.unit')" align="center" min-width="80">
            <template #default="scope">
              <span>{{ scope.row.paramList[index]?.unit || '-' }}</span>
            </template>
          </el-table-column>

          <!-- 测量位置 -->
          <el-table-column label="测量位置" align="center" min-width="100">
            <template #default="scope">
              <span>{{ scope.row.paramList[index]?.location || '-' }}</span>
            </template>
          </el-table-column>

          <!-- 数据类型 -->
          <el-table-column label="数据类型" align="center" min-width="100">
            <template #default="scope">
              <span>{{ scope.row.paramList[index]?.dataTypeName || '-' }}</span>
            </template>
          </el-table-column>

          <!-- 上下限 -->
          <el-table-column label="上下限" align="center" min-width="100">
            <template #default="scope">
              <span>{{ scope.row.paramList[index]?.minValue }} ~ {{ scope.row.paramList[index]?.maxValue }}</span>
            </template>
          </el-table-column>

          <!-- 判定结果 -->
          <el-table-column label="判定结果" align="center" min-width="100">
            <template #default="scope">
              <el-tag
                :type="getResultType(scope.row.paramList[index]?.result)"
                size="small"
              >
                {{ scope.row.paramList[index]?.result || '-' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table-column>
      </template>
    </el-table>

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
      lotId:'',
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
      selectTableData:{}
    }
  },

  computed: {
    // 计算动态表头
    dynamicHeaders() {
      if (this.tableData.length === 0) return []
      return this.tableData[0].paramList
    }
  },

  methods: {
    // 处理表格选择变化
    configValue(){
      this.$refs.valueParam.validate(valid => {
        if (valid) {
          const { symbol, hour, minute, second } = this.valueParam
          const value =  hour + minute / 60 + second / 60 / 60
          this.tableData[this.rowIndex].paramList[this.headerIndex].value = (symbol === '+' ? '' : '-') + value.toFixed(3)
          this.checkValue(this.rowIndex, this.headerIndex)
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
    getResultType(result) {
      return this.resultTypeMap[result] || 'info'
    },
    valueRule() {
      return true
    },
    // 获取数据
    fetchData(row) {
      try {
                          if(!this.pageVue.saveFromData ||!this.pageVue.saveFromData.deviceId){
                                        return this.$message.warning("未选择设备")
                                }
        if(this.lotId){
          this.selectTableData[this.lotId] = this.tableData
        }
        this.lotId = row.id
        const tableList = this.selectTableData[row.id]
        if(tableList && tableList.length > 0){
          this.tableData = tableList
          return
        }
        const param = {
                                        lotId:this.lotInfo.id,
          processCode : this.lotInfo.routerxProcessConfig$code,
          type : 1,
          routeId : this.lotInfo.routerxRouterConfig$id,
          eqpId:this.pageVue.saveFromData.deviceId,
          lotCode:this.lotInfo.routerxLot$currentLotCode,
              productId : this.lotInfo.routerxLot$productId,
          subLotId:row.lotCode.code,
          carrierId:row.carrierCode,
              wafers:row.wafers || []
        }
        this.currencyApi.currencyPost('BizStationController/getLotParam',param).then(res=>{
          this.tableData = res.data.map(item => {
            return {
              ...item,
              processId:this.lotInfo.routerxProcessConfig$Id,
              processCode:this.lotInfo.routerxProcessConfig$code,
              processName:this.lotInfo.routerxProcessConfig$name,
              lotId:this.lotInfo.routerxLot$currentLotCode,
              eqpId:0,
              eqpCode:0,
            }
          })
        })
      } catch (error) {
        console.error('获取数据失败:', error)
      }
    },
    valueGet(){
        let list = []
        const keys = Object.keys(this.selectTableData)
        if(keys.length === 0){
          list = this.tableData
        }else{
          if(!keys.includes(this.lotId)){
            list = this.tableData
          }
          for(const key in this.selectTableData){
            if(key === this.lotId){
              list = list.concat(this.tableData)
            }else{
              list = list.concat(this.selectTableData[key])
            }
          }
        }
        list.forEach(item =>{
                                item.paramList.forEach(e => {
                                        e.eqpId = this.pageVue.saveFromData.deviceId
          e.eqpCode = this.pageVue.saveFromData.eqpCode
                                })
        })
        //const {currentRoute,...params} = this.lotInfo
        return JSON.stringify({
          //lotInfo: params,
          paramsList: list
        })
    },
    valueSet(value){
      try {
        const data = JSON.parase(value).
        this.tableData = data
      } catch (error) {
        console.log(error);
      }
    },
    checkValue(tableIndex, headerIndex) {
      let result = "success"
      const { value, minValue, maxValue } = this.tableData[tableIndex].paramList[headerIndex]
      if(Number(value) > Number(maxValue) || Number(value) < Number(minValue))
        result = "error"
      this.tableData[tableIndex].paramList[headerIndex].result = result
    }
  },

  // 组件挂载时获取数据
  mounted() {
    // this.fetchData({})
    this.pageVue.measurementFetchData = this.fetchData
  }
}
</script>

<style scoped>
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
</style>
