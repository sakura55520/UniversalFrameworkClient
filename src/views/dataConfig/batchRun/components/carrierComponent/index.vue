<template>
  <div class="carrier-change-container">
    <!-- 左边显示 -->
    <div class="leftContainer">
      <!-- table1 -->
      <div class="leftTableOneContain">
        <div class="headerContain">{{$t('messages.SourceFilmBasket_i18')}}</div>
        <!-- 表格 -->
        <el-table
          :data="tableDataOne"
          @row-click="sourceTableRowClick"
          style="width: 100%"
          height="300"
          highlight-current-row
        >
          <el-table-column prop="carrierCode" :label="$t('messages.SourceFilmBasket_i18')" min-width="100" />
          <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="180" />
          <el-table-column prop="okCnt" :formatter="calcQualifiedCoutn" :label="$t('messages.QualityProduct_i18')" />
          <el-table-column prop="ngCnt" :formatter="calcUnqualifiedCoutn" :label="$t('messages.defectiveProduct_i18')" />
        </el-table>
      </div>
      <div class="leftTableTwoContain">
        <div class="headerContain"></div>
        <el-table
          ref="tableDataTwoRef"
          :data="tableDataTwo"
          @selection-change="selectionChange"
          @select="tableTwoRowSelect"
          style="width: 100%"
          height="300"
        >
          <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="70" />
          <el-table-column prop="level" :label="$t('messages.current_type')" min-width="120">
            <template #default="scope">
              <el-select
                size="small"
                v-model="scope.row.level"
                disabled
                class="inputStyle"
                placeholder=""
              >
                <el-option
                  v-for="(item, index) in rankClassMap"
                  :label="item.label"
                  :key="index"
                  :value="parseInt(item.value)"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="150" />
          <el-table-column prop="ngCode" :label="$t('messages.BadCode_i18')" min-width="180">
            <template #default="scope">
              <el-select
                size="small"
                v-model="scope.row.ngCode"
                class="inputStyle"
                disabled
                placeholder=""
              >
                <el-option
                  v-for="(item, index) in scope.row.badnessCodeMap || []"
                  :label="item.name"
                  :key="index"
                  :value="item.name"
                />
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 右边显示 -->
    <div class="rightContain">
      <div class="rightTableOneContain">
        <div class="headerContain">{{$t('messages.TargetFilmBasket_i18')}}</div>
        <!-- 表格 -->
        <el-table
          :data="tableDataThree"
          @row-click="targetTableRowClick"
          style="width: 100%"
          height="300"
          highlight-current-row
        >
          <el-table-column type="index" width="50"></el-table-column>
          <el-table-column prop="carrierCode" :label="$t('messages.TargetFilmBasket_i18')" min-width="100" />
          <el-table-column prop="okCnt" :formatter="calcQualifiedCoutn" :label="$t('messages.QualityProduct_i18')" />
          <el-table-column prop="ngCnt" :formatter="calcUnqualifiedCoutn" :label="$t('messages.defectiveProduct_i18')" />
          <el-table-column :label="$t('messages.current__operate')" fixed="right" min-width="120">
            <template #default="scope">
              <el-button
                link
                type="primary"
                size="small"
                @click="deleteBucketItem(scope.row, scope.$index)"
                >{{$t('messages.delete')}}</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <div class="headerContain">
          <el-button type="primary" @click="addBasket">{{$t('messages.AddBasketPieces_i18')}}</el-button>
        </div>
      </div>
      <div class="rightTableTwoContain">
        <div class="headerContain">
        </div>
        <!-- 表格 -->
        <el-table
          ref="tableDataFourRef"
          :data="tableDataFour"
          @selection-change="tableFourselectionChange"
          style="width: 100%"
          height="300">
          <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="75" />
          <el-table-column prop="level" :label="$t('messages.current_type')" width="120">
            <template #default="scope">
              <el-select
                size="small"
                v-model="scope.row.level"
                class="inputStyle"
                disabled
                placeholder=""
              >
                <el-option
                  v-for="(item, index) in rankClassMap"
                  :label="item.label"
                  :key="index"
                  :value="parseInt(item.value)"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="180" />
          <el-table-column prop="sourceCarrier" :label="$t('messages.SourceFilmBasket_i18')" min-width="140" />
          <el-table-column prop="sourceSlot" :label="$t('messages.SourceSlotNO_i18')" min-width="140" />
        </el-table>
      </div>
    </div>
    <el-dialog v-model="dialogVisible" :title="$t('messages.TargetFilmBasketInfo_i18')" width="500" :before-close="handleClose">
      <el-form
        ref="carrierForm"
        :model="targetTableInfo"
        label-width="auto"
        style="max-width: 600px"
      >
        <el-form-item
          :label="$t('messages.CradleCoding_i18')"
          prop="carrierCode"
          :rules="[{ required: true, message: $t('messages.required'), trigger: 'blur' }]"
        >
          <el-input v-model="targetTableInfo.carrierCode" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="submitBasketInfo"> {{$t('messages.common_confirm')}} </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
