<template>
  <div>
    <el-dialog
      v-model="dialogVisible"
      title="请确认是否上机"
      width="80%"
      >
      <el-form ref="dialogForm" :model="dialogForm" inline label-width="100px">
        <el-form-item :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.fillTask_equipmentNo')" prop="equipmentCode">
          <el-input v-model="dialogForm.equipmentCode" disabled/>
        </el-form-item>
        <el-button type="primary" @click="dialogDeviceVisible = true">{{$t('messages.SelectDevice_i18')}}</el-button>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="submitData">{{$t('messages.current_confirm')}}</el-button>
        </span>
      </template>
    </el-dialog>

    <!--选择设备-->
    <SelectDeviceList
      v-model:visible="dialogDeviceVisible"
      :device-id="deviceId"
      @has-confirm="hasSelectDeviceListConfirm"
    />
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/hotSiteLifeMonitor.js'
import SelectDeviceList from "@/views/factory/components/SelectDeviceList.vue";
import SelectedProducts from "@/components/selectedProducts/index.vue";

export default {
  components: {SelectedProducts, SelectDeviceList},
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
    }

  },
  data() {
    return {
      deviceId: '',
      dialogDeviceVisible:false,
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
    hasSelectDeviceListConfirm(checkedDeviceId, checkedDeviceCode) {
      this.deviceId = checkedDeviceId
      this.dialogForm.equipmentCode = checkedDeviceCode
    },
    submitData() {
      this.$refs.dialogForm.validate((val)=>{
        if(val){
          Api.upperByEQP(this.dialogForm.id, this.dialogForm.equipmentCode).then((res) => {
            this.$message.success(this.$t('messages.SuccessfullyBoardedComputer_i18'))
            this.dialogVisible = false
            this.getList()
          })
        }
      })
    },
  }
}
</script>

