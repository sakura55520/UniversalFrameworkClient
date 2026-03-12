<!-- 物料模型 -->
<template>
  <div>
    <div>
      <el-form-item :label="propValues.showField || ''" prop="materialCode">
        <el-input
          v-model="saveTemp[propValues.showField || '']"
          disabled
          clearable
          style="width: 500px"
        />
        <el-button type="primary" @click="showMateriDialog">{{
          $t('messages.sys_button_Select')
        }}</el-button>
      </el-form-item>
      <br />
    </div>
    <div>
      <el-dialog
        title="选择信息"
        v-model="dialogVisible"
        width="1000px"
        append-to-body
        :before-close="closeDialog"
      >
        <SelectComponent
          v-if="componentInfo && componentInfo.selectPageKey"
          :pageKey="componentInfo.selectPageKey"
          ref="selectPage"
          :asComponentShow="asComponentShow"
          @getSelection="getSelection"
        />
        <!-- <SelectComponent
            :pageKey="propValues.selectPageKey || ''"
            ref="selectPage"
            :compentData={}
            :searchParams=searchParams
            :asComponentShow="asComponentShow"
            @getSelection="getSelection"
          /> -->
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialogVisible = false">{{ $t('messages.common_cancel') }}</el-button>
            <el-button type="primary" @click="confirmSelect">{{
              $t('messages.common_confirm')
            }}</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import SelectComponent from '@/views/dataConfig/componentConfig'
export default {
  components: {
    SelectComponent,
  },
  props: {
    saveTemp: {
      type: Object,
      required: true,
    },
    componentInfo: {
      type: Object,
      required: true,
    },
    propValues: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      dialogVisible: false,
      asComponentShow: {
        headerShow: true, // 是否显示搜索框
        treeShow: false, // 是否显示左边树
        tableisEditAble: false, // 是否显示表格的操作相关按钮
        dialogShow: false, // 是否显示form表单
        selectType: 'single',
        paginationShow: true,
      },
      searchParams: { 'table.status.EQ': 1 },
    }
  },
  methods: {
    showMateriDialog() {
      this.$nextTick(() => {
        /**
         * 初次打开界面，vue没有监测到dom，无法进行响应式绑定，当然此时也不需要清除数据
         * 后面vue侦测到组件了，也可以通过ref获取了
         */
        if (this.$refs['selectPage']) {
          this.$refs.selectPage.initPageData()
        }
      })
      this.dialogVisible = true
    },
    getSelection(val) {
      this.propValues.fieldComparisonList.forEach((element) => {
        this.saveTemp[element.field] = val.data[element.selectField]
      })
    },
    confirmSelect() {
      this.$forceUpdate()
      this.closeDialog()
    },
    closeDialog() {
      this.dialogVisible = false
    },
  },
}
</script>
