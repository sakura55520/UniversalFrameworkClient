<template>
  <div>
    <el-dialog
      v-model="selfDialogVisible"
      title="Process Virtual Parameter"
      width="1000"
      :before-close="closeDialog"
    >
      <div class="container">
        <div class="formContain">
          <el-form
            ref="ruleFormRef"
            style="max-width: 600px"
            :model="formData"
            :rules="rules"
            label-width="auto"
          >
            <el-form-item label="变量ID" prop="variableId">
              <el-input v-model="formData.variableId" class="inputStyle" />
            </el-form-item>
            <el-form-item label="参数" prop="parameterName">
              <el-input v-model="formData.parameterName" class="inputStyle" />
            </el-form-item>
            <el-form-item label="参数类型" prop="parameterTypeId">
              <el-select
                v-model="formData.parameterTypeId"
                placeholder="参数类型"
                class="inputStyle"
              >
                <el-option
                  v-for="item in paramType"
                  :key="item.id"
                  :label="item.description"
                  :value="item.id"
                />
                <!-- :value="item.name" -->
              </el-select>
            </el-form-item>
            <el-form-item label="脚本" prop="codeKey">
              <el-select
                v-model="formData.codeKey"
                placeholder="脚本"
                class="inputStyle"
                filterable
              >
                <el-option
                  v-for="item in DCPlanMesToSpcListExecutors"
                  :key="item.versionKey"
                  :label="item.versionKey"
                  :value="item.versionKey"
                />
                <!-- :value="item.name" -->
              </el-select>
            </el-form-item>
            <el-form-item label="参数业务类型" prop="paramConfigType">
              <el-select
                v-model="formData.paramConfigType"
                placeholder="参数类型"
                class="inputStyle"
              >
                <el-option key="process" value="process" />
                <el-option key="measure" value="measure" />
                <!-- :value="item.name" -->
              </el-select>
            </el-form-item>
            <el-form-item label="描述" prop="description">
              <el-input v-model="formData.description" class="inputStyle" />
            </el-form-item>
            <el-form-item label="单位" prop="unit">
              <el-input v-model="formData.unit" class="inputStyle" />
            </el-form-item>
            <el-form-item label="小数点位数" prop="decimalPlaces">
              <el-input v-model="formData.decimalPlaces" class="inputStyle" />
            </el-form-item>
            <el-form-item label="数据类型" prop="dataTypeId">
              <el-select
                v-model="formData.dataTypeId"
                placeholder="数据类型"
                class="inputStyle"
              >
                <el-option
                  v-for="item in dataType"
                  :key="item.id"
                  :label="item.description"
                  :value="item.id"
                />
                <!-- :value="item.name" -->
              </el-select>
            </el-form-item>
            <!--            <el-form-item label="展示" prop="showFlag">-->
            <!--              <el-select v-model="formData.showFlag" placeholder="展示" class="inputStyle">-->
            <!--                <el-option-->
            <!--                  v-for="item in showFlagItemMap"-->
            <!--                  :key="item.id"-->
            <!--                  :label="item.name"-->
            <!--                  :value="item.value"-->
            <!--                />-->
            <!--              </el-select>-->
            <!--            </el-form-item>-->
          </el-form>
        </div>
        <div class="treeContainer">
          <CurrencyTreeComponent
            ref="currencyTreeRef"
            v-model:selectIds="selectIds"
            v-model:selectNodes="selectNodes"
            style="width: 260px; margin-right: 10px"
            :checkStrictly="false"
            :showCheckbox="true"
            :defaultProps="defaultProps"
            :needReShowDatas="needReShowDatas"
          />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">取 消</el-button>
          <el-button type="primary" @click="submitData(ruleFormRef)">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as Api from '../../api/service' // import CurrencyTreeComponent from '../../components/newTreeComponent.vue'
import CurrencyTreeComponent from '@/components/SpcTree/newTreeComponent.vue'

const props = defineProps({
  dialogVisible: {
    type: Boolean,
    required: true,
  },
  dataType: {
    type: Array,
    required: true,
  },
  paramType: {
    type: Array,
    required: true,
  },
  showFlagItemMap: {
    type: Array,
    required: true,
  },
  sourceData: {
    type: Object,
    required: true,
  },
  DCPlanMesToSpcListExecutors: {
    type: Array,
    required: true,
  },
})
const formData = ref({})
const ruleFormRef = ref()
const selectIds = ref([])
const selectNodes = ref([])
const needReShowDatas = ref([])
const rules = ref({
  name: [{ required: true, message: '必填项', trigger: 'blur' }],
  variableId: [{ required: true, message: '必填项', trigger: 'blur' }],
  paramConfigType: [{ required: true, message: '必填项', trigger: 'blur' }],
  parameterName: [{ required: true, message: '必填项', trigger: 'blur' }],
  parameterTypeId: [{ required: true, message: '必填项', trigger: 'change' }],
  dataTypeId: [{ required: true, message: '必填项', trigger: 'change' }],
  // showFlag: [{ required: true, message: '必填项', trigger: 'change' }],
  codeKey: [{ required: true, message: '必填项', trigger: 'change' }],
})
const defaultProps = {
  children: 'children',
  label: 'classifyName',
  // disabled: (data, node) => {
  //   return data.bizName !== 'chamber'
  // },
}
watch(
  () => props.dialogVisible,
  () => {
    if (props.sourceData.id) {
      formData.value = props.sourceData
      // 回显树
      needReShowDatas.value = props.sourceData.eqpList.map((el) => `chamber-${el.moduleId}`)
    } else {
      formData.value = {
        dataTypeId: 4
      }
      needReShowDatas.value = []
    }
  },
)
const emit = defineEmits(['update:dialogVisible', 'searchTopData'])
const selfDialogVisible = computed({
  get() {
    return props.dialogVisible
  },
  set(visible) {
    emit('update:dialogVisible', visible)
  },
})
const submitData = async (ruleFormRef) => {
  if (!ruleFormRef) return
  await ruleFormRef.validate((valid, fields) => {
    if (valid) {
      const eqpList = selectNodes.value
        .filter((el) => el.bizName == 'chamber')
        .map((el) => {
          return {
            eqpId: el.parentId,
            eqpName: el.parentClassifyName,
            moduleId: el.id,
            moduleName: el.classifyName,
          }
        })
      const requestData = {}
      Object.assign(requestData, formData.value, { eqpList })
      if (formData.value && formData.value.id) {
        Api.updateParam(requestData).then((res) => {
          if (res.code == 200) {
            ElMessage.success('更新成功')
            closeDialog()
          }
        })
      } else {
        Api.createParam(requestData).then((res) => {
          if (res.code == 200) {
            ElMessage.success('新增成功')
            closeDialog()
          }
        })
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}
const closeDialog = () => {
  formData.value = {}
  selfDialogVisible.value = false
  emit('searchTopData')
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
