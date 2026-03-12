<template>
  <div>
    <el-dialog
      :title="dialogState"
      :modelValue="dialogVisible"
      width="60%"
      :before-close="handleClose">
      <div class="dialogBody">
        <el-descriptions class="margin-top" :column="4" border>
          <el-descriptions-item :label="$t('messages.current_materialCode')">{{ dialogForm.accessoryDto.materialCode }}</el-descriptions-item>
          <el-descriptions-item :label="$t('messages.uniqueCode')">{{ dialogForm.accessoryDto.uniqueCode }}</el-descriptions-item>
          <el-descriptions-item :label="$t('messages.MaterialStatus_i18')">
            <el-tag>{{ accessoryStatus }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item :label="$t('messages.WhetherAlert_i18')">
            <el-tag v-if="dialogForm.accessoryDto.warnStatus === 0">{{$t('messages.Unannounced_i18')}}</el-tag>
            <el-tag v-if="dialogForm.accessoryDto.warnStatus === 1" type="danger">{{$t('messages.Alerted_i18')}}</el-tag>
          </el-descriptions-item>
        </el-descriptions><br/>
        <el-timeline v-if="dialogForm.lifeResumes.length>0">
          <el-timeline-item
            v-for="(item, index) in dialogForm.lifeResumes"
            :key="index"
            :type="'primary'"
            :size="'large'"
            :color="'#e4e7ed'"
            :timestamp="item.operateTime"
            placement="top">
            <el-card>
              <div v-html="item.message"/>
            </el-card>
          </el-timeline-item>
        </el-timeline>
        <el-empty v-else :description="$t('messages.NoTraceabilityInformationAvailableMoment_i18')"/>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import Pagination from '@/components/Pagination/index.vue'
export default {
  components: {
    Pagination
  },
  props: {
    dialogVisible: {
      type: Boolean,
      required: true
    },
    // 修改父组件数据
    changeParentData: {
      type: Function,
      required: true
    },
    dialogState:{
      type: String,
      require: true,
      default: '新建'
    },
    dialogForm:{
      type: Object,
      require: true,
      default:()=>{}
    },
    getList: {
      type: Function,
      required: true
    },
    // 物料状态
    accessoryStatusMap: {
      type: Array,
      required: true
    },

  },
  data() {
    return {
      tagMap: {
        0:'上机',
        1:'下机',
      },
    }
  },
  computed: {
    accessoryStatus() {
      if (!this.dialogForm.accessoryDto) return
      const { accessoryStatus } = this.dialogForm.accessoryDto
      const matched = this.accessoryStatusMap.find(item => item.value === accessoryStatus)
      return matched ? matched.label : accessoryStatus
    },
  },
  methods: {
    handleClose() {
      this.changeParentData('dialogVisible', false)
    },
  }
}
</script>

<style scoped lang="less">
.dialogBody{
  width: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 50%;
}
</style>
