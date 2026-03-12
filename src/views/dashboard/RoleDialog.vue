<!-- $t('messages.sys_button_Select')角色弹窗 -->
<template>
  <el-dialog
    v-model="dialogFormVisible"
    :title="$t('messages.sys_button_Select')"
    width="800px"
    append-to-body
  >
    <el-checkbox
      :indeterminate="isIndeterminate"
      v-model="checkAll"
      @change="handleCheckAllChange"
      >{{ $t('messages.sys_button_All') }}</el-checkbox
    >
    <el-form label-position="top">
      <el-form-item :label="$t('messages.user_roleList')">
        <el-checkbox-group v-model="editRoleForm" @change="handleRoleCheckChange">
          <el-checkbox v-for="item in roleList" :key="item.id" :label="item.id" border>
            {{item.name}} / {{ item.description }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>

    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogFormVisible = false">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="handleConfirm">{{
          $t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { getRoleListAll } from '@/api/system'
import { computed, defineProps, watch, ref } from 'vue'

// export default {
// name: 'Dialog',
const props = defineProps({
  roleIds: {
    required: true,
    type: Array,
  },
  visible: {
    required: true,
    type: Boolean,
  },
})
// data() {
//   return {
const editRoleForm = ref([])
const roleList = ref([])
const userId = ref(0)
const isIndeterminate = ref(true)
const checkAll = ref(false)
//   }
// },
const emit = defineEmits(['has-confirm', 'update:visible'])
const dialogFormVisible = computed({
  get() {
    return props.visible
  },
  set(visible) {
    emit('update:visible', visible)
  },
})
watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      init()
    }
  },
  { immediate: true },
)
// methods: {
function init() {
  editRoleForm.value = [...props.roleIds]
  getRoleListAll().then((res) => {
    roleList.value = res.data
  })
}
function handleConfirm() {
  const isAllRole = editRoleForm.value.length === roleList.value.length
  if (!isAllRole && editRoleForm.value.length > 10) {
    return ElMessage.error('角色数量不能超过10个!')
  }
  const checkedRoleName = []
  roleList.value.forEach((item) => {
    if (editRoleForm.value.includes(item.id)) {
      checkedRoleName.push(item.name)
    }
  })
  emit('has-confirm', [...editRoleForm.value], checkedRoleName, isAllRole)
  dialogFormVisible.value = false
}
function handleRoleCheckChange(value) {
  const checkedCount = value.length
  checkAll.value = checkedCount === roleList.value.length
  isIndeterminate.value = checkedCount > 0 && checkedCount < roleList.value.length
}
function handleCheckAllChange(val) {
  editRoleForm.value = val
    ? roleList.value.reduce((prev, next) => {
        prev.push(next.id)
        return prev
      }, [])
    : []
  isIndeterminate.value = false
}
// },
// }
</script>

<style lang="less" scoped>
.el-checkbox {
  margin: 4px 10px;
}
</style>
