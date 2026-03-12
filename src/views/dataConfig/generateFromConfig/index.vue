<template>
  <div class="generate_from_config admin_wrapper">
    <div class="middle" @click="clearSelected">
      <div v-show="!exhibitionList.length" class="empty-info">
        点击右侧菜单唤醒操作框进行表单设计
      </div>
      <el-form
        :model="formData"
        :label-position="fromConfig.labelPosition"
        inline
        :labelWidth="`${fromConfig.labelWidth}px`"
        class="el-col"
        style="height: 100%"
      >
        <draggable
          class="components-draggable"
          :list="exhibitionList"
          item-key="code"
          :group="{ name: 'componentsGroup' }"
          @add="addExhibition"
          animation="300"
          :sort="true"
        >
        
          <template #item="{ element, index }">
            <el-form-item
              :label="element.label || ''"
              :prop="getElementField(element.filed)"
              :label-width="`${String(element.labelWidth || 0)}px`"
              class="components-item"
              :class="`el-col-${element.span}`"
              :id="element['click_check']"
              :rules="[
                {
                  required: element.required,
                  message: $t('messages.common_necessaryInput'),
                  trigger: 'blur',
                },
                {
                  type: element.rules ? element.rules.type : '',
                  message: element.rules ? element.rules.message : '',
                  trigger: ['blur', 'change'],
                },
              ]"
              @click.stop="handleItemClick(index)"
            >
              <!-- <i class="el-icon-delete-solid" @click.stop="deleteItem(index)"></i> -->
              <div style="display: flex; align-items: center">
                <component
                  :is="element.component"
                  :saveTemp="formData"
                  :propValues="element"
                  :style="
                    element.widthType == 0
                      ? `width:${element.percentageWidth}%`
                      : `width:${element.pxWidth}px`
                  "
                />
                <el-button link type="danger" class="component_delete">
                  <el-icon @click.stop="deleteItem(index)">
                    <Delete />
                  </el-icon>
                </el-button>
              </div>
            </el-form-item>
          </template>
        </draggable>
      </el-form>
    </div>

    <!-- 拖动框 -->
    <transition name="el-zoom-in-center">
      <div class="suspension-frame" v-if="showDragBox" style="width: 420px" v-drag>
        <el-container v-if="showDragBox == 'components'">
          <el-header class="suspension-header drag-header" height="36px">
            <div>
              <svg-icon class="svg-class" icon-class="icon-components-tittle"></svg-icon>
              {{ $t('messages.pageConfig_assembly') }}
            </div>
            <div @click="closeDarg" class="colse">×</div>
          </el-header>
          <el-main style="padding: 4px" class="components-header">
            <el-radio-group v-model="componentType" style="margin-bottom: 10px">
              <el-radio-button label="component">{{
                $t('messages.generateFromConfig_ordinaryComponents')
              }}</el-radio-button>
              <el-radio-button label="custom">{{
                $t('messages.generateFromConfig_businessComponents')
              }}</el-radio-button>
              <!-- <el-radio-button label="container">容器</el-radio-button> -->
            </el-radio-group>
            <draggable
              :list="originalComponentList"
              :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
              :sort="false"
            >
              <!-- <div v-for="(element, index) in originalComponentList" :key="index" @click.stop="cloneComponent(element)" class="components-right"> -->
              <template #item="{ element, index }">
                <div class="components-body components-right">
                  <svg-icon :icon-class="'icon-' + element.name" />
                  {{ element.componentName }}
                </div>
              </template>
              <!-- </div> -->
            </draggable>
          </el-main>
        </el-container>

        <!-- 属性框 -->
        <el-container v-if="showDragBox == 'attributeConfig'">
          <el-header class="suspension-header drag-header" height="36px">
            <span>
              <svg-icon icon-class="icon-dialog-tittle"></svg-icon>
              {{ $t('messages.generateFromConfig_attribute') }}
            </span>
            <div @click="closeDarg">×</div>
          </el-header>
          <el-main style="padding: 4px" class="components-header">
            <AttributeConfig
              style="width: 410px; height: 450px"
              :rightPanelData="setRightPanelData"
              :ruleCode="mainRuleCode"
              :fromConfig="fromConfig"
              :pageType="pageType"
              :classifyList="classifyList"
              :filedList="filedList"
            />
          </el-main>
        </el-container>
      </div>
    </transition>
    <!-- 右侧弹框按钮 -->
    <div class="icon-svg-dialog" v-show="!showDragBox">
      <div class="transform-class" @click="awakenDrag()">
        <svg-icon icon-class="icon-components" class="svg-color"></svg-icon>
        <span>{{ $t('messages.pageConfig_assembly') }}</span>
      </div>
    </div>
  </div>
