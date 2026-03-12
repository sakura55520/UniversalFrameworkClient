<template>
  <el-dialog
    v-model="dialogVisible"
    :title="t(`messages.${titleMap[dialogStatus]}`)"
    width="1200px"
  >
    <el-form :model="saveFrom" ref="saveFromRef" :inline="true" :rules="rules">
      <el-form-item :label="t('messages.user_functionRoleNames')" label-width="120px" prop="name">
        <el-input v-model="saveFrom.name" auto-complete="off" />
      </el-form-item>
      <el-form-item
        :label="t('messages.filedRole_roleDescription')"
        label-width="120px"
        prop="description"
      >
        <el-input v-model="saveFrom.description" auto-complete="off" />
      </el-form-item>
      <el-form-item label-width="120px">
        <el-button v-if="dialogStatus === 'update'" type="primary" @click="saveConfirm">
          {{ t('messages.current_save_name_description') }}
        </el-button>
      </el-form-item>
      <!--      <el-form-item-->
      <!--        :label="t('messages.filedRole_jurisdiction')"-->
      <!--        label-width="120px"-->
      <!--        prop="dataPermission"-->
      <!--      >-->
      <!--        <el-select v-model="saveFrom.dataPermission" class="inputStyle">-->
      <!--          <el-option :label="t('messages.filedRole_ranks')" value="ALL"></el-option>-->
      <!--          <el-option :label="t('messages.filedRole_column')" value="COLUMN"></el-option>-->
      <!--          <el-option :label="t('messages.filedRole_row')" value="LINE"></el-option>-->
      <!--          <el-option :label="t('messages.sys_button_Close')" value="NONE"></el-option>-->
      <!--        </el-select>-->
      <!--      </el-form-item>-->
      <el-collapse
        v-if="dialogStatus == 'update'"
        v-model="activeNames"
        class="main_collapse"
        @change="handleChange"
        accordion
      >
        <!-- <el-collapse-item :name="`${index}`" v-for="(item,index) in collapseList" :key="index"> -->
        <!-- <el-collapse-item :name="item.pageKey" v-for="(item,index) in currentRolePage" :key="index"> -->
        <el-collapse-item
          :name="item.pageKey"
          v-for="(item, index) in currentRolePage"
          :key="item.pageKey"
        >
          <template v-slot:title>
            <div class="collapse-title">
              <h3 class="collapse-title__name">{{ item.pageName }}</h3>
              <div class="collapse-title__actions">
                <el-select
                  v-if="!item.pageKey"
                  filterable
                  v-model="item.pageKey"
                  @change="(e) => getNeedAddPage(e, item)"
                >
                  <el-option
                    :label="mItem.pageTitle"
                    :value="mItem.pageKey"
                    v-for="(mItem, mi) in newModuleList"
                    :key="mi"
                  />
                </el-select>
                <el-button
                  v-show="currentRolePage.length > 1"
                  type="text"
                  @click.stop="deleteCollapseList(index)"
                  class="delete-btn"
                >删除</el-button
                >
              </div>
            </div>
          </template>
          <div class="pageParamsContain">
            <!-- <div style="display: flex; justify-content: space-between"> -->
            <div style="display: flex; justify-content: space-between">
              <div style="width: 35%">
                <!-- <h3 class="title">
                  <div>{{t('messages.filedRole_fieldPermissions')}}</div>
                  <el-input v-model="item.field" size="medium" :placeholder="t('messages.filedRole_searchFieldName')" style="width: 200px;"/>
                </h3> -->
                <!-- v-if="item.tableData.length>0" -->
                <!-- :data="item.tableData.filter(t => t.tableField.includes(item.field))" -->
                <el-table
                  :data="currentPageFieldList"
                  auto-fit-column
                  border
                  stripe
                  fit
                  highlight-current-row
                  style="width: 100%"
                >
                  <!-- <el-table-column :label="t('messages.pageConfig_field')" prop="valueName" min-width="100"/> -->
                  <el-table-column
                    :label="t('messages.pageConfig_field')"
                    prop="i18nKey"
                    min-width="100"
                  >
                    <template v-slot="{ row }">
                      {{ row.i18n }}
                    </template>
                  </el-table-column>
                  <el-table-column width="80">
                    <template v-slot:header="scope">
                      <el-checkbox
                        :indeterminate="item.seachAll"
                        :key="scope.$index"
                        v-model="item.checkSeach"
                        @change="handleCheckAll($event, 'displayable')"
                      >{{ t('messages.filedRole_seach') }}</el-checkbox
                      >
                    </template>
                    <template v-slot="{ row }">
                      <el-checkbox
                        v-model="row.displayable"
                        @change="changeState('displayable', row, item)"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column width="80">
                    <template v-slot:header="scope">
                      <el-checkbox
                        :indeterminate="item.editAll"
                        :key="scope.$index"
                        v-model="item.checkEdit"
                        @change="handleCheckAll($event, 'editable')"
                      >{{ t('messages.current_update') }}</el-checkbox
                      >
                    </template>
                    <template v-slot="{ row }">
                      <el-checkbox v-model="row.editable" @change="changeState('editable', row)" />
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <div style="width: 60%">
                <h3 class="title">
                  <div>{{ t('messages.filedRole_dataRange') }}</div>
                </h3>
                <!-- <draggable class="components-draggable" :list="searchConfigs" :group="{ name: 'componentsGroup' }" animation="300" :sort="true"> -->
                <div style="display: flex" v-for="(citem, i) in searchConfigs" :key="i">
                  <el-select
                    v-model="citem.selectType"
                    size="small"
                    @change="changeSelectType"
                    style="width: 150px"
                  >
                    <el-option label="SELECT" value="SELECT" />
                    <el-option label="CUSTOM" value="CUSTOM" />
                  </el-select>
                  <el-input
                    v-if="citem.selectType == 'CUSTOM'"
                    v-model="citem.customSql"
                    size="small"
                  />
                  <div v-else style="display: flex">
                    <el-select v-model="citem.relevancy" size="small" style="width: 100px">
                      <el-option :label="t('messages.pageConfig_and')" value="AND" />
                      <el-option :label="t('messages.pageConfig_or')" value="OR" />
                    </el-select>
                    <el-select v-model="citem.fieldKey" size="small" style="width: 150px">
                      <el-option
                        :label="fitem.i18n"
                        :value="fitem.fieldKey"
                        v-for="fitem in currentPageFieldList"
                        :key="fitem.id"
                      />
                    </el-select>
                    <el-select v-model="citem.searchCondition" size="small" style="width: 100px">
                      <el-option :label="t('messages.pageConfig_vague')" value="LIKE" />
                      <el-option :label="t('messages.pageConfig_accurate')" value="EQ" />
                      <el-option :label="t('messages.pageConfig_notEqual')" value="NE" />
                      <el-option :label="t('messages.pageConfig_greaterEqual')" value="GE" />
                      <el-option :label="t('messages.pageConfig_lessEqual')" value="LE" />
                      <el-option :label="t('messages.pageConfig_greater')" value="GT" />
                      <el-option :label="t('messages.pageConfig_less')" value="LT" />
                      <el-option :label="t('messages.pageConfig_in')" value="IN" />
                    </el-select>
                    <el-input v-model="citem.searchValue" size="small" style="width: 100px" />
                  </div>
                  <!-- <el-select v-model="citem.entityName" size="small" @change="()=>{citem.entityField = '',citem.searchCondition = ''}">
                      <el-option :value="fitem" v-for="fitem in getEntityName(item.tableData)"  :key="fitem"/>
                    </el-select> -->
                  <!-- <el-select v-model="citem.entityField" size="small" :disabled="!citem.entityName">
                      <el-option :label="fitem.valueName" :value="fitem.tableField" v-for="fitem in getEntityField(item.tableData,citem.entityName)" :key="fitem.id"/>
                    </el-select> -->
                  <!-- <el-input v-model="citem.searchValue" size="small"/> -->
                  <div style="display: flex; width: 206px">
                    <el-button type="danger" size="small" round @click="deleteItem(i)"
                    ><el-icon><Delete /></el-icon
                    ></el-button>
                  </div>
                </div>
                <el-button v-if="isShowPlus" type="primary" size="small" round @click="addItem"
                ><el-icon><Plus /></el-icon
                ></el-button>
                <!-- </draggable> -->
              </div>
            </div>
            <div class="operateContain">
              <el-button type="primary" @click="submitPageData">{{
                  t('messages.current_confirm')
                }}</el-button>
            </div>
          </div>
        </el-collapse-item>
        <el-button
          icon="el-icon-plus"
          style="width: 100%"
          type="primary"
          @click="addCollapseList"
        >{{ t('messages.current_create') }}</el-button
        >
      </el-collapse>
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{ t('messages.current_close') }}</el-button>
        <el-button v-if="dialogStatus == 'create'" type="primary" @click="saveConfirm">{{
            t('messages.current_confirm')
          }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import * as Api from '@/api/role/role'
import { useI18n } from 'vue-i18n'
import {
  deletePagePermissionByRoleIdAsync,
  getFieldsByPageKeyAsync,
  getFieldsByRoleidAndPageKeyAsync,
  getPagePermissionByRoleIdAsync,
  getSearchConfigsByPageKeyAsync,
  listAll,
  saveParamsWithPageAsync,
} from '@/api/dataConfig/pageSetting'
import { Delete, Plus } from '@element-plus/icons-vue'

const { t } = useI18n()
const defaultSaveForm = {
  name: '',
  description: '',
  dataPermission: '',
}
const defaultSearchConfigsItem = {
  entityName: '', //实体对象
  entityField: '', //实体字段
  fieldType: '', //字段类型
  searchCondition: '', //筛选条件
  searchValue: '', //筛选值
  relevancy: null, //关联关系 0：且，1：或，null：只有一个条件无需填写
  orders: 1, //关联顺序
}
// export default {
// name: 'filedRole',
// components: {
//   draggable,
// },
const props = defineProps({
  dialogFormVisible: {
    type: Boolean,
    require: true,
  },
  type: {
    type: Number,
    default: 1,
  },
  rowData: {
    type: Object,
    required: true,
  },
  dialogStatus: {
    type: String,
    default: 'create',
  },
})
// 定义 emits
const emit = defineEmits(['update:dialogFormVisible'])
// 监听 props.dialogFormVisible 的变化，同步到 dialogVisible
const dialogVisible = computed({
  get: () => props.dialogFormVisible,
  set: (visible) => {
    emit('update:dialogFormVisible', visible)
  },
})
const rules = computed(() => {
  return {
    name: [
      {
        required: true,
        message: t('messages.supplement_necessaryInput'),
        trigger: 'blur',
      },
    ],
    description: [
      {
        required: true,
        message: t('messages.supplement_necessaryInput'),
        trigger: 'blur',
      },
    ],
  }
})
onMounted(() => {
  getDetail()
})
watch(
  () => props.rowData,
  async (newRow) => {
    if (newRow.id) {
      await getPagePermissionByRoleId()
      saveFrom.value = {
        ...newRow,
      }
    }
  },
  { deep: true }, // 深度监听
)

// data() {
//   return {
const searchForm = ref({})
const collapseList = ref([])
const activeNames = ref('')
const titleMap = ref({
  create: 'current_create',
  update: 'current_update',
})
const saveFrom = ref({ ...defaultSaveForm })
const saveFromRef = ref(null)
const pageListAll = ref([])
const currentRolePage = ref([])
const currentPageFieldList = ref([])
const currentPageFieldWithRolList = ref([]) // 页面参数
const searchConfigs = ref([]) // 数据范围
const isShowPlus = ref(true)
const newModuleList = ref([])
//   }
// },
// methods: {
//折叠面板展开
function handleChange(val) {
  if (!activeNames.value) return
  const p1 = getFieldsByPageKey()
  const p2 = getFieldsByRoleidAndPageKey()
  const p3 = getSearchConfigsByPageKey()
  Promise.all([p1, p2]).then(() => {
    const loading = ElLoading.service({
      lock: true,
      text: 'Render Loading ...',
      spinner: 'el-icon-loading',
      background: 'rgba(0, 0, 0, 0.7)',
    })
    currentPageFieldWithRolList.value.forEach((el) => {
      const Index = currentPageFieldList.value.findIndex((item) => item.fieldKey === el.fieldKey)
      if (Index > -1) {
        currentPageFieldList.value[Index].editable = el.editable
        currentPageFieldList.value[Index].displayable = el.displayable
      }
    })
    loading.close()
  })
}
// 根据用户ID获取绑定的页面
function getPagePermissionByRoleId() {
  getPagePermissionByRoleIdAsync({
    roleId: props.rowData.id,
  }).then((res) => {
    currentRolePage.value = res.data || []
    const pageKeyList = currentRolePage.value.map((item) => item.pageKey).filter(Boolean)
    newModuleList.value = pageListAll.value.filter((item) => !pageKeyList.includes(item.pageKey))
  })
}
// 获取当前页面所有的字段
function getFieldsByPageKey() {
  return new Promise((resolve, reject) => {
    getFieldsByPageKeyAsync({ pageKey: activeNames.value })
      .then((res) => {
        currentPageFieldList.value = res.data || []
        resolve()
      })
      .catch((err) => {
        reject(err)
      })
  })
}
// 根据用户id获取当前页面已经选择的字段
function getFieldsByRoleidAndPageKey() {
  return new Promise((resolve, reject) => {
    getFieldsByRoleidAndPageKeyAsync({ pageKey: activeNames.value, roleId: props.rowData.id })
      .then((res) => {
        currentPageFieldWithRolList.value = res.data || []
        resolve()
      })
      .catch((err) => {
        reject(err)
      })
  })
}
// 根据用户id获取当前页面已经选择的条件
function getSearchConfigsByPageKey() {
  return new Promise((resolve, reject) => {
    getSearchConfigsByPageKeyAsync({ pageKey: activeNames.value, roleId: props.rowData.id })
      .then((res) => {
        searchConfigs.value = res.data || []
        if (searchConfigs.value.length == 0) {
          addItem()
        }
        resolve()
      })
      .catch((err) => {
        reject(err)
      })
  })
}
//全选/取消勾选
function handleCheckAll(val, type) {
  currentPageFieldList.value = currentPageFieldList.value.map((el) => {
    return {
      ...el,
      [type]: val,
    }
  })
}
//单个勾选逻辑处理
function changeState(keyName, row, item) {}
//添加条件
function addItem() {
  searchConfigs.value.push(JSON.parse(JSON.stringify(defaultSearchConfigsItem)))
}
function changeSelectType(val) {
  if (val == 'CUSTOM') {
    isShowPlus.value = false
    searchConfigs.value.length = 0
    searchConfigs.value.push(
      JSON.parse(
        JSON.stringify({
          ...defaultSearchConfigsItem,
          selectType: 'CUSTOM',
        }),
      ),
    )
  } else {
    isShowPlus.value = true
  }
}
// 提交页面参数
function submitPageData() {
  saveParamsWithPageAsync({
    pageKey: activeNames.value,
    roleId: props.rowData.id,
    fields: currentPageFieldList.value,
    searchConfigs: searchConfigs.value.filter((item) => item.selectType),
  }).then((res) => {
    ElMessage.success('保存成功')
    closeDialog()
  })
}
//添加页面配置卡片
function addCollapseList() {
  if (pageListAll.value.length === currentRolePage.value.length)
    return ElMessage.warning(t('messages.filedRole_tip1'))
  currentRolePage.value.push(getAddData())
  currentPageFieldList.value = []
  currentPageFieldWithRolList.value = []
  searchConfigs.value = []
}
// 获取用户选择的页面
function getNeedAddPage(val, item) {
  const temp = pageListAll.value.find((item) => item.pageKey === val)
  if (temp) {
    item.pageName = temp.pageTitle
    activeNames.value = val
    handleChange(val)
  }
}
//删除页面配置
function deleteCollapseList(i) {
  ElMessageBox.confirm('此操作将删除该页面权限, 是否继续?', '提示', {
    confirmButtonText: this.$t('messages.common_confirm'),
    cancelButtonText: this.$t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      if (currentRolePage.value[i].pageKey) {
        deletePagePermissionByRoleIdAsync({
          roleId: props.rowData.id,
          pageKey: currentRolePage.value[i].pageKey,
        }).then((res) => {
          currentRolePage.value.splice(i, 1)
          getPagePermissionByRoleId()
          ElMessage({
            type: 'success',
            message: '删除成功!',
          })
        })
      } else {
        currentRolePage.value.splice(i, 1)
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消删除',
      })
    })
}
//获取页面配置初始化数据
function getAddData() {
  return {
    pageKey: '', // pageKey
    roleId: props.rowData.id, // 角色id
    fields: [], //字段类型
    searchConfigs: [],
  }
}
function closeDialog() {
  saveFrom.value = {}
  currentPageFieldList.value = []
  currentPageFieldWithRolList.value = []
  searchConfigs.value = []
  activeNames.value = ''
  dialogVisible.value = false
}
//修改获取详情
function getDetail() {
  collapseList.value = []
  listAll().then((res) => {
    pageListAll.value = res.data || []
  })
}
function saveConfirm() {
  saveFromRef.value.validate((valid) => {
    if (valid) {
      const saveData = {
        ...saveFrom.value,
        type: 1,
        roleFieldConfigVOS: [],
        searchConfigVOS: [],
      }
      if (saveData.id !== undefined) {
        Api.update(saveData).then((res) => {
          ElMessage({
            type: 'success',
            message: t('messages.success', {
              operate: t(`messages.${titleMap.value[props.dialogStatus]}`),
            }),
          })
          emit('fetchData')
          closeDialog()
        })
      } else {
        Api.create(saveData).then((res) => {
          ElMessage({
            type: 'success',
            message: t('messages.success', {
              operate: t(`messages.${titleMap.value[props.dialogStatus]}`),
            }),
          })
          emit('fetchData')
          closeDialog()
        })
      }
    }
  })
}
//删除条件
function deleteItem(index) {
  if (searchConfigs.value.length === 0) {
    searchConfigs.value.push(JSON.parse(JSON.stringify(defaultSearchConfigsItem)))
  } else {
    searchConfigs.value.splice(index, 1)
  }
}
// },
// }
</script>
<style scoped lang="less">
.inputStyle {
  width: 200px;
}
.main_collapse {
  padding: 10px;
  border: 1px solid #ebebeb;
}
.title {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  line-height: 40px;
  /* font-size: 20px; */
}
.pageParamsContain {
  width: calc(100% - 10px);
  margin-right: 10px;
  border: 1px solid lightgrey;
  box-shadow: 3px 5px 3px lightgrey;
}
.operateContain {
  height: 60px;
  padding: 10px;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: right;
  border: 1px solid lightgrey;
}

/* 新增样式：修复删除按钮位置 */
.collapse-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
.collapse-title__name {
  font-size: 18px;
  flex: 1;
  margin-right: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.collapse-title__actions {
  display: flex;
  align-items: center;
}
.delete-btn {
  color: red;
  margin-left: 10px;
}
</style>
