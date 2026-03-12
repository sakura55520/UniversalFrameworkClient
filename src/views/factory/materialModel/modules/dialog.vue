<template>
  <div>
    <el-dialog
      :title="formData.id ? '修改' : '新增'"
      :modelValue="dialogVisible"
      class="admin_table"
      width="850px"
      :before-close="closeDialog"
    >
      <el-form
        ref="formDataRef"
        :model="formData"
        :rules="changeFormRules"
        style="width: 100%"
        label-width="120px"
      >
        <el-form-item :label="$t('messages.Category_i18')">
          <el-input
            v-trim
            v-model="formData.materialCategoryName"
            disabled
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="所属类型">
          <el-input
            v-trim
            v-model="formData.materialTypeName"
            disabled
            style="width: 200px"
          />
        </el-form-item>
        <!-- <el-form-item label="类型分类" prop="typeClass" dict-code="typeClass">
          <el-select
            v-model="formData.typeClass"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="item in typeClassMap"
              :key="item.id"
              :label="item.name"
              :value="item.value"
            />
          </el-select>
        </el-form-item> -->
        <el-form-item :label="$t('messages.materialName')" prop="name">
          <el-input v-trim v-model="formData.name" style="width: 200px" />
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')" prop="code">
          <el-input
            v-trim
            v-model="formData.code"
            maxlength="50"
            show-word-limit
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.MaterialSpec_i18')" prop="specification">
          <el-input
            v-trim
            v-model="formData.specification"
            maxlength="50"
            show-word-limit
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.materialXh')" prop="xh">
          <el-input
            v-trim
            v-model="formData.xh"
            maxlength="50"
            show-word-limit
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.materialTh')" prop="th">
          <el-input
            v-trim
            v-model="formData.th"
            maxlength="50"
            show-word-limit
            style="width: 200px"
          />
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('messages.supplier')" prop="supplier">
              <el-input
                v-trim
                v-model="formData.supplier"
                maxlength="50"
                show-word-limit
                style="width: 200px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.unit')" prop="unitId">
              <el-select
                v-model="formData.unitId"
                @change="getName('unitName', formData.unitId, unitMap)"
              >
                <el-option
                  v-for="item in unitMap"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item :label="$t('messages.versionNo')" prop="version">
          <el-input
            :disabled="dialogStatus === 'update'"
            v-model="formData.version"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.current_notes')">
          <el-input
            v-trim
            v-model="formData.remark"
            type="textarea"
            maxlength="250"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="扩展字段">
          <div class="extra-container">
            <div class="extra-header">
              <div>字段名</div>
              <div>数值</div>
              <div>数据类型</div>
              <div>显示名称</div>
              <div>描述</div>
            </div>
            <div v-for="(item, index) in formData.extras" :key="index">
              <div class="extra-item">
                <el-form-item
                  :prop="'extras.' + index + '.key'"
                  :rules="{
                    required: true,
                    message: '字段名不能为空',
                    trigger: 'blur',
                  }"
                >
                  <el-input
                    class="extra-input"
                    v-model="item.key"
                    placeholder="字段名"
                    disabled
                  />
                </el-form-item>
                <el-form-item
                  :prop="'extras.' + index + '.value'"
                  :rules="{
                    required: true,
                    message: '数值不能为空',
                    trigger: 'blur',
                  }"
                >
                  <el-input-number
                    v-if="item.valType === 2"
                    class="extra-input"
                    v-model="item.value"
                    placeholder="数值"
                    disabled
                  />
                  <el-date-picker
                    type="datetime"
                    v-else-if="item.valType === 6"
                    class="extra-input"
                    v-model="item.value"
                    placeholder="数值"
                    disabled
                  />
                  <el-input
                    v-else
                    class="extra-input"
                    v-model="item.value"
                    placeholder="数值"
                    disabled
                  />
                </el-form-item>
                <el-form-item
                  :prop="'extras.' + index + '.valType'"
                  :rules="{
                    required: true,
                    message: '数据类型不能为空',
                    trigger: 'blur',
                  }"
                >
                  <el-select
                    class="extra-input"
                    v-model="item.valType"
                    placeholder="数据类型"
                    @change="handleValTypeChange(index)"
                    disabled
                  >
                    <el-option
                      v-for="valType in valTypeEnum"
                      :key="valType.value"
                      :label="valType.label"
                      :value="valType.value"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-input
                    class="extra-input"
                    v-model="item.displayName"
                    placeholder="显示名称"
                    disabled
                  />
                </el-form-item>
                <el-form-item>
                  <el-input
                    class="extra-input"
                    v-model="item.describe"
                    placeholder="描述"
                    disabled
                  />
                </el-form-item>
                <!-- <el-form-item>
                  <i
                    class="el-icon-delete table-rowBtn table-delBtn"
                    style="color: red"
                    @click="deleteExtra(index)"
                  />
                </el-form-item> -->
              </div>
            </div>
            <!-- <el-button type="primary" link @click="addExtra">+ 新增</el-button> -->
          </div>
        </el-form-item>
      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="confirmReceive">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from "@/api/factory/materialModel";