</template>
<script setup>
import { cloneDeep } from 'lodash-es'
import componentListAsync from './leftComponentJson'
import * as dictionaryTheme from '@/api/dataConfig/dictionaryTheme'
import AttributeConfig from '@/views/dataConfig/generateFromConfig/components/attributeConfig'
import draggable from 'vuedraggable'
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { selectAllListAsync } from '@/api/codeOperate/index'
const defaultSetRightPanelData = {
  labelName: '',
  pageKey: '',
  dynamicCode: '',
}
// export default {
//   name: 'GenerateFromConfig',
const props = defineProps({
  pageFiledList: {
    type: Array,
    default: () => [],
  },
})
// components: {
//   draggable,
//   AttributeConfig,
// },
// data() {
//   return {
const showDragBox = ref(false)
const codeDialogVisible = ref(false)
const exhibitionList = ref([])
const formData = ref({})
const classifyList = ref([]) //站点模式可选择的数据模型
const componentList = ref([])
const componentType = ref('component') //组件类型
const ruleFromList = ref([])
const fromConfig = ref({
  labelWidth: 100, //from表单统一宽度
  // inline:false,//是否横向表单
  labelPosition: 'left', //标题位置
})
const setRightPanelData = ref({
  ...defaultSetRightPanelData,
}) //组件配置项
const memoryShowDragBox = ref('') //记录上次点击弹框内容
const frameWidth = ref('240px')
const base64Data = ref('')
const customPageData = ref([]) // 获取自定义页面数据
//   }
// },
const originalComponentList = computed(() => {
  return componentList.value.filter(
    (item) => item.componentType && item.componentType.includes(componentType.value),
  )
  // if (componentType.value == 'component') {
  //   return componentList.value.filter(
  //     (item) => item.componentType && item.componentType.includes(componentType.value),
  //   )
  // } else {
  //   return customPageData.value.map((el) => {
  //     return {
  //       ...cloneDeep(defaultComponentProperty),
  //       ...el,
  //       componentName: el.name,
  //     }
  //   })
  // }
})
const filedList = computed(() => {
  if (props.pageFiledList.length === 0) {
    return []
  } else {
    return JSON.parse(JSON.stringify(props.pageFiledList))
  }
})
const pageType = computed(() => {
  if (props.pageFiledList.length > 0) return 'pageFrom'
  return 'stationFrom'
})
const getCustomPageData = () => {
  selectAllListAsync().then((res) => {
    if (res.code == 200) {
      customPageData.value = res.data
    }
  })
}
onMounted(() => {
  // 获取自定义数据
  getCustomPageData()
  componentListAsync.then((res) => (componentList.value = res)) // 动态载入国际化后组件库
  if (pageType.value === 'stationFrom') {
    dictionaryTheme.listAll({ 'table.classify_id.LIKE': 5 }).then((res) => {
      classifyList.value = res.data
    })
  }
})
defineExpose({
  setComponentList,
  getReturnData,
  deleteContainer,
  handleContainerClick,
  cloneComponent,
})
function getElementField(val) {
  if (!val) return ''
  if (val.includes('extra.')) {
    const list = val.split('.')
    return list[1]
  }
  return val
}
//深克隆拖拽元素
function cloneComponent(element) {
  const data = cloneDeep(element)
  handleDefaultValue(data)
  exhibitionList.value.push(data)
}
function awakenDrag(dragBox) {
  codeDialogVisible.value = true
  showDragBox.value = dragBox || 'components'
  memoryShowDragBox.value = dragBox || 'components'
}
//更新处理页面组件逻辑
function addExhibition(e) {
  const data = cloneDeep(exhibitionList.value[e.newIndex])
  handleDefaultValue(data)
  exhibitionList.value[e.newIndex] = data
}
//如果是页面表单模式进行默认数据处理
function handleDefaultValue(data) {
  data.code = data.code + '-' + generateUniqueId()
  if (pageType.value === 'pageFrom') {
    data.filedSource = '数据模型'
    // data.span = ['container','custom'].includes(data.componentType) ? data.span : 9
  }
}
//关闭拖动框
function closeDarg() {
  showDragBox.value = false
}
//点击空白处清除选中
function clearSelected() {
  exhibitionList.value.forEach((item) => {
    item.click_check = 'click-false'
  })
  if (showDragBox.value == 'attributeConfig') {
    awakenDrag('components')
  }
}
//唤醒属性栏
async function handleItemClick(index) {
  exhibitionList.value.forEach((item, i) => {
    i === index ? (item.click_check = 'click-true') : (item.click_check = 'click-false')
  })
  setRightPanelData.value = exhibitionList.value[index]
  const cloneData = cloneDeep(exhibitionList.value)
  cloneData.forEach((element, i) => {
    element.code = `inFrom_${element.code}_${i + 1}`
    delete element.filedList
  })
  awakenDrag('attributeConfig')
}
//删除元素
function deleteItem(index) {
  if (exhibitionList.value[index].click_check == 'click-true') {
    setRightPanelData.value = {}
    awakenDrag(memoryShowDragBox.value)
  }
  exhibitionList.value.splice(index, 1)
}
//验证code是否重复
function mainRuleCode() {
  const list = exhibitionList.value.filter((item) => item.code === setRightPanelData.value.code)
  if (list.length > 0) {
    ElMessage.warning('code重复请重新填写')
    setRightPanelData.value.code = undefined
  }
}
//生成唯一码
function generateUniqueId() {
  // 使用Date.now()和Math.random()生成唯一码
  const timestamp = Date.now().toString()
  const randomNum = Math.random().toString(36).substring(2, 15)
  return `${timestamp}-${randomNum}`
}
//处理容器元素-------------------------------------------------

