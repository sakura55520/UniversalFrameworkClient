<template>
  <div>
    <el-dialog
      :title="dialogState"
      :modelValue="dialogVisible"
      :before-close="handleClose"
      top="5vh"
      width="1200px"
    >
      <div class="dialogBody">
        <el-form
          ref="dialogForm"
          :model="dialogForm"
          :rules="rules"
          class="demo-form-inline"
          label-width="100px"
        >
          <div class="title-bar">{{$t('messages.basicInfo')}}</div>
          <el-form-item :label="$t('messages.dataModelConfig_modelName')" prop="name">
            <el-input
              v-trim
              v-model="dialogForm.name"
              clearable
              style="width: 300px"
            />
          </el-form-item>

          <el-form-item :label="$t('messages.LinkedDevice_i18')" prop="eqpBoList">
            <el-tree-select
              v-model="dialogForm.eqpBoList"
              :data="treeData"
              multiple
              default-expand-all
              show-checkbox
              filterable
              style="width: 500px"
            />
          </el-form-item>
          <el-form-item :label="$t('messages.current_description')" prop="description">
            <el-input
              type="textarea"
              v-trim
              v-model="dialogForm.description"
              clearable
              style="width: 500px"
            />
          </el-form-item>

          <div class="title-bar">{{$t('messages.AccessoryLifeConfiguration_i18')}}</div>
          <el-button v-if="dialogState !== '查看'" style="margin-bottom: 10px" type="primary" @click="handleAddMaterial">
            <el-icon><Plus /></el-icon>{{$t('messages.AddAuxiliaryMaterialConfig_i18')}}
          </el-button>
          <el-form-item label="" label-width="0px" prop="materialBoList">
            <el-table :data="dialogForm.materialBoList">
              <el-table-column :label="$t('messages.AccessoryName_i18')" min-width="200px">
                <template #default="scope">
                  <el-form-item
                    label=""
                    label-width="0px"
                    :prop="'materialBoList.' + scope.$index + '.materialCode'"
                    :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
                  >
                    <div style="display: flex; align-items: center">
                      <el-input v-model="scope.row.materialCode" readonly :placeholder="$t('messages.PleaseSelectAuxiliaryMaterials_i18')">
                      </el-input>
                      <el-button v-if="dialogState !== '查看'" type="primary" @click="handleSelectMaterial(scope.$index)"
                        >{{$t('messages.SelectMaterial_i18')}}</el-button
                      >
                    </div>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.calculationMethod_i18')" width="200px">
                <template #default="scope">
                  <el-form-item
                    label=""
                    label-width="0px"
                    :prop="'materialBoList.' + scope.$index + '.lifeType'"
                    :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
                  >
                    <el-select
                      v-model="scope.row.lifeType"
                      clearable
                      @change="(val) => handleLifeTypeChange(val, scope.$index)"
                    >
                      <el-option
                        v-for="(item, index) in lifeTypeList"
                        :key="index"
                        :label="item.label"
                        :value="Number(item.value)"
                      />
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.RatedLifespanValue_I18')" min-width="200px">
                <template #default="scope">
                  <el-form-item
                    label=""
                    label-width="0px"
                    :prop="'materialBoList.' + scope.$index + '.ratedLife'"
                    :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
                  >
                    <el-input
                      type="number"
                      v-model="scope.row.ratedLife">
                      <template #append> {{ scope.row.lifeUnit || $t('messages.unit') }} </template>
                    </el-input>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column :label="$t('messages.WarningLifespanValue_i18')" min-width="200px">
                <template #default="scope">
                  <el-form-item
                    label=""
                    label-width="0px"
                    :prop="'materialBoList.' + scope.$index + '.warnLife'"
                    :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
                  >
                    <el-input
                      type="number"
                      v-model="scope.row.warnLife"
                    >
                      <template #append> {{ scope.row.lifeUnit || $t('messages.unit') }} </template>
                    </el-input>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column fixed="right" :label="$t('messages.current__operate')" min-width="100">
                <template #default="scope">
                  <el-button
                    v-if="dialogState !== '查看'"
                    link
                    type="danger"
                    size="small"
                    @click.prevent="handleDeleteMaterial(scope.$index)"
                  >
                    {{$t('messages.delete')}}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.current_close')}}</el-button>
          <el-button v-if="dialogState !== '查看'" type="primary" @click="submitData"
            >{{$t('messages.current_confirm')}}</el-button
          >
        </span>
      </template>
    </el-dialog>
    <SelectedProducts
      v-if="selectedProductsDialogVisible"
      :dialog-visible="selectedProductsDialogVisible"
      @closePage="() => (selectedProductsDialogVisible = false)"
      @choseSelectedProducts="choseSelectedProducts"
      :isTreeShow="false"
      :getDataApi="getMaterialType"
      :type="'辅料'"
    />
    <!--选择设备-->
    <SelectDeviceList
      :device-id="deviceId"
      v-model:visible="dialogDeviceVisible"
      @has-confirm="hasSelectDeviceListConfirm"
    />
  </div>
</template>

<script>
import SelectedProducts from '@/components/selectedProducts/index'
import SelectDeviceList from '@/views/factory/components/SelectDeviceList'
import * as Api from '@/api/hotSite/auxiliaryMaterialLifeModel'
import * as PmsApi from '@/api/pms'
import { getSelecteDatas } from '@/utils/select'
import { isEmpty } from 'lodash-es'

