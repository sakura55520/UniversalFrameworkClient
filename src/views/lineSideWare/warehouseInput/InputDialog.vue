<!--入库单弹窗-->
<template>
  <el-dialog
    v-model="dialogFormVisible"
    :title="title"
    top="5vh"
    width="95%"
    append-to-body
    destroy-on-close
  >
    <el-form
      ref="dataForm"
      :model="temp"
      :rules="rules"
      label-width="100px"
      inline
    >
      <el-form-item :label="$t('messages.inputBill')" prop="billNo">
        <div style="width: 200px">
          {{ isCreate ? $t('messages.autoGenerate') : temp.billNo }}
        </div>
      </el-form-item>
      <el-form-item :label="$t('messages.inputType')" prop="type">
        <el-select v-if="isCreate" v-model="temp.type" style="width: 200px">
          <el-option
            v-for="(item, index) in typeList"
            :value="item.value"
            :label="item.name"
            :key="index"
          />
        </el-select>
        <div v-else style="width: 200px">{{ temp.type }}</div>
      </el-form-item>
      <div>
        <el-form-item v-if="isCreate" :label="$t('messages.autoAudit')" prop="autoAudit">
          <el-switch v-model="temp.autoAudit" />
          {{ temp.autoAudit ? $t('messages.yes') : $t('messages.no') }}
        </el-form-item>
        <el-form-item v-else :label="$t('messages.current_status')">
          <div style="width: 200px">{{ temp.status }}</div>
        </el-form-item>
      </div>
      <div>
        <el-form-item :label="$t('messages.current_notes')" prop="remark">
          <el-input
            v-trim
            v-model="temp.remark"
            :rows="3"
            type="textarea"
            style="width: 510px"
          />
        </el-form-item>
      </div>
      <div v-show="!isCreate">
        <el-form-item :label="$t('messages.createUser')">
          <div style="width: 200px">{{ temp.createUserName }}</div>
        </el-form-item>
        <el-form-item :label="$t('messages.createTime')">
          <div style="width: 200px">{{ temp.createTime }}</div>
        </el-form-item>
      </div>
      <br />

      <div class="title-bar">
        {{$t('messages.inputMaterialInfo')}}
        <div style="float: right; display: flex; align-items: center">
          <span style="margin-right: 10px">
            {{$t('messages.TotalLnboundQuantity_i18')}}: {{ totalNum }}
          </span>
          <el-button
            :disabled="temp.inputBillDetails.length == 0"
            style="float: right; margin-right: 10px"
            @click="handleBatchUpdateWarehouse"
            >{{$t('messages.batchSelectWarehouse')}}</el-button
          >
          <el-button
            v-if="isCreate"
            type="primary"
            style="float: right"
            @click="materialDialogVisible = true"
            >{{$t('messages.SelectMaterial_i18')}}</el-button
          >
        </div>
      </div>
      <br />
      <el-table
        ref="plxTable"
        :data="temp.inputBillDetails"
        :highlightCurrentRow="false"
        :edit-config="{ trigger: 'click', mode: 'cell' }"
        class="input-table"
        border
        show-overflow
        keep-source
        max-height="500"
        size="small"
      >
        <el-table-column type="index" width="50" fixed="left" />
        <el-table-column
          prop="materialNo"
          :label="$t('messages.current_materialCode')"
          width="140"
          fixed="left"
        />
        <el-table-column
          prop="materialName"
          :label="$t('messages.materialName')"
          width="160"
        />
        <el-table-column
          prop="materialType"
          :label="$t('messages.materialCategory')"
          width="160"
        />
        <!--        <el-table-column prop="materialTypeName" title="物料类型" width="160"/>-->
        <template v-if="isCreate">
          <el-table-column
            key="uniqueCode"
            prop="uniqueCode"
            :label="$t('messages.MaterialBarcodeUniqueCode_I18')"
            width="200"
            :edit-render="{ autofocus: '.el-input__inner' }"
          >
            <template #default="{ row }">
              <div
                :class="[
                  row._uniqueCodeRequired && !row.uniqueCode
                    ? 'required-input'
                    : '',
                ]"
              >
                <el-input
                  v-trim
                  v-if="row._uniqueCodeEditable"
                  v-model="row.uniqueCode"
                  @blur="fnValid"
                ></el-input>
              </div>
            </template>
            <!-- <template v-slot="{ row }">
              <span
                v-show="row._uniqueCodeEditable"
                :class="[
                  row._uniqueCodeRequired && !row.uniqueCode
                    ? 'required-input'
                    : '',
                ]"
                class="my-input-sc"
              >
                {{ row.uniqueCode }}
              </span>
            </template> -->
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column
            key="uniqueCode-show"
            prop="uniqueCode"
            :label="$t('messages.MaterialBarcodeUniqueCode_I18')"
            width="200"
          />
        </template>

        <template v-if="isCreate">
          <el-table-column
            key="batchNo"
            prop="batchNo"
            :label="$t('messages.print_batchNo')"
            width="200"
            :edit-render="{ autofocus: '.el-input__inner' }"
          >
            <template #default="{ row }">
              <div
                :class="[
                  row._batchRequired && !row.batchNo ? 'required-input' : '',
                ]"
              >
                <el-input
                  v-trim
                  v-if="row._batchEditable"
                  v-model="row.batchNo"
                  @blur="fnValid"
                ></el-input>
              </div>
            </template>
            <!-- <template v-slot="{ row }">
              <span
                v-show="row._batchEditable"
                :class="[
                  row._batchRequired && !row.batchNo ? 'required-input' : '',
                ]"
                class="my-input-sc"
                >{{ row.batchNo }}</span
              >
            </template> -->
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column
            key="batchNo-show"
            prop="batchNo"
            :label="$t('messages.print_batchNo')"
            width="200"
          />
        </template>

        <el-table-column prop="supplier" :label="$t('messages.supplier')" width="140">
          <template #default="{ row }">
            <el-input v-model="row.supplier"></el-input>
          </template>
        </el-table-column>
        <el-table-column prop="materialSpec" :label="$t('messages.specification')" width="140" />
        <el-table-column prop="materialTh" :label="$t('messages.materialTh')" width="140" />
        <template v-if="isCreate">
          <el-table-column
            prop="count"
            :label="$t('messages.inputCount')"
            width="140"
            :edit-render="{ autofocus: '.el-input__inner' }"
            fixed="right"
          >
            <template #default="{ row }">
              <div :class="[!row.count ? 'required-input' : '']">
                <el-input
                  v-trim
                  v-model="row.count"
                  type="number"
                  placeholder="入库数量"
                  @blur="fnValid"
                ></el-input>
              </div>
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column
            key="count-show"
            prop="count"
            :label="$t('messages.inputCount')"
            width="140"
            fixed="right"
          />
        </template>
        <el-table-column
          prop="unit"
          :label="$t('messages.unit')"
          width="100"
          fixed="right"
        />
        <el-table-column prop="conversionRate" fixed="right" :label="$t('messages.MainAuxiliaryConversionRate_i18')"/>
        <el-table-column
          prop="subQuantity"
          :label="$t('messages.subQuantity')"
          width="140"
          :edit-render="{ autofocus: '.el-input__inner' }"
          fixed="right">
          <template #default="{ row }">
            <div :class="[row.conversionRate ? 'required-input' : '']">
              <el-input
              v-trim
              v-model="row.subQuantity"
              type="number"
              placeholder="入库数量"
              @blur="fnValid"
              ></el-input>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="subUnit" fixed="right" :label="$t('messages.subUnit')">
          <template #default="{ row }">
            <div :class="[row.conversionRate ? 'required-input' : '']">
              <el-input
              v-trim
              v-model="row.subUnit"
              placeholder="辅单位"
              ></el-input>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="materialVersion"
          :label="$t('messages.versionNo')"
          width="100"
        />
        <el-table-column
          prop="warehouseName"
          :label="$t('messages.storageLocation')"
          width="140"
          fixed="right"
        >
          <template v-slot="{ row, rowIndex }">
            <div :class="[!row.warehouseId ? 'required-input' : '']">
              <el-button
                class="table-rowBtn"
                type="text"
                @click="handleUpdateWarehouse(rowIndex)"
              >
                <span>{{ row.warehouseName }}</span>
                <i class="el-icon-edit-outline" />
              </el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column key="handle" :label="$t('messages.current__operate')" width="120" fixed="right">
          <template v-slot="scope">
            <el-button
              v-if="isCreate"
              class="table-rowBtn"
              type="text"
              @click="handleCopy(scope.$index, scope.row)"
              >{{$t('messages.copy')}}</el-button
            >
            <el-button
              class="table-rowBtn"
              type="text"
              @click="handleDelete(scope.$index)"
            >{{$t('messages.delete')}}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>

    <!--  显示提示  -->
    <el-alert
      v-show="errorTips"
      :title="errorTips"
      :closable="false"
      type="error"
      style="margin-top: 12px"
    />

    <template #footer class="dialog-footer">
      <el-button @click="dialogFormVisible = false">{{$t('messages.current_close')}}</el-button>
      <el-button v-if="isCreate" type="primary" @click="handleConfirm"
        >确 定</el-button
      >
      <template v-else>
        <el-button type="danger" plain @click="openRejectConfirm"
          >拒 收</el-button
        >
        <el-button type="success" @click="handleReceive">接 收</el-button>
      </template>
    </template>

    <!--弹窗: 选择线边仓物料-->
    <el-dialog
      title="选择物料"
      v-model="materialDialogVisible"
      width="95%"
      top="5vh"
      append-to-body
      destroy-on-close
    >
      <!--选择线边仓物料的组件-->
      <MaterialModel v-model:selectCodeList="selectCodeList" introduce is-batch />
      <template #footer class="dialog-footer">
        <el-button @click="materialDialogVisible = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="selectMaterialConfirm"
          >确 定</el-button
        >
      </template>
    </el-dialog>

    <!--弹窗: 选择线边仓库位-->
    <SelectWarehouseDialog
      v-model:visible="warehouseDialogVisible"
      :warehouse-id="warehouseId"
      @has-confirm="handleWarehouseConfirm"
    />

    <!--弹窗: 拒收-->
    <el-dialog
      title="拒收"
      v-model="rejectVisible"
      width="500px"
      append-to-body
    >
      <el-form ref="dataForm" :model="temp" :rules="rules" label-width="80px">
        <el-form-item :label="$t('messages.inputBill')" prop="billNo">
          <div style="width: 200px">
            {{ temp.billNo }}
          </div>
        </el-form-item>
        <el-form-item
          label="拒收原因"
          prop="rejectReason"
          dict-code="lineSiedRejectReason"
        >
          <el-autocomplete
            v-model="temp.rejectReason"
            :fetch-suggestions="queryRejectReason"
            placeholder="请输入内容"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="拒收备注">
          <el-input
            v-trim
            v-model="temp.rejectReasonRemark"
            :rows="3"
            type="textarea"
          />
        </el-form-item>
      </el-form>

      <template #footer class="dialog-footer">
        <el-button @click="rejectVisible = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="handleReject">确 定</el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script>
