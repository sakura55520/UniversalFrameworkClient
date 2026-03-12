<template>
  <el-dialog v-model="dialogVisible" title="批次详情" width="1000px" destroy-on-close>
    <el-form :model="saveForm" label-position="top">
      <div class="title-bar">基本信息</div>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="$t('messages.LotCode_i18')">{{ saveForm.lotCode }}</el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="批次类别">
            <el-tag>{{ formatType(saveForm.type) }}</el-tag>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关联工单">{{ saveForm.orderCode }}</el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="批次数量">{{ saveForm.num }}</el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="载具信息">
            <div class="carrierCodes-container-detail">
              <div
                class="carrierCodes-line"
                v-for="(item, index) in formatJSONString(saveForm.carrierCodes)"
                :key="index"
              >
                <el-input readonly v-model="item.carrierCode" />
                <el-input readonly v-model="item.num" />
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <div class="title-bar">工艺信息</div>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="$t('messages.productNo')">{{ saveForm.productCode }}</el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="$t('messages.Process_Route')">{{ saveForm.routeName }}</el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="起始站点">{{ saveForm.startProcessCodeName }}</el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束站点">{{ saveForm.endProcessCodeName }}</el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="当前状态">
            <el-tag>{{ formatStatus(saveForm.status) }}</el-tag>
          </el-form-item>
        </el-col>
      </el-row>
      <div class="title-bar">创建信息</div>
      <el-row>
        <el-col :span="12">
          <el-form-item label="创建人员">
            {{ saveForm.createUser }}
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="$t('messages.createTime')">
            {{ saveForm.gmtCreate }}
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      saveForm: {},
      dialogVisible: false,
      lotTypeList: [],
      statusList: [],
    }
  },
  methods: {
    valueGet(key) {
      return this.saveForm
    },
    valueSet(value) {
      if (!value) {
        this.saveForm = {}
      } else {
        this.saveForm = value
      }
      this.dialogVisible = true
    },
    formatType(val) {
      const matched = this.lotTypeList.find((item) => item.value == val)
      return matched ? matched.label : val
    },
    formatStatus(val) {
      const matched = this.statusList.find((item) => item.value == val)
      return matched ? matched.label : val
    },
    formatJSONString(str) {
      return JSON.parse(str.replaceAll(`\'`, `\"`) || '[]')
    },
  },
  mounted() {
    this.getSelecteDatas('LocalProductionType', this.lotTypeList)
    this.getSelecteDatas('localBatchStatus', this.statusList)
  },
}
</script>
<style lang="less" scoped>
.row-form {
  display: flex;
}

.carrierCodes-container-detail {
  width: 100%;
  padding: 10px;
  border: 1px dashed #ccc;
  display: flex;
  flex-direction: column;
  gap: 5px;

  .carrierCodes-line {
    display: flex;
    gap: 5px;
    align-items: center;
  }
}
</style>