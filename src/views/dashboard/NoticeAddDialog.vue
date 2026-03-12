<!-- 发布公告弹窗 -->
<template>
  <el-dialog
    v-model="dialogFormVisible"
    :title="textMap[status]"
    width="1000px"
    top="0"
    append-to-body
  >
    <el-form ref="dataFormRef" :model="temp" :rules="rules" label-width="150px">
      <el-form-item :label="$t('messages.dashboard_receiveRole')" prop="roleVisible">
        <span v-show="!isAllRole">
          <el-tag
            v-for="(role, index) in arrRoleNames.slice(0, 5)"
            :key="index"
            :disable-transitions="false"
            class="d-item-tag"
            closable
            @close="handleDelRoleItem(index)"
            >{{ role }}</el-tag
          >
          <el-tag v-show="arrRoleNames.length > 5" class="d-item-tag d-ellipsis">...</el-tag>
        </span>
        <el-tag
          v-show="isAllRole"
          type="warning"
          effect="plain"
          style="height: 28px; margin-right: 12px; line-height: 28px"
          >{{ $t('messages.notice_allRoles') }}</el-tag
        >
        <el-button
          size="small"
          type="primary"
          @click="dialogRoleVisible = true"
          style="margin-right: 5px"
          >{{ $t('messages.current_update') }}</el-button
        >
        <span>{{ $t('messages.notice_tip') }}</span>
        <div v-show="!isAllRole">
          {{ $t('messages.notice_selected') }}
          <span style="color: #f56c6c">{{ arrRoleNames.length }}</span>
          {{ $t('messages.notice_roles') }}
        </div>
      </el-form-item>
      <el-form-item
        :label="$t('messages.warehouseQuery_packageRecords_WaferPackingCustom_Grade')"
        prop="level"
      >
        <el-radio-group v-model="temp.level">
          <el-radio :value="2">{{ $t('messages.current_remind') }}</el-radio>
          <el-radio :value="1">{{ $t('messages.current_emergent') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="$t('messages.current_tittle')" prop="title"
        ><el-input v-model="temp.title" :placeholder="$t('messages.current_tittle')"
      /></el-form-item>
      <el-form-item :label="$t('messages.notice_announcementIntroduction')" prop="synopsis"
        ><el-input
          v-model="temp.synopsis"
          :placeholder="$t('messages.notice_announcementIntroduction')"
      /></el-form-item>
      <el-form-item :label="$t('messages.notice_announcementContent')" prop="content">
        <div class="editor-container" style="width: 100%;">
          <!-- <Editor ref="editorRef" :height="400" v-model="temp.content" :init="initOptions" /> -->
          <TiptapEditor v-model:text="temp.content"></TiptapEditor>
        </div>
      </el-form-item>
    </el-form>

    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="handleClose(null)">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="status === 'create' ? createNotice() : editNotice()">{{
          $t('messages.current_release')
        }}</el-button>
      </div>
    </template>

    <!--  选择角色弹窗  -->
    <RoleDialog
      :role-ids="arrRoleIds"
      v-model:visible="dialogRoleVisible"
      @has-confirm="hasSelectRole"
    />
  </el-dialog>
</template>

<script setup>
// import Tinymce from '@/components/Tinymce/index.vue'
// import Editor from '@tinymce/tinymce-vue'
import RoleDialog from './RoleDialog.vue'
import TiptapEditor from './TiptapEditor.vue'
import {
  createNotice as createNoticeAsync,
  editNotice as editNoticeAsync,
} from '@/api/reportManage/notice'
import { getRoleListAll } from '@/api/system'
import { computed, ref, watch, defineEmits, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
const defaultForm = {
  roleVisible: '0', // 角色可见（0：为全部可见，>0 :角色ID；最多可选10个角色）
  userVisible: null, // 用户可见
  level: 2, // 等级, 1紧急, 2提醒
  title: null, // 标题
  synopsis: null, // 公告简介
  content: '', // 公告内容
}

const props = defineProps({
  // props: {
  status: {
    type: String,
    default: 'create',
  },
  detail: {
    type: Object,
    default() {
      return {}
    },
  },
  visible: {
    required: true,
    type: Boolean,
  }
})

const dataFormRef = ref(null)
const editorRef = ref(null)
const textMap = ref({
  create: '发布公告',
  update: '编辑公告',
})
const isAllRole = ref(true)
const temp = ref(Object.assign({}, defaultForm))
const rules = ref({
  roleVisible: [{ required: true, message: '请选择接收角色', trigger: 'change' }],
  level: [{ required: true, message: '请选择等级', trigger: 'change' }],
  title: [{ required: true, message: '请填写标题', trigger: 'blur' }],
  synopsis: [{ required: true, message: '请填写公告简介', trigger: 'blur' }],
  content: [{ required: true, message: '请填写公告内容', trigger: 'change' }],
})
const arrRoleIds = ref([])
const arrRoleNames = ref([])
const dialogRoleVisible = ref(false)
// const initOptions = ref({
//   height: 500, // 编辑器高度
//   width: 820, // 编辑器宽度
//   menubar: false, // 是否显示菜单栏
//   plugins: [
//     'advlist autolink lists link image charmap print preview anchor',
//     'searchreplace visualblocks code fullscreen',
//     'insertdatetime media table paste code help wordcount',
//   ], // 插件
//   toolbar:
//     'undo redo | formatselect | bold italic backcolor | \
//   alignleft aligncenter alignright alignjustify | \
//   bullist numlist outdent indent | removeformat | help', // 工具栏
// })
const emit = defineEmits('update:visible')
const dialogFormVisible = computed({
  get() {
    return props.visible
  },
  set(visible) {
    emit('update:visible', visible)
  },
})
//   }
// },
// computed: {
//   dialogFormVisible: {
//     get() {
//       return this.visible
//     },
//     set(visible) {
//       this.$emit('update:visible', visible)
//     },
//   },
// },
watch(
  () => props.visible,
  (val) => {
    if (val) init()
  },
  { immediate: true },
)
// watch: {
//   visible: {
//     immediate: true,
//     handler(visible) {
//       if (visible) this.init()
//     },
//   },
// },
// methods: {
async function init() {
  if (props.status === 'create') {
    temp.value = Object.assign({}, defaultForm)
    isAllRole.value = true
    arrRoleIds.value = []
    arrRoleNames.value = []
  } else {
    const { roleVisible } = props.detail
    temp.value = Object.assign({}, defaultForm, props.detail)
    isAllRole.value = /^,+0,+$/.test(roleVisible)
    arrRoleIds.value = []
    arrRoleNames.value = []
    if (!isAllRole.value) {
      // 部分角色时
      arrRoleIds.value = roleVisible.split(',').filter((x) => x)
      await getRoleListAll().then((res) => {
        res.data.forEach((roleItem) => {
          if (arrRoleIds.value.includes(String(roleItem.id))) {
            arrRoleNames.value.push(roleItem.name)
          }
        })
      })
    }
  }
  nextTick(() => {
    dataFormRef.value.clearValidate()
  })
}
function createNotice() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      const option = tranform()
      createNoticeAsync(option).then((res) => {
        emit('has-create-done')
        dialogFormVisible.value = false
      })
    }
  })
}
function editNotice() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      const option = tranform()
      editNoticeAsync(option).then((res) => {
        emit('has-edit-done')
        dialogFormVisible.value = false
      })
    }
  })
}
function tranform() {
  const option = { ...temp.value }
  if (!/^,.*,$/.test(option.roleVisible)) {
    // 前后加上逗号
    option.roleVisible = ',' + option.roleVisible + ','
  }
  return option
}
function handleClose(done) {
  console.log('test', dialogFormVisible.value)
  ElMessageBox.confirm('系统不会保存您填写的内容, 确认关闭？', '提示', {
    type: 'warning',
  })
    .then((_) => {
      // editorRef.value.destroyTinymce()
      // if (done) {
      //   done()
      // }
      dialogFormVisible.value = false
    })
    .catch((_) => {})
}
function handleDelRoleItem(i) {
  arrRoleIds.value.splice(i, 1)
  arrRoleNames.value.splice(i, 1)
  temp.value.roleVisible = arrRoleIds.value.join(',')
}
function hasSelectRole(checkedRoleId, checkedRoleName, isAllRoleParam) {
  arrRoleIds.value = checkedRoleId
  arrRoleNames.value = checkedRoleName
  isAllRole.value = isAllRoleParam
  temp.value.roleVisible = isAllRole.value ? ',0,' : arrRoleIds.value.join(',')
}
// },
// }
</script>

<style lang="less" scoped></style>