//容器元素删除后处理
function deleteContainer() {
  awakenDrag(memoryShowDragBox.value)
}
function handleContainerClick(item) {
  exhibitionList.value.forEach((item) => {
    item.click_check = 'click-false'
  })
  setRightPanelData.value = item
  awakenDrag('attributeConfig')
}
//引用组件数据处理逻辑-------------------------------------------------

//获取想要返回的数据格式
function getReturnData() {
  const returnList = cloneDeep(exhibitionList.value)
  returnList.forEach((element) => {
    if (element.filedList) delete element.filedList
  })
  const fromData = {
    ...fromConfig.value,
    componentList: returnList,
  }
  return fromData
}
function setComponentList(fromData) {
  if (fromData && fromData.componentList.length > 0)
    exhibitionList.value = cloneDeep(fromData.componentList)
  fromConfig.value.labelPosition = fromData.labelPosition
  console.log(exhibitionList.value)
}
//   },
// }
</script>
<style scoped lang="scss">
.generate_from_config {
  position: relative;
  height: 100%;
  background: #ffffff;
  :deep(.el-form-item) {
    margin-right: 0px;
  }
  // .custom{
  //   width: 100%;
  //   ::v-deep .el-form-item__content{
  //     width: 100%;
  //   }
  // }
  .middle {
    float: left;
    width: 100%;
    height: 100%;
    .empty-info {
      position: absolute;
      top: 40%;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 18px;
      color: #ccb1ea;
      letter-spacing: 4px;
    }
  }
  .components-body {
    display: flex;
    flex-wrap: wrap;
    align-content: space-around;
    justify-content: center;
    line-height: 12px;
    border: 1px solid sandybrown;
    height: 60px;
    width: 100%;
    font-size: 12px;
    cursor: pointer;
    border: 1px dashed #f6f7ff;
    border-radius: 3px;
    .svg-icon {
      display: block;
      width: 100%;
      height: 24px;
    }
  }
  .components-item {
    height: min-content;
    display: flex;
    position: relative;
    line-height: 30px;
    background: #f4f9fdf0;
    border-radius: 4px;
    border: 1px solid #ffffff;
    .component_delete {
      display: none;
      position: absolute;
      top: -3px;
      right: -3px;
      z-index: 2000;
    }
    :deep(.el-form-item__label) {
      text-indent: 1em;
    }
    :deep(.el-form-item__content) {
      flex: 1;
    }
  }
  .components-item:hover {
    border: 1px solid #1890ff;
  }
  .components-item:hover .component_delete {
    display: inline;
    color: red;
  }
  #click-true {
    background: rgba(24, 144, 255, 0.1);
    border: 1px solid #1890ff;
  }
  #click-false {
    background: #ffffff;
  }
  .components-draggable {
    height: 100%;
    min-height: 500px;
    padding: 12px;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
  }
  .icon-svg-dialog {
    position: absolute;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    flex-direction: column;
    align-items: flex-end;
    right: 0px;
    top: 200px;
    div {
      display: flex;
      float: right;
      padding: 5px;
      background: #7d64da;
      box-shadow: 0px 1px 5px 0px rgba(125, 100, 218, 0.5);
      justify-content: center;
      align-items: center;
      cursor: pointer;
      color: #ffffff;
      font-size: 14px;
      border-radius: 4px 0px 0px 4px;
      span {
        margin-left: 4px;
      }
    }
  }
  .components-right {
    float: left;
    width: 97px;
    height: 62px;
    background: #ffffff;
    border-radius: 4px;
    border: 1px solid #dcdfe6;
    margin: 2.5px;
    transition:
      transform 0ms,
      -webkit-transform 0ms !important;
  }
  .components-right:hover {
    border: 1px solid #1890ff;
    color: #1890ff;
    .svg-color {
      color: #1890ff;
    }
  }
  .suspension-frame {
    background: #ffffff;
    position: fixed;
    right: 60px;
    z-index: 9000;
    top: 120px;
    box-shadow: 0px 1px 5px 0px rgba(0, 0, 0, 0.15);
    border-radius: 4px;
    border: 1px solid #dcdfe6;
    .suspension-header {
      padding: 0 10px;
      background: #f6f8fc;
      font-weight: bold;
      border-radius: 4px 4px 0px 0px;
      border-bottom: 1px solid #dcdfe6;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .svg-icon {
        color: #1890ff;
      }
      .svg-class {
        color: #1890ff;
      }
      .colse {
        cursor: pointer;
        font-size: 20px;
        margin-top: 5px;
      }
    }
  }
}
</style>
