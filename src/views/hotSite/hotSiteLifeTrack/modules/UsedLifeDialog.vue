<template>
  <div>
    <el-dialog
      v-model="dialogVisible"
      title="变更已使用寿命弹窗"
      top="5vh"
      width="700px"
    >
      <div class="dialogBody">
        <el-form ref="dialogForm" :model="dialogForm" label-width="100px" inline>

          <el-form-item :label="$t('messages.current_materialCode')">
            <div class="hot-block">{{ dialogForm.materialCode }}</div>
          </el-form-item>
          <el-form-item :label="$t('messages.materialName')">
            <div class="hot-block">{{ dialogForm.materialName }}</div>
          </el-form-item>
          <el-form-item :label="$t('messages.fillTask_equipmentNo')">
            <div class="hot-inline">{{ dialogForm.equipmentCode }}</div>
          </el-form-item>
          <el-form-item :label="$t('messages.MaterialStatus_i18')">
            <div class="hot-inline">
              <el-tag v-if="dialogForm.transMap">{{ dialogForm.transMap.accessoryStatusName }}</el-tag>
            </div>
          </el-form-item>
          <el-form-item :label="$t('messages.UsageStatus_i18')">
            <div class="hot-inline">
              <el-tag v-if="dialogForm.transMap">{{ dialogForm.transMap.statusName }}</el-tag>
            </div>
          </el-form-item>
          <el-form-item :label="$t('messages.uniqueCode')">
            <div class="hot-block">{{ dialogForm.uniqueCode }}</div>
          </el-form-item>
          <el-form-item  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]" :label="$t('messages.ServiceLifeExpired_i18')" prop="usefulLife">
            <div class="hot-inline">
              <el-input-number v-model="dialogForm.usefulLife" :min="0" :max="dialogForm.ratedLife" label="请输入" style="width: 200px;" @change="setRemainingLife"/>
            </div>
          </el-form-item>
          <el-form-item :label="$t('messages.TypeLifespan_i18')">
            <div v-if="dialogForm.transMap" class="hot-inline">{{ dialogForm.transMap.lifeTypeName }}</div>
          </el-form-item>
          <el-form-item :label="$t('messages.RatedLife_i18')">
            <div class="hot-inline">{{ dialogForm.ratedLife }}</div>
          </el-form-item>
          <el-form-item :label="$t('messages.residualLife_i18')">
            <div class="hot-inline">{{ dialogForm.remainingLife }}</div>
          </el-form-item>

<!--          <el-form-item :label="$t('messages.current_notes')">-->
<!--            <el-input v-trim v-model="dialogForm.remarks" class="hot-block" type="textarea"/>-->
<!--          </el-form-item>-->
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="submitData">{{$t('messages.current_confirm')}}</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script>
import * as Api from '@/api/hotSite/hotSiteLifeTrack'

export default {
  props: {
    visible: {
      type: Boolean,
      required: true
    },
    // 修改父组件数据
    changeParentData: {
      type: Function,
      required: true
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

  },
  data() {
    return {
      dialogDeviceVisible:false,
      deviceId:null,
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(visible) {
        this.$emit('update:visible', visible)
      }
    }
  },
  methods: {
    submitData() {
      this.$refs.dialogForm.validate((val)=>{
        if(val){//校验表单
          Api.updateUseLife({
            id: this.dialogForm.id,
            usefulLife: this.dialogForm.usefulLife,
          }).then((res) => {
            this.$message.success(this.$t('messages.ChangeSuccess_i18'))
            this.dialogVisible = false
            this.getList()
          })
        }
      })
    },
    // 设置已使用寿命回调
    setRemainingLife(){
      if(!this.dialogForm.ratedLife) return
      let newForm = {
        ...this.dialogForm,
        remainingLife:this.dialogForm.ratedLife-(this.dialogForm.usefulLife || 0)
      }
      this.changeParentData('usedLifeForm',newForm)
    },
  }
}
</script>

<style scoped lang="less">
.hot-block{
  width: 500px;
}
.hot-inline {
  width: 200px;
}
</style>
