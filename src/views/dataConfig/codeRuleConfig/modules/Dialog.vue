<template>
  <div>
    <el-dialog
      class="dialog"
      :title="subform.id ? $t('messages.edit') : $t('messages.common_add')"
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
        <el-row style="margin-bottom: 50px">
          <el-col :span="24" class="title">{{ $t('messages.current_baseInfo') }}：</el-col>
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
        </el-row>

        <!-- 编码规则 -->
        <el-row>
          <el-col
            :span="24"
            style="
              margin-bottom: 25px;
              padding-left: 5px;
              font-size: 18px;
              border-left: 5px solid #409eff;
            "
          >
            {{ $t('messages.codeRuleConfig_menu') }}
            ：<el-button type="primary" plain size="small" @click="handleCodeCheck"
              ><el-icon><Coordinate /></el-icon>{{$t('messages.CodeTest_i18')}}</el-button
            >
          </el-col>

          <el-col :span="24">
            <el-form-item
              :label="$t('messages.codeRuleConfig_SegmentRuleConfig')"
              style="width: 100%"
              prop="segmentList"
            >
              <div style="width: 100%; background-color: aliceblue">
                <!-- 头 -->
                <el-col :span="24" class="segment-head">
                  <!-- <draggable
                    class="components-draggable"
                    style="display: flex"
                    :list="subform.segmentList"
                    :group="{ name: 'componentsGroup' }"
                    @add="addExhibition"
                    @end="endExhibition"
                    animation="300"
                    :sort="true"
                  >
                    <div
                      class="segment-item"
                      :class="{ draggable: true }"
                      :id="item._index"
                      :style="
                        index === curSegmentItem._index
                          ? 'text-decoration: underline;background-color: #409EFF40;color: #409EFF;'
                          : ''
                      "
                      type="info"
                      v-for="(item, index) in subform.segmentList"
                      :key="index"
                      @click="onSelectSegment(item, index)"
                    >
                      <span>{{ item._segmentCase }}</span>
                      <div class="segment-del" @click="handDelSegment(index)">x</div>
                    </div>
                  </draggable> -->
                  <draggable
                    class="components-draggable"
                    style="display: flex"
                    :list="subform.segmentList"
                    :group="{ name: 'componentsGroup' }"
                    @add="addExhibition"
                    @end="endExhibition"
                    animation="300"
                    :sort="true"
                  >
                    <template #item="{ element, index }">
                      <div
                        class="segment-item"
                        :class="{ draggable: true }"
                        :id="element._index"
                        :style="
                          index === curSegmentItem._index
                            ? 'text-decoration: underline;background-color: #409EFF40;color: #409EFF;'
                            : ''
                        "
                        type="info"
                        @click="onSelectSegment(element, index)"
                      >
                        <span>{{ element._segmentCase }}</span>
                        <div class="segment-del" @click="handDelSegment(index)">x</div>
                      </div>
                    </template>
                  </draggable>
                  <div class="segment-add" @click="handAddSegment">
                    <el-icon><Plus /></el-icon>
                  </div>
                </el-col>
                <!-- segement 测试按钮 -->
                <el-col :span="24">
                  <el-button
                    type="primary"
                    plain
                    size="small"
                    style="margin-bottom: 20px"
                    @click="handleSegementCheck"
                    ><el-icon><Coordinate /></el-icon>{{$t('messages.SegementTest_i18')}}</el-button
                  >
                </el-col>
                <!-- 身 -->
                <el-col :span="24" class="segment-body" v-if="isShowSegmentBody">
                  <el-form-item :label="$t('messages.current_type')" label-width="100px">
                    <el-select
                      v-model="curSegmentItem.ruleName"
                      :placeholder="$t('messages.sys_placeholder_select')"
                      @change="onSelectSegmentItemName"
                      style="width: 50%"
                    >
                      <el-option
                        v-for="item in segmentTypeMap"
                        :key="item.value"
                        :label="item.label"
                        :value="item.extendValue"
                      />
                    </el-select>
                  </el-form-item>
                  <el-form-item :label="$t('messages.current_name')" label-width="100px">
                    <el-input
                      v-model="curSegmentItem.name"
                      :placeholder="$t('messages.sys_placeholder_input')"
                      style="width: 50%"
                    />
                  </el-form-item>

                  <!-- 字符 -->
                  <template v-if="curSegmentItem.ruleName === 'string-template'">
                    <!-- <el-form-item :label="$t('messages.codeRuleConfig_Digit')" label-width="100px">
                      <el-input-number v-model="curSegmentItem.ruleCtx['digit']" :min="0" @change="onOrderNumChange" style="width: 50%;"/>
                    </el-form-item> -->
                    <el-form-item
                      :label="$t('messages.codeRuleConfig_TemplateValue')"
                      label-width="100px"
                    >
                      <el-input
                        v-model="curSegmentItem._templateValue"
                        style="width: 50%"
                        @change="setCurDigit"
                      />
                    </el-form-item>
                  </template>
                  <!-- 随机数 -->
                  <template v-if="curSegmentItem.ruleName === 'random-number-template'">
                    <el-form-item :label="$t('messages.codeRuleConfig_Digit')" label-width="100px">
                      <el-input-number
                        v-model="curSegmentItem.ruleCtx['digit']"
                        :min="0"
                        @change="onOrderNumChange"
                        style="width: 50%"
                      />
                    </el-form-item>
                    <!-- <el-form-item :label="$t('messages.codeRuleConfig_TemplateValue')" label-width="100px">
                      <el-input-number disabled v-model="curSegmentItem._templateValue" :min="0" style="width: 50%;"/>
                    </el-form-item> -->
                  </template>
                  <!-- 日期 -->
                  <template v-if="curSegmentItem.ruleName === 'date-template'">
                    <el-form-item :label="$t('messages.codeRuleConfig_Format')" label-width="100px">
                      <el-select
                        v-model="curSegmentItem._templateValue"
                        :placeholder="$t('messages.sys_placeholder_select')"
                        @change="onDataTemplateValueChange"
                        style="width: 50%"
                      >
                        <el-option
                          v-for="item in dateFormatMap"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        />
                      </el-select>
                    </el-form-item>
                  </template>
                  <!-- 自定义 -->
                  <template v-if="curSegmentItem.ruleName === 'oem-template'">
                    <el-form-item
                      :label="$t('messages.codeRuleConfig_SegmentValue')"
                      label-width="100px"
                    >
                      <div style="width: 100%">
                        <Codemirror
                          v-model="curSegmentItem._templateValue"
                          :options="options"
                          :extensions="[oneDark, javascript(), xml(), css()]"
                          class="code"
                          style="height: 600px"
                        />
                      </div>
                      <!-- <el-input type="textarea" maxlength="100" v-model="curSegmentItem._templateValue" show-word-limit style="width: 50%"></el-input> -->
                    </el-form-item>
                  </template>
                  <!-- 嵌套编码规则 -->
                  <template v-if="curSegmentItem.ruleName === 'segment-fetch-template'">
                    <el-form-item
                      :label="$t('messages.codeRuleConfig_SegmentCodeRule')"
                      :prop="curSegmentItem._ruleCtxValueKey"
                      :rules="[
                        {
                          required: false,
                          message: $t('messages.sys_placeholder_select'),
                          trigger: 'blur',
                        },
                      ]"
                      label-width="100px"
                    >
                      <div style="display: flex">
                        <el-select
                          v-model="curSegmentItem._codeId"
                          :placeholder="$t('messages.sys_placeholder_select')"
                          @change="onSelectCode"
                          style="width: 200px"
                        >
                          <el-option
                            v-for="(item, index) in allCodeMap"
                            :key="index"
                            :label="item.name"
                            :value="item.id"
                          />
                        </el-select>
                        <el-select
                          style="margin-left: 10px; width: 200px"
                          multiple
                          v-model="curSegmentItem._segmentIds"
                          :placeholder="$t('messages.sys_placeholder_select')"
                          @change="onSelectSegmentIds"
                        >
                          <el-option
                            v-for="(item, index) in allSegementMap"
                            :key="index"
                            :label="item.name"
                            :value="item.id"
                          />
                        </el-select>
                      </div>
                    </el-form-item>
                  </template>
                  <!-- 随机字符 -->
                  <template v-if="curSegmentItem.ruleName === 'random-charset-template'">
                    <el-form-item :label="$t('messages.codeRuleConfig_Digit')" label-width="100px">
                      <el-input-number
                        v-model="curSegmentItem.ruleCtx['digit']"
                        :min="0"
                        @change="onOrderNumChange"
                        style="width: 50%"
                      />
                    </el-form-item>
                  </template>
                  <!-- 数字 -->
                  <template v-if="curSegmentItem.ruleName === 'number-template'">
                    <!-- <el-form-item :label="$t('messages.codeRuleConfig_Digit')" label-width="100px">
                      <el-input-number v-model="curSegmentItem.ruleCtx['digit']" :min="0" @change="onOrderNumChange" style="width: 50%;"/>
                    </el-form-item> -->
                    <el-form-item
                      :label="$t('messages.codeRuleConfig_TemplateValue')"
                      label-width="100px"
                    >
                      <el-input
                        v-model="curSegmentItem._templateValue"
                        style="width: 50%"
                        @change="setCurDigit"
                      />
                    </el-form-item>
                  </template>
                  <!-- 流水码 -->
                  <template v-if="curSegmentItem.ruleName === 'sequence-id-template'">
                    <el-form-item
                      :label="$t('messages.BusinessKeyLength_i18')"
                      :prop="curSegmentItem._ruleCtxValueKey"
                      :rules="[
                        {
                          required: false,
                          message: $t('messages.sys_placeholder_input'),
                          trigger: 'blur',
                        },
                      ]"
                      label-width="100px"
                    >
                      <div style="display: flex">
                        <el-input
                          v-model="curSegmentItem._key"
                          :placeholder="$t('messages.sys_placeholder_input')"
                          style="width: 200px"
                        />
                        <el-input-number
                          v-model="curSegmentItem._length"
                          :min="0"
                          @change="setCurDigit"
                          :placeholder="$t('messages.sys_placeholder_input')"
                          style="width: 200px"
                        />
                      </div>
                    </el-form-item>
                  </template>
                  <!-- 字母流水码 -->
                  <template v-if="curSegmentItem.ruleName === 'sequence-letter-id-template'">
                    <el-form-item
                      :label="$t('messages.BusinessKeyLength_i18')"
                      :prop="curSegmentItem._ruleCtxValueKey"
                      :rules="[
                        {
                          required: false,
                          message: $t('messages.sys_placeholder_input'),
                          trigger: 'blur',
                        },
                      ]"
                      label-width="100px"
                    >
                      <div style="display: flex">
                        <el-input
                          v-model="curSegmentItem._key"
                          :placeholder="$t('messages.sys_placeholder_input')"
                          style="width: 200px"
                        />
                        <el-input-number
                          v-model="curSegmentItem._length"
                          :min="0"
                          @change="setCurDigit"
                          :placeholder="$t('messages.sys_placeholder_input')"
                          style="width: 200px"
                        />
                      </div>
                    </el-form-item>
                  </template>
                </el-col>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template v-slot:footer>
        <span class="dialog-footer">
          <el-button @click="handle('cancle')">{{$t('messages.common_cancel')}}</el-button>
          <el-button v-if="dialogType !== 'detail'" type="primary" @click="handle('comfirm')"
            >{{$t('messages.common_confirm')}}</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getSelecteDatas } from '@/utils/select'
