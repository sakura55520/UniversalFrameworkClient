<template>
    <el-dialog
      v-model="dialogVisible"
      :title="title"
      width="800"
      :before-close="closeDialog"
    >
    <div class="paramsContent">
      <div class="confContain">
        <div v-for="(item, index) in confList" :key="index" class="itemContain">
          <div class="itemTitle">
            {{formatecontentType(item)}}
            <el-tag type="primary" @click="showDetailConf(item)">
              {{t('messages.DetailedConfig_i18')}}
            </el-tag>
          </div>
          <!-- <div class="itemDesc">提交失败时自动重试</div> -->
        </div>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="submitData">{{t('messages.common_confirm')}}</el-button>
      </div>
    </template>
  </el-dialog>
  <DetailInfoConf
    v-model="detailInfoVisible"
    :detailAllInfo="sourceAllConfInfo"
    :currentSelectedInfoId="currentSelectedInfoId"
    :selectedIds="selectedIds"
    :contentTypeMap="contentTypeMap"
    :operationTypeMap="operationTypeMap"
    @giveSelectedIds="giveSelectedIds"
  />
</template>

<script lang="ts" setup>
import { watch, ref, computed, onMounted } from 'vue'
import * as currencyApi from '@/api/currencyApi'
import DetailInfoConf from './DetailInfoConf.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const confList = ref([])
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: true
  },
  contentIds: {
    type: Array,
    default: () => []
  },
  sourceData: {
    type: Object,
    default: () => {}
  },
  contentTypeMap: {
    type: Object,
    default: () => {}
  },
  operationTypeMap: {
    type: Object,
    default: () => {}
  },
})
const emit = defineEmits(['update:modelValue', 'updateContentIds'])
const title = computed(() => {
  return t('messages.ReportContentConfig_i18')
})
const detailInfoVisible = ref(false)
const allConfInfo = ref([])
const sourceAllConfInfo = ref([])
const detailAllInfo = ref([])
const selectedIds = ref([])
const currentSelectedInfoId = ref(-1)
const dialogVisible = computed({
  get(){
    return props.modelValue
  },
  set(val) {
    emit('update:modelValue', val)
  }
})
watch(
  () => props.modelValue,
  (newVal) => {
    console.log('newVal', newVal)
    if (newVal) {
      sourceAllConfInfo.value = JSON.parse(JSON.stringify(allConfInfo.value))
      formatterSelected()
    }
  }
)
onMounted(() => {
  getInnerContextConf()
})
const formatecontentType = (val) => {
  const temp = props.contentTypeMap.find(item => item.value == val)
  return temp ? temp.label : ''
}
const formateoperationType= (val) => {
  const temp = props.operationTypeMap.find(item => item.value == val)
  return temp ? temp.label : ''
}
const giveSelectedIds = (val) => {
  selectedIds.value = val
}
const formatterSelected = () => {
  confList.value = [...new Set(allConfInfo.value.map(item => item.contentType))]
  selectedIds.value = props.contentIds
  console.log('selectedIds', selectedIds.value)
  // props.contentIds.forEach(id => {
  //   const findIndex = allConfInfo.value.findIndex(item => item.id === id)
  //   if (findIndex !== -1) {
  //     allConfInfo.value[findIndex].selected = true
  //   }
  // })
}
const getInnerContextConf = () => {
  currencyApi.currencyPost('/GeneralController/selectList?pageKey=158a9c88', {}).then(res => {
    if (res.code === 200) {
      sourceAllConfInfo.value = res.data
      allConfInfo.value = res.data
    }
  })
}
const showDetailConf = (val) => {
  currentSelectedInfoId.value = val
  detailInfoVisible.value = true
}
const closeDialog = () => {
  dialogVisible.value = false
}
const submitData = () => {
  emit('updateContentIds', selectedIds.value)
  closeDialog()
}
</script>

<style lang="less" scoped>
.paramsContent{
  .confContain {
    padding: 16px;
    display: flex;
  }
}
.itemContain {
  height: 100px;
  border: 1px solid #ccc;
  border-radius: 5px;
  padding: 10px;
  width: 360px;
  margin:0 10px 10px 0;
  .itemTitle {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 10px;
  }
  .itemDesc {
    font-size: 14px;
    color: #666;
  }

}
</style>
