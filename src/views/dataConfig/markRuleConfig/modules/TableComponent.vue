<template>
  <div class="tableContain">
    <div class="btnContain">
      <el-button @click="handle('add', {})" type="primary"
        ><el-icon><Plus /></el-icon>{{ $t('messages.sys_button_Add') }}</el-button
      >
    </div>
    <el-table
      :data="tableData"
      border
      class="admin_table"
      tooltip-effect="dark"
      auto-fit-column
      stripe
      fit
      highlight-current-row
      style="width: 100%; min-height: 540px"
    >
      <el-table-column prop="id" label="id" width="50" />
      <el-table-column prop="code" label="规则编号" />
      <el-table-column prop="name" label="规则名称" />
      <el-table-column prop="description" label="描述" />
      <el-table-column prop="type" label="打标类型" :formatter="formatMarkType" />
      <el-table-column prop="length" label="总长度" />
      <el-table-column prop="gmtUpdate" label="更新时间" min-width="140" />

      <el-table-column fixed="right" :label="$t('messages.sys_table_Handle')" width="250">
        <template v-slot="scope">
          <el-button type="primary" plain size="small" @click="handle('edit', scope.row)">
            <el-icon><Edit /></el-icon>
          </el-button>
          <el-button type="danger" plain size="small" @click="handle('delete', scope.row)">
            <el-icon><Delete /></el-icon>
          </el-button>
          <el-button type="primary" plain size="small" @click="handleCodeCheck(scope.row)">
            <el-icon><Coordinate /></el-icon>生成打标示例
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import * as Api from '@/api/dataConfig/markRuleConfig'
import { getSelecteDatas } from '@/utils/select'

export default {
  components: {},
  props: {
    getList: {
      type: Function,
      required: true,
    },
    // 修改表格数据
    tableData: {
      type: Array,
      required: true,
    },
    changeParentData: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {
      markRuleTypeList: [],
    }
  },
  computed: {},
  watch: {},
  created() {
    getSelecteDatas('markRuleType', this.markRuleTypeList)
  },
  mounted() {},
  methods: {
    handle(type, data) {
      if (type === 'add') {
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if (type === 'edit') {
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
        this.changeParentData('detailId', data.id)
      }

      if (type === 'delete') {
        this.$confirm(
          this.$t('messages.current_page_del_alert'),
          this.$t('messages.current_message_box'),
          {
            confirmButtonText: this.$t('messages.current_confirm'),
            cancelButtonText: this.$t('messages.current_close'),
            type: 'warning',
          }
        )
          .then(() => {
            Api.deleteCode({ id: data.id }).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_delete'))
              this.getList()
            })
          })
          .catch(() => {})
      }
    },
    handleCodeCheck(row) {
      Api.testCodeGenerate2({ id: row.id, test: true }).then((res) => {
        if (res.code == 200) {
          this.$message.success(`生成编码: ${res.data}`)
        } else {
          this.$message.error(`生成失败`)
        }
      })
    },
    formatMarkType(row, column, val) {
      const matched = this.markRuleTypeList.find((item) => item.value == val)
      return matched ? matched.label : val
    },
  },
}
</script>

<style scoped lang="less">
.btnContain {
  margin-bottom: 8px;
}
</style>
