<template>
  <div>
    <el-dialog v-model="selfDialogVisible" title="Detail" width="600" :before-close="closeDialog">
      <CurrencyTreeComponent
        ref="currencyTreeRef"
        v-model:selectIds="selectIds"
        v-model:selectNodes="selectNodes"
        style="width: 260px; margin-right: 10px"
        :checkStrictly="false"
        :showCheckbox="true"
        :defaultProps="defaultProps"
        :needReShowDatas="props.sourceData"
      />
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">{{t('messages.current_close')}}</el-button>
          <!-- <el-button type="primary" @click="submitData">确 定</el-button> -->
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, defineComponent, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
// import CurrencyTreeComponent from '../../components/newTreeComponent.vue'
import CurrencyTreeComponent from '@/components/SpcTree/newTreeComponent.vue'
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    required: true,
  },
  sourceData: {
    type: Array,
    required: true,
  },
})
const emit = defineEmits(['update:dialogVisible'])
const selectIds = ref([])
const selectNodes = ref([])
const defaultProps = {
  children: 'children',
  label: 'classifyName',
  // disabled: (data, node) => {
  //   return data.bizName !== 'chamber'
  // },
}
const selfDialogVisible = computed({
  get() {
    return props.dialogVisible
  },
  set(visible) {
    emit('update:dialogVisible', visible)
  },
})
const closeDialog = () => {
  selfDialogVisible.value = false
}
</script>

<style lang="less" scoped>
.container {
  display: flex;
  justify-content: space-around;
  .treeContainer {
  }
  .formContain {
  }
}
.inputStyle {
  width: 200px;
}
</style>
