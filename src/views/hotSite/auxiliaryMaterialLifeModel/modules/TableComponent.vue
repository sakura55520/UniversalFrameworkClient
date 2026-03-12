<template>
  <div class="tableContain">
    <div class="btnContain">
      <el-button @click="handle('', '新建')" type="primary"
        ><el-icon><Plus /></el-icon>{{$t('messages.NewModel_I18')}}</el-button
      >
    </div>
    <el-table :data="tableData" border class="admin_table" fit table-layout="auto" style="width: 100%">
      <el-table-column type="index" width="55" />
      <el-table-column prop="name" :label="$t('messages.ModelName_I18')" min-width="150" />
      <el-table-column prop="description" :label="$t('messages.current_description')" min-width="300" />
      <el-table-column prop="gmtCreate" :label="$t('messages.createTime')" min-width="150" />
      <el-table-column prop="gmtUpdate" :label="$t('messages.UpdateTime_i18')" min-width="150" />
      <el-table-column fixed="right" :label="$t('messages.current__operate')" min-width="100">
        <template #default="scope">
          <el-button link type="primary" size="small" @click.prevent="handle(scope.row, '查看')">
            {{$t('messages.filedRole_seach')}}
          </el-button>
          <el-button link type="primary" size="small" @click.prevent="handle(scope.row, '修改')">
            {{$t('messages.edit')}}
          </el-button>
          <el-button link type="danger" size="small" @click.prevent="handle(scope.row, '删除')">
            {{$t('messages.delete')}}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/auxiliaryMaterialLifeModel'

export default {
  components: {},
  props: {
    // 修改表格数据
    tableData: {
      type: Array,
      required: true,
    },
    changeParentData: {
      type: Function,
      required: true,
    },
    getList: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {}
  },
  methods: {
    async handle(val, state = '新建') {
      if (state === '新建') {
        this.changeParentData('addDialogVisible', true)
        this.changeParentData('addDialogState', state)
        this.changeParentData('addDialogForm', {})
        return
      }

      if (state === '查看') {
        const res = await Api.getDetail(val.id)
        const data = res.data || {}
        this.changeParentData('addDialogVisible', true)
        this.changeParentData('addDialogState', state)
        this.changeParentData('addDialogForm', {
          ...data,
          eqpBoList: (data.eqpBoList || []).map((item) => item.equipmentId),
        })
        return
      }

      if (state === '修改') {
        const res = await Api.getDetail(val.id)
        const data = res.data || {}
        this.changeParentData('addDialogVisible', true)
        this.changeParentData('addDialogState', state)
        this.changeParentData('addDialogForm', {
          ...data,
          eqpBoList: (data.eqpBoList || []).map((item) => item.equipmentId),
        })
        return
      }

      if (state === '删除') {
        this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning',
        })
          .then(() => {
            Api.deleteById(val.id).then((res) => {
              this.$message.success(this.$t('messages.current_page_del_success'))
              this.getList()
            })
          })
          .catch(() => {
            // this.$message({type: 'info', message: '已取消删除'})
          })
        return
      }
    },
  },
}
</script>

<style scoped lang="less">
.btnContain {
  margin-bottom: 8px;
}
</style>
