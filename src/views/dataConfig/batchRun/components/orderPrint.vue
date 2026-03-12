<template>
  <el-dialog
    :top="'20vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    width="400px">
    <el-form ref="printForm" :model="saveForm">
      <el-form-item :label="$t('messages.PrintTemplate_i18')" prop="documentPrintId" :rules="[{ required: true, message: this.$t('messages.current_required'), trigger: 'blur'}]">
        <el-select v-model="saveForm.documentPrintId" clearable>
          <el-option v-for="template in templateList" :key="template.id" :label="template.documentMould" :value="template.id.toString()"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm()">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  name: 'OrderPrint',
  components: {},
  props: {
    visible: {
      type: Boolean,
    },
    title: {
      type: String,
    },
    lotInfo: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      saveForm:{
        documentPrintId:undefined
      },
      templateList:[]
    }
  },
  computed: {
    visibleDialog: {
      get() {
        this.saveForm.documentPrintId = localStorage.getItem('documentPrintId') || ''
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      },
    }
  },
  mounted() {
    this.getPrintTemplateList()
  },
  methods: {
    //获取模版列表
    getPrintTemplateList() {
      currencyApi.currencyGet(`MesCommonPrintDocumentController/getPrintMouldLikeType`, {printType:'随工单'}).then((res) => {
          this.templateList = res.data
      })
    },
    //保存
    configForm(){
      this.$refs['printForm'].validate((valid) => {
        if(!valid) return
        const data = this.templateList.find(item => item.id == this.saveForm.documentPrintId)
        currencyApi.currencyPost('ProductionProcess/print',{lotBO:this.lotInfo,documentPrintBO:data}).then(res => {
          this.$message.success(this.$t('messages.PrintSuccessful_i18'))
          localStorage.setItem('documentPrintId',this.saveForm.documentPrintId || '')
          this.visibleDialog = false
          this.fetchData()
        })
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    min-width: 100%;
    border: 1px solid #333; /* 粗边框 */
    border-radius: 8px; /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}
.flow-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .tags {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  margin-bottom: 20px;
}
</style>