export default {
  components: {
    SelectedProducts,
    SelectDeviceList,
  },
  props: {
    dialogVisible: {
      type: Boolean,
      required: true,
    },
    // 修改父组件数据
    changeParentData: {
      type: Function,
      required: true,
    },
    dialogState: {
      type: String,
      require: true,
      default: '新建',
    },
    dialogForm: {
      type: Object,
      require: true,
      default: () => {},
    },
    getList: {
      type: Function,
      required: true,
    },
    // 物料状态
    accessoryStatusMap: {
      type: Array,
      required: true,
    },
    // 使用状态
    useStatusMap: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      selectedProductsDialogVisible: false,
      dialogDeviceVisible: false,
      deviceId: null,
      rules: {
        name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        eqpBoList: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        description: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        materialBoList: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      },
      deviceList: [],
      lifeTypeList: [],
      selectIndex: null,
      treeData: [],
    }
  },
  created() {
    getSelecteDatas('accyLifeType', this.lifeTypeList)
    this.getDevices()
  },
  methods: {
    hasSelectDeviceListConfirm(checkedDeviceId, checkedDeviceCode) {
      console.log(checkedDeviceId, checkedDeviceCode, 'checkedDeviceId, checkedDeviceCode')
      this.deviceId = checkedDeviceId
      this.dialogForm.eqpBoList = checkedDeviceCode
    },
    getMaterialType(params) {
      return Api.getMaterialType(params)
    },
    submitData() {
      this.$refs.dialogForm.validate((val) => {
        if (val) {
          this.dialogForm.eqpBoList = this.dialogForm.eqpBoList.map((item) => {
            const matched = this.deviceList.find((device) => device.id === item)
            return {
              equipmentCode: matched.eqpNumber,
              equipmentId: matched.id,
            }
          })
          //校验表单
          if (this.dialogState === '新建' || this.dialogState === '新建（复制）') {
            Api.create(this.dialogForm).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'))
              this.handleClose()
              this.getList()
            })
            return
          }

          if (this.dialogState === '修改') {
            Api.update(this.dialogForm).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_save'))
              this.handleClose()
            })
            return
          }
        }
      })
    },
    // 选择模型回调
    choseSelectedProducts(val) {
      this.dialogForm.materialBoList[this.selectIndex] = {
        ...this.dialogForm.materialBoList[this.selectIndex],
        materialId: val.materialId,
        materialType: val.materialType,
        materialName: val.materialName,
        materialCode: val.materialNo,
        materialVersion: val.materialVersion,
        materialSpec: val.materialSpec,
        materialUnit: val.materialUnitName,
      }
    },
    // 设置已使用寿命回调
    setRemainingLife() {
      if (!this.dialogForm.useLife) return
      let newForm = {
        ...this.dialogForm,
        remainingLife: this.dialogForm.useLife - (this.dialogForm.usefulLife || 0),
      }
      this.changeParentData('addDialogForm', newForm)
    },
    handleClose() {
      this.changeParentData('addDialogVisible', false)
    },
    handleAddMaterial() {
      if (!this.dialogForm.materialBoList) this.dialogForm.materialBoList = []
      this.dialogForm.materialBoList.push({
        materialId: null,
        materialType: null,
        materialName: null,
        materialCode: null,
        materialVersion: null,
        materialSpec: null,
        materialUnit: null,
        ratedLife: null,
        lifeUnit: null,
        warnLife: null,
        lifeType: null,
      })
    },
    handleDeleteMaterial(index) {
      this.dialogForm.materialBoList.splice(index, 1)
    },
    async handleMaterialCodeChange(code, index) {},
    async getDevices() {
      await PmsApi.getEqpTree().then((res) => {
        const newTree = []
        this.handleTree(res.data, newTree)
        this.treeData = newTree
      })
      PmsApi.getDevices({ pageNo: 1, pageSize: 10000 }).then((res) => {
        this.deviceList = res.data.list || []
      })
    },
    handleTree(treeData, newTree) {
      treeData.forEach((item) => {
        if (item.hide || item.levelName === 'chamber') return
        let value = item.levelName == 'eqp' ? item.id : item.levelName + '_' + item.id
        let node = {
          ...item,
          label: item.name,
          value,
          children: [],
        }

        if (!isEmpty(item.childrenTrees)) this.handleTree(item.childrenTrees, node.children)

        newTree.push(node)
      })
    },
    handleLifeTypeChange(val, index) {
      const matched = this.lifeTypeList.find((item) => item.value == val)
      this.dialogForm.materialBoList[index].lifeUnit = matched?.extendValue
    },
    handleSelectMaterial(index) {
      this.selectIndex = index
      this.selectedProductsDialogVisible = true
    },
  },
}
</script>

<style scoped lang="less">
.dialogBody {
  width: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 50%;
}

.materialBoList-container {
  width: 100%;
  padding: 10px;
  border: 1px dashed #ccc;

  .materialBoList-line {
    display: flex;
    gap: 5px;
    justify-content: space-between;
    align-items: flex-start;
  }
}

.add-btn {
  text-align: center;
}
</style>
