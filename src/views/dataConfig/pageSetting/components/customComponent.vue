<template>
  <el-dialog
    v-model="dialogVisible"
    title="自定义组件配置"
    width="1000"
    :before-close="handleClose"
  >
    <!-- <el-form
      ref="dataFormRef"
      label-position="left"
      :model="customPageData"
      label-width="auto"
      :rules="rules"
    >
      <el-form-item label="搜索组件" prop="name"> -->
    <div class="positionItemContain">
      <div class="titleStyle">搜索组件</div>
      <div
        class="paramsItemStyle"
        v-for="(item, index) in customPageData.searchPostion"
        :key="index"
      >
        <span>页面code</span>
        <el-select v-model="item.dynamicPageKey" @change="changePage(item)" class="inputStyle">
          <el-option
            v-for="pageItem in pageList"
            :key="pageItem.id"
            :label="pageItem.name"
            :value="pageItem.versionKey"
          ></el-option>
          <!-- :value="pageItem.dynamicPageKey" -->
        </el-select>
        <span>版本号</span>
        <el-select v-model="item.version" :disabled="item.versionDisabled" class="inputStyle">
          <el-option :label="0" :value="0"></el-option>
          <el-option
            v-for="version in item.versionList"
            :key="version.version"
            :label="version.semanticVersion"
            :value="version.version"
          ></el-option>
        </el-select>
        <!-- <span>按钮文字</span>
        <el-input v-model="item.buttonText" class="inputStyle" />
        <span>按钮类型</span>
        <el-input v-model="item.buttonType" class="inputStyle" /> -->
        <el-button
          type="danger"
          size="small"
          round
          @click="deleteItem(customPageData.searchPostion, index)"
        >
          <el-icon><Delete /></el-icon>
        </el-button>
      </div>
      <el-button
        v-if="customPageData.searchPostion.length == 0"
        type="primary"
        size="small"
        round
        @click="addItem('searchPostion')"
      >
        <el-icon><Plus /></el-icon>
      </el-button>
      <span v-else style="color: red">目前搜索栏仅支持一个组件渲染</span>
    </div>
    <!-- </el-form-item> -->
    <!-- <el-form-item label="表格头部" prop="name"> -->
    <div class="positionItemContain">
      <div class="titleStyle">表格头部组件</div>
      <div
        class="paramsItemStyle"
        v-for="(item, index) in customPageData.tableHeaderPostion"
        :key="index"
      >
        <span>页面code</span>
        <el-select v-model="item.dynamicPageKey" @change="changePage(item)" class="inputStyle">
          <el-option
            v-for="pageItem in pageList"
            :key="pageItem.id"
            :label="pageItem.name"
            :value="pageItem.versionKey"
          ></el-option>
        </el-select>
        <span>版本号</span>
        <el-select v-model="item.version" :disabled="item.versionDisabled" class="inputStyle">
          <el-option :label="0" :value="0"></el-option>
          <el-option
            v-for="version in item.versionList"
            :key="version.version"
            :label="version.semanticVersion"
            :value="version.version"
          ></el-option>
        </el-select>
        <span>按钮文字</span>
        <el-input v-model="item.buttonText" class="inputStyle" />
        <span>按钮类型</span>
        <el-select v-model="item.buttonType" class="inputStyle">
          <el-option label="Primary" value="primary"></el-option>
        </el-select>
        <el-button
          type="danger"
          size="small"
          round
          @click="deleteItem(customPageData.tableHeaderPostion, index)"
        >
          <el-icon><Delete /></el-icon>
        </el-button>
      </div>
      <el-button type="primary" size="small" round @click="addItem('tableHeaderPostion')">
        <el-icon><Plus /></el-icon>
      </el-button>
    </div>
    <!-- </el-form-item> -->
    <!-- <el-form-item label="表格操作栏" prop="name"> -->
    <div class="positionItemContain">
      <div class="titleStyle">表格操作栏</div>
      <div
        class="paramsItemStyle"
        v-for="(item, index) in customPageData.tableOperationPosition"
        :key="index"
      >
        <span>页面code</span>
        <el-select v-model="item.dynamicPageKey" @change="changePage(item)" class="inputStyle">
          <el-option
            v-for="pageItem in pageList"
            :key="pageItem.id"
            :label="pageItem.name"
            :value="pageItem.versionKey"
          ></el-option>
        </el-select>
        <span>版本号</span>
        <el-select v-model="item.version" :disabled="item.versionDisabled" class="inputStyle">
          <el-option :label="0" :value="0"></el-option>
          <el-option
            v-for="version in item.versionList"
            :key="version.version"
            :label="version.semanticVersion"
            :value="version.version"
          ></el-option>
        </el-select>
        <span>按钮文字</span>
        <el-input v-model="item.buttonText" class="inputStyle" />
        <span>按钮类型</span>
        <el-select v-model="item.buttonType" class="inputStyle">
          <el-option label="Primary" value="primary"></el-option>
        </el-select>
        <el-button
          type="danger"
          size="small"
          round
          @click="deleteItem(customPageData.tableOperationPosition, index)"
        >
          <el-icon><Delete /></el-icon>
        </el-button>
      </div>
      <el-button type="primary" size="small" round @click="addItem('tableOperationPosition')">
        <el-icon><Plus /></el-icon>
      </el-button>
    </div>
    <!-- </el-form-item> -->
    <!-- </el-form> -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="saveData"> Confirm </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { computed, defineComponent, onMounted, reactive, ref, watch } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { selectAllListAsync } from '@/api/codeOperate/index'
