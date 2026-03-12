<!-- 计划详情弹框 -->
<template>
  <el-dialog v-model="code_visible" :title="$t('messages.bindReleaseCode')" width="800px">
    <el-checkbox
      :indeterminate="isIndeterminate"
      v-model="checkAll"
      @change="handleCheckAllChange"
    >{{ $t('messages.sys_button_All') }}</el-checkbox
    >
    <el-form label-position="top">
      <el-form-item :label="$t('messages.CodeList')">
        <el-checkbox-group v-model="editRoleForm" @change="handleCodeCheckChange" style="line-height: 40px;">
          <el-checkbox v-for="item in codeList" :key="item.id" :label="item.id" border>
            {{ item.name }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="code_visible = false">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="editRoleConfirm">{{
            $t('messages.current_confirm')
          }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  data() {
    return {
      code_visible: false,
      isIndeterminate: false,
      checkAll: false,
      editRoleForm: [],
      codeList: [],
      holdId:undefined
    }
  },
  methods: {
    async init(row){
      this.holdId = row.id
      this.code_visible = true
      const res = await currencyApi.currencyGet(`ReasonCodeRoleController/reasonCode/${row.id}`)
      this.editRoleForm = res.data.map(item => item.id)
      currencyApi.currencyPost('GeneralController/selectPage?rows=1000&page=1&pageKey=b63f471a',{pageKey:"b63f471a"}).then(res => {
        this.codeList = res.data
        this.handleCodeCheckChange(this.editRoleForm)
      })
    },
    handleCheckAllChange(val) {
      this.editRoleForm = val ? this.codeList.map((item) => item.id) : []
      this.isIndeterminate = false
    },
    editRoleConfirm() {
      const list = []
      this.editRoleForm.forEach((element) => {
        list.push({
          holdId: this.holdId,
          releaseId: element,
        })
      }),
      currencyApi.currencyPost('ReasonCodeRoleController/batchSaveReason',list).then((res) => {
        if (res.code === 200) {
          this.$message.success(this.$t('messages.pageConfig_associationSuccess'))
          this.code_visible = false
          this.editRoleForm = []
        }
      })
    },
    handleCodeCheckChange(value) {
      const checkedCount = value.length
      const length = this.codeList.length
      this.checkAll = checkedCount === length
      this.isIndeterminate = checkedCount > 0 && checkedCount !== length
    }
  }
}
</script>

<style scoped lang="less"></style>
