<!--辅料监控弹窗-->
<template>
  <div>
    <el-dialog
      title="Material usage records"
      :v-model="dialogVisible"
      width="1200px"
      :before-close="handleClose"
      >
      <el-descriptions class="margin-top formContain" :column="3" border>
        <el-descriptions-item>
          <template #label>Material Code</template>
          {{formData.materialCode}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label>Material Name</template>
          {{formData.materialName}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label>Unique Code</template>
          {{formData.uniqueCode}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label>Factory</template>
          {{formData.extra && formData.extra.manufacturers? formData.extra.manufacturers : ''}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label>Lot Number</template>
          {{formData.equipmentCode}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label></template>
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label>Material Status</template>
          <StatusEllipse :text="(formateMaterialState(formData.accessoryStatus)||{}).text" :type="(formateMaterialState(formData.accessoryStatus)||{}).type" :ownStyle="{ width: '100px' }" />
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label>Usage Status</template>
          <StatusEllipse :text="(formateUsageState(formData.status)||{}).text" :type="(formateUsageState(formData.status)||{}).type"  />
        </el-descriptions-item>
        <el-descriptions-item>
          <template #label>Alert Status</template>
          <StatusEllipse v-show="formData.lifeWarning" :text="(formateAlertState(formData.lifeWarnStatus)||{}).text" :type="(formateAlertState(formData.lifeWarnStatus)||{}).type" :ownStyle="{ width: '100px' }" />
        </el-descriptions-item>
      </el-descriptions>
      <div class="titleStyle">Historical Record</div>
      <div class="block">
        <el-timeline>
          <el-timeline-item v-for="item in stepMap" :key="item.id" :timestamp="item.operateTime" placement="top" >
            <el-card>
              <div class="cardItemContain">
                <StatusEllipse :text="(formateState(item.status)||{}).text" :type="(formateState(item.status)||{}).type" :ownStyle="{ paddingLeft: '10px', paddingRight: '10px'}" />
                <div>EQP: <span class="valueStyle">{{item.equipmentCode}}</span></div>
                <div>Used life: <span class="valueStyle">{{item.usedLife}}</span></div>
                <div>Remaining life: <span class="valueStyle">{{item.remainingLife}}</span></div>
                <div>Operator: <span class="valueStyle">{{item.operater}}</span></div>
                <div>Reason: <span>{{ item.reason === null ? "\"\"" : "\"" + item.reason + "\""}}</span></div>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>
      <template #footer>
        <el-button @click="handleClose">{{$t('messages.common_cancel')}}</el-button>
        <!-- <el-button type="primary" @click="submitData">{{$t('messages.common_confirm')}}</el-button> -->
      </template>
    </el-dialog>
  </div>
</template>

<script>
import StatusEllipse from '@/components/StatusEllipse'
import * as Api from '@/api/hotSite/hotSiteLifeTrack'
import { getSelecteDatas } from '@/utils/select'
export default {
  components: {
    StatusEllipse
  },
  props: {

  },
  computed: {

  },
  watch: {
    dialogVisible() {
      if(this.dialogVisible) {
        this.getDetail()
      }
    }
  },
  data() {
    return {
      dialogVisible: false,
      formData: {extra: {}},
      tableData: [],
      selectedData: [],
      stepMap: [],// 上下机记录
      materialStatusMap: [],
      lifeTraceStateMap: [],
      accessoryMaterialStatusMap: [],
      alertStatusMap: [],
      materialStatusType: [
        { value: "0", statusType: 'info'},
        { value: "1", statusType: 'default'},
        { value: "2", statusType: 'danger'},
        { value: "3", statusType: 'gray'},
        { value: "4", statusType: 'success'},
        { value: "5", statusType: 'warning'},
        { value: "6", statusType: 'success'},
      ],
      lifeTraceType: [
        { value: "10", statusType: 'info'},
        { value: "11", statusType: 'default'},
        { value: "12", statusType: 'danger'},
        { value: "20", statusType: 'gray'},
        { value: "21", statusType: 'success'},
        { value: "22", statusType: 'warning'},
        { value: "30", statusType: 'success'},
        { value: "32", statusType: 'default'},
        { value: "33", statusType: 'info'},
      ]
    }
  },
  created() {
  },
  mounted() {
    getSelecteDatas('materialStatus', this.materialStatusMap) // 辅料的物料状态
    getSelecteDatas('lifeTraceState', this.lifeTraceStateMap) // 寿命跟踪记录状态
    getSelecteDatas('accessoryMaterialStatus', this.accessoryMaterialStatusMap) // 辅料使用状态
    getSelecteDatas('alertStatus', this.alertStatusMap) // 报警状态
  },
  methods: {
    submitData() {

    },
    getDetail() {
      Api.getDetail({
        'table.accessory_material_id.EQ': this.formData.id,
        'table.status.IN': '20, 21'
      }).then(res => {
      // Api.getDetail().then(res => {
        if(res.code == 200) {
          const temp = res.rows||[]
          this.stepMap = temp.map(el => {
            return {
              ...el,
              lifeExtra: JSON.parse(el.lifeExtra)
            }
          })
        }
      })
    },
    formateMaterialState(val) {
      const temp = this.materialStatusMap.find(el => el.value == val)
      if(temp) {
        const statusItem = this.materialStatusType.find(el => el.value == temp.value)
        return {
          type: statusItem.statusType,
          text: temp.name
        }
      }else {
        return {
          type: 'warning',
          text: 'Other Status'
        }
      }
    },
    formateUsageState(val) {
      const temp = this.accessoryMaterialStatusMap.find(el => el.value == val)
      if(temp) {
        const statusItem = this.materialStatusType.find(el => el.value == temp.value)
        return {
          type: statusItem.statusType,
          text: temp.name
        }
      }else {
        return {
          type: 'warning',
          text: 'Other Status'
        }
      }
    },
    formateAlertState(val) {
      const temp = this.alertStatusMap.find(el => el.value == val)
      if(temp) {
        const statusItem = this.materialStatusType.find(el => el.value == temp.value)
        return {
          type: statusItem.statusType,
          text: temp.name
        }
      }else {
        return {
          type: 'warning',
          text: 'Other Status'
        }
      }
    },
    formateState(val) {
      const temp = this.lifeTraceStateMap.find(el => el.value == val)
      if(temp) {
        const statusItem = this.lifeTraceType.find(el => el.value == temp.value)
        return {
          type: statusItem.statusType,
          text: temp.name
        }
      }else {
        return {
          type: 'warning',
          text: 'Other Status'
        }
      }
    },
    handleClose() {
      this.dialogVisible = false
    },
    handleSelectionChange(val) {
      this.selectedData = val;
    }
  }
}
</script>
<style lang="less" scoped>
.formContain {
  margin-bottom: 10px;
}
.titleStyle {
  font-size: 20px;
  color: #409EFF;
  margin-bottom: 15px;
}
.inputStyle {
  width: 200px;
}
.cardItemContain{
  display: flex;
  width: 100%;
  font-size: 18px;
  font-weight: 200;
  &>div{
    margin-right: 10px;
  }
  .valueStyle {
    margin-left: 10px;
    color: #409EFF;
    font-weight: bolder;
  }
}
</style>
