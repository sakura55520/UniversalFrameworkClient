<!--弹窗: 自定义分组项-->
<template>
  <el-dialog v-model="dialogVisible" :title="textMap[dialogStatus]">
    <el-form
      ref="dataFormRef"
      :model="formData"
      :rules="rules"
      label-width="120px"
      style="max-width: 510px"
    >
      <el-form-item
        v-show="props.dialogStatus === 'update'"
        :label="$t('messages.current_pageName')"
        required
      >
        <div v-show="formData.name">
          {{ formData.name }}
          <!-- <i
            class="el-icon-edit"
            style="color: #409eff; cursor: pointer"
            @click="treeVisible = true"
          ></i> -->
          <el-icon
            style="vertical-align: middle; color: #409eff; cursor: pointer"
            @click="treeVisible = true"
          >
            <Edit />
          </el-icon>
          <i
            class="el-icon-edit"
            style="color: #409eff; cursor: pointer"
            @click="treeVisible = true"
          ></i>
        </div>
      </el-form-item>
      <el-form-item
        v-show="treeVisible"
        :label="
          props.dialogStatus === 'create'
            ? $t('messages.current_pageName')
            : $t('messages.current_newName')
        "
        required
      >
        <div>
          <el-tree
            ref="treeRef"
            :check-strictly="true"
            :data="routes"
            :props="defaultProps"
            show-checkbox
            node-key="name"
            @check-change="handlecheckClick"
          >
          </el-tree>
        </div>
      </el-form-item>
      <el-form-item :label="$t('messages.current_Priority')" prop="priority">
        <el-input v-model="formData.priority" style="width: 200px" />
      </el-form-item>
      <!-- <el-form-item label="图标" prop="iconUrl">
        <div>
          <img v-show="temp.iconUrl" :src="temp.iconUrl" alt="" width="146">
        </div>
        <upload-img ref="uploadImg" v-model="photos"/>
      </el-form-item> -->
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="dialogStatus === 'create' ? createData() : editData()">{{
          $t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import * as Api from '@/api/reportManage/reportNav'
// import UploadImg from '@/components/File/UploadImg'
import { computed, defineProps, ref, watch, defineEmits, nextTick } from 'vue'
import { cloneDeep } from 'lodash-es'
import { useStore } from 'vuex'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
const { t } = useI18n()
const store = useStore()
const defaultForm = {
  name: null, // 页面名称
  code: null, // 权限码
  iconUrl: null, // 图标地址
  priority: null, // 优先级
  reportFormId: null, // 报表分组id
  url: null, // 报表路径
}

// export default {
//   name: 'ReportSetItemDialog',
// components: {
//   UploadImg
// },
const props = defineProps({
  visible: {
    required: true,
    type: Boolean,
  },
  dialogStatus: {
    required: true,
    type: String,
  },
  navIndex: {
    required: true,
    type: Number,
  },
  data: {
    required: true,
    type: Object,
  },
})
// data() {
//   return {
const photos = ref([])
const dataFormRef = ref(null)
const treeRef = ref(null)

const formData = ref(cloneDeep(defaultForm))
const textMap = ref({
  create: '添加项目',
  update: '编辑项目',
})
const rules = ref({
  // name: [{ required: true, message: '必传项', trigger: 'change' }],
  priority: { required: true, message: t('messages.current_required'), trigger: 'blur' },
})
const defaultProps = ref({
  children: 'children',
  label: (data, node) => data.name,
})
const i_tree = ref(0)
const treeVisible = ref(true)
//   }
// },
const permission_routes = computed(() => store.getters.permission_routes)
const routes = computed(() => filterRoutes(permission_routes.value))
const emit = defineEmits(['update:visible'])
const dialogVisible = computed({
  get() {
    return props.visible
  },
  set(visible) {
    emit('update:visible', visible)
  },
})
// computed: {
//   ...mapGetters(['permission_routes']),
//   routes() {
//     return this.filterRoutes(this.permission_routes)
//   },
//   dialogVisible: {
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
  async (val) => {
    if (val) {
      if (props.dialogStatus === 'create') {
        if (!props.data.extra.list) {
          // this.$set(data.value.extra, 'list', [])
          props.data.extra.list = []
        }
        resetTemp()
        treeVisible.value = true
      } else {
        // 开启弹窗时
        const row = props.data.extra.list[props.navIndex]
        formData.value = Object.assign({}, defaultForm, row)
        photos.value = row.iconUrl ? [{ big_url: row.iconUrl }] : []
        treeVisible.value = false
      }
      nextTick(() => {
        dataFormRef.value.clearValidate()
        treeRef.value.setCheckedNodes([])
      })
    } else {
      // 关闭时
      // nextTick(() => {
      //   this.$refs['uploadImg'] && this.$refs['uploadImg'].clearFiles()
      // })
    }
  },
  { immediate: true },
)
// watch: {
//   visible: {
//     immediate: true,
//     handler: function (val) {
//       if (val) {
//         if (this.dialogStatus === 'create') {
//           if (!this.data.extra.list) this.$set(this.data.extra, 'list', [])
//           this.resetTemp()
//           this.treeVisible = true
//         } else {
//           // 开启弹窗时
//           const row = this.data.extra.list[this.navIndex]
//           this.temp = Object.assign({}, defaultForm, row)
//           this.photos = row.iconUrl ? [{ big_url: row.iconUrl }] : []
//           this.treeVisible = false
//         }
//         this.$nextTick(() => {
//           this.$refs['dataForm'].clearValidate()
//           this.$refs['tree'].setCheckedNodes([])
//         })
//       } else {
//         // 关闭时
//         this.$nextTick(() => {
//           this.$refs['uploadImg'] && this.$refs['uploadImg'].clearFiles()
//         })
//       }
//     },
//   },
// },
// methods: {
function filterRoutes(routes) {
  const res = []
  routes.forEach((route) => {
    const tmp = { ...route }
    if (tmp.name) {
      if (tmp.children && tmp.children.length > 0) {
        tmp.children = filterRoutes(tmp.children)
        tmp.disabled = true
      }
      delete tmp.component
      res.push(tmp)
    }
  })
  return res
}
function createData() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      const option = transaction()
      if (!option.name) return ElMessage.error('请选择页面名称')
      const data = cloneDeep(props.data)
      data.extra.list.push(option)
      Api.editData(data).then((data) => {
        ElMessage({ type: 'success', message: '新增成功' })
        dialogVisible.value = false
        emit('has-finished')
      })
    }
  })
}
function editData() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      const option = transaction()
      const data = JSON.parse(JSON.stringify(props.data))
      data.extra.list[props.navIndex] = option
      Api.editData(data).then(() => {
        dialogVisible.value = false
        ElMessage({ type: 'success', message: '修改成功' })
        emit('has-finished')
      })
    }
  })
}
// 转换数据
function transaction() {
  const node = treeRef.value.getCheckedNodes().splice(-1, 1)[0]
  if (node) {
    formData.value.name = node.name
    formData.value.code = node.text
    formData.value.url = node.name
  }
  const option = cloneDeep(formData.value)
  const lastPhoto = photos.value[photos.value.length - 1]
  option.iconUrl = lastPhoto ? lastPhoto.big_url : ''
  return option
}
// 树
function handlecheckClick(data, checked, node) {
  console.log(data, checked, node)
  i_tree.value++
  if (i_tree.value % 2 == 0) {
    if (checked) {
      treeRef.value.setCheckedNodes([data])
    } else {
      treeRef.value.setCheckedNodes([])
    }
  }
}
function handleSelect(route) {
  formData.value.code = route.code
  formData.value.url = '/reportManage/' + route.path
}
function resetTemp() {
  photos.value = []
  formData.value = cloneDeep(defaultForm)
}
// },
// }
</script>

<style lang="less" scoped>
.admin_table {
  margin-top: 10px;
}
</style>
