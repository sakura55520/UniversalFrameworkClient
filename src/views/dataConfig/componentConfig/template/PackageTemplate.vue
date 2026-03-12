<template>
  <el-dialog
    v-model="dialogVisible"
    :title="`${saveForm.id ? $t('messages.edit') : $t('messages.common_add')}`"
    width="80%"
    destroy-on-close
  >
    <el-form
      :model="saveForm"
      ref="saveForm"
      :rules="rules"
      label-width="110px"
      label-position="top"
    >
      <div class="title-bar">{{$t('messages.current_baseInfo')}}</div>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="$t('messages.TemplateName_i18')" prop="packageTemplateName">
            <el-input v-model="saveForm.packageTemplateName"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="$t('messages.current_description')" prop="packageTemplateRemark">
            <el-input type="textarea" v-model="saveForm.packageTemplateRemark"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="$t('messages.AssociatedDimension_i18')" prop="relevantType">
            <el-select v-model="saveForm.relevantType" filterable clearable style="width: 100%">
              <el-option
                v-for="(item, index) in relevantTypeList"
                :key="index"
                :label="item.label"
                :value="Number(item.value)"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item v-if="saveForm.relevantType == '0'" :label="$t('messages.Production_Model')" prop="productId">
            <el-select
              v-model="saveForm.productId"
              multiple
              filterable
              clearable
              collapse-tags
              style="width: 100%"
              @change="(val) => hanldeSelectChange(val, 'productModel')"
            >
              <el-option
                v-for="(item, index) in productModelList"
                :key="index"
                :label="`${item.productCode}/${item.productName}/${item.productBigCategories || ''}${item.version}/${item.materialVersion}`"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item v-if="saveForm.relevantType == '1'" :label="$t('messages.ProductionWorkOrder_i18')" prop="productId">
            <el-select
              v-model="saveForm.productId"
              multiple
              filterable
              clearable
              style="width: 100%"
              @change="(val) => hanldeSelectChange(val, 'workOrder')"
            >
              <el-option
                v-for="(item, index) in workOrderList"
                :key="index"
                :label="item.workOrderNo"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <div class="title-bar">{{$t('messages.PackagingSpecificationConfiguration_i18')}}</div>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="$t('messages.PackagingLevel_i18')" prop="packageType">
            <el-select v-model="saveForm.packageType" filterable clearable style="width: 100%">
              <el-option
                v-for="(item, index) in packageTypeList"
                :key="index"
                :label="item.label"
                :value="Number(item.value)"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="$t('messages.PackagingMaterialCode_i18')" prop="materialCode">
            <div style="width: 100%">
              <div style="display: flex; gap: 10px">
                <el-input v-model="saveForm.materialCode" style="width: 100%" />
                <el-button type="primary" @click="selectedProductsDialogVisible = true"
                  >{{$t('messages.SelectMaterial_i18')}}</el-button
                >
              </div>
              <div class="material-detail">
                <div class="material-label">{{$t('messages.material_materialDetail')}}</div>
                <div v-if="saveForm.materialCode" class="material-values">
                  <div>
                    <div class="material-label">{{$t('messages.current_materialName')}}</div>
                    <div>{{ saveForm.materialName }}</div>
                  </div>
                  <div>
                    <div class="material-label">{{$t('messages.current_version')}}</div>
                    <div>{{ saveForm.materialVersion }}</div>
                  </div>
                  <div>
                    <div class="material-label">{{$t('messages.materialType')}}</div>
                    <div>{{ saveForm.materialType }}</div>
                  </div>
                  <div>
                    <div class="material-label">{{ $t('messages.MainUnit_i18') }}</div>
                    <div>{{ saveForm.materialUnitName }}</div>
                  </div>
                  <div>
                    <div class="material-label">{{$t('messages.SizeSpecification_i18')}}</div>
                    <div>{{ saveForm.materialSpec }}</div>
                  </div>
                </div>
                <div v-else class="material-values">{{$t('messages.selectMaterial')}}</div>
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <div class="title-bar">{{$t('messages.PackagRuleConfig_i18')}}</div>
      <el-row>
        <el-col :span="12">
          <el-checkbox
            v-model="saveForm.allowNotFull"
            :label="$t('messages.NotFullAllowed_i18')"
            :true-value="1"
            :false-value="0"
          />
        </el-col>
        <el-col :span="12">
          <el-form-item :label="$t('messages.PackingSequenceRule_i18')" prop="packageRuleRemark">
            <el-input v-model="saveForm.packageRuleRemark" />
          </el-form-item>
        </el-col>
      </el-row>
      <div class="title-bar">{{$t('messages.LabelPrintingConfig_i18')}}</div>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="$t('messages.TagBarCodeCodingRule_i18')" prop="ruleId">
            <el-select
              v-model="saveForm.ruleId"
              filterable
              clearable
              style="width: 100%"
              @change="(val) => hanldeSelectChange(val, 'rule')"
            >
              <el-option
                v-for="(item, index) in ruleList"
                :key="index"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="$t('messages.CodeScript_i18')" prop="ruleGroovyScriptId">
            <el-select
              v-model="saveForm.ruleGroovyScriptId"
              filterable
              clearable
              style="width: 100%"
              @change="(val) => hanldeSelectChange(val, 'groovyScript')"
              :placeholder="$t('messages.CodeScript_i18')"
            >
              <el-option
                v-for="(item, index) in encodedGroovyScriptList"
                :key="index"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-form-item :label="$t('messages.print_mould')" prop="printTemplateList">
            <div class="carrierCodes-container">
              <div
                class="carrierCodes-line"
                v-for="(item, index) in saveForm.printTemplateList || []"
                :key="index"
              >
                <el-form-item
                  label=""
                  :prop="'printTemplateList.' + index + '.printTemplateId'"
                  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
                  style="flex: 1"
                >
                  <el-select
                    v-model="item.printTemplateId"
                    filterable
                    clearable
                    style="width: 100%"
                    @change="(val) => hanldePrintTemplateSelectChange(val, index, 'printTemplate')"
                    :placeholder="$t('messages.PrintingTemplateSelection_i18')"
                  >
                    <el-option
                      v-for="(item, index) in printTemplateList"
                      :key="index"
                      :label="item.documentMould"
                      :value="item.id"
                      :disabled="saveForm.printTemplateList.some(ele => ele.printTemplateId == item.id)"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item
                  label=""
                  :prop="'printTemplateList.' + index + '.groovyScriptId'"
                  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
                  style="flex: 1"
                >
                  <el-select
                    v-model="item.groovyScriptId"
                    filterable
                    clearable
                    style="width: 100%"
                    @change="(val) => hanldePrintTemplateSelectChange(val, index, 'groovyScript')"
                    :placeholder="$t('messages.TagFieldValueRule_i18')"
                  >
                    <el-option
                      v-for="(item, index) in printGroovyScriptList"
                      :key="index"
                      :label="item.name"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
                <el-button type="danger" link @click="handleDeletePrintTemplate(index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
              <div class="add-btn">
                <el-button type="primary" link @click="handleAddPrintTemplate">
                  <el-icon><Plus /></el-icon>{{$t('messages.NewPrintingTemplate_i18')}}
                </el-button>
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <div class="title-bar">{{$t('messages.LabelPrintingConfig_i18')}}</div>
      <el-row>
        <el-col :span="12">
          <el-checkbox
            v-model="saveForm.allowReprint"
            :label="$t('messages.IsReprintingAllowed_i18')"
            :true-value="1"
            :false-value="0"
          />
        </el-col>
        <el-col :span="12">
          <el-checkbox
            v-model="saveForm.allowPrintAgain"
            :label="$t('messages.IsDuplicatePrintingAllowed_i18')"
            :true-value="1"
            :false-value="0"
          />
        </el-col>
        <el-col :span="12">
          <el-form-item :label="$t('messages.NumberPrintedCopies_i18')" prop="printCopies">
            <el-input type="number" v-model="saveForm.printCopies"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="$t('messages.PackageTemplateTitle_i18')" prop="packageSublotNum">
            <el-input type="number" v-model="saveForm.packageSublotNum"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="saveConfirm"> {{ $t('messages.common_confirm') }} </el-button>
      </div>
    </template>
  </el-dialog>
  <SelectedProducts
    v-if="selectedProductsDialogVisible"
    :dialog-visible="selectedProductsDialogVisible"
    @closePage="() => (selectedProductsDialogVisible = false)"
    @choseSelectedProducts="choseSelectedProducts"
    :isTreeShow="false"
  />
