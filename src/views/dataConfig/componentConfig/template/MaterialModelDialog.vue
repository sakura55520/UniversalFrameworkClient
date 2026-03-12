<!-- 物料模型 -->
<template>
  <div>
    <div>
      <el-form-item label="Material Code" prop="materialCode">
        <el-input v-model="saveTemp.materialCode" disabled clearable style="width: 500px" />
        <el-button type="primary" @click="showMateriDialog">{{ $t('messages.sys_button_Select') }}</el-button>
      </el-form-item>
      <br>
    </div>
    <div>
      <el-dialog
        :title="$t('messages.pageConfig_MaterialSelect')"
        v-model="dialogVisible"
        width="1000px"
        append-to-body
        :before-close="closeDialog">
          <MaterialInfo
            pageKey="ca38f081"
            ref="materialInfoRef"
            :compentData={}
            :searchParams=searchParams
            :asComponentShow="asComponentShow"
            @getSelection="getSelection"
          />
          <template #footer>
            <span class="dialog-footer">
              <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
              <el-button type="primary" @click="confirmSelect">{{$t('messages.common_confirm')}}</el-button>
            </span>
          </template>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import MaterialInfo from '@/views/dataConfig/componentConfig'
export default {
  components: {
    MaterialInfo
  },
  props: {
    saveTemp: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialogVisible: false,
      selectedData: null,
      asComponentShow: {
        headerShow: true, // 是否显示搜索框
        treeShow: false, // 是否显示左边树
        tableisEditAble: false, // 是否显示表格的操作相关按钮
        dialogShow: false, // 是否显示form表单
        selectType: 'single',
         paginationShow:true
      },
      searchParams: {'table.status.EQ': 1}
    }
  },
  methods: {
    showMateriDialog() {
      this.$nextTick(() => {
        /**
         * 初次打开界面，vue没有监测到dom，无法进行响应式绑定，当然此时也不需要清除数据
         * 后面vue侦测到组件了，也可以通过ref获取了
         */
        if(this.$refs['materialInfoRef']) {
          this.$refs.materialInfoRef.initPageData()
        }
      })
      this.dialogVisible = true
    },
    getSelection(val) {
      this.selectedData = val
    },
    confirmSelect() {

      if(this.selectedData.dataType == 'single') {
        if(!this.selectedData.data.id) {
          this.$message.warning(this.$t('messages.common_selectDataFirst'))
          return
        }
      } else if(this.selectedData.dataType == 'multiple') {
        if(!this.selectedData.data.length) {
          this.$message.warning(this.$t('messages.common_selectDataFirst'))
          return
        }
      }
      const deepCloneSelectedData = JSON.parse(JSON.stringify(this.selectedData.data))
      const deepCloneSelectedDataExtra = JSON.parse(JSON.stringify(this.selectedData.data.extra || {}))
      delete deepCloneSelectedData.id
      delete deepCloneSelectedData.code
      delete deepCloneSelectedData.name
      delete deepCloneSelectedData.extra
      const temp = {
        // ...deepCloneSelectedData,
        materialId: this.selectedData.data.id,
        materialCode: this.selectedData.data.code,
        materialName: this.selectedData.data.name,
        unitName: this.selectedData.data.unit,
        spec: this.selectedData.data.spec,
        // type: this.selectedData.data.classifyName
      }
      this.saveTemp.materialId = this.selectedData.data.id
      this.saveTemp.materialCode = this.selectedData.data.code
      this.saveTemp.materialName = this.selectedData.data.name
      this.saveTemp.unit = this.selectedData.data.unit
      this.saveTemp.spec = this.selectedData.data.spec
      Object.assign(this.saveTemp, temp)
      console.log(this.saveTemp);

      // 如果产品的extra为空，则赋值为空对象
      if(!this.saveTemp.extra) {
        this.saveTemp.extra = {}
      }
      // 合并物料的剩余参数到extra,物料的extra保持不变，封装到第二层
      // Object.assign(this.saveTemp.extra, deepCloneSelectedData)
      // 物料的extra封装到第一层
      Object.assign(this.saveTemp, deepCloneSelectedData, deepCloneSelectedDataExtra)
      console.log('object', this.saveTemp)
      this.$forceUpdate()
      this.closeDialog()
    },
    closeDialog() {
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped lang="less">

</style>
