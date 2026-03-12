<template>
  <div>
    <el-dialog
      class="dialog"
      :title="titleMap[dialogType]"
      v-model="dialogVisible"
      width="1200px"
      :before-close="() => handle('cancle')"
      fullscreen
    >
      <el-form
        :style="dialogType == 'detail' ? 'pointer-events: none' : ''"
        ref="subform"
        :inline="true"
        :model="subform"
        class="form"
        :rules="rules"
        label-width="120px"
      >
        <!-- 基本信息 -->
        <el-row style="margin-bottom: 10px">
          <el-col :span="24" class="title">{{ $t('messages.current_baseInfo') }}：</el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('messages.craft_weightMatchingPlan_header_ruleCode')"
              style="width: 100%"
              prop="code"
            >
              <el-input
                v-model="subform.code"
                :disabled="dialogType != 'add'"
                :placeholder="$t('messages.sys_placeholder_input')"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('messages.craft_weightMatchingPlan_header_ruleName')"
              style="width: 100%"
              prop="name"
            >
              <el-input
                v-model="subform.name"
                :placeholder="$t('messages.sys_placeholder_input')"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('messages.current_description')"
              style="width: 100%"
              prop="description"
            >
              <el-input
                v-model="subform.description"
                :placeholder="$t('messages.sys_placeholder_input')"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="打标类型" style="width: 100%" prop="type">
              <el-select v-model="subform.type" placeholder="请选择" clearable>
                <el-option
                  v-for="item in markRuleTypeList"
                  :key="item.value"
                  :label="item.label"
                  :value="Number(item.value)"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 编码规则 -->
        <el-row>
          <el-col :span="24" class="flex-line">
            {{ $t('messages.markRuleConfig_menu') }}
            ：
          </el-col>
          <el-col :span="24">
            <div style="display: flex; justify-content: space-between">
              <div>规则预览</div>
              <el-button type="primary" text size="small" @click="handleCodeCheck">
                生成打标示例
              </el-button>
            </div>
          </el-col>
          <el-col :span="24">
            <div class="test-code">{{ testCodeText }}</div>
          </el-col>
          <el-col :span="24">
            <div style="display: flex; justify-content: space-between; margin: 10px 0px">
              <div>片段编码规则</div>
              <el-button type="primary" size="small" @click="handleAddSegment">
                + 新增片段
              </el-button>
            </div>
          </el-col>
          <el-col :span="24">
            <el-form-item label-width="0px" style="width: 100%" prop="segmentList">
              <el-table :data="subform.segmentList">
                <el-table-column label="生成类型" prop="name" width="150">
                  <template #default="scope">
                    <el-form-item
                      style="width: 100%"
                      :prop="'segmentList.' + scope.$index + '.name'"
                      :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                    >
                      <el-select
                        v-model="scope.row.name"
                        placeholder="请选择"
                        clearable
                        @change="(val) => handleSegmentNameChange(val, scope.$index)"
                      >
                        <el-option
                          v-for="item in markSegmentTypeList"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        />
                      </el-select>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="位数" width="160">
                  <template #header> 位数（总位数：{{ totalDigit }}）</template>
                  <template #default="scope">
                    <el-form-item
                      style="width: 100%"
                      :prop="'segmentList.' + scope.$index + '.ruleCtx.digit'"
                      :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                    >
                      <el-input
                        :disabled="scope.row.name == 'date'"
                        type="number"
                        v-model="scope.row.ruleCtx.digit"
                        placeholder="请输入"
                      />
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="取值规则" min-width="200">
                  <template #default="scope">
                    <template v-if="scope.row.name == 'string'">
                      <div>固定值</div>
                      <el-form-item
                        style="width: 100%"
                        :prop="'segmentList.' + scope.$index + '.ruleCtx[string-template-value]'"
                        :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                      >
                        <el-input
                          v-model="scope.row.ruleCtx['string-template-value']"
                          :maxlength="scope.row.ruleCtx.digit"
                        />
                      </el-form-item>
                    </template>
                    <template v-if="scope.row.name == 'date'">
                      <div class="flex-line">
                        <div>
                          <div>日期格式</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['date-template-value'].format`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-select
                                v-model="scope.row.ruleCtx['date-template-value'].format"
                                clearable
                                filterable
                                @change="(val) => handleDateFormatChange(val, scope.$index)"
                              >
                                <el-option
                                  v-for="item in markDateFormatList"
                                  :key="item.value"
                                  :label="item.label"
                                  :value="item.value"
                                />
                              </el-select>
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>映射关系</div>
                          <div class="enumList">
                            <div
                              v-for="(item, index) in scope.row.ruleCtx['date-template-value']
                                .formatMap"
                              :key="index"
                              class="enumItem"
                            >
                              <el-form-item
                                style="width: 100%"
                                :prop="`segmentList[${scope.$index}].ruleCtx['date-template-value'].formatMap[${index}].key`"
                                :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                              >
                                <el-input v-model="item.key" placeholder="映射关键字" />
                              </el-form-item>
                              <el-form-item
                                style="width: 100%"
                                :prop="`segmentList[${scope.$index}].ruleCtx['date-template-value'].formatMap[${index}].value`"
                                :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                              >
                                <el-input v-model="item.value" placeholder="映射值" />
                              </el-form-item>
                              <el-button
                                type="danger"
                                link
                                @click="handleDeleteFormatMap(scope.$index, index)"
                              >
                                <el-icon><Delete /></el-icon>
                              </el-button>
                            </div>
                            <el-button type="primary" link @click="handleAddFormatMap(scope.$index)"
                              >+ 新增映射</el-button
                            >
                          </div>
                        </div>
                      </div>
                    </template>
                    <template v-if="scope.row.name == 'sequence-id'">
                      <div class="flex-line">
                        <div>
                          <div>起始值</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['sequence-id-template-value'].initValue`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-input
                                type="number"
                                v-model="scope.row.ruleCtx['sequence-id-template-value'].initValue"
                              />
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>步长</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['sequence-id-template-value'].step`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-input
                                type="number"
                                v-model="scope.row.ruleCtx['sequence-id-template-value'].step"
                              />
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>最大值</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['sequence-id-template-value'].maxValue`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-input
                                type="number"
                                v-model="scope.row.ruleCtx['sequence-id-template-value'].maxValue"
                              />
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>重置策略</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['sequence-id-template-value'].resetPolicy`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-select
                                v-model="
                                  scope.row.ruleCtx['sequence-id-template-value'].resetPolicy
                                "
                                clearable
                                filterable
                                multiple
                              >
                                <el-option
                                  v-for="item in markRuleResetPolicyList"
                                  :key="item.value"
                                  :label="item.label"
                                  :value="Number(item.value)"
                                />
                              </el-select>
                            </el-form-item>
                          </div>
                        </div>
                      </div>
                    </template>
                    <template v-if="scope.row.name == 'table-field'">
                      <div class="flex-line">
                        <div>
                          <div>属性对象</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['table-field-template-value'].table`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-select
                                v-model="scope.row.ruleCtx['table-field-template-value'].table"
                                clearable
                                filterable
                              >
                                <el-option
                                  v-for="item in markRuleTableFieldList"
                                  :key="item.value"
                                  :label="item.label"
                                  :value="item.value"
                                />
                              </el-select>
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>属性</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['table-field-template-value'].field`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-select
                                v-model="scope.row.ruleCtx['table-field-template-value'].field"
                                clearable
                                filterable
                              >
                                <el-option
                                  v-for="item in getFieldList(
                                    scope.row.ruleCtx['table-field-template-value'].table
                                  )"
                                  :key="item.value"
                                  :label="item.label"
                                  :value="item.value"
                                />
                              </el-select>
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>格式化规则</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['table-field-template-value'].format`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-select
                                v-model="scope.row.ruleCtx['table-field-template-value'].format"
                                clearable
                                filterable
                              >
                                <el-option
                                  v-for="item in markRuleTableFieldFormatList"
                                  :key="item.value"
                                  :label="item.label"
                                  :value="item.value"
                                />
                              </el-select>
                            </el-form-item>
                          </div>
                        </div>
                        <div v-if="scope.row.ruleCtx['table-field-template-value'].format == '1'">
                          <div>
                            <div>映射关系</div>
                            <div class="enumList">
                              <div
                                v-for="(item, index) in scope.row.ruleCtx[
                                  'table-field-template-value'
                                ].enumMap"
                                :key="index"
                                class="enumItem"
                              >
                                <el-form-item
                                  style="width: 100%"
                                  :prop="`segmentList[${scope.$index}].ruleCtx['table-field-template-value'].enumMap[${index}].key`"
                                  :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                                >
                                  <el-input v-model="item.key" placeholder="映射关键字" />
                                </el-form-item>
                                <el-form-item
                                  style="width: 100%"
                                  :prop="`segmentList[${scope.$index}].ruleCtx['table-field-template-value'].enumMap[${index}].value`"
                                  :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                                >
                                  <el-input v-model="item.value" placeholder="映射值" />
                                </el-form-item>
                                <el-button
                                  type="danger"
                                  link
                                  @click="handleDeleteEnumMap(scope.$index)"
                                >
                                  <el-icon><Delete /></el-icon>
                                </el-button>
                              </div>
                              <el-button
                                type="primary"
                                link
                                @click="handleAddEnumMap(scope.$index, index)"
                                >+ 新增映射</el-button
                              >
                            </div>
                          </div>
                        </div>
                        <div v-if="scope.row.ruleCtx['table-field-template-value'].format == '2'">
                          <div>Groovy脚本</div>
                          <el-form-item
                            style="width: 100%"
                            :prop="`segmentList[${scope.$index}].ruleCtx['table-field-template-value'].groovy`"
                            :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                          >
                            <el-select
                              v-model="scope.row.ruleCtx['table-field-template-value'].groovy"
                              filterable
                              clearable
                              style="width: 100%"
                              placeholder="请选择脚本"
                            >
                              <el-option
                                v-for="(item, index) in groovyScriptList"
                                :key="index"
                                :label="item.name"
                                :value="item.id"
                              />
                            </el-select>
                          </el-form-item>
                        </div>
                      </div>
                    </template>
                    <template v-if="scope.row.name == 'sequence-letter-id'">
                      <div class="flex-line">
                        <div>
                          <div>起始值</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['sequence-letter-id-template-value'].initValue`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-input
                                v-model="
                                  scope.row.ruleCtx['sequence-letter-id-template-value'].initValue
                                "
                              />
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>步长</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['sequence-letter-id-template-value'].step`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-input
                                type="number"
                                v-model="
                                  scope.row.ruleCtx['sequence-letter-id-template-value'].step
                                "
                              />
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>重置策略</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['sequence-letter-id-template-value'].resetPolicy`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-select
                                v-model="
                                  scope.row.ruleCtx['sequence-letter-id-template-value'].resetPolicy
                                "
                                clearable
                                filterable
                                multiple
                              >
                                <el-option
                                  v-for="item in markRuleResetPolicyList"
                                  :key="item.value"
                                  :label="item.label"
                                  :value="Number(item.value)"
                                />
                              </el-select>
                            </el-form-item>
                          </div>
                        </div>
                        <div>
                          <div>字母集合</div>
                          <div>
                            <el-form-item
                              style="width: 100%"
                              :prop="`segmentList[${scope.$index}].ruleCtx['sequence-letter-id-template-value'].charset`"
                              :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                            >
                              <el-input
                                v-model="
                                  scope.row.ruleCtx['sequence-letter-id-template-value'].charset
                                "
                              />
                            </el-form-item>
                          </div>
                        </div>
                      </div>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="80">
                  <template #default="scope">
                    <el-button type="danger" link @click="handleDeleteSegment(scope.$index)">
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template v-slot:footer>
        <span class="dialog-footer">
          <el-button @click="handle('cancle')">Cancle</el-button>
          <el-button v-if="dialogType !== 'detail'" type="primary" @click="handle('comfirm')"
            >保存</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getSelecteDatas } from '@/utils/select'
import * as Api from '@/api/dataConfig/markRuleConfig'
import { Codemirror } from 'vue-codemirror'
import draggable from 'vuedraggable'
import * as currencyApi from '@/api/currencyApi'

const defaultRuleCtx = {
  digit: null,
  index: null,
  'string-template-value': null,
  'date-template-value': {
    format: null,
    formatMap: [],
  },
  'sequence-id-template-value': {
    initValue: null,
    step: null,
    maxValue: null,
    resetPolicy: [],
  },
  'table-field-template-value': {
    table: null,
    field: null,
    format: null,
    enumMap: [],
    groovy: null,
  },
  'sequence-letter-id-template-value': {
    initValue: null,
    step: null,
    charset: null,
    resetPolicy: [],
  },
}

export default {
  components: {
    Codemirror,
    draggable,
  },
  props: {
    visible: {
      type: Boolean,
      required: true,
    },
    dialogType: {
      type: String,
      required: true,
    },
    detailId: {
      type: Number,
      required: false,
    },
  },
  data() {
    return {
      subform: {
        segmentList: [],
      },
      curSegmentItem: {
        ruleCtx: {
          digit: null,
          _templateValue: null,
        },
      },
      titleMap: {
        add: '新增',
        edit: '修改',
      },
      rules: {
        code: [{ required: true, message: '必填项', trigger: 'change' }],
        name: [{ required: true, message: '必填项', trigger: 'change' }],
        type: [{ required: true, message: '必填项', trigger: 'change' }],
        segmentList: [{ required: true, message: '必填项', trigger: 'change' }],
      },
      allCodeMap: [], // 全量规则集合
      allSegementMap: [], // 带出的segemen分段集合
      markRuleTypeList: [],
      markSegmentTypeList: [],
      markDateFormatList: [],
      markRuleResetPolicyList: [],
      markRuleTableFieldList: [],
      markRuleTableFieldFormatList: [],
      testCodeText: 'X',
      groovyScriptList: [],
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(visible) {
        this.$emit('update:visible', visible)
      },
    },
    totalDigit() {
      return this.subform.segmentList.reduce((total, item) => {
        total += Number(item.ruleCtx.digit || 0)
        return total
      }, 0)
    },
  },
  watch: {
    totalDigit: {
      handler(val) {
        let text = ''
        for (let i = 0; i < val; i++) {
          text += 'X'
        }
        this.testCodeText = text
      },
      immediate: true,
    },
  },
  async created() {
    getSelecteDatas('markRuleType', this.markRuleTypeList)
    getSelecteDatas('markSegmentType', this.markSegmentTypeList)
    getSelecteDatas('markDateFormat', this.markDateFormatList)
    getSelecteDatas('markRuleResetPolicy', this.markRuleResetPolicyList)
    getSelecteDatas('markRuleTableField', this.markRuleTableFieldList)
    getSelecteDatas('markRuleTableFieldFormat', this.markRuleTableFieldFormatList)
    await this.getGroovyScriptList()
    this.init()
  },
  mounted() {},
  methods: {
    init() {
      if (this.dialogType === 'add') {
      }
      if (this.dialogType === 'edit') {
        Api.queryCodeById(this.detailId).then((res) => {
          const segmentList = res.data.segmentList || []

          segmentList.forEach((item, index) => {
            item._index = index
            item._ruleCtxValueKey = item.ruleName + '-value'

            // 回显区分
            if (item.name === 'date') {
              let ruleCtx = JSON.parse(item.ruleCtx['date-template-value'] || '{}')
              ruleCtx.formatMap = Object.keys(ruleCtx.formatMap || {}).map((item) => {
                return {
                  key: item,
                  value: ruleCtx.formatMap[item],
                }
              })
              item.ruleCtx['date-template-value'] = ruleCtx
            } else if (item.name === 'sequence-id') {
              item.ruleCtx['sequence-id-template-value'] = JSON.parse(
                item.ruleCtx['sequence-id-template-value'] || '{}'
              )
            } else if (item.name === 'table-field') {
              let ruleCtx = JSON.parse(item.ruleCtx['table-field-template-value'] || '{}')
              ruleCtx.enumMap = Object.keys(ruleCtx.enumMap || {}).map((item) => {
                return {
                  key: item,
                  value: ruleCtx.enumMap[item],
                }
              })
              let groovy = this.groovyScriptList.find(
                (item) => item.versionKey == ruleCtx.groovy?.code
              )
              ruleCtx.groovy = groovy?.id
              item.ruleCtx['table-field-template-value'] = ruleCtx
            } else if (item.name === 'sequence-letter-id') {
              item.ruleCtx['sequence-letter-id-template-value'] = JSON.parse(
                item.ruleCtx['sequence-letter-id-template-value'] || '{}'
              )
            }
            item.ruleCtx = {
              ...JSON.parse(JSON.stringify(defaultRuleCtx)),
              ...item.ruleCtx,
            }
          })
          this.subform = res.data
        })
      }
    },
    // 随机生成多位数
    generateRandomNumberWithDigits(digits) {
      // 确定随机数的范围
      const min = Math.pow(10, digits - 1)
      const max = Math.pow(10, digits) - 1
      // 生成指定范围内的随机数
      return Math.floor(Math.random() * (max - min + 1) + min)
    },
    handleCodeCheck() {
      this.$refs.subform.validate((valid) => {
        if (!valid) return
        const data = JSON.parse(JSON.stringify(this.subform))
        data.length = this.totalDigit
        let index = 0
        data.segmentList.forEach((item) => {
          let digit = Number(item.ruleCtx.digit || 0)
          if (item.name == 'string') {
            item.ruleName = 'string-template'
            let ruleCtx = item.ruleCtx['string-template-value']
            item.ruleCtx = {
              'string-template-value': ruleCtx,
            }
          }
          if (item.name == 'date') {
            item.ruleName = 'date-template'
            let ruleCtx = item.ruleCtx['date-template-value']
            let formatMap = {}
            ;(ruleCtx.formatMap || []).forEach((ele) => {
              formatMap[ele.key] = ele.value
            })
            ruleCtx.formatMap = formatMap
            item.ruleCtx = {
              'date-template-value': JSON.stringify(ruleCtx),
            }
          }
          if (item.name == 'sequence-id') {
            item.ruleName = 'sequence-id-template'
            let ruleCtx = item.ruleCtx['sequence-id-template-value']
            if (!ruleCtx.key)
              ruleCtx.key = data.code + '_' + Date.now() + '_' + index
            item.ruleCtx = {
              'sequence-id-template-value': JSON.stringify(ruleCtx),
            }
          }
          if (item.name == 'table-field') {
            item.ruleName = 'table-field-template'
            let ruleCtx = item.ruleCtx['table-field-template-value']
            let enumMap = {}
            ;(ruleCtx.enumMap || []).forEach((ele) => {
              enumMap[ele.key] = ele.value
            })
            ruleCtx.enumMap = enumMap
            let groovy = this.groovyScriptList.find((ele) => ele.id == ruleCtx.groovy)
            ruleCtx.groovy = {
              code: groovy?.versionKey,
              version: groovy?.version,
            }
            if (ruleCtx.format != '1') delete ruleCtx.enumMap
            if (ruleCtx.format != '2') delete ruleCtx.groovy
            item.ruleCtx = {
              'table-field-template-value': JSON.stringify(ruleCtx),
            }
          }
          if (item.name == 'sequence-letter-id') {
            item.ruleName = 'sequence-letter-id-template'
            let ruleCtx = item.ruleCtx['sequence-letter-id-template-value']
            if (!ruleCtx.key)
              ruleCtx.key = data.code + '_' + Date.now() + '_' + index
            item.ruleCtx = {
              'sequence-letter-id-template-value': JSON.stringify(ruleCtx),
            }
          }
          item.ruleCtx.index = index
          index += digit
          item.ruleCtx.digit = digit
        })
        Api.testCodeGenerate1({}, data).then((res) => {
          if (res.code == 200) {
            this.testCodeText = res.data
          }
        })
      })
    },
    handle(type, data) {
      if (type === 'cancle') {
        this.dialogVisible = false
      }
      if (type === 'comfirm') {
        this.$refs.subform.validate((valid) => {
          if (!valid) return
          this.$confirm(
            this.$t('messages.sys_$confirm_save_title'),
            this.$t('messages.sys_$confirm_tips'),
            {
              confirmButtonText: this.$t('messages.sys_$confirm_confirm'),
              cancelButtonText: this.$t('messages.sys_$confirm_cancel'),
              type: 'warning',
            }
          )
            .then(() => {
              // 配置提交数据
              const data = JSON.parse(JSON.stringify(this.subform))
              data.length = this.totalDigit
              let index = 0
              data.segmentList.forEach((item) => {
                let digit = Number(item.ruleCtx.digit || 0)
                if (item.name == 'string') {
                  item.ruleName = 'string-template'
                  let ruleCtx = item.ruleCtx['string-template-value']
                  item.ruleCtx = {
                    'string-template-value': ruleCtx,
                  }
                }
                if (item.name == 'date') {
                  item.ruleName = 'date-template'
                  let ruleCtx = item.ruleCtx['date-template-value']
                  let formatMap = {}
                  ;(ruleCtx.formatMap || []).forEach((ele) => {
                    formatMap[ele.key] = ele.value
                  })
                  ruleCtx.formatMap = formatMap
                  item.ruleCtx = {
                    'date-template-value': JSON.stringify(ruleCtx),
                  }
                }
                if (item.name == 'sequence-id') {
                  item.ruleName = 'sequence-id-template'
                  let ruleCtx = item.ruleCtx['sequence-id-template-value']
                  if (!ruleCtx.key)
                    ruleCtx.key = data.code + '_' + Date.now() + '_' + index
                  item.ruleCtx = {
                    'sequence-id-template-value': JSON.stringify(ruleCtx),
                  }
                }
                if (item.name == 'table-field') {
                  item.ruleName = 'table-field-template'
                  let ruleCtx = item.ruleCtx['table-field-template-value']
                  let enumMap = {}
                  ;(ruleCtx.enumMap || []).forEach((ele) => {
                    enumMap[ele.key] = ele.value
                  })
                  ruleCtx.enumMap = enumMap
                  let groovy = this.groovyScriptList.find((ele) => ele.id == ruleCtx.groovy)
                  ruleCtx.groovy = {
                    code: groovy?.versionKey,
                    version: groovy?.version,
                  }
                  if (ruleCtx.format != '1') delete ruleCtx.enumMap
                  if (ruleCtx.format != '2') delete ruleCtx.groovy
                  item.ruleCtx = {
                    'table-field-template-value': JSON.stringify(ruleCtx),
                  }
                }
                if (item.name == 'sequence-letter-id') {
                  item.ruleName = 'sequence-letter-id-template'
                  let ruleCtx = item.ruleCtx['sequence-letter-id-template-value']
                  if (!ruleCtx.key)
                    ruleCtx.key = data.code + '_' + Date.now() + '_' + index
                  item.ruleCtx = {
                    'sequence-letter-id-template-value': JSON.stringify(ruleCtx),
                  }
                }
                item.ruleCtx.index = index
                index += digit
                item.ruleCtx.digit = digit
              })
              // 新增
              if (this.dialogType === 'add') {
                Api.saveCode(data).then((res) => {
                  this.dialogVisible = false
                })
              }
              // 更新
              if (this.dialogType === 'edit') {
                Api.updateCode(data).then((res) => {
                  this.dialogVisible = false
                })
              }
            })
            .catch(() => {})
        })
      }
      if (type === 'search') {
      }
      if (type === 'select') {
      }
      if (type === 'delete') {
      }
    },
    handleAddSegment() {
      this.subform.segmentList.push({
        name: null,
        ruleName: null,
        ruleCtx: {
          digit: null,
          index: null,
          'string-template-value': null,
          'date-template-value': {
            format: null,
            formatMap: [],
          },
          'sequence-id-template-value': {
            initValue: null,
            step: null,
            maxValue: null,
            resetPolicy: [],
          },
          'table-field-template-value': {
            table: null,
            field: null,
            format: null,
            enumMap: [],
            groovy: null,
          },
          'sequence-letter-id-template-value': {
            initValue: null,
            step: null,
            charset: null,
            resetPolicy: [],
          },
        },
      })
    },
    handleDeleteSegment(index) {
      this.subform.segmentList.splice(index, 1)
    },
    handleAddFormatMap(index) {
      this.subform.segmentList[index].ruleCtx['date-template-value'].formatMap.push({
        key: null,
        value: null,
      })
    },
    handleDeleteFormatMap(i, j) {
      this.subform.segmentList[i].ruleCtx['date-template-value'].formatMap.splice(j, 1)
    },
    handleDeleteEnumMap(i, j) {
      this.subform.segmentList[i].ruleCtx['table-field-template-value'].enumMap.splice(j, 1)
    },
    handleAddEnumMap(index) {
      this.subform.segmentList[index].ruleCtx['table-field-template-value'].enumMap.push({
        key: null,
        value: null,
      })
    },
    getFieldList(table) {
      if (!table && table != '0') return []
      let matched = this.markRuleTableFieldList.find((item) => item.value == table)
      let map = matched ? JSON.parse(matched.extendValue || '{}') : {}
      return Object.keys(map).map((key) => {
        return {
          label: key,
          value: map[key],
        }
      })
    },
    handleDateFormatChange(val, index) {
      let matched = this.markDateFormatList.find((item) => item.value == val)
      let map = matched ? JSON.parse(matched.entityField || '{}') : {}
      this.subform.segmentList[index].ruleCtx['date-template-value'].formatMap = Object.keys(map)
        .map((key) => ({
          key,
          value: map[key],
        }))
        .sort((a, b) => (a.key < b.key ? -1 : 1))
      let digit = Number(matched?.extendValue || 0)
      this.subform.segmentList[index].ruleCtx.digit = digit
    },
    async getGroovyScriptList() {
      await currencyApi
        .currencyPost(`CodeController/selectList`, {
          'language.EQ': 'groovy',
        })
        .then((res) => {
          this.groovyScriptList = res.data
        })
    },
    handleSegmentNameChange(val, index) {
      console.log(val, index)
      if (val == 'sequence-letter-id') {
        const matched = this.markSegmentTypeList.find((item) => item.value == val)
        this.subform.segmentList[index].ruleCtx['sequence-letter-id-template-value'].charset =
          matched.entityField
      }
    },
  },
}
</script>

<style scoped lang="less">
.title {
  margin-bottom: 25px;
  padding-left: 5px;
  font-size: 18px;
  border-left: 5px solid #409eff;
  border-bottom: none;
}
.segment-head {
  border-bottom: 1px solid silver;
  padding-bottom: 0px;
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  overflow-x: scroll;
  height: 80px;
}
.segment-add {
  padding: 5px;
  background-color: #0e86ff;
  height: 25px;
  width: 25px;
  border-radius: 3px;
  line-height: 15px;
  color: #fff;
  margin-left: 20px;
  text-align: center;
}
.segment-add:hover {
  background-color: #409eff;
  cursor: pointer;
}

.segment-item {
  white-space: nowrap;
  margin-left: 20px;
  padding: 2px 10px;
  position: relative;
  border-radius: 3px;
  background-color: #eeeeee;
  border: 1.5px solid #409eff40;
}
.segment-item:hover {
  margin-left: 20px;
  padding: 2px 10px;
  position: relative;
  background-color: #409eff40;
  cursor: pointer;
  text-decoration: underline;
  color: #409eff;
  border: 1.5px dashed #409eff;
}
.segment-del {
  position: absolute;
  background-color: #ff5151ce;
  height: 12px;
  width: 15px;
  border-radius: 15px;
  line-height: 9px;
  text-align: center;
  color: #fff;
  top: -3px;
  right: -5px;
}
.segment-del:hover {
  background-color: #fd1e1e;
  cursor: pointer;
}
.segment-body {
  display: flex;
  flex-direction: column;
}
.dialog ::v-deep .el-form-item__content {
  width: calc(100% - 120px);
}

.CodeMirror-selected {
  background-color: blue !important;
}
.CodeMirror-selectedtext {
  color: white !important;
}
.cm-matchhighlight {
  background-color: #ae00ae;
}
.CodeMirror-hints {
  z-index: 2000 !important;
}
.CodeMirror {
  height: 100% !important;
}
.test-code {
  padding: 10px;
  background-color: #f3f4f6;
  border-radius: 10px;
  font-size: 18px;
}
.flex-line {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  justify-content: space-between;
  > div {
    flex: 1;
  }
}
.enumList {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
}
.enumItem {
  display: flex;
  align-items: center;
  gap: 5px;
  width: 100%;
}
</style>
