<template>
  <el-dialog v-model="dialogVisible" title="SmifPod绑定与解绑" width="650px" destroy-on-close>
    <el-tabs v-model="saveForm.type">
      <el-tab-pane name="bind" label="绑定">
        <el-form :model="saveForm" ref="bindForm" inline :rules="rules">
          <el-button style="margin-bottom: 10px" type="primary" @click="addRow">新增</el-button>
          <el-table :data="saveForm.bindTableData" auto-fit-column border stripe fit>
            <el-table-column type="index" width="50"></el-table-column>
            <el-table-column prop="carrierCode" min-width="100">
              <template #header>
                <div class="form-table-header">载具编码</div>
              </template>
              <template #default="{ row, $index }">
                <el-form-item
                  style="margin-bottom: 0px !important"
                  :prop="`bindTableData.${$index}.carrierCode`"
                  :rules="[{ required: true, message: ' ', trigger: 'blur' }]"
                >
                  <el-input v-model="row.carrierCode" />
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column prop="smifPodCode" min-width="100">
              <template #header>
                <div class="form-table-header">SmifPod Code</div>
              </template>
              <template #default="{ row, $index }">
                <el-form-item
                  style="margin-bottom: 0px !important"
                  :prop="`bindTableData.${$index}.smifPodCode`"
                  :rules="[{ required: true, message: ' ', trigger: 'blur' }]"
                >
                  <el-input v-model="row.smifPodCode" />
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column :label="$t('messages.current__operate')" width="60px">
              <template #default="{ $index }">
                <el-button
                  link
                  type="danger"
                  size="small"
                  @click="deleteRow('bindTableData', $index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </el-form>
      </el-tab-pane>
      <el-tab-pane name="unbind" label="解绑">
        <el-form :model="saveForm" ref="unbindForm" inline :rules="rules">
          <div class="unbind-search">
            <el-form-item :label="$t('messages.VehicleCoding_i18')">
              <el-input v-model="saveForm.carrierCode" placeholder="请输入载具编码" />
            </el-form-item>
            <el-button type="primary" @click="handleSearch">{{$t('messages.current_search')}}</el-button>
          </div>
          <el-table :data="saveForm.unbindTableData" auto-fit-column border stripe fit>
            <el-table-column type="index" width="50"></el-table-column>
            <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="100" />
            <el-table-column label="SmifPod Code" prop="smifPodCode" min-width="100" />
            <el-table-column :label="$t('messages.current__operate')" width="60px">
              <template #default="{ $index }">
                <el-button
                  link
                  type="danger"
                  size="small"
                  @click="deleteRow('unbindTableData', $index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </el-form>
      </el-tab-pane>
    </el-tabs>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveConfirm"> 确定 </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
const defaultForm = {
  type: 'bind',
  carrierCode: '',
  unbindTableData: [],
  bindTableData: [],
}

export default {
  data() {
    return {
      saveForm: Object.assign({}, JSON.parse(JSON.stringify(defaultForm))),
      dialogVisible: false,
    }
  },
  methods: {
    valueGet(key) {
      return this.saveForm
    },
    valueSet(value) {
      this.resetForm()
      this.dialogVisible = true
    },
    resetForm() {
      this.saveForm = Object.assign({}, JSON.parse(JSON.stringify(defaultForm)))
    },
    saveConfirm() {
      let form = this.saveForm.type == 'bind' ? 'bindForm' : 'unbindForm'
      this.$refs[form].validate((valid) => {
        if (!valid) return
        let data =
          this.saveForm.type == 'bind' ? this.saveForm.bindTableData : this.saveForm.unbindTableData
        if (data.length == 0) return this.$message.warning('提交数据不能为空')
        this.currencyApi
          .currencyPost('/SmifPodCarrierRelationController/bindAndUnbind', data)
          .then((res) => {
            this.dialogVisible = false
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.getList()
          })
      })
    },
    deleteRow(typeTableData, index) {
      this.saveForm[typeTableData].splice(index, 1)
    },
    addRow() {
      this.saveForm.bindTableData.push({
        carrierCode: '',
        smifPodCode: '',
        status: 0,
      })
    },
    async handleSearch() {
      if (!this.saveForm.carrierCode) return this.$message.warning('请输入载具编码')
      const res = await this.currencyApi.currencyPost(
        '/SmifPodCarrierRelationController/selectPage',
        {
          'carrierCode.EQ': this.saveForm.carrierCode,
          'status.EQ': 0,
          page: 1,
          rows: 10,
        }
      )
      let data = res.data?.[0]
      if (!data) return this.$message.warning('未查询到此载具与SmifPod的绑定记录')
      if (this.saveForm.unbindTableData.some((item) => item.carrierCode == data.carrierCode))
        return this.$message.warning('此载具与SmifPod的绑定记录已存在')
      this.saveForm.unbindTableData.push({ ...data, status: 1 })
    },
  },
  mounted() {},
}
</script>
<style scoped>
.row-form {
  display: flex;
}

.form-table-header:before {
  content: '* ';
  color: red;
}

.unbind-search {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}
</style>