<template>
  <!-- tag标签 -->
  <div class="tagContain" @click="showDialog">
    <template v-if="tableData && tableData.length > 0">
      <el-tag
        v-for="(item, index) in tableData.slice(0, 2)"
        :key="index"
        :disable-transitions="false"
      >
        <span>{{ item.paramName }}</span>
      </el-tag>
    </template>
    <template v-else>
      <el-tag>+ {{t('messages.current_create')}}</el-tag>
    </template>
    <el-tag v-show="tableData && tableData.length > 2">...</el-tag>
  </div>
  <el-dialog v-model="dialogVisible" :title="t('messages.ConfigureSPCcontrol_i18')" width="1000" :before-close="handleClose">
    <el-table
      ref="multipleTableRef"
      :data="paramList"
      style="width: 100%"
      height="600px"
      border
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column :label="t('messages.modelConfig$ProcessData$cc_semi_mvp$process_data$param_name')" prop="paramName" />
      <el-table-column :label="t('messages.SamplingRule_i18')" prop="samplingRule" >
        <template #default="scope">
          <el-select v-model="scope.row.samplingRule" style="width: 100%">
            <el-option v-for="item in paramRuleMap" :key="item.id" :label="item.name" :value="item.value" />
          </el-select>
        </template>
      </el-table-column>
    </el-table>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleConfirm()">{{
          t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { computed, ref, nextTick, watch } from 'vue'
import { ElMessageBox } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  originalParamList: Array<any>,
  paramRuleMap: Array<any>,
    dialogStatus:{
    type:String
  },
})
const emit = defineEmits(['update:modelValue'])

const multipleTableRef = ref<any>()
const multipleSelection = ref([])
const paramList = ref([])
const dialogVisible = ref(false)

const tableData = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
  },
})
const showDialog = () => {
  dialogVisible.value = true
  nextTick(() => {
    paramList.value.forEach((item, index) => {
      let param = tableData.value.find((ele) => item.paramModelId === ele.paramModelId)
      if (param) {
        const newParam = {
          ...param,
          paramName:item.paramName,
        }
        paramList.value[index] = cloneDeep(newParam)
        multipleTableRef.value!.toggleRowSelection(paramList.value[index], true)
      } else {
        multipleTableRef.value!.toggleRowSelection(paramList.value[index], false)
      }
    })
    multipleSelection.value = cloneDeep(tableData.value)
  })
}
const handleClose = (done: () => void) => {
  ElMessageBox.confirm(t('messages.sys_$confirm_close_title'))
    .then(() => {
      done()
    })
    .catch(() => {
      // catch error
    })
}

const handleConfirm = () => {
  tableData.value = paramList.value.filter((item) =>
    multipleSelection.value.some((ele) => item.paramModelId === ele.paramModelId)
  )
  dialogVisible.value = false
}

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

watch(
  () => props.originalParamList,
  (newValue) => {
    paramList.value = (newValue || []).map((item) => ({
      paramModelId:item.paramModelId,
      paramName: item.paramName,
      input: null,
    }))
  },
  { deep: true, immediate: true }
)

watch(
  multipleSelection,
  (newValue) => {
    paramList.value.forEach((item, index) => {
      let param = newValue.find((ele) => item.paramModelId === ele.paramModelId)
      paramList.value[index].input = param ? true : false
    })
  },
  { deep: true, immediate: true }
)
</script>

<style lang="less" scoped>
.tagContain {
  display: flex;
  max-width: 80;
}
</style>
