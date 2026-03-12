<template>
  <el-button type="warning" size="mini" @click="initData"><el-icon><Setting /></el-icon>{{$t('messages.pageConfig_controlConfig')}}</el-button>
  <el-dialog v-model="dialogVisible" :title="$t('messages.pageConfig_controlConfig')" width="500" :before-close="handleClose">
    <el-form ref="form" :model="formData" label-width="auto">
      <el-form-item :label="$t('messages.AccumulateBatchQuantity_i18')">
        <el-input-number v-model="formData.saveBatchNum" :disabled="!saveBatch || saveBatch === 0" :precision="0" :controls="false" :min="0"></el-input-number>
      </el-form-item>
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button type="" @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="handleConfirm">{{$t('messages.current_confirm')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  props:{
    row: {
      type: Object,
      required: true,
    }
  },
  data() {
    return {
      dialogVisible: false,
      formData:{},
      saveBatch:undefined,
    }
  },
  methods: {
    initData() { 
      currencyApi.currencyGet('/routerx/v2/process/get', { id: this.row.id }).then(res => { 
        this.saveBatch = res.data.saveBatch
        this.formData.saveBatchNum = this.row.saveBatchNum || res.data.saveBatchNum || undefined
        this.dialogVisible = true
      })
    },
    handleClose() {
      this.dialogVisible = false
    },
    handleConfirm() {
      this.row.saveBatchNum = this.formData.saveBatchNum
      this.dialogVisible = false
    }
  },
}
</script>
