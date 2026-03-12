<template>
  <div>
    <el-dialog
      :title="dialogState+'类型'"
      :modelValue="dialogVisible"
      width="400px"
      :before-close="handleClose">
      <el-form ref="dialogForm" :inline="true" :model="dialogForm" class="demo-form-inline" label-width="120px">
        <el-form-item  :rules="[{ required: false, message: '', trigger: 'change' }]" :label="$t('messages.Category_i18')" prop="param1">
          <el-input v-trim :disabled="dialogState === '查看'" v-model="dialogForm.param1" clearable/>
        </el-form-item>
        <el-form-item  :rules="[{ required: false, message: '', trigger: 'change' }]" :label="$t('messages.RuleName_i18')" prop="param1">
          <el-input v-trim :disabled="dialogState === '查看'" v-model="dialogForm.param1" clearable/>
        </el-form-item>
        <el-form-item  :rules="[{ required: true, message: '', trigger: 'change' }]" :label="$t('messages.TypeName_i18')" prop="param1">
          <el-input v-trim :disabled="dialogState === '查看'" v-model="dialogForm.param1" clearable/>
        </el-form-item>
        <el-form-item  :rules="[{ required: false, message: '', trigger: 'change' }]" :label="$t('messages.TheoreticalRunningTimeh_i18')" prop="param1">
          <el-select v-model="dialogForm.param1" placeholder="" clearable>
            <el-option v-for="(item,index) in ['1','2']" :key="index" :label="item" :value="item"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
          <el-button v-if="dialogState !== '查看'" type="primary" @click="submitData">{{$t('messages.current_confirm')}}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import Pagination from '@/components/Pagination/index.vue'
import * as Api from '@/api/craft/triggerRuleConfig'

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
    thatRefs: {
      type:Object,
      required: true
    }
  },
  data() {
    return {

    }
  },
  methods: {
    submitData() {
      this.$refs.dialogForm.validate((val)=>{
        if(val){//校验表单
          if(this.dialogState === '新建' || this.dialogState === '新建（复制）'){
            let data = {
              ...this.dialogForm,
              userCreate: this.$store.getters.realName,
              gmtCreate: this.$store.getters.NowServerDate,
              status:0
            }
            Api.create(data).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'))
              this.handleClose()
              this.getList()
            })
            return
          }

          if(this.dialogState === '修改'){
            Api.edit(this.dialogForm).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'))
              this.handleClose()
            })
            return
          }
        }
      })
    },
    handleClose() {
      this.changeParentData('dialogVisible', false)
    },
  }
}
</script>

