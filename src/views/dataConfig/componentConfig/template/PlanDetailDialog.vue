<!-- 计划详情弹框 -->
<template>
  <el-dialog
    :title="$t('messages.PlanDetail_text')"
    v-model="dialogVisible"
    width="1200px"
    append-to-body>
    <CurrencyComponent
    v-if="dialogVisible"
      :pageKey="pageKey"
      :searchParams=searchParams
      :asComponentShow="asComponentShow">
    </CurrencyComponent>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import CurrencyComponent from '@/views/dataConfig/componentConfig'
export default {
  components: {
    CurrencyComponent,
  },
  data() {
    return {
      pageKey:'',
      dialogVisible: false,
      asComponentShow: {
        headerShow: true, // 是否显示搜索框
        treeShow: false, // 是否显示左边树
        tableisEditAble: true, // 是否显示表格的操作相关按钮
        dialogShow: false, // 是否显示form表单
        selectType: 'none',
        paginationShow: true,
      },
      searchParams: {},
    }
  },
  methods: {
    init(row){
      if(row.classifyType == 1){
        //为线切
        this.pageKey = 'd3d95b49'
      }else if(row.classifyType == 2){
        this.pageKey = '89266c54'
      }
      this.searchParams = {'scheduleId.EQ':row.id}
      this.dialogVisible = true
    }
  },
}
</script>

<style scoped lang="less"></style>
