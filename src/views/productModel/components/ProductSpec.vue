<template>
  <el-dialog v-model="dialogVisible" :title="`${t('messages.ProductSpecificationParam_i18')}【${row.productCode}】`">
    <el-form :inline="true" label-width="auto">
      <el-form-item :label="item.name" v-for="item in propertieValueItemList" :key="item.id">
        <el-input :value="row?.extra?.property?.[item.code]" readonly />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'
import * as currencyApi from '@/api/currencyApi'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const row = ref<any>({})
const dialogVisible = ref(false)
const propertieValueItemList = ref([])
const materialInfo = ref([])

defineExpose({
  dialogVisible,
  row,
})

function closeDialog() {
  dialogVisible.value = false
}

const fetchData = async () => {
  let resMaterial = await currencyApi.currencyPost(
    'GeneralController/selectList?pageKey=df720eaf',
    {
      pageKey: 'df720eaf',
      'type.EQ': 'product',
    }
  )
  propertieValueItemList.value = []
  materialInfo.value = resMaterial.data
  const data = materialInfo.value.find((item) => item.materialNo === row.value.materialNo)
  if(!data)return
  currencyApi
    .currencyPost(`GeneralController/selectList?pageKey=dbf7faa0`, {
      pageKey: 'dbf7faa0',
      'relId.IN': [data.classifyId, data.id],
      'enable.EQ': 1,
      'pageType.EQ': 1,
    })
    .then((res) => {
      propertieValueItemList.value = res.data
    })
}

watch(
  () => dialogVisible.value,
  (val) => {
    if (val) {
      fetchData()
    }
  }
)
</script>

<style lang="less" scoped>
.el-upload__text {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}

.el-upload__tip {
  text-align: center;
  margin-top: 10px;
}
</style>