</template>
<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
import SelectedProducts from '@/components/selectedProducts/index'
export default {
  components: {
    SelectedProducts,
  },
  data() {
    return {
      saveForm: {},
      trackMap: [],
      dialogVisible: false,
      processList: [],
      stationList: [],
      timeTypeMap: [],
      qTimeDefaultConfigMap: [],
      rules: {
        packageTemplateName: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        relevantType: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        productId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        packageType: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        ruleId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        ruleGroovyScriptId: [{ required: false, message: this.$t('messages.current_required'), trigger: 'blur' }],
        printTemplateId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        groovyScriptId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        printTemplateList: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      },
      relevantTypeList: [],
      productModelList: [],
      workOrderList: [],
      packageTypeList: [],
      ruleList: [],
      printTemplateList: [],
      groovyScriptList: [],
      selectedProductsDialogVisible: false,
    }
  },
  computed: {
    encodedGroovyScriptList(){
      const list = []
      this.groovyScriptList.forEach(element => {
        if(element.scope){
          const scopeList = element.scope.split(',')
          if(scopeList.includes('encoded'))list.push(element)
        }
      });
      return list
    },
    printGroovyScriptList(){
      const list = []
      this.groovyScriptList.forEach(element => {
        if(element.scope){
          const scopeList = element.scope.split(',')
          if(scopeList.includes('print'))list.push(element)
        }
      });
      return list
    }
  },
  methods: {
    saveConfirm() {
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          let data = {
            ...this.saveForm,
            productId: this.saveForm.productId.join(','),
          }
          if (!data.extra) data.extra = {}
          data.extra.printList = data.printTemplateList
          currencyApi
            .currencyPost(`OperationLotPrintTemplate/${this.saveForm.id ? 'update' : 'save'}`, data)
            .then((res) => {
              this.dialogVisible = false
              this.$message.success(this.$t('messages.sys_$message_success_save'))
              this.$emit('getList')
            })
        }
      })
    },
    getProductModelList() {
      currencyApi.currencyPost(`/ProductModelController/selectLatest?page=1&rows=1000`,
        {productStatus:2}
      ).then(res => {
        this.productModelList = res.data
      })
    },
    getWorkOrderList() {
      currencyApi
        .currencyPost(`GeneralController/selectList?pageKey=productionOrder`, {
          pageKey: 'productmodel',
          'productStatus.EQ': 2,
        })
        .then((res) => {
          this.workOrderList = res.data
        })
    },
    getRuleList() {
      currencyApi.currencyGet(`CodeGenController/listAll`).then((res) => {
        this.ruleList = res.data
      })
    },
    getPrintTemplateList() {
      currencyApi
        .currencyPost(`GeneralController/selectList?pageKey=2c9a682a`, {
          pageKey: '2c9a682a',
        })
        .then((res) => {
          this.printTemplateList = res.data
        })
    },
    getGroovyScriptList() {
      currencyApi
        .currencyPost(`CodeController/selectList`, {
          'language.EQ': 'groovy',
        })
        .then((res) => {
          this.groovyScriptList = res.data
        })
    },
    choseSelectedProducts(val) {
      this.saveForm.materialId = val.materialId
      this.saveForm.materialCode = val.materialNo
      this.saveForm.materialName = val.materialName
      this.saveForm.materialVersion = val.materialVersion
      this.saveForm.materialType = val.materialType
      this.saveForm.materialUnitName = val.materialUnitName
      this.saveForm.materialSpec = val.materialSpec
    },
    hanldeSelectChange(val, type) {
      if (type == 'productModel') {
        this.saveForm.productName = val
          .map((item) => {
            let matched = this.productModelList.find((ele) => ele.id == item)
            return matched?.productName || ''
          })
          .join(',')
        this.saveForm.productCode = val
          .map((item) => {
            let matched = this.productModelList.find((ele) => ele.id == item)
            return matched?.productCode || ''
          })
          .join(',')
      }
      if (type == 'workOrder') {
        this.saveForm.productName = val
          .map((item) => {
            let matched = this.workOrderList.find((ele) => ele.id == item)
            return matched?.workOrderNo || ''
          })
          .join(',')
      }
      if (type == 'rule') {
        let matched = this.ruleList.find((ele) => ele.id == val)
        this.saveForm.ruleName = matched?.name
      }
      if (type == 'printTemplate') {
        let matched = this.printTemplateList.find((ele) => ele.id == val)
        this.saveForm.printTemplateName = matched?.documentMould
      }
      if (type == 'groovyScript') {
        let matched = this.groovyScriptList.find((ele) => ele.id == val)
        this.saveForm.ruleGroovyScriptName = matched?.name
        this.saveForm.ruleGroovyScriptVersion = matched?.version
      }
    },
    hanldePrintTemplateSelectChange(val, index, type) {
      if (type == 'printTemplate') {
        let matched = this.printTemplateList.find((ele) => ele.id == val)
        this.saveForm.printTemplateList[index].printTemplateName = matched?.documentMould
      }
      if (type == 'groovyScript') {
        let matched = this.groovyScriptList.find((ele) => ele.id == val)
        this.saveForm.printTemplateList[index].groovyScriptName = matched?.name
        this.saveForm.printTemplateList[index].groovyScriptVersion = matched?.version
      }
    },
    handleAddPrintTemplate() {
      if (!this.saveForm.printTemplateList) this.saveForm.printTemplateList = []
      this.saveForm.printTemplateList.push({
        printTemplateId: null,
        groovyScriptId: null,
      })
    },
    handleDeletePrintTemplate(index) {
      this.saveForm.printTemplateList.splice(index, 1)
    },
  },
  mounted() {
    getSelecteDatas('RelevantType', this.relevantTypeList)
    getSelecteDatas('packageLevelType', this.packageTypeList)
    this.getProductModelList()
    this.getWorkOrderList()
    this.getRuleList()
    this.getPrintTemplateList()
    this.getGroovyScriptList()
  },
  watch: {
    dialogVisible: {
      handler(val) {
        if (val) {
          const noExistIds = (this.saveForm.productId || []).filter(id => !this.productModelList.some(ele => id == ele.id))
          if (noExistIds.length == 0) return
          currencyApi
            .currencyGet(`/ProductModelController/selectAllInfo`, { ids: noExistIds.join(',') })
            .then((res) => {
              const list = res.data || []
              this.productModelList.push(...list)
            })
        }
      },
      immediate: true,
    }
  }
}
</script>
<style lang="scss" scoped>
.material-detail {
  background-color: #f9fafb;
  padding: 10px;
  border: 1px solid rgb(229 231 235);
  border-radius: 5px;
  margin-top: 5px;
}

.material-label {
  font-weight: bold;
}

.material-values {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}

.carrierCodes-container {
  width: 100%;
  padding: 10px;
  border: 1px dashed #ccc;

  .carrierCodes-line {
    display: flex;
    gap: 5px;
    align-items: flex-start;
    justify-content: space-between;
  }
}

.add-btn {
  text-align: center;
}
</style>