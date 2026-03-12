<template>
  <div>
    <el-dialog
      class="dialog"
      :title="$t(`messages.craft_weightMatchingPlan_status_${dialogType}`)"
      v-model="dialogVisible"
      top="0vh"
      width="800px"
      :before-close="() => handle('cancle')"
    >
      <el-form
        :style="dialogType == 'detail' ? 'pointer-events: none' : ''"
        ref="form"
        :model="subform"
        class="form"
        label-position="top"
      >
        <el-row>
          <el-col :span="24">
            <el-form-item
              :label="$t('messages.inventoryTransactions_transactionType')"
              style="width: 100%"
            >
              <el-select
                v-model="subform.billType"
                :placeholder="$t('messages.sys_placeholder_input')"
                @change="onBillTypeChange"
                style="width: 760px"
              >
                <el-option
                  v-for="(item, index) in billType"
                  :key="index"
                  :label="item.name"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item
              :label="$t('messages.inventoryTransactions_autoApprove')"
              style="width: 100%"
              label-position="left"
            >
              <el-switch v-model="subform.autoApprove"> </el-switch>
            </el-form-item>
          </el-col>
          <!-- Materials 列表 -->
          <el-col :span="24" style="display: flex; flex-direction: column">
            <div class="materials_tool">
              <span class="materials_tool_text">{{
                $t('messages.inventoryTransactions_materials')
              }}</span>
              <el-button type="primary" size="mini" @click="handle('add')">
                <el-icon>
                  <Plus />
                </el-icon>
                {{ $t('messages.inventoryTransactions_addMaterial') }}</el-button
              >
            </div>
            <div
              class="materials_list el-row"
              v-for="(item, index) in subform.detailBOList"
              :key="index"
            >
              <el-button
                class="deleteItemBut"
                type="danger"
                size="mini"
                circle
                @click="handle('delete', index)"
              >
                <el-icon>
                  <Delete />
                </el-icon>
              </el-button>
              <template v-if="subform.billType === 'GRN'">
                <el-col :span="12">
                  <el-form-item
                    :label="$t('messages.inventoryTransactions_materialName')"
                    style="width: 100%"
                  >
                    <!-- materialType -->
                    <div style="display: flex; width: 360px">
                      <el-select
                        style="width: 360px"
                        :disabled="true"
                        v-model="item.materialId"
                        filterable
                        reserve-keyword
                        :placeholder="$t('messages.sys_placeholder_select')"
                      >
                        <el-option
                          v-for="item in materiaMap"
                          :key="item.id"
                          :label="item.materialName"
                          :value="item.id"
                        />
                      </el-select>
                      <el-button size="mini" type="primary" @click="handleSelectMaterial(index)">{{
                        $t('messages.sys_button_Select')
                      }}</el-button>
                    </div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item
                    :label="$t('messages.inventoryTransactions_locationName')"
                    :prop="'detailBOList.' + index + '.locationId'"
                    :rules="[
                      {
                        required: true,
                        message: $t('messages.sys_placeholder_select'),
                        trigger: 'change',
                      },
                    ]"
                    style="width: 100%"
                  >
                    <!-- Location -->
                    <div style="display: flex; width: 360px">
                      <el-select
                        style="width: 360px"
                        :disabled="true"
                        v-model="item.locationId"
                        filterable
                        reserve-keyword
                        :placeholder="$t('messages.sys_placeholder_select')"
                      >
                        <el-option
                          v-for="item in locationMap"
                          :key="item.id"
                          :label="item.locationName"
                          :value="item.id"
                        />
                      </el-select>
                      <el-button size="mini" type="primary" @click="handleSelectLocation(index)">{{
                        $t('messages.sys_button_Select')
                      }}</el-button>
                    </div>
                  </el-form-item>
                </el-col>
              </template>

              <template v-if="subform.billType === 'SO'">
                <el-col :span="12">
                  <el-form-item
                    :label="$t('messages.inventoryTransactions_materialName')"
                    style="width: 100%"
                  >
                    <!-- materialType -->
                    <div style="display: flex; width: 360px">
                      <el-select
                        style="width: 360px"
                        :disabled="true"
                        v-model="item.materialId"
                        filterable
                        reserve-keyword
                        :placeholder="$t('messages.sys_placeholder_select')"
                      >
                        <el-option
                          v-for="item in materiaMap2"
                          :key="item.materialId"
                          :label="item.materialName"
                          :value="item.materialId"
                        />
                      </el-select>
                      <el-button size="mini" type="primary" @click="handleSelectManage(index)">{{
                        $t('messages.sys_button_Select')
                      }}</el-button>
                    </div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item
                    :label="$t('messages.inventoryTransactions_locationName')"
                    :prop="'detailBOList.' + index + '.locationId'"
                    :rules="[
                      {
                        required: true,
                        message: $t('messages.sys_placeholder_select'),
                        trigger: 'change',
                      },
                    ]"
                    style="width: 100%"
                  >
                    <!-- Location -->
                    <div style="display: flex; width: 360px">
                      <el-select
                        style="width: 360px"
                        :disabled="true"
                        v-model="item.locationId"
                        filterable
                        reserve-keyword
                        :placeholder="$t('messages.sys_placeholder_select')"
                      >
                        <el-option
                          v-for="item in locationMap"
                          :key="item.id"
                          :label="item.locationName"
                          :value="item.id"
                        />
                      </el-select>
                      <el-button size="mini" type="primary" @click="handleSelectLocation(index)">{{
                        $t('messages.sys_button_Select')
                      }}</el-button>
                    </div>
                  </el-form-item>
                </el-col>
              </template>

              <el-col :span="12" v-if="subform.billType === 'SO'">
                <el-form-item
                  :label="$t('messages.inventoryTransactions_actualQty')"
                  style="width: 100%"
                >
                  <el-input-number v-model="item.actualQty" :min="0" style="width: 360px" />
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="subform.billType === 'GRN'">
                <el-form-item
                  :label="$t('messages.inventoryTransactions_planQty')"
                  style="width: 100%"
                >
                  <el-input-number v-model="item.planQty" :min="0" style="width: 360px" />
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="subform.billType === 'GRN'">
                <el-form-item
                  :label="$t('messages.inventoryTransactions_productionDate')"
                  style="width: 100%"
                >
                  <el-date-picker
                    v-model="item.productionDate"
                    :disabled="dialogType === 'detail'"
                    type="datetime"
                    placeholder="Pick a date"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    style="width: 360px"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="subform.billType === 'GRN'">
                <el-form-item
                  :label="$t('messages.inventoryTransactions_expirationDate')"
                  style="width: 100%"
                >
                  <el-date-picker
                    v-model="item.expirationDate"
                    :disabled="dialogType === 'detail'"
                    type="datetime"
                    placeholder="Pick a date"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    style="width: 360px"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  :label="$t('messages.inventoryTransactions_batchNo')"
                  prop="batchNo"
                  style="width: 100%"
                  :rules="[
                    {
                      required: true,
                      message: $t('messages.common_necessaryInput'),
                      trigger: 'blur',
                    },
                  ]"
                >
                  <el-input
                    style="width: 360px"
                    v-model="item.batchNo"
                    :disabled="dialogType === 'detail'"
                    :placeholder="$t('messages.sys_placeholder_input')"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  :label="$t('messages.inventoryTransactions_serialNo')"
                  style="width: 100%"
                >
                  <el-input
                    style="width: 360px"
                    v-model="item.serialNo"
                    :disabled="dialogType === 'detail'"
                    :placeholder="$t('messages.sys_placeholder_input')"
                  />
                </el-form-item>
              </el-col>
              <template v-if="subform.billType === 'GRN'">
                <el-col :span="12" v-for="(paramItem, index) in item.propertyValueBOs" :key="index">
                  <el-form-item
                    :label="paramItem.propertyKey"
                    :prop="paramItem.propertyValue"
                    style="width: 100%"
                  >
                    <template v-if="paramItem.valueType === 'date'">
                      <el-date-picker
                        v-model="paramItem.propertyValue"
                        :disabled="dialogType === 'detail'"
                        type="datetime"
                        :placeholder="paramItem.propertyKey"
                        value-format="YYYY-MM-DD HH:mm:ss"
                        style="width: 360px"
                      />
                    </template>
                    <template v-else>
                      <el-input
                        style="width: 360px"
                        v-model="paramItem.propertyValue"
                        :disabled="dialogType === 'detail'"
                        :placeholder="$t('messages.sys_placeholder_input')"
                      />
                    </template>
                  </el-form-item>
                </el-col>
              </template>
            </div>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('messages.inventoryTransactions_notes')" style="width: 100%">
              <el-input
                type="textarea"
                v-model="subform.notes"
                :placeholder="$t('messages.sys_placeholder_input')"
                style="width: 760px"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handle('cancle')">{{ $t('messages.sys_button_Cancle') }}</el-button>
          <el-button v-if="dialogType !== 'detail'" type="primary" @click="handle('comfirm')">{{
            $t('messages.inventoryTransactions_createTransaction')
          }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!--选择物料主数据弹窗-->
    <SelectMaterialDialog
      v-if="SelectMaterialDialogVisible"
      :dialogVisible="SelectMaterialDialogVisible"
      :changeParentData="thisChangeParentData"
      :isBatch="false"
      @close="() => ((SelectMaterialDialogVisible = false), (currentDetailItemIndex = null))"
      @submitCallBack="selectMaterialDialogCallBack"
    />

    <!--选择库存模型数据弹窗-->
    <SelectLocatioDialog
      v-if="SelectLocatioDialogVisible"
      :dialogVisible="SelectLocatioDialogVisible"
      :changeParentData="thisChangeParentData"
      :isBatch="false"
      @close="() => ((SelectLocatioDialogVisible = false), (currentDetailItemIndex = null))"
      @submitCallBack="SelectLocatioDialogCallBack"
    />

    <!--选择库存管理数据弹窗-->
    <SelectManagementDialog
      v-if="SelectManagementDialogVisible"
      :dialogVisible="SelectManagementDialogVisible"
      :changeParentData="thisChangeParentData"
      :isBatch="false"
      @close="() => ((SelectManagementDialogVisible = false), (currentDetailItemIndex = null))"
      @submitCallBack="SelectManagementDialogCallBack"
    />
  </div>
</template>

<script>
import * as Api from '@/api/sideStore/inventoryTransactions'
import { fetchSlicingList } from '@/api/sideStore/inventoryManagement'

import { fetchData } from '@/api/warehouseModel'
import { getSelecteDatas } from '@/utils/select'
import SelectMaterialDialog from '@/components/SelectMaterialDialog/index.vue'
import SelectLocatioDialog from '@/components/SelectLocatioDialog/index.vue'
import SelectManagementDialog from '@/components/SelectManagementDialog/index.vue'

export default {
  components: {
    SelectMaterialDialog,
    SelectLocatioDialog,
    SelectManagementDialog,
  },
  props: {
    processNoteDialogVisible: {
      type: Boolean,
      required: true,
    },
    dialogType: {
      type: String,
      required: true,
    },
    getList: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {
      subform: {
        billType: 'GRN',
        autoApprove: false,
        detailBOList: [{}],
      },
      materiaMap: [],
      materiaMap2: [],
      locationMap: [],
      billType: [],
      billStatus: [],

      SelectMaterialDialogVisible: false,
      SelectLocatioDialogVisible: false,
      SelectManagementDialogVisible: false,
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.processNoteDialogVisible
      },
      set(visible) {
        this.$emit('update:processNoteDialogVisible', visible)
      },
    },
  },
  watch: {},
  created() {
    getSelecteDatas('billType', this.billType)
    getSelecteDatas('billStatus', this.billStatus)
    Api.getMaterialMap({}).then((res) => {
      this.materiaMap = res.data
    })
    fetchSlicingList({ pageKey: '6af3c314', page: 1, rows: 10000 }).then((res) => {
      this.materiaMap2 = res.data
    })
    Api.getLocationMap({}).then((res) => {
      this.locationMap = res.data
    })
    this.init()
  },
  mounted() {},
  methods: {
    init() {
      this.setPropertyValueBOs()
    },
    thisChangeParentData(key, value) {
      this[key] = JSON.parse(JSON.stringify(value))
    },
    selectMaterialDialogCallBack(data = []) {
      if (Array.isArray(data) && data.length > 0) {
        const selectItem = data[0]
        this.subform.detailBOList[this.currentDetailItemIndex] = {
          ...this.subform.detailBOList[this.currentDetailItemIndex],
          materialId: selectItem.id,
          materialType: selectItem.materialType,
        }
      } else {
        this.subform.detailBOList[this.currentDetailItemIndex] = {
          ...this.subform.detailBOList[this.currentDetailItemIndex],
          materialId: undefined,
          materialType: undefined,
        }
      }
    },
    SelectLocatioDialogCallBack(data = []) {
      if (Array.isArray(data) && data.length > 0) {
        const selectItem = data[0]
        // 赋值给当前行的locationId和locationType
        this.subform.detailBOList[this.currentDetailItemIndex] = {
          ...this.subform.detailBOList[this.currentDetailItemIndex],
          locationId: selectItem.id,
          locationType: selectItem.locationType,
        }
      } else {
        this.subform.detailBOList[this.currentDetailItemIndex] = {
          ...this.subform.detailBOList[this.currentDetailItemIndex],
          locationId: undefined,
          locationType: undefined,
        }
      }
    },
    SelectManagementDialogCallBack(data = []) {
      if (Array.isArray(data) && data.length > 0) {
        const selectItem = data[0]
        this.subform.detailBOList[this.currentDetailItemIndex] = {
          ...this.subform.detailBOList[this.currentDetailItemIndex],
          materialId: selectItem.materialId,
          materialType: selectItem.materialType,
          locationId: selectItem.locationId,
          batchNo: selectItem.batchNo,
          serialNo: selectItem.serialNo,
          productionDate: selectItem.productionDate,
          expirationDate: selectItem.expirationDate,
        }
      } else {
        this.subform.detailBOList[this.currentDetailItemIndex] = {
          ...this.subform.detailBOList[this.currentDetailItemIndex],
          materialId: undefined,
          materialType: undefined,
          locationId: undefined,
          batchNo: undefined,
          serialNo: undefined,
          productionDate: undefined,
          expirationDate: undefined,
        }
      }
    },
    handleSelectMaterial(index) {
      this.currentDetailItemIndex = index
      this.SelectMaterialDialogVisible = true
    },
    handleSelectLocation(index) {
      this.currentDetailItemIndex = index
      this.SelectLocatioDialogVisible = true
    },
    handleSelectManage(index) {
      this.currentDetailItemIndex = index
      this.SelectManagementDialogVisible = true
    },
    setPropertyValueBOs(val) {
      fetchData({ 'biz_type.EQ': this.$route.meta.bizType }).then((res) => {
        const paramItems = res.data
        if ((!this.subform.detailBOList || this.subform.detailBOList.length === 0) && val === 'GRN')
          this.subform.detailBOList = [{}]
        console.log(this.subform, 'paramItems')
        this.subform.detailBOList.forEach((item, index) => {
          this.subform.detailBOList[index] = {
            ...item,
            propertyValueBOs:
              item.propertyValueBOs ||
              paramItems.map((item) => {
                return {
                  propertyId: item.id,
                  valueType: item.valueType,
                  propertyKey: item.propertyName,
                  propertyValue: null,
                }
              }),
          }
        })
      })
    },
    onBillTypeChange(val) {
      this.subform.detailBOList = []
      this.setPropertyValueBOs(val)
    },
    handle(type, data) {
      if (type === 'cancle') {
        this.dialogVisible = false
      }
      if (type === 'comfirm') {
        this.$refs.form.validate((valid) => {
          if (valid) {
            if (this.subform.billType === 'GRN') {
              Api.inBound({ ...this.subform }).then((res) => {
                this.dialogVisible = false
                this.$message({
                  message: this.$t('messages.inventoryTransactions_message_addSuccess'),
                  type: 'success',
                })
                this.getList()
              })
            }
            if (this.subform.billType === 'SO') {
              Api.outBound({ ...this.subform }).then((res) => {
                this.dialogVisible = false
                this.$message({
                  message: this.$t('messages.inventoryTransactions_message_addSuccess'),
                  type: 'success',
                })
                this.getList()
              })
            }
          } else {
            return false
          }
        })
      }
      if (type === 'add') {
        this.subform.detailBOList.push({})
        this.setPropertyValueBOs()
        this.$message({
          message: this.$t('messages.inventoryTransactions_message_addMaterialItemSuccess'),
          type: 'success',
        })
      }
      if (type === 'delete') {
        if (this.subform.detailBOList.length === 1) {
          this.$message({
            message: this.$t('messages.inventoryTransactions_message_atLeastOneMaterialItem'),
            type: 'warning',
          })
          return
        }
        this.$confirm(
          this.$t('messages.sys_$confirm_delete_title'),
          this.$t('messages.current_message_box'),
          {
            confirmButtonText: this.$t('messages.current_confirm'),
            cancelButtonText: this.$t('messages.current_close'),
            type: 'warning',
            closeOnClickModal: false,
          },
        )
          .then(() => {
            this.subform.detailBOList.splice(data, 1)
            this.$message({
              message: this.$t('messages.sys_$message_success_delete'),
              type: 'success',
            })
          })
          .catch(() => {})
      }
    },
    setStrFristToUp(str = '') {
      if (typeof str === 'string' && /^[a-zA-Z]+$/.test(str)) {
        const strArr = str.split('')
        strArr[0] = strArr[0].toLocaleUpperCase()
        return strArr.join('')
      } else {
        return str
      }
    },
  },
}
</script>

<style scoped lang="less">
.leftBar {
  margin-bottom: 10px;
}
.leftBar::before {
  content: '';
  width: 4px;
  height: 12px;
  display: inline-block;
  background: #409eff;
  margin-right: 4px;
}
.dialog ::v-deep .el-form-item__content {
  width: calc(100% - 120px);
}
.materials_tool {
  display: flex;
  justify-content: space-between;
}
.materials_tool_text {
  color: #606266;
  line-height: 40px;
  font-size: 15px;
  font-weight: bold;
  vertical-align: middle;
}
.materials_list {
  width: 100%;
  margin-top: 10px;
  border-radius: 3px;
  padding: 3px 10px;
  background-color: #eeeeee7e;
}
.deleteItemBut {
  position: absolute;
  right: 10px;
}
::v-deep .el-input.is-disabled .el-input__inner {
  color: #858585 !important;
}
</style>
