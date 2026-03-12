<!-- 通用关联角色 -->
<template>
  <el-dialog v-model="editRole_visible" :title="$t('messages.bindRole')" width="800px">
    <el-checkbox
      :indeterminate="isIndeterminate"
      v-model="checkAll"
      @change="handleCheckAllChange"
    >{{ $t('messages.sys_button_All') }}</el-checkbox
    >
    <el-form label-position="top">
      <el-form-item :label="$t('messages.user_roleList')">
        <el-checkbox-group v-model="editRoleForm" @change="handleRoleCheckChange" style="line-height: 40px;">
          <el-checkbox v-for="item in roleList" :key="item.id" :label="item.id" border>
            {{item.name}} / {{ item.description }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="editRole_visible = false">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="editRoleConfirm">{{
            $t('messages.current_confirm')
          }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getUserListByPage } from '@/api/system.js'
export default {
  data() {
    return {
      editRole_visible: false,
      isIndeterminate: false,
      checkAll: false,
      editRoleForm: [],
      roleList: [],
      reasonId:undefined
    }
  },
  methods: {
    async init(row){
      this.reasonId = row.id
      this.editRole_visible = true
      const res = await currencyApi.currencyGet(`ReasonCodeRoleController/role/${row.id}`)
      this.editRoleForm = res.data.map(item => item.id)
      currencyApi.currencyPost('AuthRoleController/selectPage?page=1&rows=1000').then(res => {
        this.roleList = res.data
        this.handleRoleCheckChange(this.editRoleForm)
      })
    },
    handleCheckAllChange(val) {
      this.editRoleForm = val ? this.roleList.map((item) => item.id) : []
      this.isIndeterminate = false
    },
    editRoleConfirm() {
      const list = []
      this.editRoleForm.forEach((element) => {
        list.push({
          reasonId: this.reasonId,
          roleId: element,
        })
      }),
      currencyApi.currencyPost('ReasonCodeRoleController/batchSaveRole',list).then((res) => {
        if (res.code === 200) {
          this.$message.success(this.$t('messages.pageConfig_associationSuccess'))
          this.editRole_visible = false
          this.editRoleForm = []
        }
      })
    },
    handleRoleCheckChange(value) {
      const checkedCount = value.length
      const length = this.roleList.length
      this.checkAll = checkedCount === length
      this.isIndeterminate = checkedCount > 0 && checkedCount !== length
    }
  }
}
</script>

<style scoped lang="less"></style>