import { cloneDeep } from 'lodash-es'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  pageCustomComponent: {
    type: Object,
    required: true,
  },
})
watch(
  () => props.modelValue,
  () => {
    for (const key in customPageData.value) {
      customPageData.value[key].forEach((item) => {
        item.versionDisabled = true
      })
    }
  },
)
const pageList = ref([])
const emit = defineEmits(['update:modelValue', 'update:pageCustomComponent'])
const dialogVisible = computed({
  get() {
    return props.modelValue
  },
  set(val) {
    emit('update:modelValue', val)
  },
})
// const customPageData = computed({
//   get() {
//     return props.pageCustomComponent
//   },
//   set(val) {
//     emit('update:pageCustomComponent', val)
//   },
// })
const customPageData = computed(() => props.pageCustomComponent)
function addItem(val) {
  customPageData.value[val].push({
    dynamicPageKey: '',
    version: '',
    buttonText: '',
    buttonType: 'primary',
  })
}
function deleteItem(sourceData, index) {
  sourceData.splice(index, 1)
}
function saveData() {
  const calcData = cloneDeep(customPageData.value)
  // 目前需求仅支持一个头部组件，如果后期改造，请看这一处代码
  if (
    calcData.searchPostion.length == 1 &&
    (!calcData.searchPostion[0].dynamicPageKey || !calcData.searchPostion[0].version)
  ) {
    return ElMessage.warning('请头部组件补全信息')
  }
  delete calcData.searchPostion
  const temp = Object.values(calcData)
  const flatValue = temp.flat(Infinity)
  for (const element of flatValue) {
    if (
      !element.buttonText ||
      !element.dynamicPageKey ||
      (!element.version && element.version != 0) ||
      !element.buttonType
    ) {
      return ElMessage.warning('请补全信息')
    }
  }
  emit('update:pageCustomComponent', customPageData.value)
  dialogVisible.value = false
}
function changePage(val) {
  for (const key in customPageData.value) {
    customPageData.value[key].forEach((item) => {
      item.versionDisabled = true
    })
  }
  val.versionDisabled = false
  const findItem = pageList.value.find((el) => el.versionKey == val.dynamicPageKey)
  if (findItem) {
    val.versionList = findItem.recentVersions
    val.version = null
  }
}
function selectAllList() {
  selectAllListAsync().then((res) => {
    if (res.code == 200) {
      pageList.value = res.data
    }
  })
}
onMounted(() => {
  selectAllList()
})
const handleClose = (done: () => void) => {
  ElMessageBox.confirm(t('messages.sys_$confirm_close_title'))
    .then(() => {
      done()
    })
    .catch(() => {
      // catch error
    })
}
</script>

<style lang="less" scoped>
.positionItemContain {
  border: 1px solid lightgray;
  padding: 10px 10px 10px 20px;
  margin-bottom: 10px;
  .titleStyle {
    font-size: 20px;
    color: black;
    position: relative;
    margin-bottom: 10px;
    &::before {
      content: '';
      position: absolute;
      left: -6px;
      top: 5px;
      display: inline-block;
      width: 4px;
      height: 20px;
      border: 2px solid #409eff;
    }
  }
  .paramsItemStyle {
    display: block;
    width: 100%;
    margin-bottom: 10px;
    .inputStyle {
      width: 150px;
    }
  }
}
</style>
