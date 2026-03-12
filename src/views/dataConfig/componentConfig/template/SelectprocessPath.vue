<!-- 选择路径 -->
<template>
  <el-dialog
    title="Select path"
    v-model="dialogVisible"
    width="400px"
    append-to-body
    :before-close="closeDialog">
    <el-form label-position="left">
      <el-form-item :label="$t('messages.SelectPath_i18')" style="width: 100%;">
        <el-select v-model="routerId" filterable style="width: 100%;" @change="onSelectRouterId">
          <el-option v-for="item in processData" :key="item.id"
                     :label="`${item.name} - ${item.code} - ${item.versionN}`" :value="item.id"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{ $t('messages.common_cancel') }}</el-button>
        <el-button type="primary" @click="confirmSelect">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import MaterialInfo from '@/views/dataConfig/componentConfig'
import * as ProcessPath from '@/api/craft/processPath'
import * as lotCreateApi from '@/api/dataConfig/lotCreate'
import { getSelecteDatas } from '@/utils/select'
import { generate } from '@/api/dataConfig/codeRuleConfig'



export default {
  components: {
    MaterialInfo
  },
  data() {
    return {
      dialogVisible: false,
      processData: [],
      routerId: undefined,
      newLotCode:undefined,
      lotCodeBindingMap:[]
    }
  },
  watch: {
    dialogVisible() {
      this.$nextTick(() => {
        ProcessPath.getPathListByPage().then(res => {
          this.processData = (res.data || [])
        })
      })
    }
  },
  created(){
    getSelecteDatas('LotCodeBinding',this.lotCodeBindingMap)
  },
  methods: {
    closeDialog() {
      this.dialogVisible = false
      this.$emit('getList')
    },
    onSelectRouterId(id){
      let selectItem = this.processData.filter(item=>item.id === id)[0]
      let lotCodeBinding = this.lotCodeBindingMap.filter(item => item.label === selectItem.code)[0]
      // test
      // lotCodeBinding = {lable:"demotest", value:"18"}
      if(lotCodeBinding){
        let ruleId = lotCodeBinding.value
        generate(ruleId).then(res=>{
          this.newLotCode = res.data
        })
      }else{
        this.newLotCode = undefined
      }
    },
    confirmSelect() {
      if (!this.routerId && this.routerId !== 0) return this.$message.warning('Please enter the path')
      lotCreateApi.create({
        "parentId": 0,
        "lotCode": {
          "code": this.newLotCode || 'Test-' + this.routerId + '-' + Math.floor(Date.now() / 1000)
        },
        "productSnapshot": {
          "productId": 1
        },
        "routeSnapshot": {
          "id": this.routerId
        },
        "extra": {
          "type": 101
        }
      }).then(res => {
        if (res.data) {
          this.$message.success(this.$t('messages.ProcessCreationCompleted_i18'))
          this.closeDialog()
        }
      });
    }
  }
}
</script>

<style scoped lang="less">

</style>
