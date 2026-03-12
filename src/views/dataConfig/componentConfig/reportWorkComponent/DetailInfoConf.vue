<template>
    <el-dialog
      v-model="dialogVisible"
      :title="title"
      width="800"
      :before-close="closeDialog"
    >
    <div class="paramsContent">
      <div class="confContain">
        <el-checkbox-group v-model="checkedList">
          <span v-for="(item, index) in detailAllInfo" :key="index">
            <el-checkbox v-if="item.contentType === props.currentSelectedInfoId" :value="item.id" class="itemContain">
              <div class="itemTitle" style="color:#606266;">{{formateoperationType(item.operationType)}}</div>
              <!-- <div class="itemDesc">提交失败时自动重试</div> -->
            </el-checkbox>
          </span>
        </el-checkbox-group>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="submitData">{{t('messages.common_confirm')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: true
  },
  detailAllInfo: {
    type: Array,
    default: () => []
  },
  currentSelectedInfoId: {
    type: Number,
    default: 0
  },
  contentTypeMap: {
    type: Array,
    default: () => []
  },
  operationTypeMap: {
    type: Array,
    default: () => []
  },
  selectedIds: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits(['update:modelValue', 'giveSelectedIds'])
const title = computed(() => {
  return '配置'
})
const checkedList = ref([])
const dialogVisible = computed({
  get(){
    return props.modelValue
  },
  set(val) {
    emit('update:modelValue', val)
  }
})
watch(() => props.modelValue, (val) => {
    if(val) {
        nextTick(() => {
          checkedList.value = props.selectedIds
      })
    }
  },
  { deep: true }
)
const formatecontentType = (val) => {
  const temp = props.contentTypeMap.find(item => item.value == val)
  return temp ? temp.label : ''
}
const formateoperationType= (val) => {
  const temp = props.operationTypeMap.find(item => item.value == val)
  return temp ? temp.label : ''
}
const closeDialog = () => {
  checkedList.value = []
  dialogVisible.value = false
}
const submitData = () => {
  emit('giveSelectedIds', checkedList.value)
  closeDialog()
}
</script>

<style lang="less" scoped>
.paramsContent{
  .confContain {
    padding: 16px;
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
