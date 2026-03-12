<!-- 产品分档规则配置  -->
<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" style="width:100%">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.RuleName_i18')">
          <el-input v-model="searchForm.name"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">
            <el-icon><Search></Search></el-icon>
            {{ $t('messages.current_search') }}</el-button>
          <el-button @click="resetData">
            <el-icon><RefreshLeft></RefreshLeft></el-icon>
            {{ $t('messages.current_clear') }}</el-button>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <div style="margin-bottom: 8px">
        <el-button type="primary" @click="saveDialog()">
          <el-icon><Plus></Plus></el-icon>
          {{ $t('messages.current_create') }}</el-button>
      </div>
      <el-table
        :data="tableData"
        border
        stripe
        fit
        highlight-current-row
        lazy
        class="admin_table">
        <el-table-column type="index" width="50"/>
        <el-table-column prop="name" :label="$t('messages.RuleName_i18')" min-width="150px"/>
        <el-table-column prop="description" :label="$t('messages.current_description')" min-width="200px"/>
        <el-table-column prop="count" :label="$t('messages.NumberLevel_i18')" min-width="90px"/>
        <el-table-column prop="status" :label="$t('messages.status')" min-width="200px">
          <template #default="scope">
            <el-switch v-model="scope.row.status" active-color="#13ce66" inactive-color="#ff4949" :active-text="$t('messages.Enable_i18')"
              :inactive-text="$t('messages.Deactivate_i18')" :active-value="0" :inactive-value="1" @change="handleStatusChange(scope.row)"/>
          </template>
        </el-table-column>
        <el-table-column prop="gmtUpdate" :label="$t('messages.UpdateTime_i18')" min-width="140px"/>
        <el-table-column :label="$t('messages.current__operate')" min-width="80" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="saveDialog(scope.row)"><el-icon><Edit></Edit></el-icon></el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <Pagination :pageData="pageData" :changePageData="changePageData" />
    </div>
    <Dialog ref="stieDialog" @fetchData="fetchData"/>
  </div>
</template>
<script>
import * as currencyApi from '@/api/currencyApi'
import Pagination from '@/components/Pagination/index.vue'
import Dialog from './dialog.vue'

export default {
  name: 'SiteConfig',
  components:{Dialog},
  data() {
    return {
      searchForm: {},
      tableData: [],
      dialogVisible: false,
      pageData: {
        page: 1,
        size: 10,
        total: 0,
      },
    }
  },
  mounted() {
    this.fetchData()
  },
  methods: {
    resetData() {
      this.searchForm = {}
      this.fetchData()
    },
    fetchData() {
      try {
        currencyApi.currencyPost('ProductGradeController/listByPage',{...this.searchForm,page: this.pageData.page,
          rows: this.pageData.size}).then(res => {
          if(!res.data) {
            this.tableData = []
            this.pageData.total = 0
            return
          }
          this.tableData = res.data
          this.pageData.total = res.total || 0
        })
      } catch (error) {
        this.$message.error(error.message)
      }
    },
    // 状态修改
    handleStatusChange(row) {
      let text = row.status === 0 ? this.$t('messages.Enable_i18') : this.$t('messages.Deactivate_i18');
      this.$confirm(this.$t('messages.Confirm_i18') + text  + '？', this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(()=> {
        currencyApi.currencyPost(`ProductGradeController/enable/${row.id}/${row.status}`).then(() => {
          this.$message.success(text + this.$t('messages.success'));
          this.fetchData()
        }).catch(function () {
          row.status = row.status === 1 ? 0 : 1;
        });
      }).catch(function () {
        row.status = row.status === 1 ? 0 : 1;
      });
    },
    // 修改页码
    changePageData(key, value) {
      this.pageData[key] = value
      this.fetchData()
    },
    saveDialog(row) {
      this.$nextTick(() => {
        this.$refs.stieDialog.initData(row)
      })
    }
  }
}
</script>
<style lang="less" scoped>
.title{
  color: var(--el-color-primary);
}
.copy_main{
  position: absolute;
  top: -4px;
  right: -4px;
  z-index: 10;
}
</style>
