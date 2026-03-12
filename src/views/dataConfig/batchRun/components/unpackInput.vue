<template>
  <el-dialog v-model="visibleDialog" :title="title" append-to-body fullscreen>
    <el-form :model="saveFromData" inline :rules="rule" ref="saveForm">
      <template v-if="type == 1">
        <el-form-item prop="createLotType" :label="$t('messages.BatchSplittingMethod_i18')" label-width="100px">
          <el-select v-model="saveFromData.createLotType" style="width: 184px;">
            <el-option :label="$t('messages.RemoveParentBatch_i18')" :value="1"></el-option>
            <el-option :label="$t('messages.DismantleSubBatch_i18')" :value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item prop="reverseMode">
          <el-select v-model="saveFromData.reverseMode" style="width: 184px;" clearable>
            <el-option :label="$t('messages.ManualFilmSelection_i18')" value="Manual"></el-option>
          </el-select>
        </el-form-item>
      </template>
      <template v-else>
        <el-form-item :label="$t('messages.SelectedBatch_i18')">
          <el-tag :key="tag" v-for="tag in dynamicTags" closable @close="handleTagClose(tag)">
            {{tag}}
          </el-tag>
        </el-form-item>
        <el-form-item :label="$t('messages.LotCode_i18')">
          <el-select v-model="queryLotCode" style="width: 184px;" remote filterable clearable :remote-method="remoteMethod" @change="getSelectSuLotList">
            <el-option :value="lot.lotCode.code" :label="lot.lotCode.code" v-for="lot in lotTableData" :key="lot.id"></el-option>
          </el-select>
        </el-form-item>
      </template>
    </el-form>
    <div class="container">
      <!-- 左边显示 -->
      <div class="leftContainer">
        <!-- table1 -->
        <div class="leftTableOneContain">
          <div class="headerContain">{{$t('messages.SourceFilmBasket_i18')}}</div>
          <!-- 表格 -->
          <el-table :data="tableDataOne" @selection-change="sourceSelectionChange" @row-click="sourceTableRowClick" style="width: 100%;height: 100%;">
            <!-- <el-table-column prop="" label="Port ID" width="180" /> -->
             <el-table-column type="selection" width="45" fixed />
            <el-table-column prop="carrierCode" :label="$t('messages.SourceFilmBasket_i18')" width="100" />
            <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" width="180" />
            <el-table-column prop="okCnt" :formatter="calcQualifiedCoutn" :label="$t('messages.QualityProduct_i18')" />
            <el-table-column prop="ngCnt" :formatter="calcUnqualifiedCoutn" :label="$t('messages.defectiveProduct_i18')" />
          </el-table>
        </div>
        <!-- table2 -->
        <div class="leftTableTwoContain">
          <div class="headerContain"></div>
          <el-table
            ref="tableDataTwoRef"
            :data="tableDataTwo"
            @selection-change="selectionChange"
            style="width: 100%"
          >
            <el-table-column :selectable="selectable" type="selection" width="35" fixed />
            <!-- <el-table-column type="selection" width="55" :selectable="tableTwoCheckBoxInit" fixed /> -->
            <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="70" />
            <el-table-column prop="level" :label="$t('messages.current_type')" width="80" :formatter="getLevel"/>
            <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="160" />
            <el-table-column prop="ngCode" :label="$t('messages.BadCode_i18')" min-width="100"/>
          </el-table>
        </div>
      </div>
      <!-- 中间操作 -->
      <div class="middleContain">
        <div class="btnContain">
          <el-button type="primary" style="margin-bottom: 5px;" class="innerBtn" @click="goToTargetTable">&gt;&gt;</el-button>
          <el-button type="primary" class="innerBtn" @click="goToSourceTable">&lt;&lt;</el-button>
          <el-radio-group v-model="goToType" style="margin-top: 5px;">
            <el-radio :value="1">平移</el-radio>
            <el-radio :value="2">25>1</el-radio>
            <el-radio :value="3">{{ '1<25' }}</el-radio>
          </el-radio-group>
        </div>
      </div>
      <!-- 右边显示 -->
      <div class="rightContain">
        <div class="rightTableOneContain">
          <div class="headerContain">{{$t('messages.TargetFilmBasket_i18')}}</div>
          <!-- 表格 -->
          <el-table :data="tableDataThree" @selection-change="selectionChangeThree" @row-click="targetTableRowClick" style="width: 100%">
            <el-table-column type="selection" width="55" fixed />
            <el-table-column prop="carrierCode" :label="$t('messages.TargetFilmBasket_i18')" width="180" />
            <el-table-column prop="count" :label="$t('messages.numberPieces_i18')" />
            <el-table-column :label="$t('messages.current__operate')" fixed="right" min-width="120">
              <template #default="scope">
                <el-button
                  link
                  type="primary"
                  size="small"
                  @click="deleteBucketItem(scope.row, scope.$index)"
                  >{{$t('messages.sys_button_Delete')}}</el-button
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
            <!-- <el-button type="primary">移回</el-button> -->
            <el-button type="primary" @click="moveData('down')">{{$t('messages.MoveDown_i18')}}</el-button>
            <el-button type="primary" @click="moveData('up')">{{$t('messages.MoveUp_i18')}}</el-button>
            <!-- <el-button type="primary" @click="submitData">提交数据</el-button> -->
          </div>
          <!-- 表格 -->
          <el-table
            ref="tableDataFourRef"
            :data="tableDataFour"
            @selection-change="tableFourselectionChange"
            @row-click="tableDataFourRowClick"
            style="width: 100%"
          >
            <el-table-column type="selection" width="55" fixed />
            <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" />
            <el-table-column prop="level" :label="$t('messages.current_type')" width="180" :formatter="getLevel"/>
            <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="220" />
            <el-table-column prop="sourceSubLotCode" :label="$t('messages.SourceSublotID_i18')" min-width="180" />
            <el-table-column prop="sourceSlotNo" :label="$t('messages.SourceSlotNoNo_i18')" min-width="180" />
          </el-table>
        </div>
      </div>
      <el-dialog v-model="dialogVisible" :title="$t('messages.CarrierID_i18')" append-to-body width="500" :before-close="handleClose">
        <el-form :model="targetTableInfo" label-width="auto" style="max-width: 600px" @keydown.enter.prevent>
          <!-- <el-form-item label="portID">
            <el-input v-model="targetTableInfo.portId" />
          </el-form-item> -->
          <el-form-item :title="$t('messages.BasketCode_i18')">
            <el-input v-model="targetTableInfo.carrierCode"/>
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="handleClose">{{$t('messages.common_cancel')}}</el-button>
            <el-button type="primary" @click="submitBasketInfo"> {{ $t('messages.common_confirm') }} </el-button>
          </div>
        </template>
      </el-dialog>
    </div>
    <el-form style="margin-top: 80px;" :model="saveFromData" inline @keydown.enter.prevent>
      <el-form-item :label="$t('messages.current_notes')">
        <el-input type="textarea" v-model="saveFromData['remark']" style="width: 500px"/>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="submitUnPackInfo"> {{ $t('messages.common_confirm') }} </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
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
    visible: {
      type: Boolean
    },
    type: {
      type: String,
    },
    title: {
      type: String,
    },
    lotInfo:{
      type:Object,
      default:()=>{return {}}
    }
  },
  data() {
    return {
      saveFromData: {
        reverseMode:'Manual',
        createLotType:2,
      },
      goToType:1,
      tableDataOne: [],
      tableDataTwo: [],
      tableDataThree: [],
      tableDataFour: [],
      sourceSelectedData: [],
      selectLotList: [],
      selectThreeList: [],
      lotTableData: [],
      dynamicTags: [],
      queryLotCode:undefined,
      targetTableInfo: JSON.parse(JSON.stringify(defaultTargetTableInfo)),
      targetDetailTableRelated: false,
      dialogVisible: false,
      rankClassMap: [
        { label: 'Loss', value: 'Loss' },
        { label: 'Good', value: 'Good' },
        { label: 'NG', value: 'NG' },
      ],
      sourceBasket: null, // 当前选择的源头片篮信息
      targetBasket: null, // 当前选择的目标片篮信息
      tableFourSelectedData: [], // 目标选中的篮位信息
      sourceData: [],
      targetData: [],
      rule:{
        reverseMode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        createLotType: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
  
      }
    }
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible;
      },
      set(value) {
        this.$emit('update:visible', value);
      }
    }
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
  },
  async mounted() {
    if(this.type===2){
      this.saveFromData = {
        reverseMode:'Aggregate',
        createLotType:undefined,
      }
      this.queryLotCode = undefined
      this.selectProcessCode = this.lotInfo.routerxProcessConfig$code
      this.lotTableData = []
      this.dynamicTags.push(this.lotInfo.routerxLot$currentLotCode)
      try {
        await this.getLotList(this.dynamicTags)
        this.getSuLotList(this.dynamicTags)
      } catch (error) {
        this.dynamicTags = []
      }
    }else{
      this.getTypeOneSuLotList()
    }
    getSelecteDatas('sortLevel', this.rankClassMap)
    this.targetBasket = null
  },
  methods: {
    //查询批次信息
    remoteMethod(query){
      if (query) {
        if(this.dynamicTags.includes(query))return this.$message.warning(this.$t('messages.BatchAlreadyExists_i18'))
        this.getLotList([query],this.dynamicTags)
      } else {
        this.lotTableData = [];
      }
    },
    selectable(row){
      return row.waferCode
    },
    handleTagClose(tag){
      this.$confirm(this.$t('messages.UnpackInputRule_i18'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.current_confirm'),
        cancelButtonText: this.$t('messages.current_close'),
        type: 'warning'
      }).then(async() => {
        //未查询不删除
        const list = this.dynamicTags.filter(t => t !== tag)
        await this.getLotList(list)
        this.tableDataOne = []
        this.tableDataTwo = []
        this.tableDataThree = []
        this.tableDataFour = []
        this.getSuLotList(list)
        this.dynamicTags.splice(this.dynamicTags.indexOf(tag), 1);
      }).catch(() => {
        this.$message({
          type: 'info',
          message: this.$t('messages.deleteCancelled')
        })
      });
    },
    //获取主批次信息
    async getLotList(codeList,existLotCodes = []){
      const res = await currencyApi.currencyPost(`BizLotController/lot/aggregate`, {lotCodes:codeList,existLotCodes})
      let list = []
      if (res.data && res.data.records) {
        list = res.data.records
      }
      this.lotTableData = list
      if(list.length === 0)this.$message.warning(this.$t('messages.UnpackInputRule1_i18'))
    },
    //选择后获取子批次
    getSelectSuLotList(){
      this.dynamicTags.push(this.queryLotCode)
      this.getSuLotList(this.dynamicTags)
      this.queryLotCode = undefined
    },
    //选择主批次信息后获取对应的子批次
    getSuLotList(codeList){
      const list = this.lotTableData.filter(item => codeList.includes(item.lotCode.code))
      list.forEach(element => {
        element.subLots.forEach((item) => {
          item.subLotCode = item.lotCode.code
          item.carrierCode = item.carrierCode
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
          this.tableDataOne.push(item)
        })
      });
    },
    getTypeOneSuLotList(){
      currencyApi.currencyPost('BizLotController/subLot/list', {
        parentId: this.lotInfo['routerxLot$id'],
        "ids":this.lotInfo.subLotIds,
        includeLossWafer:false
      })
      .then((res) => {
        res.data.forEach((item) => {
          try {
            item.subLotCode = item.lotCode.code
            item.carrierCode = item.carrierCode
            item.cnt = item.waferStatistics.cnt
            item.ngCnt = item.waferStatistics.ngCnt
          } catch (error) {
            console.log(error)
          }
        })
        this.tableDataOne = res.data
      })
    },
    //提交拆批信息
    submitUnPackInfo(){
      if(this.tableDataThree.length === 0)return this.$message.warning(this.$t('messages.UnpackInputRule2_i18'))
      this.$refs.saveForm.validate(valid => {
        if(valid){
          this.tableDataOne.forEach(element => {
            const okList = (element.wafers || []).filter(item => item.waferCode && (item.level == '1' || !item.level))
            const lossList = (element.wafers || []).filter(item => item.level == '9')
            element.okCnt = okList.length
            element.ngCnt = (element.wafers || []).length - okList.length - lossList.length
          });
          this.tableDataThree.forEach(element => {
            const okList = (element.wafers || []).filter(item => item.waferCode && (item.level == '1' || !item.level))
            const lossList = (element.wafers || []).filter(item => item.level == '9')
            element.okCnt = okList.length
            element.ngCnt = (element.wafers || []).length - okList.length - lossList.length
          });
          const data = {
            lotId:this.lotInfo['routerxLot$id'],
            ...this.saveFromData,
            source:this.tableDataOne,
            target:this.tableDataThree,
            remark: this.saveFromData['remark']
          }
          currencyApi.currencyPost('/BizLotController/exchangeCarrier/submit',data).then(res => {
            this.$message.success(`${this.type === 1 ? this.$t('messages.Dismantle_i18') : this.$t('messages.SaveUp_i18')}${this.$t('messages.BatchSuccess_i18')}`)
            const str = `${this.$t('messages.ParentBatchNumber_i18')}：${res.data.lotCode};`
            const str2 = `${this.$t('messages.SubbatchNumber_i18')}：${res.data.subLotCodes.join(',')};`
            const tip = this.saveFromData.createLotType == 1 || this.type == 2 ? str + str2 : str2
            this.$alert(tip, this.$t('messages.tip'), {
              confirmButtonText: this.$t('messages.current_confirm'),
              callback: action => {
                this.visibleDialog = false
                this.$emit('fetchData')
              }
            });
          })
        }
        else {
          const el = document.querySelectorAll('.el-form-item.is-error')?.[0];
          el && el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      })
    },
    //目标片篮勾选
    selectionChangeThree(val){
      this.selectThreeList = val
    },
    getLevel(row){
      const data = this.rankClassMap.find(item => item.value == row.level)
      return data ? data.name : row.level
    },
    //源片篮勾选数据
    sourceSelectionChange(value){
      this.selectLotList = value
    },
    deleteBucketItem(row, index) {
      const data = row.wafers.find(item => item.waferCode)
      if(data)return this.$message.warning(this.$t('messages.UnpackInputRule3_i18'))
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.pageConfig_warning'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning',
        })
        .then(() => {
          if (row && row.wafers) {
            this.tableDataFour = []
            this.tableDataThree.splice(index, 1)
            this.$message.success(this.$t('messages.deleteSuccess'))
          }
        })
        .catch(() => {
          this.$message.info(this.$t('messages.deleteCancelled'))
        })
    },
    // 计算源良品
    calcQualifiedCoutn(row, column, value, index) {
      if(!row.wafers)return 0
      const temp = row.wafers?.filter((el) => el.waferCode && (el.level == '1' || !el.level))
      return temp && temp.length ? temp.length : 0
    },
    // 计算源不良品
    calcUnqualifiedCoutn(row, column, value, index) {
      if(!row.wafers)return 0
      const temp = row.wafers.filter((el) => el.waferCode && (el.level == '2' || el.level == '3'))
      return temp && temp.length ? temp.length : 0
    },
    sourceTableRowClick(row) {
      this.sourceBasket = row
      const list = [];
      for (let index = 25; index > 0; index--) {
        const temp = row.wafers?.find((el) => parseInt(el.slotNo) === index);
        if (temp) {
          list.push(temp);
        } else {
          list.push({
            ...defaultTargetDataItem,
            slotNo: index,
          });
        }
      }
      this.tableDataTwo = row.wafers = list;
    },
    targetTableRowClick(row, column, event) {
      const list = [];
      for (let index = 25; index > 0; index--) {
        const temp = row.wafers.find((el) => parseInt(el.slotNo) === index);
        if (temp) {
          list.push(temp);
        } else {
          list.push({
            ...defaultTargetDataItem,
            slotNo: index,
          });
        }
      }
      this.tableDataFour = row.wafers = list;
      this.targetBasket = row
    },
    //最后一个表格行点击
    tableDataFourRowClick(row){
      this.$refs.tableDataFourRef.toggleRowSelection(row)
    },
    // 增加片篮
    addBasket() {
      const temp = JSON.parse(JSON.stringify(defaultTargetTableInfo))
      const tableItemData = {
        ...temp,
        wafers: [],
      }
      this.targetTableInfo = tableItemData
      this.dialogVisible = true
    },
    async submitBasketInfo() {
      if(!this.targetTableInfo.carrierCode)return this.$message.warning(this.$t('messages.UnpackInputRule4_i18'))
      this.targetTableInfo.carrierCode = this.targetTableInfo.carrierCode.toLocaleUpperCase()
      if(this.tableDataThree.some(item => item.carrierCode == this.targetTableInfo.carrierCode)) return this.$message.warning(this.$t('messages.BasketCannotRepeated_i18'))
      const data = this.tableDataOne.find(item => item.carrierCode === this.targetTableInfo.carrierCode)
      if(data){
        //是把最左边的片蓝整体迁移
        this.selectLotList = [data]
        this.goToTargetTable()
        this.dialogVisible = false
        return
      }
      const res = await currencyApi.currencyGet('BizLotController/getWafersByCarrierCode', { carrierCode: this.targetTableInfo.carrierCode })
      if(res.code !== 200)return
      if(res.data && res.data.length > 0)return this.$message.warning(this.$t('messages.UnpackInputRule5_i18'))

      let resCheck = await currencyApi
        .currencyGet('BizStationController/checkCarrierUsable', {
          carrierCodes: this.targetTableInfo.carrierCode,
        })
      if(resCheck.code != 200) return this.$message.error(this.$t('messages.UnpackInputRule6_i18'))

      this.targetTableInfo.wafers = []
      for (let index = 25; index > 0; index--) {
        this.targetTableInfo.wafers.push({
          ...defaultTargetDataItem,
          slotNo: index,
        })
      }
      // for (let index = 25; index <= 0; index--) {
      //   const temp = requestData.find((el) => parseInt(el.slotNo) == index)
      //   if (temp) {
      //     this.targetTableInfo.wafers[index - 1] = temp
      //   } else {
      //     this.targetTableInfo.wafers.push({
      //       ...defaultTargetDataItem,
      //       slotNo: index,
      //     })
      //   }
      // }
      this.tableDataThree.push(JSON.parse(JSON.stringify(this.targetTableInfo)))
      this.handleClose()
    },
    // 表格二全选
    // tableTwoRowSelectAll(selection) {
    //   console.log('tableTwoRowSelectAll', selection)
    //   if (!selection || selection.length === 0) return
    //   const temp = [...new Set(selection.map((el) => el.level))]
    //   if (temp.length > 1) {
    //     this.$refs.tableDataTwoRef.clearSelection()
    //     return this.$message.warning('所选片篮中存在不同等级数据')
    //   }
    // },
    // tableTwoRowSelect(selection, row) {
    //   row.levelDisabled = !row.levelDisabled
    // },
    selectionChange(val) {
      // const temp = val || []
      // const unLevelData = temp.find((el) => !el.level)
      // if (unLevelData) return this.$message.warning('所选片篮中存在未选等级数据')
      this.sourceSelectedData = JSON.parse(JSON.stringify(val)).sort((a, b) => parseInt(b.slotNo) - parseInt(a.slotNo))
    },
    tableFourselectionChange(val) {
      this.tableFourSelectedData = val || []
    },
    //去目标片篮
    goToTargetTable() {
      if(this.selectLotList.length > 0){
        //整个片篮整体迁移
        this.selectLotList.forEach(element => {
          const i = this.tableDataOne.findIndex(item => item.carrierCode === element.carrierCode)
          if(i !== -1){
            const list = this.tableDataOne.splice(i,1)
            list.forEach(element => {
              element.subLotId = element.id
            });
            this.tableDataThree.push(list[0])
            this.tableDataTwo = []
          }
        });
      }else{
        if (this.sourceSelectedData.length === 0) return this.$message.warning(this.$t('messages.UnpackInputRule7_i18'))
        const nullList = this.sourceSelectedData.find(item => !item.waferCode)
        if (nullList) return this.$message.warning(this.$t('messages.UnpackInputRule8_i18'))
        // 判断选择的目标槽位是否为空
        const isEmptyPosition = this.tableFourSelectedData.find((el) => el.waferCode)
        if (isEmptyPosition) {
          return this.$message.warning(this.$t('messages.UnpackInputRule9_i18'))
        }
        // 如果选择目标栏位，判断是否相等
        if (
          this.tableFourSelectedData &&
          this.tableFourSelectedData.length !== 0 &&
          this.tableFourSelectedData.length !== this.sourceSelectedData.length
        ) {
          this.$message.warning(this.$t('messages.UnpackInputRule10_i18'))
          return
        }
        // 计算目标栏中是否有足量的片篮可以容纳所选
        const temp = this.tableDataFour.filter((item) => !item.waferCode)
        if (this.sourceSelectedData.length > temp.length) {
          this.$message.warning(this.$t('messages.UnpackInputRule11_i18'))
          return
        }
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
              this.$message.warning(this.$t('messages.UnpackInputRule12_i18'))
            }
          }
          this.$refs.tableDataFourRef.clearSelection()
        } else {
          //没有选择目标槽位
          for (let index = 0; index < this.sourceSelectedData.length; index++) {
            let typeIndex = undefined
            let emptyItemIndex = this.tableDataFour.findIndex((item) => !item.waferCode)
            if(this.goToType === 1){
              emptyItemIndex = this.tableDataFour.findIndex((item) => !item.waferCode)
            }else if(this.goToType === 2){
              emptyItemIndex = this.findLastEmptyIndex(this.tableDataFour)
            }else if(this.goToType === 3){ 
              typeIndex = this.sourceSelectedData.length - 1 - index
            }
            const i = typeIndex || typeIndex === 0 ? typeIndex : index
            if (emptyItemIndex !== -1) {
              this.combindData(
                this.tableDataFour[emptyItemIndex],
                this.sourceSelectedData[i],
                this.sourceBasket,
              )
              this.removeTableTwoData(this.sourceSelectedData[i])
            }
          }
          this.$refs.tableDataFourRef.clearSelection()
        }
      }
      this.selectLotList = []
    },
    //获取数组内最后一个空项的索引
    findLastEmptyIndex(arr) {
      // 从后往前查找满足条件的索引
      for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i] && !arr[i].waferCode) {
          return i;
        }
      }
      return -1; // 如果没找到，返回 -1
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
      if (!row || (!row.slotNo && row.slotNo != 0)) return this.$message.warning(this.$t('messages.UnpackInputRule13_i18'))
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
        return this.$message.warning(this.$t('messages.UnpackInputRule14_i18'))
      } else if (this.tableFourSelectedData.length !== 1) {
        return this.$message.warning(this.$t('messages.UnpackInputRule15_i18'))
      } else {
        const data = this.tableFourSelectedData.find(item => !item.carrierCode)
        if(data)return this.$message.warning(this.$t('messages.UnpackInputRule16_i18'))
        const currentData = this.tableFourSelectedData[0]
        const currentIndex = this.tableDataFour.findIndex(
          (item) => item.slotNo == currentData.slotNo,
        )
        if (currentIndex == -1) {
          return this.$message.warning(this.$t('messages.UnpackInputRule17_i18'))
        }
        if (direction === 'up') {
          if (currentIndex == 0) {
            return this.$message.warning(this.$t('messages.UnpackInputRule18_i18'))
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
            this.$refs.tableDataFourRef.toggleRowSelection(this.tableDataFour[currentIndex - 1],true)
          }
        } else if (direction === 'down') {
          if (currentIndex == this.tableDataFour.length - 1) {
            return this.$message.warning(this.$t('messages.UnpackInputRule19_i18'))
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
            this.$refs.tableDataFourRef.toggleRowSelection(this.tableDataFour[currentIndex + 1],true)
          }
        }
      }
    },
    // 去原始片篮
    goToSourceTable() {
      if(this.selectThreeList.length > 0){
        for (let index = 0; index < this.selectThreeList.length; index++) {
          const element = this.selectThreeList[index];
          const data = element.wafers?.find(item => item.waferCode)
          if(!data)return this.$message.warning(this.$t('messages.UnpackInputRule20_i18'))
        }
        //整个片篮整体迁移
        this.selectThreeList.forEach(element => {
          const i = this.tableDataThree.findIndex(item => item.carrierCode === element.carrierCode)
          if(i !== -1){
            const list = this.tableDataThree.splice(i,1)
            this.tableDataOne.push(list[0])
            this.tableDataFour = []
          }
        });
      }else{
        if (!this.tableFourSelectedData || this.tableFourSelectedData.length == 0)
        return this.$message.warning(this.$t('messages.UnpackInputRule21_i18'))
        const nullList = this.tableFourSelectedData.find(item => !item.waferCode)
        if (nullList) return this.$message.warning(this.$t('messages.UnpackInputRule8_i18'))
        // 判断选择的是否有多来源的数据
        const temp = this.tableFourSelectedData.map((el) => el.sourceSubLotCode)
        const uniqueMap = [...new Set(temp)]
        if (uniqueMap.length > 1) return this.$message.warning(this.$t('messages.UnpackInputRule22_i18'))
        if (this.sourceBasket && this.sourceBasket.subLotCode !== uniqueMap[0]) {
          this.$message.warning(this.$t('messages.UnpackInputRule23_i18'))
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
      }
    },
    handleClose() {
      this.dialogVisible = false
    },
    // tableTwoCheckBoxInit(row, index) {
    //   // 9 在字典中为LOSS状态的片子
    //   if (!row.waferCode || !row.level || row.level == '9') {
    //     return false
    //   } else if (this.sourceSelectedData && this.sourceSelectedData.length !== 0) {
    //     // 后期需要判断lotId时，使用这个判断逻辑
    //     // 需打开
    //     if (row.level !== this.sourceSelectedData[0].level || row.lotId !== this.sourceSelectedData[0].lotId) {
    //     // 需关闭
    //     // if (row.level !== this.sourceSelectedData[0].level) {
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
    // 格式化目标表格
    formatterTargetTable() {
      const temp = []
      for (let i = 1; i <= 25; i++) {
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
.container {
  display: flex;
  .headerContain {
    height: 50px;
    display: flex;
    align-items: center;
  }
  .leftContainer {
    display: flex;
    // 减去中间的按钮宽度和间距的一半
    width: calc((100% - 30px) / 2);
    .leftTableOneContain {
      width: calc(45% - 10px);
      margin-right: 10px;
    }
    .leftTableTwoContain {
      width: 55%;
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
    width: calc((100% - 30px) / 2);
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
  height: 40px;
  font-size: 16px;
  color: red;
}
</style>