import { handelReverseMode } from './reverseModeLogic'
const defaultTargetTableInfo = {
  portId: '',
  carrierCode: '',
  count: 0,
}
const defaultTargetDataItem = {
  slotNo: '',
  level: '',
  waferCode: '',
  sourceSubLotCode: '',
  sourceSlotNo: '',
}
/**
 * 切换成组件需改的代码
 * 1.getSelecteDatas 换成this.getSelecteDatas,并注释掉导入
 * 2.放开mounted里的获取lotInfo的代码
 * 3.搜索  "需打开" 字样 ，查看需要打开的字段
 * 4.关闭getReason的使用
 * 3.查看是否能正常传值

 */
export default {
  components: {},
  props: {
    lotInfo: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      tableDataOne: [],
      tableDataTwo: [],
      tableDataThree: [],
      tableDataFour: [],
      sourceSelectedData: [],
      dialogVisible: false,
      targetTableInfo: JSON.parse(JSON.stringify(defaultTargetTableInfo)),
      targetDetailTableRelated: false,
      rankClassMap: [
        { label: 'Loss', value: 'Loss' },
        { label: 'Good', value: 'Good' },
        { label: 'NG', value: 'NG' },
      ],
      badnessCodeMap: [],
      reverseMode: '', // 当前选择的换卡模式
      ruleMessage:'', // 规则提示信息
      sourceBasket: null, // 当前选择的源头片篮信息
      targetBasket: null, // 当前选择的目标片篮信息
      tableFourSelectedData: [], // 目标选中的篮位信息
      sourceData: [],
      targetData: [],
    }
  },
  computed: {},
  watch: {
    tableDataFour: {
      handler() {
        if (this.targetBasket) {
          const temp = this.tableDataFour.filter((el) => el.waferCode)
          this.targetBasket.count = temp.length
        }
      },
      deep: true,
      immediate: true,
    },
  },
  mounted() {
    getSelecteDatas('sortLevel', this.rankClassMap)
    this.targetBasket = null
    if (this.lotInfo) {
      const keys = Object.keys(this.lotInfo)
      if (keys.length) {
        currencyApi.currencyPost('BizLotController/subLot/list', {
            parentId: this.lotInfo['routerxLot$id'],
            ids: this.lotInfo.subLotIds,
          })
          .then((res) => {
            const list = res.data || []
            list.forEach((item) => {
              try {
                item.subLotCode = item.lotCode.code
                item.carrierCode = item.carrierCode
                item.cnt = item.waferStatistics.cnt
                item.ngCnt = item.waferStatistics.ngCnt
                item.wafers.forEach(element => {
                  element.carrierCode = item.carrierCode
                  element.sourceCarrier = item.carrierCode
                  element.sourceSlot = item.slotNo
                });
              } catch (error) {
                console.log(error)
              }
            })
            this.tableDataOne = list
          })
      }
    }
    currencyApi.currencyGet('/BizLotController/listReasonByProcess', { type: 3, processCode: this.lotInfo.routerxProcessConfig$code }).then((res) => {
      this.badnessCodeMap = res.data
    })
  },
  methods: {
    deleteBucketItem(row, index) {
      this.$confirm(this.$t('messages.CarrierComponentRule_i18'), this.$t('messages.pageConfig_warning'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      })
        .then(() => {
          this.tableDataFour = []
          this.tableDataThree.splice(index, 1)
          this.ruleMessage = this.$t('messages.CarrierComponentRule1_i18')
          this.$message.success(this.$t('messages.deleteSuccess'))
        })
        .catch(() => {
          this.$message.info(this.$t('messages.deleteCancelled'))
        })
    },
    valueGet() {
      let source = this.tableDataOne.map((el) => {
        return {
          carrierCode: el.carrierCode,
          subLotId: el.id,
          wafers: el.wafers,
        }
      })
      let target = this.tableDataThree.map((el,i) => {
        return {
          carrierCode: el.carrierCode,
          wafers: el.wafers,
        }
      })
      return {
        source,
        target,
        message: this.ruleMessage
      }
    },
    valueSet(reverseMode) {
      this.tableDataFour = []
      this.tableDataTwo = []
      this.reverseMode = reverseMode
      this.targetBasket = null
      if(reverseMode === 'Same-Carrier-Return'){
        this.tableDataThree = JSON.parse(JSON.stringify(this.tableDataOne))
      }
      this.ruleMessage = handelReverseMode(reverseMode,this.tableDataOne,this.tableDataThree,this.$t)
      if(this.ruleMessage){
        this.$message.warning({
          dangerouslyUseHTMLString: true,
          message: this.ruleMessage,
        })
      }
    },
    getTargetWafer() {
      this.$refs['carrierForm'].validate(async (valid) => {
        if (valid) {
          this.targetTableInfo.carrierCode = this.targetTableInfo.carrierCode.toLocaleUpperCase()
          if(this.tableDataThree.some(item => item.carrierCode == this.targetTableInfo.carrierCode)) return this.$message.warning(this.$t('messages.CreateLocalLotRule6_i18'))
          const carrierCodeList = this.tableDataOne.map(item => item.carrierCode)
          let res = {}
          if(!carrierCodeList.includes(this.targetTableInfo.carrierCode)){
            res = await currencyApi.currencyGet('BizLotController/getWafersByCarrierCode', {carrierCode: this.targetTableInfo.carrierCode})
            if(res.data.length > 0) return this.$message.error(this.$t('messages.UnpackInputRule6_i18'))
            let resCheck = await currencyApi.currencyGet('BizStationController/checkCarrierUsable', {carrierCodes: this.targetTableInfo.carrierCode})
            if(resCheck.code != 200) return this.$message.error(this.$t('messages.UnpackInputRule6_i18'))
          }

          this.targetTableInfo.wafers = []
          const requestData = res.data || []
          for (let index = 25; index >= 1; index--) {
            const temp = requestData.find((el) => parseInt(el.slotNo) == index)
            if (temp) {
              this.targetTableInfo.wafers[25 - index] = temp
            } else {
              this.targetTableInfo.wafers.push({
                ...defaultTargetDataItem,
                slotNo: index,
              })
            }
          }
          this.tableDataThree.push(JSON.parse(JSON.stringify(this.targetTableInfo)))
          this.ruleMessage = this.$t('messages.CarrierComponentRule1_i18')
          this.handleClose()
        }
      })
    },
    // 计算源良品
    calcQualifiedCoutn(row, column, value, index) {
      const temp = (row.wafers || []).filter((el) => (el.level == '1' || !el.level) && el.waferCode)
      return temp && temp.length ? temp.length : 0
    },
    // 计算源不良品
    calcUnqualifiedCoutn(row, column, value, index) {
      const temp = (row.wafers || []).filter((el) => (el.level == '2' || el.level == '3') && el.waferCode)
      return temp && temp.length ? temp.length : 0
    },
    sourceTableRowClick(row, column, event) {
      this.sourceBasket = row
      // 此处不可注释，需要将tableTwo的内存地址和tableOne的绑定
      this.tableDataTwo = row.wafers
      // 填充25个,并设置默认good
      const cloneDeepWafers = JSON.parse(JSON.stringify(row.wafers))
      for (let i = 1; i <= 25; i++) {
        // const slotNo = i < 10 ? `0${i}` : i
        const slotNo = i
        const temp = cloneDeepWafers.find((el) => el.slotNo == slotNo)
        if (temp) {
          this.tableDataTwo[i - 1] = JSON.parse(JSON.stringify(temp))
        } else {
          this.tableDataTwo[i - 1] = {
            slotNo: slotNo,
            level: '',
            waferCode: '',
            ngCode: '',
          }
        }
      }
      // 列表反转
      this.tableDataTwo.reverse()
    },
    targetTableRowClick(row, column, event) {
      console.log('targetInfo', row)
      this.tableDataFour = row.wafers
      this.targetBasket = row
    },
    // 增加片篮
    addBasket() {
      const temp = JSON.parse(JSON.stringify(defaultTargetTableInfo))
      const tableItemData = {
        ...temp,
        wafers: this.formatterTargetTable(),
      }
      this.targetTableInfo = tableItemData
      this.dialogVisible = true
    },
    submitBasketInfo() {
      this.getTargetWafer()
    },
    tableTwoRowSelect(selection, row) {
      // console.log('tableTwoRowSelect', selection, row)
      row.levelDisabled = !row.levelDisabled
    },
    selectionChange(val) {
      const temp = val || []
      const unLevelData = temp.find((el) => !el.level)
      if (unLevelData) return this.$message.warning(this.$t('messages.DefectiveProductInputText7_i18'))
      this.sourceSelectedData = JSON.parse(JSON.stringify(temp))
    },
    tableFourselectionChange(val) {
      this.tableFourSelectedData = val || []
    },
    handleClose() {
      this.dialogVisible = false
    },
    // 格式化目标表格
    formatterTargetTable() {
      const temp = []
      for (let i = 25; i >= 1; i--) {
        const slotNo = i < 10 ? `0${i}` : i
        temp.push({
          slotNo: slotNo,
          level: '',
          waferCode: '',
          ngCode: '',
        })
      }
      return temp
    },
  },
}
</script>

<style lang="less" scoped>
.carrier-change-container {
  width: 100%;
  display: flex;
  justify-content: space-between;
  .headerContain {
    height: 50px;
    display: flex;
    align-items: center;
  }
  .leftContainer {
    display: flex;
    // 减去中间的按钮宽度和间距的一半
    // width: calc((100% - 30px) / 2);
    width: 49.5%;
    .leftTableOneContain {
      width: calc(40% - 10px);
      margin-right: 10px;
    }
    .leftTableTwoContain {
      width: 60%;
    }
  }
  .middleContain {
    width: 50px;
    margin: 0 5px;
    height: 400px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    .btnContain {
      height: 100px;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      .innerBtn {
        width: 100%;
        margin: 0;
      }
    }
  }
  .rightContain {
    // width: calc((100% - 30px) / 2);
    width: 49.5%;
    display: flex;
    .rightTableOneContain {
      width: calc(50% - 10px);
      margin-right: 10px;
    }
    .rightTableTwoContain {
      width: 50%;
    }
  }
  .el-table .el-table__cell {
    padding: 0;
  }
}
</style>
<style scoped>
.inputStyle {
  /* height: 40px; */
  font-size: 16px;
  color: red;
}
</style>