import * as Api from "@/api/lineSideWare/warehouseInput";
import MaterialModel from "@/views/factory/materialModel/index.vue";
import SelectWarehouseDialog from "@/views/lineSideWare/components/SelectWarehouseDialog.vue";
import { getByMaterialIds } from "@/api/lineSideWare/materialModel";
import { getSelecteDatas } from "@/utils/select";
import * as materialModelApi from '@/api/lineSideWare/materialModel'
import { round } from 'lodash-es'

const defaultForm = {
  billNo: null, // 入库单
  type: null, // 入库类型
  autoAudit: false, // 自动审核
  inputBillDetails: [], // 入库明细
  remark: null, // 备注
  rejectReason: null, // 拒收原因
  rejectReasonRemark: null, // 拒收备注
};

export default {
  name: "InputDialog",
  props: {
    visible: {
      required: true,
      type: Boolean,
    },
    // 弹窗状态 create, check
    dialogStatus: {
      type: String,
      required: true,
    },
    // 编辑时使用, 传入当前行数据
    row: {
      type: Object,
      require: true,
    },
  },
  components: {
    MaterialModel,
    SelectWarehouseDialog,
  },
  data() {
    return {
      temp: Object.assign({}, JSON.parse(JSON.stringify(defaultForm))),
      rules: {
        type: [{ required: true, message: this.$t('messages.current_required'), trigger: "change" }],
      },
      textMap: {
        create: this.$t('messages.CreateInboundOrder_i18'),
        check: this.$t('messages.Review_I18'),
      },
      typeList: [],
      materialDialogVisible: false,
      selectCodeList: [],
      rejectVisible: false,
      rejectReasonList: [], // 拒收原因list
      rowIndex: null,
      warehouseId: null, // 库位id
      warehouseDialogVisible: false,
      batchSelectWarehouse: false,
      errorTips: "",
    };
  },
  computed: {
    dialogFormVisible: {
      get() {
        return this.visible;
      },
      set(visible) {
        this.$emit("update:visible", visible);
      },
    },
    title() {
      let title = this.textMap[this.dialogStatus];
      if (!this.isCreate) title += `【${this.row?.billNo}】`;
      return title;
    },
    isCreate() {
      return this.dialogStatus === "create";
    },
    totalNum() {
      return round((this.temp.inputBillDetails || []).reduce((total, item) => {
        return total += Number(item.count || 0);
      }, 0), 3);
    }
  },
  watch: {
    visible: {
      immediate: true,
      handler(visible) {
        if (!visible) return;
        this.init();
      },
    },
  },
  methods: {
    init() {
      if (this.isCreate) {
        this.temp = Object.assign({}, JSON.parse(JSON.stringify(defaultForm)));
      } else {
        this.temp = Object.assign(
          {},
          JSON.parse(JSON.stringify(defaultForm)),
          this.row
        );
        this.temp.inputBillDetails = [];
        Api.fetchDetail(this.row.id).then((res) => {
          res.data.inputBillDetails = res.data.inputBillDetails || []

          this.temp.inputBillDetails = res.data.inputBillDetails.map(item=>{
            return {
              ...item,
              materialNo:item.materialModelCode,
              materialName:item.materialModelName,
              materialSpec:item.specification,
              materialType:item.materialTypeName,
              unit:item.unitName,
              materialVersion:item.materialModelVersion,
            }
          })
          this.$nextTick(() => {
            // this.$refs.detailList.doLayout()
          });
        });
      }
      this.errorTips = "";
      this.$nextTick(() => {
        this.$refs.dataForm.clearValidate();
      });
      getSelecteDatas("lineSideWarehouseType", this.typeList);
    },
    fnValid() {
      this.errorTips = "";
      const details = this.temp.inputBillDetails;
      if (!Array.isArray(details) || !details.length) {
        this.errorTips = this.$t('messages.IncomingMaterialInformationTip_i18');
        return false;
      }
      const uniqueCodeMap = {};
      for (let i = 0; i < details.length; i++) {
        // 计算辅物料数据
        if(details[i].conversionRate) {
          details[i].subQuantity = details[i].count * details[i].conversionRate
        }
        const {
          _uniqueCodeRequired,
          uniqueCode,
          _batchRequired,
          batchNo,
          count,
          warehouseName,
          conversionRate,
          subQuantity
        } = details[i];
        if (this.isCreate) {
          // 如果主辅转换率存在，则辅物料数量必填
          if(conversionRate && !subQuantity) {
            this.errorTips = `第${i + 1}行: [辅物料数量] 未填 !`;
            return false;
          }
          // 创建入库单时
          if (_uniqueCodeRequired && !uniqueCode) {
            this.errorTips = `第${i + 1}行: [物料条码(唯一码)] 未填 !`;
            return false;
          }
          if (uniqueCode) {
            if (uniqueCodeMap[uniqueCode]) {
              this.errorTips = `第${i + 1}行: [物料条码(唯一码)] 重复了 !`;
              return false;
            }
            uniqueCodeMap[uniqueCode] = true;
          }
          if (_batchRequired && !batchNo) {
            this.errorTips = `第${i + 1}行: [批次号] 未填 !`;
            return false;
          }
          if (uniqueCode && Number(count) !== 1) {
            this.errorTips = `第${
              i + 1
            }行: 填写 [物料条码(唯一码)] 时, [入库数量] 必须 = 1 !`;
            return false;
          }
          if (count <= 0) {
            this.errorTips = `第${i + 1}行: [入库数量] 必须 > 0 !`;
            return false;
          }
        }
        if (!warehouseName) {
          this.errorTips = `第${i + 1}行: [库位] 未选择 !`;
          return false;
        }
      }

      return true;
    },
    handleConfirm() {
      this.$refs["dataForm"].validate((valid) => {
        if (valid && this.fnValid()) {
          let options = this.transform();
          console.log(options,'options');
          options = {
            ...options,
            inputBillDetails:options.inputBillDetails.map(item=>{
              return {
                ...item,
                materialModelCode:item.materialNo,
                materialModelName:item.materialName,
                specification:item.materialSpec,
                materialTypeName:item.materialType,
                unitName:item.unit,
                materialModelVersion:item.materialVersion
              }
            })
          }
          Api.createData(options).then((res) => {
            this.$message({ type: "success", message: this.$t('messages.sys_$message_success_save') });
            this.dialogFormVisible = false;
            this.$emit("has-confirm");
          });
        }
      });
    },
    openRejectConfirm() {
      this.rejectVisible = true;
      if (!this.rejectReasonList.length) {
        getSelecteDatas("lineSiedRejectReason", this.rejectReasonList);
      }
    },
    handleReject() {
      this.$refs["dataForm"].validate((valid) => {
        if (valid) {
          const options = this.transform();
          Api.rejection(options).then((res) => {
            this.$message({ type: "success", message: this.$t('messages.Rejected_i18') });
            this.dialogFormVisible = false;
            this.rejectVisible = false;
            this.$emit("has-confirm");
          });
        }
      });
    },
    handleReceive() {
      this.$refs["dataForm"].validate((valid) => {
        if (valid && this.fnValid()) {
          const options = this.transform();
          Api.receive(options).then((res) => {
            this.$message({ type: "success", message: this.$t('messages.Received_i18') });
            this.dialogFormVisible = false;
            this.$emit("has-confirm");
          });
        }
      });
    },
    transform() {
      const options = { ...this.temp };
      options.inputBillDetails.forEach((row) => {
        row.type = options.type; // 入库类型
      });
      return options;
    },
    handleCopy(index, row) {
      this.temp.inputBillDetails.splice(index + 1, 0, {
        ...row,
        uniqueCode: null, // 唯一码
      });
    },
    handleDelete(index) {
      this.temp.inputBillDetails.splice(index, 1);
      this.fnValid();
    },
    async selectMaterialConfirm() {
      this.materialDialogVisible = false;
      const newIds = [];
      for (const element of this.selectCodeList) {  
        // console.log('test12', element)
        // await materialModelApi.listByPage({ page:1, rows: 10, del: 0, 'search_LIKE_materialCode': element.materialNo }).then(res => {
        //   if(res.code == 200 && res.data && res.data.rows && res.data.rows.length == 1) {
        //     element.subUnit = res.data.rows[0].subUnit
        //     element.conversionRate = res.data.rows[0].conversionRate
        //   } else {
        //     this.$message.error('查询物料数据异常')
        //     return false;
        //   }
        // })
        element.subUnit = element?.extra?.property?.warehouseSubUnit
        element.conversionRate = element?.property?.extra?.warehouseConversionRate
      }
      this.selectCodeList.forEach(({ id, name, code, th, version, ...row }) => {
        // 添加新勾选的物料
        newIds.push(id);
        const count = this.isAccessory(row.materialCategoryName) ? 1 : null;
        this.temp.inputBillDetails.push({
          ...row,
          materialModelId: id, // 物料主数据ID
          materialModelName: name, // 物料主数据名称
          materialModelCode: code, // 物料主数据料号
          uniqueCode: null, // 唯一码
          batchNo: null, // 批次号
          _uniqueCodeEditable: row.extra?.property?.warehouseUniqueCode === 'true' ? true :false, // 是否开启唯一码管理
          _uniqueCodeRequired:row.extra?.property?.warehouseUniqueCode === 'true' ? true :false,
          _batchEditable: row.extra?.property?.warehouseBatch === 'true' ? true :false, // 是否开启批次管理
          _batchRequired: row.extra?.property?.warehouseBatch === 'true' ? true :false, // 是否开启批次管理
          count, // 入库数量
          materialTh: th, // 物料主数据图号
          materialModelVersion: version, // 版本号
          warehouseId: row.extra?.property?.warehouseDefaultLocationId, // 库位
          warehouseName: row.extra?.property?.warehouseDefaultLocation,
        });
      });
      // 根据物料ID集合查询物料配置
      // if (newIds.length) {
      //   this.getByMaterialIds(newIds);
      // }
      this.fixResponsive();
    },
    getByMaterialIds(arrIds) {
      // 获取线边仓物料模型
      // getByMaterialIds({ materialIds: arrIds.join(",") }).then((res) => {
      //   // 通过 '物料主数据料号' 查找匹配
      //   res.data.forEach((configItem) => {
      //     let materialCode;
      //     const {
      //       materials,
      //       uniqueCode,
      //       batch,
      //       defaultLocation,
      //       defaultLocationId,
      //     } = configItem;
      //     if (materials && materials.length) materialCode = materials[0].code;
      //     if (!materialCode) return;

      //     this.temp.inputBillDetails.forEach((row) => {
      //       if (row.materialModelCode === materialCode) {
      //         row._uniqueCodeRequired = row._uniqueCodeEditable = uniqueCode; // 是否开启唯一码管理
      //         row._batchRequired = row._batchEditable = batch; // 是否开启批次管理
      //         if (defaultLocationId && !row.warehouseId) {
      //           row.warehouseName = defaultLocation; // 库位
      //           row.warehouseId = defaultLocationId;
      //         }
      //       }
      //     });
      //   });
      //   this.fixResponsive();
      // });
      this.temp.inputBillDetails.forEach((row) => {
        if (row.materialModelCode === materialCode) {
          row._uniqueCodeRequired = row._uniqueCodeEditable = uniqueCode; // 是否开启唯一码管理
          row._batchRequired = row._batchEditable = batch; // 是否开启批次管理
          if (defaultLocationId && !row.warehouseId) {
            row.warehouseName = defaultLocation; // 库位
            row.warehouseId = defaultLocationId;
          }
        }
      });
      this.fixResponsive();
    },
    // 判断是否为辅料
    isAccessory(materialCategoryName) {
      return materialCategoryName && materialCategoryName.includes("辅料");
    },
    // 批量修改库位
    handleBatchUpdateWarehouse() {
      this.warehouseDialogVisible = true;
      this.batchSelectWarehouse = true;
      this.rowIndex = null;
      this.warehouseId = null;
    },
    // 修改库位
    handleUpdateWarehouse(rowIndex) {
      this.warehouseDialogVisible = true;
      this.batchSelectWarehouse = false;
      this.rowIndex = rowIndex;
      this.warehouseId = this.temp.inputBillDetails[rowIndex].warehouseId;
    },
    handleWarehouseConfirm({ id, name }) {
      this.warehouseDialogVisible = false;
      if (this.batchSelectWarehouse) {
        let list = this.temp.inputBillDetails.map((item) => ({
          ...item,
          warehouseId: id,
          warehouseName: name,
        }));
        this.temp.inputBillDetails = list;
      } else {
        this.temp.inputBillDetails[this.rowIndex].warehouseId = id;
        this.temp.inputBillDetails[this.rowIndex].warehouseName = name;
      }
      this.fnValid();
    },
    queryRejectReason(queryString, cb) {
      const results = queryString
        ? this.rejectReasonList.filter((item) =>
            item.value.includes(queryString)
          )
        : this.rejectReasonList;
      cb(results);
    },
    // fix: 有时push后, temp.inputBillDetails响应性会丢失, 最终导致computed值没有重新计算
    fixResponsive() {
      this.temp.inputBillDetails.splice(0, 0, {});
      this.temp.inputBillDetails.splice(0, 1);

      setTimeout(() => {
        this.$refs.plxTable.doLayout();
      }, 100);
    },
  },
};
</script>

