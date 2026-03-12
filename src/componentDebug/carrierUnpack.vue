<template>
  <template v-if="!isMobile">
    <div class="container">
      <!-- 左边显示 -->
      <div class="leftContainer">
        <!-- table1 -->
        <div class="leftTableOneContain">
          <div class="headerContain">源片篮</div>
          <!-- 表格 -->
          <el-table
            :data="tableDataOne"
            @row-click="sourceTableRowClick"
            style="width: 100%"
            highlight-current-row
            :row-class-name="tableRowClassName"
            max-height="300"
          >
            <!-- <el-table-column prop="" label="Port ID" width="100" /> -->
            <el-table-column prop="carrierCode" :label="$t('messages.SourceFilmBasket_i18')" min-width="120" />
            <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="180" />
            <el-table-column prop="okCnt" :formatter="calcQualifiedCoutn" :label="$t('messages.QualityProduct_i18')" min-width="80" />
            <el-table-column prop="ngCnt" :formatter="calcUnqualifiedCoutn" :label="$t('messages.defectiveProduct_i18')" min-width="100" />
          </el-table>
        </div>
        <!-- table2 -->
        <div class="leftTableTwoContain">
          <div class="headerContain">
            <template v-if="markEnable">
              <span style="margin-right: 12px;">最新标码：{{ lastMarkCode || '暂无' }}</span>
              <div>
                <el-button type="primary" class="innerBtn" @click="confirmMark" :disabled="confirmDisabled"
                  >确认打标</el-button
                >
              </div>
              <div>
                <el-button type="primary" class="innerBtn" @click="createMarkCode" :disabled="createDisabled"
                  >生成打标码</el-button
                >
              </div>
            </template>
            <div>
              <el-button type="primary" class="innerBtn" @click="setAllGood">批量良好</el-button>
            </div>
            <div>
              <el-button type="primary" class="innerBtn" @click="setAllBad(2)">批量不良</el-button>
            </div>
            <div>
              <el-button type="primary" class="innerBtn" @click="setAllBad(9)">批量loss</el-button>
            </div>
          </div>
          <el-table
            ref="tableDataTwoRef"
            :data="tableDataTwo"
            @selection-change="selectionChange"
            style="width: 100%"
            max-height="300"
          >
            <el-table-column type="selection" width="55" :selectable="tableTwoCheckBoxInit" fixed />
            <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="100" />
            <el-table-column prop="level" :label="$t('messages.current_type')" width="120">
              <template #default="scope">
                <el-select
                  size="small"
                  v-model="scope.row.level"
                  :disabled="!Boolean(scope.row.waferCode)"
                  @change="(e) => changeLevel(e, scope.row)"
                  class="inputStyle"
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
            <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="220" />
            <el-table-column prop="ngCode" :label="$t('messages.BadCode_i18')" min-width="120">
              <template #default="scope">
                <el-select size="small" v-model="scope.row.ngCode" class="inputStyle">
                  <el-option
                    v-for="(item, index) in badnessCodeMap.filter((el) => el.ngType == scope.row.level) || []"
                    :label="item.name"
                    :key="index"
                    :value="item.code"
                  />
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
        </div>
      </div>
      <!-- 中间操作 -->
      <div class="middleContain">
        <div class="btnContain">
          <el-button type="primary" class="innerBtn" @click="goToTargetTable">&gt;&gt;</el-button>
          <el-button type="primary" class="innerBtn" @click="goToSourceTable">&lt;&lt;</el-button>
        </div>
      </div>
      <!-- 右边显示 -->
      <div class="rightContain">
        <div class="rightTableOneContain">
          <div class="headerContain">目标片篮</div>
          <!-- 表格 -->
          <div class="targetTableData">
            <el-table
              :data="tableDataThree"
              @row-click="targetTableRowClick"
              style="width: 100%"
              highlight-current-row
              max-height="300"
              @selection-change="handleSelectionChange"
            >
              <!-- <el-table-column prop="portId" label="Port ID" width="100" /> -->
              <el-table-column type="selection" width="110" fixed />
              <el-table-column prop="carrierCode" :label="$t('messages.TargetFilmBasket_i18')" min-width="120" />
              <el-table-column prop="count" :label="$t('messages.numberPieces_i18')" />
              <el-table-column :label="$t('messages.current__operate')" fixed="right" min-width="80">
                <template #default="scope">
                  <el-button
                    link
                    type="primary"
                    size="small"
                    @click="deleteBucketItem(scope.row, scope.$index)"
                    >删除</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="headerContain">
            <el-button type="primary" @click="addBasket">增加片篮</el-button>
          </div>
        </div>
        <div class="rightTableTwoContain">
          <div class="headerContain">
            <!-- <el-button type="primary">移回</el-button> -->
            <el-button type="primary" @click="moveData('down')">下移</el-button>
            <el-button type="primary" @click="moveData('up')">上移</el-button>
            <!-- <el-button type="primary" @click="submitData">提交数据</el-button> -->
          </div>
          <!-- 表格 -->
          <el-table
            ref="tableDataFourRef"
            :data="tableDataFour"
            @selection-change="tableFourselectionChange"
            style="width: 100%"
            max-height="300"
          >
            <el-table-column type="selection" width="55" fixed />
            <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="100" />
            <el-table-column prop="level" :label="$t('messages.current_type')" width="120">
              <template #default="scope">
                <el-select size="small" v-model="scope.row.level" class="inputStyle" disabled>
                  <el-option
                    v-for="(item, index) in rankClassMap"
                    :label="item.label"
                    :key="index"
                    :value="parseInt(item.value)"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="220" />
            <el-table-column prop="sourceSubLotCode" label="源Sublot ID" min-width="180" />
            <el-table-column prop="sourceSlotNo" :label="$t('messages.SourceSlotNO_i18')" min-width="180" />
          </el-table>
        </div>
      </div>
      <el-dialog v-model="dialogVisible" title="目标片篮信息" width="500" :before-close="handleClose">
        <el-form :model="targetTableInfo" label-width="auto" style="max-width: 600px" @submit.native.prevent>
          <!-- <el-form-item label="portID">
            <el-input v-model="targetTableInfo.portId" />
          </el-form-item> -->
          <el-form-item :label="$t('messages.CradleCoding_i18')">
            <el-input v-model="targetTableInfo.carrierCode" />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
            <el-button type="primary" @click="submitBasketInfo"> 提 交 </el-button>
          </div>
        </template>
      </el-dialog>
      <el-dialog v-model="ngCodeDialogVisible" title="设置不良原因" width="500">
        <el-form :model="temp" label-width="auto" style="max-width: 600px">
          <el-form-item label="不良原因" prop="ngCode">
            <el-select v-model="temp.ngCode" clearable>
              <el-option :label="item.name" :value="item.code" v-for="item in badnessCodeMap.filter(item => item.ngType == temp.level)" :key="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="ngCodeDialogVisible = false">{{$t('messages.current_close')}}</el-button>
            <el-button type="primary" @click="setBad"> 提 交 </el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </template>
  <template v-else>
    <div style="container" v-loading.fullscreen.lock="loading" element-loading-text="加载中..." element-loading-background="rgba(0, 0, 0, 0.8)">
      <div class="leftTableOneContain">
        <div class="headerContain">源片篮</div>
        <!-- 表格 -->
        <el-table
          :data="tableDataOne"
          @row-click="sourceTableRowClick"
          style="width: 100%"
          highlight-current-row
          :row-class-name="tableRowClassName"
          max-height="300"
        >
          <!-- <el-table-column prop="" label="Port ID" width="100" /> -->
          <el-table-column prop="carrierCode" :label="$t('messages.SourceFilmBasket_i18')" min-width="120" />
          <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="180" />
          <el-table-column prop="okCnt" :formatter="calcQualifiedCoutn" :label="$t('messages.QualityProduct_i18')" min-width="100" />
          <el-table-column prop="ngCnt" :formatter="calcUnqualifiedCoutn" :label="$t('messages.defectiveProduct_i18')" min-width="140" />
        </el-table>
      </div>
      <div class="leftTableTwoContain">
        <div class="headerContain btn-lines">
          <el-button type="primary" class="innerBtn" @click="setAllGood" size="small">批量良好</el-button>
          <el-button type="primary" class="innerBtn" @click="setAllBad(2)" size="small">批量不良</el-button>
          <el-button type="primary" class="innerBtn" @click="setAllBad(9)" size="small">批量loss</el-button>
        </div>
        <el-table
          ref="tableDataTwoRef"
          :data="tableDataTwo"
          @selection-change="selectionChange"
          style="width: 100%"
          max-height="300"
        >
          <el-table-column type="selection" width="55" :selectable="tableTwoCheckBoxInit" fixed />
          <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="100" />
          <el-table-column prop="level" :label="$t('messages.current_type')" width="120">
            <template #default="scope">
              <el-select
                size="small"
                v-model="scope.row.level"
                :disabled="!Boolean(scope.row.waferCode)"
                @change="(e) => changeLevel(e, scope.row)"
                class="inputStyle"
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
          <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="220" />
          <el-table-column prop="ngCode" :label="$t('messages.BadCode_i18')" min-width="120">
            <template #default="scope">
              <el-select size="small" v-model="scope.row.ngCode" class="inputStyle">
                <el-option
                  v-for="(item, index) in badnessCodeMap.filter((el) => el.ngType == scope.row.level) || []"
                  :label="item.name"
                  :key="index"
                  :value="item.code"
                />
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <!-- 中间操作 -->
      <div class="middleContain">
        <div class="btnContain btn-move">
          <el-button type="primary" class="innerBtn" style="transform: rotate(90deg);" @click="goToSourceTable" size="small">&lt;&lt;</el-button>
          <el-button type="primary" class="innerBtn" style="transform: rotate(90deg);" @click="goToTargetTable" size="small">&gt;&gt;</el-button>
        </div>
      </div>
      <!-- 右边显示 -->
      <div class="rightTableOneContain">
        <div class="headerContain" style="display: flex;justify-content: space-between;margin: 5px 0px">
          <div>目标片篮</div>
          <el-button type="primary" @click="addBasket" size="small">增加片篮</el-button>
        </div>
        <!-- 表格 -->
        <div class="targetTableData">
          <el-table
            :data="tableDataThree"
            @row-click="targetTableRowClick"
            style="width: 100%"
            highlight-current-row
            max-height="300"
            @selection-change="handleSelectionChange"
          >
            <!-- <el-table-column prop="portId" label="Port ID" width="100" /> -->
            <el-table-column type="selection" width="110" fixed />
            <el-table-column prop="carrierCode" :label="$t('messages.TargetFilmBasket_i18')" min-width="120" />
            <el-table-column prop="count" :label="$t('messages.numberPieces_i18')" />
            <el-table-column :label="$t('messages.current__operate')" fixed="right" min-width="80">
              <template #default="scope">
                <el-button
                  link
                  type="primary"
                  size="small"
                  @click="deleteBucketItem(scope.row, scope.$index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <div class="rightTableTwoContain">
        <div class="headerContain btn-lines">
          <!-- <el-button type="primary">移回</el-button> -->
          <el-button type="primary" @click="moveData('up')" size="small">上移</el-button>
          <el-button type="primary" @click="moveData('down')" size="small">下移</el-button>
          <!-- <el-button type="primary" @click="submitData">提交数据</el-button> -->
        </div>
        <!-- 表格 -->
        <el-table
          ref="tableDataFourRef"
          :data="tableDataFour"
          @selection-change="tableFourselectionChange"
          style="width: 100%"
          max-height="300"
        >
          <el-table-column type="selection" width="55" fixed />
          <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="100"/>
          <el-table-column prop="level" :label="$t('messages.current_type')" width="120">
            <template #default="scope">
              <el-select size="small" v-model="scope.row.level" class="inputStyle" disabled>
                <el-option
                  v-for="(item, index) in rankClassMap"
                  :label="item.label"
                  :key="index"
                  :value="parseInt(item.value)"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="220" />
          <el-table-column prop="sourceSubLotCode" label="源Sublot ID" min-width="180" />
          <el-table-column prop="sourceSlotNo" :label="$t('messages.SourceSlotNO_i18')" min-width="180" />
        </el-table>
      </div>
      <el-dialog v-model="dialogVisible" title="目标片篮信息" width="300" :before-close="handleClose">
        <el-form :model="targetTableInfo" label-width="auto" style="max-width: 600px" @submit.native.prevent>
          <!-- <el-form-item label="portID">
            <el-input v-model="targetTableInfo.portId" />
          </el-form-item> -->
          <el-form-item :label="$t('messages.CradleCoding_i18')">
            <el-input v-model="targetTableInfo.carrierCode" />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
            <el-button type="primary" @click="submitBasketInfo"> 提 交 </el-button>
          </div>
        </template>
      </el-dialog>
      <el-dialog v-model="ngCodeDialogVisible" title="设置不良原因" width="500">
        <el-form :model="temp" label-width="auto" style="max-width: 600px">
          <el-form-item label="不良原因" prop="ngCode">
            <el-select v-model="temp.ngCode" clearable>
              <el-option :label="item.name" :value="item.code" v-for="item in badnessCodeMap.filter(item => item.ngType == temp.level)" :key="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="ngCodeDialogVisible = false">{{$t('messages.current_close')}}</el-button>
            <el-button type="primary" @click="setBad"> 提 交 </el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </template>