import * as unit from "@/api/factory/unit.js";
import { getSelecteDatas } from "@/utils/select";
import { cloneDeep } from "lodash-es";
import { valTypeEnum } from "@/constants/index";

const defaultForm = {
  materialTypeId: "",
  code: "",
  specification: "",
  xh: "",
  th: "",
  supplier: "",
  unitId: "",
  remark: "",
  version: "",
  extras: [],
};

export default {
  props: {
    dialogVisible: {
      type: Boolean,
      required: true,
    },
    // 弹窗状态 create, update
    dialogStatus: {
      type: String,
      required: true,
    },
    // 编辑时使用, 传入当前行数据
    row: {
      type: Object,
      require: true,
    },
    materialCategoryName: {
      type: Number | null,
      require: true,
    },
    materialCategoryId: {
      type: Number | null,
      require: true,
    },
    materialTypeId: {
      type: Number | null,
      require: true,
    },
    materialTypeName: {
      type: Number | null,
      require: true,
    },
  },
  data() {
    return {
      unitMap: [],
      typeClassMap: [],
      formData: Object.assign({}, defaultForm),
      changeFormRules: {
        code: [{ required: true, message: "请填写物料料号", trigger: "blur" }],
        name: [{ required: true, message: "请填写物料名称", trigger: "blur" }],
        specification: [
          { required: true, message: "请填写型号", trigger: "blur" },
        ],
        unitId: [{ required: true, message: "请填写单位", trigger: "change" }],
        version: [
          { required: true, message: "请填写版本号", trigger: "change" },
        ],
      },
      valTypeEnum,
      originExtras: [],
    };
  },
  watch: {
    // 弹框弹出获取基础数据
    dialogVisible(val, oldVal) {
      if (val) {
        this.init();
      }
    },
  },
  methods: {
    init() {
      this.getUnitList();
      getSelecteDatas("typeClass", this.typeClassMap);
      switch (this.dialogStatus) {
        case "create":
          this.formData = Object.assign(
            {},
            JSON.parse(JSON.stringify(defaultForm))
          );
          this.formData.materialCategoryName = this.materialCategoryName;
          this.formData.materialCategoryId = this.materialCategoryId;
          this.formData.materialTypeId = this.materialTypeId;
          this.formData.materialTypeName = this.materialTypeName;
          break;
        case "update":
          let extras = (this.row.extras || []).map((item) => ({
            ...item,
            key: item.keyVal,
            value: this.getExtraValue(item),
          }));
          this.originExtras = cloneDeep(extras);
          this.row.extras = extras;
          this.formData = Object.assign(
            {},
            JSON.parse(JSON.stringify(defaultForm)),
            this.row
          );
          break;
      }

      this.$nextTick().then(() => {
        this.$refs.formDataRef.clearValidate();
      });
    },
    //赋值后获取其余数据
    getName(key, id, list) {
      const data = list.find((item) => item.id === id);
      this.formData[key] = data ? data.name : "";
    },
    //获取所属类型集合
    getUnitList() {
      unit.listAll().then((res) => {
        this.unitMap = res.data;
      });
    },
    //新增
    confirmReceive() {
      this.$refs["formDataRef"].validate((valid) => {
        if (valid) {
          let apiName = this.formData.id ? "update" : "create";
          const msg = this.formData.id ? "编辑" : "新增";
          Api[apiName](this.formData).then((res) => {
            this.$message.success(msg + "成功");
            this.closeDialog();
          });
          for (const extra of this.originExtras) {
            if (!this.formData.extras.some((item) => item.key === extra.key)) {
              Api.deleteExtra({ id: this.formData.id, key: extra.key });
            }
          }
        }
      });
    },
    closeDialog() {
      this.$emit("changeDialog");
    },
    addExtra() {
      this.formData.extras.push({
        key: "",
        value: "",
        valType: "",
        displayName: "",
        describe: "",
      });
    },
    deleteExtra(index) {
      const extras = cloneDeep(this.formData.extras);
      extras.splice(index, 1);
      this.formData.extras = extras;
    },
    getExtraValue(extra) {
      let valName = this.valTypeEnum.find(
        (ele) => ele.value === extra.valType
      ).valName;
      return extra[valName];
    },
    handleValTypeChange(index) {
      this.formData.extras[index].value = null;
    },
  },
};
</script>
<style lang="scss" scoped>
.extra-container {
  padding: 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  .extra-header {
    display: flex;
    gap: 8px;
    > div {
      width: 120px;
    }
  }
  .extra-item {
    display: flex;
    gap: 8px;
    .extra-input {
      width: 120px;
    }
  }
}
</style>