import * as Api from '@/api/dataConfig/codeRuleConfig'
import { Codemirror } from 'vue-codemirror'
import draggable from 'vuedraggable'
import { javascript } from '@codemirror/lang-javascript'
import { xml } from '@codemirror/lang-xml'
import { css } from '@codemirror/lang-css'
import { oneDark } from '@codemirror/theme-one-dark'
// import 'codemirror/lib/codemirror.css'
// import 'codemirror/mode/javascript/javascript.js'
// import 'codemirror/mode/velocity/velocity.js'
// import 'codemirror/theme/blackboard.css'
// import 'codemirror/mode/javascript/javascript.js'
// import 'codemirror/mode/xml/xml.js'
// import 'codemirror/mode/htmlmixed/htmlmixed.js'
// import 'codemirror/mode/css/css.js'
// import 'codemirror/mode/yaml/yaml.js'
// import 'codemirror/mode/sql/sql.js'
// import 'codemirror/mode/python/python.js'
// import 'codemirror/mode/markdown/markdown.js'
// import 'codemirror/addon/hint/show-hint.css'
// import 'codemirror/addon/hint/show-hint.js'
// import 'codemirror/addon/hint/javascript-hint.js'
// import 'codemirror/addon/hint/xml-hint.js'
// import 'codemirror/addon/hint/css-hint.js'
// import 'codemirror/addon/hint/html-hint.js'
// import 'codemirror/addon/hint/sql-hint.js'
// import 'codemirror/addon/hint/anyword-hint.js'
// import 'codemirror/addon/lint/lint.css'
// import 'codemirror/addon/lint/lint.js'
// import 'codemirror/addon/lint/json-lint'
// import 'codemirror/addon/fold/foldcode.js'
// import 'codemirror/addon/fold/foldgutter.js'
// import 'codemirror/addon/fold/foldgutter.css'
// import 'codemirror/addon/fold/brace-fold.js'
// import 'codemirror/addon/fold/xml-fold.js'
// import 'codemirror/addon/fold/comment-fold.js'
// import 'codemirror/addon/fold/markdown-fold.js'
// import 'codemirror/addon/fold/indent-fold.js'
// import 'codemirror/addon/edit/closebrackets.js'
// import 'codemirror/addon/edit/closetag.js'
// import 'codemirror/addon/edit/matchtags.js'
// import 'codemirror/addon/edit/matchbrackets.js'
// import 'codemirror/addon/selection/active-line.js'
// import 'codemirror/addon/search/jump-to-line.js'
// import 'codemirror/addon/dialog/dialog.js'
// import 'codemirror/addon/dialog/dialog.css'
// import 'codemirror/addon/search/searchcursor.js'
// import 'codemirror/addon/search/search.js'
// import 'codemirror/addon/display/autorefresh.js'
// import 'codemirror/addon/selection/mark-selection.js'
// import 'codemirror/addon/search/match-highlighter.js'