</template>

<script>
// import { sourceData } from './test.js'
// import { ElMessage } from 'element-plus'
// import { getSelecteDatas } from '@/utils/select'
// import { getReason as getReasonAsync, getTargetWafer as getTargetWaferAsync } from './login'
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
  props: {},
  data() {
    return {
      saveFromData: {},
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
      badnessCodeMap: [
        // { label: 'Reject_001', value: 'Reject_001' },
        // { label: 'Reject_002', value: 'Reject_002' },
        // { label: 'Reject_003', value: 'Reject_003' },
      ],
      sourceBasket: null, // 当前选择的源头片篮信息
      targetBasket: null, // 当前选择的目标片篮信息
      tableFourSelectedData: [], // 目标选中的篮位信息
      sourceData: [],
      targetData: [],
      ngCodeDialogVisible: false,
      temp: {},
      loading: false,
      targetSelectedData: [],
      lastMarkCode: null,
    }
  },
  computed: {
    markEnable() {
      return this.pageConfig?.markEnable || false
    },
    confirmDisabled() {
      return (
        this.tableDataTwo.length == 0 ||
        this.tableDataTwo.some((item) => item.status != '1') ||
        this.tableDataTwo.some((item) => !item.code) ||
        this.tableDataTwo.some((item) => !item.waferCode)
      )
    },
    createDisabled() {
      return (
        this.tableDataTwo.length == 0 ||
        this.tableDataTwo.some((item) => item.code) ||
        this.tableDataTwo.some((item) => !item.waferCode)
      )
    },
    markRuleId() {
      return this.lotInfo?.productModel?.extra?.markRuleId
    },
  },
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
    'tableDataThree.length': {
      handler() {
        if (this.pageVue.smifPodFetchData) this.pageVue.smifPodFetchData(this.tableDataThree.map(item => item.carrierCode))
      },
      deep: true,
    }
  },
  created() {},
  mounted() {
    this.getSelecteDatas('sortLevel', this.rankClassMap)
    // this.tableDataOne = sourceData
    this.targetBasket = null
    if (this.lotInfo) {
      const keys = Object.keys(this.lotInfo)
      if (keys.length) {
        try {
          this.saveFromData = {
            ...this.saveFromData,
            lotId: this.lotInfo.routerxLot$currentLotCode,
            productId: this.lotInfo.routerxLot$productId,
            // recipeId: this.lotInfo.routerxProcessConfig$id,
            // userLotNumber: this.lotInfo.routerxProcessConfig$id,
            totalSlice: this.lotInfo.routerxLot$cnt,
            goodQuantity: this.lotInfo.routerxLot$okCnt,
            defectiveQuantity: this.lotInfo.routerxLot$ngCnt,
          }
        } catch (error) {
          console.log(error)
        }
        // this.currencyApi
        //   .currencyGet('BizLotController/subLot/list', {
        //     parentId: this.lotInfo['routerxLot$id'],
        //     ['status']: 50,
        //   })
        //   .then((res) => {
        //     res.data.forEach((item) => {
        //       try {
        //         item.subLotCode = item.lotCode.code
        //         item.carrierCode = item.carrierCode
        //         item.cnt = item.waferStatistics.cnt
        //         item.ngCnt = item.waferStatistics.ngCnt
        //       } catch (error) {
        //         console.log(error)
        //       }
        //     })
        //     this.tableDataOne = res.data
        //   })
      }
    }
    this.currencyApi
      .currencyGet('/BizLotController/listReasonByProcess', { type: 3, processCode: this.lotInfo?.routerxProcessConfig$code })
      .then((res) => {
        this.badnessCodeMap = res.data
      })
    // getReasonAsync({ pageKey: 'a3522867' }).then((res) => {
    //   this.badnessCodeMap = res.data
    // })
  },
  methods: {
    deleteBucketItem(row, index) {
      this.$confirm('此操作会删除该条数据，是否继续?', '警告', {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      })
        .then(() => {
          if (row && row.wafers) {
            const temp = row.wafers.find((item) => item.sourceSubLotCode)
            if (temp) {
              return this.$message.warning(`请先将移动的数据操作回退,再进行删除`)
            } else {
              this.tableDataFour = []
              this.tableDataThree.splice(index, 1)
              this.$message.success('删除成功')
            }
          }
        })
        .catch(() => {
          this.$message.info('已取消删除')
        })
    },
    async valueRule() {
      this.sourceData = JSON.parse(JSON.stringify(this.tableDataOne))
      this.targetData = JSON.parse(JSON.stringify(this.tableDataThree))
      for (let index = 0; index < this.sourceData.length; index++) {
        if(this.sourceData[index].wafers.some((item) => item.level == '9' && item.waferCode && !item.ngCode)) {
          this.$message.warning(`源片篮存在Loss等级的片子未选择不良原因！`)
          return false
        }
        // 查询是否有无等级数据
        const temp = this.sourceData[index].wafers.find((item) => !item.level && item.waferCode)
        if (temp) {
          this.$message.warning(`存在未选择等级的片篮，请先选择等级后再进行转移操作！`)
          return false
        } else {
          // 查询表格中是否都是Loss
          const isAllLoss = this.sourceData[index].wafers.find(
            (item) => item.level != '9' && item.waferCode,
          )
          if (isAllLoss) {
            this.$message.warning(`源片篮存在除Loss外等级的片篮，请先执行转移操作！`)
            return false
          } else {
            // 整理源数据，剔除空槽位
            this.sourceData[index].wafers = this.sourceData[index].wafers.filter(
              (item) => item.waferCode,
            )
          }
        }
      }
      // 整理目标数据，剔除空槽位
      this.targetData.forEach((el) => {
        el.wafers = el.wafers.filter((item) => item.waferCode)
      })
      // 提示合格数和不合格数
      const countObj = {
        disqualification: 0,
        qualification: 0,
      }
      this.tableDataThree.forEach((el) => {
        const levelType = el.wafers.find((item) => item.level)
        console.log('levelType', levelType)
        if (levelType) {
          if (levelType.level == 1) {
            countObj.qualification += el.count
          } else {
            countObj.disqualification += el.count
          }
        }
      })
      this.$message(`合格数:${countObj.qualification}, 不合格数:${countObj.disqualification}`)
      console.log('submitData', this.tableDataOne, this.targetData, this.tableDataFour)
      return true
    },
    valueGet(key) {
      // const stationRemarkList = this.stationRemarkList.filter((item) => item.edit || !item.id)
      // const lotRemarkList = this.lotRemarkList.filter((item) => item.edit || !item.id)
      // return JSON.stringify({
      //   stationRemarkList: stationRemarkList.concat(this.deleteList1),
      //   lotRemarkList: lotRemarkList.concat(this.deleteList2),
      //   lotInfo: this.lotInfo,
      // })

      // const tempLotInfo = JSON.parse(JSON.stringify(this.lotInfo))
      // delete tempLotInfo.currentRoute
      return JSON.stringify({
        // lotInfo: tempLotInfo,
        source: this.sourceData.map((el) => {
          return {
            subLotCode: el.subLotCode,
            carrierCode: el.carrierCode,
            portId: '',
            id: el.id,
            wafers: (el.wafers || []).map(item => ({
              ...item,
              lotCode: this.lotInfo.routerxLot$currentLotCode,
              subLotCode: el.subLotCode,
            })),
          }
        }),
        target: this.targetData.map((el) => {
          return {
            carrierCode: el.carrierCode,
            portId: '',
            count: el.count,
            id: el.id,
            wafers: (el.wafers || []).map(item => ({
              ...item,
              lotCode: this.lotInfo.routerxLot$currentLotCode,
              subLotCode: item.sourceSubLotCode,
            })),
            isCreateParentLot: this.targetSelectedData.find(item => item.carrierCode == el.carrierCode) ? true : false,
          }
        }),
      })
    },
    valueSet(value) {
      this.targetDetailTableRelated = false
      try {
        const data = JSON.parse(value || "[]")
        data.forEach((item) => {
          try {
            item.subLotCode = item.lotCode.code
            item.carrierCode = item.carrierCode
            item.cnt = item.waferStatistics.cnt
            item.ngCnt = item.waferStatistics.ngCnt
            item.wafers = JSON.parse(JSON.stringify(item.wafers || []))
          } catch (error) {
            console.log(error)
          }
        })
        this.tableDataOne = data
      } catch (error) {
        console.log(error);
      }
    },
    async getTargetWafer() {
      if(!this.targetTableInfo.carrierCode) return this.$message.warning('请输入片篮编码')
      this.targetTableInfo.carrierCode = this.targetTableInfo.carrierCode.toLocaleUpperCase()
      if(this.tableDataThree.some(item => item.carrierCode == this.targetTableInfo.carrierCode)) return this.$message.warning('片篮不能重复')
      let res = await this.currencyApi
        .currencyGet('BizLotController/getWafersByCarrierCode', {
          carrierCode: this.targetTableInfo.carrierCode,
        })
      if(res.data.length > 0) return this.$message.error('当前片篮不为空')

      let resCheck = await this.currencyApi
        .currencyGet('BizStationController/checkCarrierUsable', {
          carrierCodes: this.targetTableInfo.carrierCode,
        })
      if(resCheck.code != 200) return this.$message.error('当前片篮不为空')

      this.targetTableInfo.wafers = []
      const requestData = res.data || []
      for (let index = 1; index <= 25; index++) {
        const temp = requestData.find((el) => parseInt(el.slotNo) == index)
        if (temp) {
          // 需要修改
          this.targetTableInfo.wafers[index - 1] = temp
        } else {
          this.targetTableInfo.wafers.push({
            ...defaultTargetDataItem,
            slotNo: index,
          })
        }
      }
      // 列表反转
      this.targetTableInfo.wafers.reverse()

      const temp = this.tableDataThree.find(
        (el) => el.carrierCode == this.targetTableInfo.carrierCode,
      )
      if (!temp) {
        const isExistInSource = this.tableDataOne.find(
          (el) => el.carrierCode == this.targetTableInfo.carrierCode,
        )
        if (!isExistInSource) {
          this.tableDataThree.push(JSON.parse(JSON.stringify(this.targetTableInfo)))
          this.handleClose()
        } else {
          this.$message.warning('片篮已存在于源片篮表格，无法添加')
        }
      } else {
        this.$message.warning('片篮已存在，请勿重复添加')
      }
    },
    changeLevel(e, row) {
      row.ngCode = ''
      row.badnessCodeMap = this.badnessCodeMap.filter((el) => el.ngType == row.level)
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
      this.loading = true
      setTimeout(() => {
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

        this.getMarkRecord()
        this.$refs.tableDataTwoRef?.clearSelection()

        setTimeout(() => {
          this.loading = false
        })
      }, this.isMobile ? 1000 : 0)
    },
    targetTableRowClick(row, column, event) {
      console.log('targetInfo', row)
      this.loading = true
      setTimeout(() => {
        this.tableDataFour = row.wafers
        this.targetBasket = row

        setTimeout(() => {
          this.loading = false
        })
      }, this.isMobile ? 1000 : 0)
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
      // const temp = this.tableDataThree.find(
      //   (el) => el.carrierCode == this.targetTableInfo.carrierCode,
      // )
      // if (!temp) {
      //   const isExistInSource = this.tableDataOne.find(
      //     (el) => el.carrierCode == this.targetTableInfo.carrierCode,
      //   )
      //   if (!isExistInSource) {
      //     this.tableDataThree.push(JSON.parse(JSON.stringify(this.targetTableInfo)))
      //     this.handleClose()
      //   } else {
      //     this.$message.warning('片篮已存在于源片篮表格，无法添加')
      //   }
      // } else {
      //   this.$message.warning('片篮已存在，请勿重复添加')
      // }
    },
    // 表格二全选
    tableTwoRowSelectAll(selection) {
      console.log('tableTwoRowSelectAll', selection)
      if (!selection || selection.length === 0) {
        // 将所全选取消之后，level依然可以填写
        this.tableDataTwo.forEach((ele) => {
          if (ele && ele.waferCode) {
            ele.levelDisabled = false
          }
        })
        return
      }
      const temp = [...new Set(selection.map((el) => el.level))]
      if (temp.length > 1) {
        this.$refs.tableDataTwoRef.clearSelection()
        return this.$message.warning('所选片篮中存在不同等级数据')
      }

      this.tableDataTwo.forEach((ele, index) => {
        if (selection.some((item) => item.slotNo == ele.slotNo))
          this.tableDataTwo[index].levelDisabled = true
        else this.tableDataTwo[index].levelDisabled = false
      })
    },
    tableTwoRowSelect(selection, row) {
      console.log('tableTwoRowSelect', selection, row)
      row.levelDisabled = !row.levelDisabled
    },
    selectionChange(val) {
      this.sourceSelectedData = val
    },
    tableFourselectionChange(val) {
      this.tableFourSelectedData = val || []
    },
    //去目标片篮
    goToTargetTable() {
      if(this.sourceSelectedData.some((item) => item.level != '1' && item.waferCode && !item.ngCode)) {
        return this.$message.warning(`所选片篮中存在非Good等级的片子未选择不良原因`)
      }
      if (!this.targetBasket) return this.$message.warning('暂未选择目标片篮')
      console.log('this.tableFourSelectedData', this.tableFourSelectedData, this.sourceSelectedData)

      // 判断片数是否为空
      if(this.sourceSelectedData?.length == 0)
        return this.$message.warning('请选择需要操作的数据')

      // 判断等级是否不同
      const levels = [...new Set(this.sourceSelectedData.map((el) => el.level))]
      if (levels.length > 1) {
        return this.$message.warning('所选片篮中存在不同等级数据')
      }

      // 判断等级是否未选
      const unLevelData = this.sourceSelectedData.find((el) => !el.level)
      if (unLevelData) return this.$message.warning('所选片篮中存在未选等级数据')

      // 判断等级是否选了loss
      const lossLevelData = this.sourceSelectedData.find((el) => el.level == '9')
      if (lossLevelData) return this.$message.warning('所选片篮中存在loss等级数据')

      // 判断选择的目标槽位是否为空
      const isEmptyPosition = this.tableFourSelectedData.find((el) => el.waferCode)
      if (isEmptyPosition) {
        return this.$message.warning('所选槽位中存在非空槽位，请确认')
      }
      // 如果选择目标栏位，判断是否相等
      if (
        this.tableFourSelectedData &&
        this.tableFourSelectedData.length !== 0 &&
        this.tableFourSelectedData.length !== this.sourceSelectedData.length
      ) {
        this.$message.warning('所选片数与选中的目标栏位不相等')
        return
      }
      // 计算目标栏中是否有足量的片篮可以容纳所选
      const temp = this.tableDataFour.filter((item) => !item.waferCode)
      if (this.sourceSelectedData.length > temp.length) {
        this.$message.warning('所选片数大于目标篮中片数')
        return
      }
      // 将源数据放入目标片篮
      console.log('this.sourceSelectedData', this.sourceSelectedData)
      // 先判断选中的数据是否和目标片篮中存储的类型一致
      const selectedItem = this.sourceSelectedData[0]
      // 需要lotId时使用
      // 需打开
      // const tableFourItemStandardItem =  this.tableDataFour.find((item) => item.level &&  item.lotId)
      // 需关闭
      const tableFourItemStandardItem = this.tableDataFour.find((item) => item.level)
      // 需打开
      // if (selectedItem.level == tableFourItemStandardItem.level && selectedItem.lotId == tableFourItemStandardItem.lotId) {
      // 需关闭
      if (!tableFourItemStandardItem || selectedItem.level == tableFourItemStandardItem.level) {
        // 如果选择了目标槽位
        if (this.tableFourSelectedData && this.tableFourSelectedData.length !== 0) {
          for (let index = 0; index < this.tableFourSelectedData.length; index++) {
            const targetIndex = this.tableDataFour.findIndex(
              (item) => item.slotNo == this.tableFourSelectedData[index].slotNo,
            )
            if (targetIndex !== -1) {
              this.combindData(
                this.tableDataFour[targetIndex],
                this.sourceSelectedData[index],
                this.sourceBasket,
              )
              this.removeTableTwoData(this.sourceSelectedData[index])
            } else {
              this.$message.warning('匹配数据出错')
            }
          }
          this.$refs.tableDataFourRef.clearSelection()
        } else {
          //没有选择目标槽位
          for (let index = 0; index < this.sourceSelectedData.length; index++) {
            const emptyItemIndex = this.tableDataFour.findIndex((item) => !item.waferCode)
            if (emptyItemIndex !== -1) {
              this.combindData(
                this.tableDataFour[emptyItemIndex],
                this.sourceSelectedData[index],
                this.sourceBasket,
              )
              this.removeTableTwoData(this.sourceSelectedData[index])
            }
          }
          this.$refs.tableDataFourRef.clearSelection()
        }
      } else {
        this.$message.warning('所选数据与目标片篮中数据类型或LotId不一致，请重新选择')
      }
    },
    // 合并源和目标数据
    combindData(targetData, sourceData, otherData) {
      const cloneSourceData = JSON.parse(JSON.stringify(sourceData))
      delete cloneSourceData.slotNo
      Object.assign(targetData, cloneSourceData, {
        sourceSubLotCode: otherData.subLotCode,
        sourceSlotNo: sourceData.slotNo,
      })
    },
    // 删除源片篮数据
    removeTableTwoData(row) {
      if (!row || (!row.slotNo && row.slotNo != 0)) return this.$message.warning('暂未获取到slotNo')
      const Index = this.tableDataTwo.findIndex((item) => item.slotNo == row.slotNo)
      if (Index != -1) {
        this.tableDataTwo[Index] = {
          slotNo: row.slotNo,
          level: '',
          waferCode: '',
          ngCode: '',
        }
      }
    },
    // 移动数据
    moveData(direction = 'down') {
      if (!this.tableFourSelectedData || this.tableFourSelectedData.length == 0) {
        return this.$message.warning('请选择需要操作的数据')
      } else if (this.tableFourSelectedData.length !== 1) {
        return this.$message.warning('仅可选择单条数据移动')
      } else {
        const currentData = this.tableFourSelectedData[0]
        const currentIndex = this.tableDataFour.findIndex(
          (item) => item.slotNo == currentData.slotNo,
        )
        if (currentIndex == -1) {
          return this.$message.warning('查找出错，请核实数据')
        }
        if (direction === 'up') {
          if (currentIndex == 0) {
            return this.$message.warning('已是第一条数据，无法上移')
          } else {
            const tempUpData = JSON.parse(JSON.stringify(this.tableDataFour[currentIndex - 1]))
            const tempCurrentData = JSON.parse(JSON.stringify(currentData))
            this.tableDataFour[currentIndex - 1] = {
              ...tempCurrentData,
              slotNo: tempUpData.slotNo,
            }
            this.tableDataFour[currentIndex] = {
              ...tempUpData,
              slotNo: tempCurrentData.slotNo,
            }
          }
        } else if (direction === 'down') {
          if (currentIndex == this.tableDataFour.length - 1) {
            return this.$message.warning('已是最后一条数据，无法下移')
          } else {
            const tempDownData = JSON.parse(JSON.stringify(this.tableDataFour[currentIndex + 1]))
            const tempCurrentData = JSON.parse(JSON.stringify(currentData))
            this.tableDataFour[currentIndex + 1] = {
              ...tempCurrentData,
              slotNo: tempDownData.slotNo,
            }
            this.tableDataFour[currentIndex] = {
              ...tempDownData,
              slotNo: tempCurrentData.slotNo,
            }
          }
        }
      }
    },
    // 去原始片篮
    goToSourceTable() {
      if (!this.tableFourSelectedData || this.tableFourSelectedData.length == 0)
        return this.$message.warning('请选择需要操作的数据')
      // 判断选择的是否有多来源的数据
      const temp = this.tableFourSelectedData.map((el) => el.sourceSubLotCode)
      const uniqueMap = [...new Set(temp)]
      if (uniqueMap.length > 1) return this.$message.warning('所选数据来源不一致，请重新选择')
      if (this.sourceBasket && this.sourceBasket.subLotCode !== uniqueMap[0]) {
        this.$message.warning('所选数据与当前选定的来源片蓝不一致，请重新选择片篮')
      } else {
        this.tableFourSelectedData.forEach((el) => {
          const Index = this.tableDataTwo.findIndex(
            (item) => parseInt(item.slotNo) == parseInt(el.sourceSlotNo),
          )
          if (Index !== -1) {
            this.tableDataTwo[Index] = {
              ...this.tableDataTwo[Index],
              ...el,
              slotNo: el.sourceSlotNo,
              level: el.level,
              waferCode: el.waferCode,
              ngCode: el.ngCode,
              levelDisabled: false,
            }
            // 清空当前的数据
            el.level = ''
            el.waferCode = ''
            el.ngCode = ''
            el.sourceSlotNo = ''
            el.sourceSubLotCode = ''
            // 清空表格4选择
            this.$refs.tableDataFourRef.clearSelection()
          }
        })
      }
    },
    handleClose() {
      this.dialogVisible = false
    },
    tableTwoCheckBoxInit(row, index) {
      // 9 在字典中为LOSS状态的片子
      if (!row.waferCode) {
        return false
      }
      return true
    },
    // tableTwoCheckBoxInit(row, index) {
    //   // 9 在字典中为LOSS状态的片子
    //   if (!row.waferCode || !row.level || row.level == '9') {
    //     return false
    //   } else if (this.sourceSelectedData && this.sourceSelectedData.length !== 0) {
    //     // 后期需要判断lotId时，使用这个判断逻辑
    //     // 需打开
    //     // if (row.level !== this.sourceSelectedData[0].level || row.lotId !== this.sourceSelectedData[0].lotId) {
    //     // 需关闭
    //     if (row.level !== this.sourceSelectedData[0].level) {
    //       return false
    //     } else {
    //       return true
    //     }
    //   } else if ((row.level || row.level == 0) && this.targetBasket) {
    //     return true
    //   } else {
    //     return false
    //   }
    // },
    // 批量设置良好
    setAllGood() {
      this.sourceSelectedData.forEach((item) => {
        item.level = 1
        item.ngCode = ''
      })
    },
    setAllBad(level) {
      this.temp = {
        level,
        ngCode: this.badnessCodeMap.filter((el) => el.ngType == level)?.[0]?.code
      }
      this.ngCodeDialogVisible = true
    },
    setBad() {
      this.sourceSelectedData.forEach(item => {
        item.level = this.temp.level
        item.ngCode = this.temp.ngCode
      })
      this.ngCodeDialogVisible = false
    },
    // 格式化目标表格
    formatterTargetTable() {
      const temp = []
      for (let i = 1; i <= 25; i++) {
        // const slotNo = i < 10 ? `0${i}` : i
        const slotNo = i
        temp.push({
          slotNo: slotNo,
          level: '',
          waferCode: '',
          ngCode: '',
        })
      }
      return temp
    },
    tableRowClassName({ row, rowIndex }) {
      if (row.wafers?.length > 0 && (row.wafers || []).every(item => !item.waferCode)) {
        return "empty-row";
      }
      return '';
    },
    handleSelectionChange(val) {
      this.targetSelectedData = val
    },
    async createMarkCode() {
      if (!this.markRuleId) return this.$message.warning('请先配置打标规则')
      try {
        for (const item of this.sourceSelectedData) {
          await this.currencyApi.currencyPost(
            `/MarkCodeGenController/generate?id=${this.markRuleId}`,
            {
              productModelId: this.lotInfo.routerxLot$productId,
              lotId: this.lotInfo.routerxLot$currentLotCode,
              subLotId: this.sourceBasket.subLotCode,
              waferCode: item.waferCode,
            }
          )
        }
        this.$message.success('生成打标码成功')
      } catch (err) {
        this.$message.warning('生成打标码失败')
      }
      this.getMarkRecord()
      this.$refs.tableDataTwoRef?.clearSelection()
    },
    async confirmMark() {
      if (!this.markRuleId) return this.$message.warning('请先配置打标规则')
      const data = this.sourceSelectedData.map((item) => {
        return {
          ruleId: this.markRuleId,
          code: item.originalCode,
          confirmCode: item.code,
          lotId: this.lotInfo.routerxLot$currentLotCode,
          subLotId: this.sourceBasket.subLotCode,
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
      this.$refs.tableDataTwoRef?.clearSelection()
    },
    getMarkRecord() {
      if (!this.markEnable) return
      this.currencyApi
        .currencyPost('/MarkGenCodeRecordController/listWaferCodeRecords', (this.tableDataTwo || []).map(item => item.waferCode).filter(item => item))
        .then((res) => {
          const markRecord = res.data || []
          this.tableDataTwo.forEach((item) => {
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
}
</script>

<style lang="less" scoped>
.container {
  width: 100%;
  display: flex;
  .headerContain {
    height: 50px;
    display: flex;
    column-gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  @media (max-width: 1300px) {
    .headerContain {
      height: 75px;
      margin-bottom: 5px;
    }
  }
  .leftContainer {
    display: flex;
    // 减去中间的按钮宽度和间距的一半
    // width: calc((100% - 30px) / 2);
    width: 45%;
    .leftTableOneContain {
      width: calc(50% - 10px);
      margin-right: 10px;
    }
    .leftTableTwoContain {
      width: 50%;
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
    width: 45%;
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

.empty-row {
    background-color: #E2E5EA !important;
}

.btn-lines {
  display: flex;
  justify-content: flex-end;
  margin: 5px 0px;
}

.btn-move {
  width: 100%;
  text-align: center;
  margin: 10px 0px;
}

.rightTableOneContain {
  .targetTableData {
    .el-table__header .el-table-column--selection .cell .el-checkbox:after {
      padding-left: 5px;
      content: "是否拆父批";
      color: '#909399';
    }
  }
}
</style>
<style scoped>
.inputStyle {
  height: 40px;
  font-size: 16px;
  color: red;
}
</style>
