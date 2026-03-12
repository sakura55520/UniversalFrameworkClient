<template>
  <div>
    <el-dialog
      :title="dialogState"
      :modelValue="dialogVisible"
      width="500px"
      :before-close="handleClose"
      >
      <el-form ref="dialogForm"  :model="dialogForm" class="demo-form-inline" label-width="100px">
        <el-form-item  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.cellQuantity')" prop="number">
          <el-input v-trim disabled v-model.number.trim="dialogForm.number" />
        </el-form-item>

        <el-form-item :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'change' }]" :label="$t('messages.ReasonReturn_i18')" prop="reason" dict-code="backReason">
          <el-select v-model="dialogForm.reason" style="width: 100%;">
            <el-option v-for="(item,index) in backReasonMap" :key="index" :label="item.name" :value="item.value"/>
          </el-select>
          <el-input v-trim :disabled="dialogForm.reason !== '其他'" type="textarea" rows="5" v-model="reason" clearable/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
          <el-button v-if="dialogState !== '查看'" type="primary" @click="submitData">{{$t('messages.current_confirm')}}</el-button>
        </span>
      </template>
    </el-dialog>
    <SelectedProducts
    v-if="selectedProductsDialogVisible"
    :dialog-visible="selectedProductsDialogVisible"
    @closePage="()=>selectedProductsDialogVisible = false"
    @choseSelectedProducts="choseSelectedProducts"
    :isTreeShow="true"
    />
  </div>
</template>

<script>
import Pagination from '@/components/Pagination/index.vue'
import SelectedProducts from '@/components/selectedProducts/index';
import * as Api from '@/api/hotSite/hotSiteLifeMonitor.js'
import { getSelecteDatas } from '@/utils/select' //字典接口



export default {
  components: {
    Pagination,
    SelectedProducts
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
      selectedProductsDialogVisible:false,
      timeValue:[],
      backReasonMap:[],
      reason:''
    }
  },
  created() {
    getSelecteDatas('backReason',this.backReasonMap)
  },
  mounted() {
    this.initTime()
  },
  methods: {
    // 表单时间同步
    initTime(){
      if(this.dialogForm.gstrp){
        this.timeValue = [this.dialogForm.gstrp,this.dialogForm.gltrp]
      }
    },
    changeTime(val) {
      if(val && val.length === 2) {
        // this.$set(this.dialogForm,'gstrp',val[0])
        // this.$set(this.dialogForm,'gltrp',val[1])
        this.dialogForm.gstrp = val[0]
        this.dialogForm.gltrp = val[1]
      } else {
        // this.$set(this.dialogForm,'gstrp',undefined)
        // this.$set(this.dialogForm,'gltrp',undefined)
        this.dialogForm.gstrp = undefined
        this.dialogForm.gltrp = undefined
      }
    },
    // 选择产品回调
    choseSelectedProducts(val){
      let newForm = {
        ...this.dialogForm,
        productModelId:val.id,
        matnr:val.code,
        productName:val.name,
        specification:val.specification,
      }
      this.changeParentData('dialogForm',newForm)

    },
    submitData() {
      this.$refs.dialogForm.validate((val)=>{
        if(val){//校验表单
          let data = {
            ...this.dialogForm,
            reason:this.dialogForm.reason === '其他' ? `${this.dialogForm.equipmentCode} ${this.reason}` : `${this.dialogForm.equipmentCode} ${this.dialogForm.reason}`,
          }
          Api.back(data).then((res) => {
            this.$message.success(this.$t('messages.ReturnedSuccess_i18'))
            this.handleClose()
            this.thatRefs.DetaileDialog.getDetaileList()
          })
        }
      })
    },
    handleClose() {
      this.changeParentData('backDialogVisible', false)
    },
  }
}
</script>