export default {
  components: {
    Codemirror,
    draggable,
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
    detailId: {
      type: Number,
      required: false,
    },
  },
  data() {
    return {
      javascript,
      xml,
      css,
      oneDark,
      subform: {
        segmentList: [],
      },
      curSegmentItem: {
        ruleCtx: {
          digit: null,
          _templateValue: null,
        },
      },
      options: {
        theme: 'blackboard',
        mode: 'text/velocity',
        lineWrapping: true,
        lineNumbers: true,
        autofocus: true,
        smartIndent: false,
        autocorrect: true,
        spellcheck: true,
        lint: true,
        gutters: ['CodeMirror-lint-markers', 'CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
        foldGutter: true,
        autoCloseBrackets: true,
        autoCloseTags: true,
        matchTags: { bothTags: true },
        matchBrackets: true,
        styleActiveLine: true,
        autoRefresh: true,
        highlightSelectionMatches: {
          minChars: 2,
          style: 'matchhighlight',
          showToken: true,
        },
        styleSelectedText: true,
        enableAutoFormatJson: true,
        defaultJsonIndentation: 2,
      },
      curHoverSegmentItem: {},
      rules: {
        name: [{ required: true, message: '必填项', trigger: 'change' }],
        objectType: [{ required: true, message: '必填项', trigger: 'change' }],
      },
      objectTypeMap: [], // 对象类型集合
      segmentTypeMap: [], // segment类型集合
      dateFormatMap: [], // segment类型集合
      allCodeMap: [], // 全量规则集合
      allSegementMap: [], // 带出的segemen分段集合
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.processNoteDialogVisible
      },
      set(visible) {
        this.$emit('updateProcessNoteDialogVisible', visible)
      },
    },
    // 判断segment 表单是否显示
    isShowSegmentBody() {
      return this.curSegmentItem._index != null
    },
  },
  watch: {
    curSegmentItem: {
      handler(val) {
        if (val._ruleCtxValueKey) {
          if (val.ruleName === 'segment-fetch-template') {
            this.curSegmentItem.ruleCtx[val._ruleCtxValueKey] = JSON.stringify({
              codeId: val._codeId,
              segmentIdList: val._segmentIds || [],
            })
          } else if (val.ruleName === 'sequence-id-template') {
            this.curSegmentItem.ruleCtx[val._ruleCtxValueKey] = JSON.stringify({
              key: val._key,
              length: val._length,
            })
          } else if (val.ruleName === 'sequence-letter-id-template') {
            this.curSegmentItem.ruleCtx[val._ruleCtxValueKey] = JSON.stringify({
              key: val._key,
              length: val._length,
            })
          } else {
            this.curSegmentItem.ruleCtx[val._ruleCtxValueKey] = val._templateValue
          }
          // this.$set(this.subform.segmentList, this.curSegmentItem._index, this.curSegmentItem)
          this.subform.segmentList[this.curSegmentItem._index] = this.curSegmentItem
        }
      },
      deep: true,
    },
  },
  created() {
    getSelecteDatas('objectType', this.objectTypeMap)
    getSelecteDatas('dateFormat', this.dateFormatMap)
    getSelecteDatas('segmentType', this.segmentTypeMap)
    Api.listAll().then((res) => {
      this.allCodeMap = res.data
      this.init()
    })
  },
  mounted() {},
  methods: {
    init() {
      if (this.dialogType === 'add') {
        // 默认至少一项
        this.handAddSegment()
        // 默认选中第一项
        this.onSelectSegment(this.subform.segmentList[0], 0)
      }
      if (this.dialogType === 'edit') {
        Api.queryCodeById(this.detailId).then((res) => {
          console.log(res, 'res')
          res.data = res.data || []
          const segmentList = res.data.segmentList || []

          segmentList.forEach((item, index) => {
            item._index = index
            item._ruleCtxValueKey = item.ruleName + '-value'

            // 回显区分
            if (item.ruleName === 'segment-fetch-template') {
              const _templateValue = JSON.parse(item.ruleCtx[item.ruleName + '-value'] || '{}')
              item._codeId = _templateValue.codeId
              const selectCodeObj = this.allCodeMap.filter((v) => v.id === item._codeId)[0] || {}
              this.allSegementMap = selectCodeObj.segmentList || []

              item._segmentIds = _templateValue.segmentIdList
              item._segmentCase = this.getSegmentCaseByIds(item._segmentIds)
            } else if (item.ruleName === 'oem-template') {
              item._templateValue = item.ruleCtx[item.ruleName + '-value']
              item._segmentCase = 'O'
            } else if (item.ruleName === 'sequence-id-template') {
              const _templateValue = JSON.parse(item.ruleCtx[item.ruleName + '-value'] || '{}')
              item._key = _templateValue.key
              item._length = _templateValue.length
            } else if (item.ruleName === 'sequence-letter-id-template') {
              const _templateValue = JSON.parse(item.ruleCtx[item.ruleName + '-value'] || '{}')
              item._key = _templateValue.key
              item._length = _templateValue.length
            } else {
              item._templateValue = item.ruleCtx[item.ruleName + '-value']
              for (let i = 0; i < item.ruleCtx.digit; i++) {
                item._segmentCase = (item._segmentCase || '') + 'X'
              }
            }
          })
          // this.$set(this, 'subform', res.data)
          this.subform = res.data
          this.onSelectSegment(this.subform.segmentList[0], 0)

          // 额外的回显逻辑
          if (this.curSegmentItem.ruleName === 'sequence-id-template') {
            this.setCurDigit(this.curSegmentItem._length)
          }
          // 额外的回显逻辑
          if (this.curSegmentItem.ruleName === 'sequence-letter-id-template') {
            this.setCurDigit(this.curSegmentItem._length)
          }
        })
      }
    },
    onSelectCode(val) {
      if (val) {
        const selectItem = this.allCodeMap.filter((item) => item.id === val)[0] || {}
        this.allSegementMap = selectItem.segmentList || []
      } else {
        this.allSegementMap = []
      }
      this.curSegmentItem._segmentIds = []
    },
    onSelectSegment(item, index) {
      item._index = index
      item.ruleCtx = {
        ...item.ruleCtx,
      }
      // this.$set(this, 'curSegmentItem', item)
      this.curSegmentItem = item
    },
    onSelectSegmentItemName(val) {
      const selectRule = this.segmentTypeMap.filter((item) => item.extendValue === val)[0] || {}

      if (this.curSegmentItem._ruleCtxValueKey) {
        this.curSegmentItem.ruleCtx[this.curSegmentItem._ruleCtxValueKey] = undefined
        this.curSegmentItem.ruleCtx['digit'] = undefined
      }
      this.curSegmentItem = {
        id: this.curSegmentItem.id,
        _index: this.curSegmentItem._index,
        ruleCtx: this.curSegmentItem.ruleCtx,
        ruleName: val,
        name: selectRule.value,
      }
      this.curSegmentItem._ruleCtxValueKey = val + '-value'
      // 默认0位数，输入位数或其他信息后计算位数重新赋值
      this.onOrderNumChange(0)
    },
    onSelectSegmentIds(ids) {
      if (ids != null && ids.length > 0) {
        let degit = 0
        const selectSegments = this.allSegementMap.filter((item) => ids.includes(item.id))
        const code = this.setCaseCOdeRule(selectSegments)

        ids.forEach((id) => {
          this.allSegementMap.forEach((v) => {
            if (v.id === id) {
              degit = degit + Number(v.ruleCtx.digit || 0)
            }
          })
        })
        this.curSegmentItem.ruleCtx.digit = degit
        this.curSegmentItem._segmentCase = code
        // this.onOrderNumChange(degit)
      } else {
        this.onOrderNumChange(0)
      }
    },
    // 字符/数字 不需要手动输入位数，但根据输入值长度计算出位数
    setCurDigit(val) {
      if (val) {
        this.curSegmentItem.ruleCtx['digit'] = val.length || val
        this.onOrderNumChange(val.length || val)
      } else {
        this.curSegmentItem.ruleCtx['digit'] = undefined
        this.onOrderNumChange(0)
      }
    },
    getSegmentCaseByIds(ids) {
      if (ids != null && ids.length > 0) {
        const selectSegments = this.allSegementMap.filter((item) => ids.includes(item.id))
        const code = this.setCaseCOdeRule(selectSegments)
        console.log(code, 'code')
        return code
      } else {
        return ''
      }
    },
    onOrderNumChange(val) {
      // this.$set(this.curSegmentItem, '_segmentCase', '')
      this.curSegmentItem['_segmentCase'] = ''
      for (let i = 0; i < val; i++) {
        // this.$set(this.curSegmentItem, '_segmentCase', this.curSegmentItem._segmentCase + 'X')
        this.curSegmentItem['_segmentCase'] = this.curSegmentItem._segmentCase + 'X'
      }
      if (
        this.curSegmentItem.ruleName === 'random-number-template' ||
        this.curSegmentItem.ruleName === 'random-charset-template'
      ) {
        this.curSegmentItem._templateValue = val
      }
      // oem-template模板默认显示OEM，其他默认显示 _ ;
      if (!val) {
        if (this.curSegmentItem.ruleName === 'oem-template') {
          // this.$set(this.curSegmentItem, '_segmentCase', 'O')
          this.curSegmentItem['_segmentCase'] = 'O'
        } else {
          // this.$set(this.curSegmentItem, '_segmentCase', ' _ ')
          this.curSegmentItem['_segmentCase'] = ' _ '
        }
      }
    },
    onDataTemplateValueChange(val) {
      const selectItem = this.dateFormatMap.filter((item) => item.value === val)[0] || {}
      this.curSegmentItem.ruleCtx['digit'] = selectItem.extendValue
      this.onOrderNumChange(this.curSegmentItem.ruleCtx['digit'])
    },
    handAddSegment() {
      this.subform.segmentList.push({
        _segmentCase: ' _ ',
        // codeInfoList:[{}]
      })
      this.onSelectSegment(
        this.subform.segmentList[this.subform.segmentList.length - 1],
        this.subform.segmentList.length - 1,
      )
    },
    // handleDelCodeInfo(index){
    //   this.curSegmentItem.codeInfoList.splice(index,1)
    // },
    // handleAddCodeInfo(item){
    //   this.curSegmentItem.codeInfoList.push({})
    // },
    handDelSegment(index) {
      this.$confirm(
        this.$t('messages.sys_$confirm_delete_title'),
        this.$t('messages.sys_$confirm_tips'),
        {
          confirmButtonText: this.$t('messages.sys_$confirm_confirm'),
          cancelButtonText: this.$t('messages.sys_$confirm_cancel'),
          type: 'warning',
        },
      )
        .then(() => {
          if (index === this.curSegmentItem._index) {
            this.curSegmentItem = {}
          }
          this.subform.segmentList.splice(index, 1)
        })
        .catch(() => {})
    },
    // 随机生成多位数
    generateRandomNumberWithDigits(digits) {
      // 确定随机数的范围
      const min = Math.pow(10, digits - 1)
      const max = Math.pow(10, digits) - 1
      // 生成指定范围内的随机数
      return Math.floor(Math.random() * (max - min + 1) + min)
    },
    setCaseCOdeRule(list = []) {
      let code = ''
      list.forEach((item, index) => {
        if (item.ruleName === 'oem-template') {
          code = code + 'O'
        } else {
          for (let i = 0; i < item.ruleCtx.digit; i++) {
            code = code + 'X'
          }
        }
      })
      return code
    },
    handleCodeCheck() {
      const segmentList = JSON.parse(JSON.stringify(this.subform.segmentList || []))
      // 校验 (value是map的规则需要单独判断)
      const checkList = []
      segmentList.forEach((item) => {
        if (!item.ruleName || !item.name) {
          // 规则、名称必填
          checkList.push(false)
        } else if (
          item.ruleName === 'segment-fetch-template' &&
          (!item._codeId || item._segmentIds.length === 0)
        ) {
          // 嵌套编码规则检验
          checkList.push(false)
        } else if (
          item.ruleName === 'sequence-id-template' &&
          (!item._key || item._length == null)
        ) {
          // 流水码规则检验
          checkList.push(false)
        } else if (
          item.ruleName === 'sequence-letter-id-template' &&
          (!item._key || item._length == null)
        ) {
          // 流水码规则检验
          checkList.push(false)
        } else if (!item.ruleCtx[item._ruleCtxValueKey]) {
          // 其他规则检验
          checkList.push(false)
        } else {
          // 检验通过
          checkList.push(true)
        }
      })
      if (checkList.includes(false))
        return this.$message.warning(this.$t('messages.sys_$message_checkAll'))

      let digit = 0
      let data = {}
      segmentList.forEach((item) => {
        digit = digit + Number(item.ruleCtx.digit)
        data = {
          ...data,
          ...item.ruleCtx,
          digit: undefined,
        }
      })
      data.digit = digit

      const params = {
        ruleNameList: segmentList.map((item) => item.ruleName).join(','),
      }

      console.log(params, 'params')
      console.log(data, 'data')
      Api.testCodeGenerate1(params, data).then((res) => {
        if (res.code == 200) {
          this.$message.success(`Generate Code: ${res.data}`)
        } else {
          this.$message.error(`error`)
        }
      })
    },
    handleSegementCheck() {
      if (!this.curSegmentItem.ruleName || !this.curSegmentItem.name) {
        // 规则、名称必填
        return this.$message.warning(this.$t('messages.sys_$message_checkAll'))
      } else if (
        this.curSegmentItem.ruleName === 'segment-fetch-template' &&
        (!this.curSegmentItem._codeId || this.curSegmentItem._segmentIds.length === 0)
      ) {
        // 嵌套编码规则检验
        return this.$message.warning(this.$t('messages.sys_$message_checkAll'))
      } else if (
        this.curSegmentItem.ruleName === 'sequence-id-template' &&
        (!this.curSegmentItem._key || this.curSegmentItem._length == null)
      ) {
        // 流水码规则检验
        return this.$message.warning(this.$t('messages.sys_$message_checkAll'))
      } else if (
        this.curSegmentItem.ruleName === 'sequence-letter-id-template' &&
        (!this.curSegmentItem._key || this.curSegmentItem._length == null)
      ) {
        // 字母流水码规则检验
        return this.$message.warning(this.$t('messages.sys_$message_checkAll'))
      } else if (!this.curSegmentItem.ruleCtx[this.curSegmentItem._ruleCtxValueKey]) {
        // 其他规则检验
        return this.$message.warning(this.$t('messages.sys_$message_checkAll'))
      }

      const params = {
        ruleName: this.curSegmentItem.ruleName,
      }
      const data = {
        ...this.curSegmentItem.ruleCtx,
      }
      Api.testSegmentGenerate(params, data).then((res) => {
        if (res.code == 200) {
          this.$message.success(`Generate segmentCode: ${res.data}`)
        } else {
          this.$message.error(`error`)
        }
      })
    },
    handle(type, data) {
      if (type === 'cancle') {
        this.dialogVisible = false
      }
      if (type === 'comfirm') {
        this.$refs.subform.validate((valid) => {
          if (!valid) return
          // 校验 (value是map的规则需要单独判断)
          const segmentList = JSON.parse(JSON.stringify(this.subform.segmentList || []))
          const checkList = []
          segmentList.forEach((item) => {
            if (!item.ruleName || !item.name) {
              // 规则、名称必填
              checkList.push(false)
            } else if (
              item.ruleName === 'segment-fetch-template' &&
              (!item._codeId || item._segmentIds.length === 0)
            ) {
              // 嵌套编码规则检验
              checkList.push(false)
            } else if (
              item.ruleName === 'sequence-id-template' &&
              (!item._key || item._length == null)
            ) {
              // 流水码规则检验
              checkList.push(false)
            } else if (
              item.ruleName === 'sequence-letter-id-template' &&
              (!item._key || item._length == null)
            ) {
              // 字母流水码规则检验
              checkList.push(false)
            } else if (!item.ruleCtx[item._ruleCtxValueKey]) {
              // 其他规则检验
              checkList.push(false)
            } else {
              // 检验通过
              checkList.push(true)
            }
          })
          if (checkList.includes(false))
            return this.$message.warning(this.$t('messages.sys_$message_checkAll'))

          this.$confirm(
            this.$t('messages.sys_$confirm_save_title'),
            this.$t('messages.sys_$confirm_tips'),
            {
              confirmButtonText: this.$t('messages.sys_$confirm_confirm'),
              cancelButtonText: this.$t('messages.sys_$confirm_cancel'),
              type: 'warning',
            },
          )
            .then(() => {
              // 配置提交数据
              const data = JSON.parse(JSON.stringify(this.subform))
              data.segmentList.forEach((item) => {
                delete item._codeId
                delete item._index
                delete item._segmentCase
                delete item._segmentIds
                delete item._ruleCtxValueKey
                delete item._templateValue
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
    setStrFristToUp(str = '') {
      if (typeof str === 'string' && /^[a-zA-Z]+$/.test(str)) {
        const strArr = str.split('')
        strArr[0] = strArr[0].toLocaleUpperCase()
        return strArr.join('')
      } else {
        return str
      }
    },
    thisChangeParentData(key, value) {
      this[key] = JSON.parse(JSON.stringify(value))
    },
    //更新处理页面组件逻辑
    addExhibition(e) {
      const data = cloneDeep(this.exhibitionList[e.newIndex])
      this.handleDefaultValue(data)
      this.exhibitionList[e.newIndex] = data
    },
    endExhibition(e) {
      // 默认选中变换后的数据作为当前选中项
      this.onSelectSegment(this.subform.segmentList[e.newIndex], e.newIndex)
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
</style>
