<template>
  <el-aside width="100%" class="right">
    <!-- <el-scrollbar> -->
    <div style="height: 400px; overflow-y: scroll">
      <el-form label-position="left" label-width="110px">
        <el-form-item label="pageKey">
          <el-input v-model="rightPanelData.pageKey" />
        </el-form-item>
        <el-form-item label="dynamicCode">
          <el-input v-model="rightPanelData.dynamicCode" :rows="5" type="textarea" />
        </el-form-item>
        <!-- <el-form-item label="输入框label名">
          <el-input v-model="rightPanelData.labelName" />
        </el-form-item> -->
        <el-form-item
          :label="$t('messages.generateFromConfig_titlePosition')"
          v-if="
            fromConfig &&
            JSON.stringify(fromConfig) !== '{}' &&
            (rightPanelData.componentType !== 'custom' ||
              rightPanelData.name === 'materiaInputCustom')
          "
        >
          <el-select
            v-model="fromConfig.labelPosition"
            :placeholder="$t('messages.current_select_placeholder')"
          >
            <el-option :label="$t('messages.pageConfig_left')" value="left" />
            <el-option :label="$t('messages.pageConfig_right')" value="right" />
            <el-option :label="$t('messages.pageConfig_top')" value="top" />
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_fieldSource')"
          v-if="use('from_lable')"
        >
          <el-select
            v-model="rightPanelData.filedSource"
            filterable
            :placeholder="$t('messages.generateFromConfig_fieldSource')"
            @change="clearableData()"
          >
            <el-option value="数据模型" :label="$t('messages.generateFromConfig_dataModel')" />
            <el-option value="自定义" :label="$t('messages.generateFromConfig_custom')" />
          </el-select>
        </el-form-item>
        <!-- 当前默认是这个表的模型 -->
        <el-form-item
          :label="$t('messages.generateFromConfig_modelSelect')"
          v-if="rightPanelData.filedSource === '数据模型'"
        >
          <el-select
            v-model="rightPanelData.dataModel"
            filterable
            :placeholder="$t('messages.generateFromConfig_modelSelect')"
            @change="getFiled($event, true)"
          >
            <!-- <el-option v-for="item in newClassifyList" :key="item.entityTable" :label="item.entityTable" :value="item.entityTable"/> -->
            <el-option
              v-for="item in newClassifyList"
              :key="item.id"
              :label="item.tableName"
              :value="item.tableName"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_relatedField')"
          v-if="use('from_lable')"
        >
          <el-select
            v-model="rightPanelData.field"
            filterable
            :placeholder="$t('messages.generateFromConfig_relatedField')"
            @change="getLabel"
            v-if="rightPanelData.filedSource === '数据模型'"
          >
            <!-- <el-option v-for="item in newFieldList" :key="item.id" :label="item.valueName" :value="item[pageType === 'stationFrom' ? 'key' : 'value']"/> -->
            <el-option
              v-for="item in newFieldList"
              :key="item.id"
              :label="item.field"
              :value="item[pageType === 'stationFrom' ? 'key' : 'field']"
            />
          </el-select>
          <el-input
            v-model="rightPanelData.field"
            :placeholder="$t('messages.generateFromConfig_relatedField')"
            v-else
          />
        </el-form-item>
        <!-- <el-form-item :label="code" v-show="use('stationFrom')"> -->
        <el-form-item label="componentName" label-width="160px">
          {{ rightPanelData.componentName }}
        </el-form-item>
        <el-form-item label="code">
          <el-input v-model="rightPanelData.code" @input="ruleCode" />
        </el-form-item>
        <el-form-item :label="$t('messages.generateFromConfig_fieldType')" v-if="use('from_lable')">
          <el-select
            v-model="rightPanelData.valueType"
            :disabled="rightPanelData.name === 'Markdown'"
            :placeholder="$t('messages.generateFromConfig_fieldType')"
          >
            <el-option label="String" value="String" />
            <el-option label="Integer" value="Integer" />
            <el-option label="Long" value="Long" />
            <el-option label="LongText" value="LongText" />
            <el-option label="BigDecimal" value="BigDecimal" />
            <el-option label="Double" value="Double" />
            <el-option label="Float" value="Float" />
            <el-option label="Datetime" value="Datetime" />
            <el-option label="Object" value="Object" />
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_inputMode')"
          v-if="use('stationFrom')"
        >
          <el-select
            v-model="rightPanelData.valueConfigType"
            :placeholder="$t('messages.generateFromConfig_inputMode')"
          >
            <el-option :label="$t('messages.generateFromConfig_manualInput')" value="0" />
            <el-option :label="$t('messages.generateFromConfig_dictionaryRetrieval')" value="1" />
            <el-option :label="$t('messages.generateFromConfig_dataModelAcquisition')" value="2" />
            <el-option :label="$t('messages.generateFromConfig_EAPAcquisition')" value="3" />
            <el-option :label="$t('messages.generateFromConfig_OEMProcessing')" value="9" />
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_treeType')"
          v-if="use('from_currency_tree')"
        >
          <el-select v-model="rightPanelData.treeType" clearable>
            <el-option
              :label="item.name"
              :value="Number(item.value)"
              v-for="item in bizTypeMap"
              :key="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="Api Config" v-if="use('from_value_config_kv')">
          <el-input v-model="rightPanelData.apiConfig" />
        </el-form-item>
        <el-form-item label="Api Type" v-if="use('from_value_config_kv')">
          <el-select v-model="rightPanelData.queryType">
            <el-option label="GET" value="currencyGet" />
            <el-option label="POST" value="currencyPost" />
          </el-select>
        </el-form-item>
        <el-form-item label="Api Params" v-if="use('from_value_config_kv')">
          <el-input v-model="rightPanelData.queryParams" />
        </el-form-item>
        <el-form-item label="Api Key" v-if="use('from_value_config_kv')">
          <el-input v-model="rightPanelData.apiKey" />
        </el-form-item>
        <el-form-item label="Api Value" v-if="use('from_value_config_kv')">
          <el-input v-model="rightPanelData.apiValue" />
        </el-form-item>
        <el-form-item label="pullDownConfig">
          <el-input
            v-model="rightPanelData.pullDownConfig"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item label="valueConfig">
          <el-input
            v-model="rightPanelData.valueConfig"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item label="key,value" v-if="use('from_value_config_kv')">
          <el-input
            v-model="rightPanelData.valueConfigKV"
            :placeholder="$t('messages.generateFromConfig_DSLKV')"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.pageConfig_controlConfig')" v-if="use('stationFrom')">
          <el-input
            type="textarea"
            :rows="10"
            v-model="rightPanelData.validateConfig"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item label="widgetClz" v-if="use('stationFrom')">
          <el-input
            v-model="rightPanelData.widgetClz"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.current_tittle')" v-if="use('from_lable')">
          <el-input
            v-model="rightPanelData.label"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.attributeConfig_bucket')" v-if="use('from_bucket')">
          <el-select
            v-model="rightPanelData.bucket"
            :placeholder="$t('messages.current_select_placeholder')"
          >
            <el-option v-for="item in bucketMap" :key="item.id" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.current_notes')" v-if="use('stationFrom')">
          <el-input
            v-model="rightPanelData.description"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_titleWidth')"
          v-if="use('from_lable_width')"
        >
          <el-input
            v-model.number="rightPanelData.labelWidth"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_grid')"
          v-if="rightPanelData.span != undefined"
        >
          <el-slider v-model="rightPanelData.span" :min="0" :max="24" show-input></el-slider>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_containerHeight')"
          v-show="use('from_frameHight')"
        >
          <el-input v-model="rightPanelData.frameHight" />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_widthType')"
          v-if="use('from_component_width')"
        >
          <el-radio-group v-model="rightPanelData.widthType">
            <el-radio :value="0">{{ $t('messages.generateFromConfig_percentage') }}</el-radio>
            <el-radio :value="1">px</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_width')"
          v-if="use('from_component_width')"
        >
          <el-input
            v-if="rightPanelData.widthType === 0"
            :placeholder="$t('messages.current_input_placeholder')"
            v-model.number="rightPanelData.percentageWidth"
          >
            <template v-slot:append>%</template>
          </el-input>
          <el-input
            v-if="rightPanelData.widthType === 1"
            :placeholder="$t('messages.current_input_placeholder')"
            v-model.number="rightPanelData.pxWidth"
          >
            <template v-slot:append>px</template>
          </el-input>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_openText')"
          v-if="use('from_swith_text')"
        >
          <el-input v-model="rightPanelData.activeText" />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_closeText')"
          v-if="use('from_swith_text')"
        >
          <el-input v-model="rightPanelData.inactiveText" />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_defaultValue')"
          v-if="use('from_value') && rightPanelData.name !== 'datePicker'"
        >
          <el-input
            v-model="rightPanelData.value"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_defaultValue')"
          v-if="use('from_value') && rightPanelData.name === 'datePicker'"
        >
          <el-date-picker :type="rightPanelData.type" v-model="rightPanelData.value" />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_defaultValue')"
          v-if="use('from_input_width')"
        >
          <el-input
            v-model="rightPanelData.inputWidth"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <!-- <el-form-item :label="$t('messages.generateFromConfig_placeholder')" v-if="use('from_placeholder')"> -->
        <el-form-item :label="$t('messages.generateFromConfig_placeholder')">
          <el-input
            v-model="rightPanelData.placeholder"
            :placeholder="$t('messages.generateFromConfig_placeholder')"
          />
        </el-form-item>
        <!-- <el-form-item :label="$t('messages.generateFromConfig_disable')" v-if="use('from_disabled')">
          <el-switch v-model="rightPanelData.disabled" active-color="#13ce66" inactive-color="#dcdfe6" />
        </el-form-item> -->
        <el-form-item :label="$t('messages.attributeConfig_isShow')">
          <el-switch
            v-model="rightPanelData.show"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.generateFromConfig_scan')" v-if="use('from_scan')">
          <!-- <el-form-item :label="$t('messages.generateFromConfig_scan')"> -->
          <el-switch
            v-model="rightPanelData.scan"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_cleared')"
          v-if="use('from_clearable')"
        >
          <el-switch
            v-model="rightPanelData.clearable"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_searchable')"
          v-if="use('from_filterable')"
        >
          <el-switch
            v-model="rightPanelData.filterable"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_multiple')"
          v-if="use('from_multiple')"
        >
          <el-switch
            v-model="rightPanelData.multiple"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
            @change="
              (val) => {
                val ? (rightPanelData.value = []) : (rightPanelData.value = undefined)
              }
            "
          />
        </el-form-item>
        <el-form-item :label="$t('messages.generateFromConfig_step')" v-if="use('from_step')">
          <el-input-number
            v-model="rightPanelData.step"
            :placeholder="$t('messages.generateFromConfig_step')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_accuracy')"
          v-if="use('from_precision')"
        >
          <el-input-number
            v-model="rightPanelData.precision"
            :placeholder="$t('messages.generateFromConfig_accuracy')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_minVal')"
          v-if="use('from_precision')"
        >
          <el-input-number
            v-model="rightPanelData.min"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_maxVal')"
          v-if="use('from_precision')"
        >
          <el-input-number
            v-model="rightPanelData.max"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_buttonPosition')"
          v-if="use('from_controls_position')"
        >
          <el-switch
            v-model="rightPanelData['controls-position']"
            active-value="right"
            inactive-value="''"
            inactive-text="标准"
            active-text="右侧"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_minRows')"
          v-if="use('from_text_rows')"
        >
          <el-input-number v-model="rightPanelData.minRows" :min="0" />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_maxRows')"
          v-if="use('from_text_rows')"
        >
          <el-input-number v-model="rightPanelData.maxRows" :min="0" />
        </el-form-item>
        <el-form-item :label="$t('messages.generateFromConfig_type')" v-if="use('from_type')">
          <el-select
            v-model="rightPanelData.type"
            :placeholder="$t('messages.current_select_placeholder')"
            @change="dateSelct"
          >
            <el-option
              v-for="item in rightPanelData.type_list"
              :key="item"
              :label="item"
              :value="item"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_titleColor')"
          v-if="use('from_title_text_color')"
        >
          <el-color-picker v-model="rightPanelData.color" />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_fontSize')"
          v-if="use('from_title_text_font_size')"
        >
          <el-input-number v-model="rightPanelData.fontSize" :min="16" />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_verticalLine')"
          v-if="use('from_title_left_verticalBar')"
        >
          <el-switch
            v-model="rightPanelData.verticalBar"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.current_required')" v-if="use('from_required')">
          <el-switch
            v-model="rightPanelData.required"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.edit') + $t('messages.disable')" v-if="use('from_disabled')">
          <el-switch
            v-model="rightPanelData.updateDisabled"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_disable')"
          v-if="
            rightPanelData.componentType !== 'container' &&
            (rightPanelData.componentType !== 'custom' ||
              rightPanelData.name === 'materiaInputCustom')
          "
        >
          <el-switch
            v-model="rightPanelData.disabled"
            active-color="#13ce66"
            inactive-color="#dcdfe6"
          />
          <el-tooltip
            class="item"
            placement="top"
            content="字段是否可编辑，优先以字段表格里是否可编辑属性为参考，此字段暂时不用(后期可能废弃)"
            effect="light"
          >
            <el-icon><QuestionFilled /></el-icon>
          </el-tooltip>
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_tableHeight')"
          v-if="use('from_table_height')"
        >
          <el-input-number
            v-model="rightPanelData.tableHeight"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item :label="title" v-if="use('form_countdown_title')">
          <el-input
            v-model="rightPanelData.title"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_formatFormat')"
          v-if="use('from_countdown-format')"
        >
          <el-input
            v-model="rightPanelData.format"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item
          :label="$t('messages.generateFromConfig_dictionaryKey')"
          v-if="use('from_tree_options') || rightPanelData.valueConfigType == 2"
        >
          <el-input
            v-model="rightPanelData.dictionaryKey"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        
        <!-- 编码规则 -->
        <el-form-item :label="$t('messages.codeRuleConfig_menu')" v-if="use('from_codeRule')">
          <el-select
            v-model="rightPanelData.codeRuleId"
            :placeholder="$t('messages.current_select_placeholder')"
          >
            <el-option
              v-for="(item, index) in codeRuleMap"
              :key="index"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          :label="$t('messages.generateFromConfig_option')"
          v-show="use('from_tree_options') && !rightPanelData.dictionaryKey"
        >
          <div v-for="(item, index) in rightPanelData.selectOptions" :key="index">
            <el-input v-model="item.label" style="width: 50%"></el-input>
            <el-input v-model="item.value" style="width: 50%"></el-input>
          </div>
          <el-button
            type="danger"
            circle
            @click.prevent="removeSelectOptions(index, 'selectOptions')"
            ><el-icon><Minus /></el-icon
          ></el-button>
          <el-button type="primary" circle @click="addSelectOptions('selectOptions')"
            ><el-icon><Plus /></el-icon
          ></el-button>
        </el-form-item>
        <el-form-item
          label="页面pageKey"
          v-if="use('from_select_page')"
        >
          <el-input
            v-model="rightPanelData.selectPageKey"
            :placeholder="$t('messages.current_input_placeholder')"
          />
        </el-form-item>
        <el-form-item
          label="显示字段"
          v-if="use('from_select_page') && rightPanelData.filedSource === '数据模型'"
        >
          <el-select
            v-model="rightPanelData.showField"
            filterable
            :placeholder="$t('messages.generateFromConfig_relatedField')"
          >
            <el-option
              v-for="item in newFieldList"
              :key="item.id"
              :label="item.field"
              :value="item[pageType === 'stationFrom' ? 'key' : 'field']"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="字段对照"
          v-show="use('from_select_page')"
        >
          <div v-for="(item, index) in rightPanelData.fieldComparisonList" :key="index">
            <el-select
              v-model="item.field"
              filterable
              style="width: 50%"
              :placeholder="$t('messages.generateFromConfig_relatedField')"
              v-if="rightPanelData.filedSource === '数据模型'"
            >
              <el-option
                v-for="item in newFieldList"
                :key="item.id"
                :label="item.field"
                :value="item[pageType === 'stationFrom' ? 'key' : 'field']"
              />
            </el-select>
            <el-input v-else v-model="item.field" style="width: 50%"></el-input>
            <el-input v-model="item.selectField" style="width: 50%"></el-input>
            <el-button
              v-if="rightPanelData.fieldComparisonList.length !== 1"
              type="danger"
              circle
              @click.prevent="removeSelectOptions(index, 'fieldComparisonList')"
              ><el-icon><Minus /></el-icon
            ></el-button>
            <el-button type="primary" circle @click="addSelectOptions('fieldComparisonList')"
              ><el-icon><Plus /></el-icon
            ></el-button>
          </div>
        </el-form-item>
        <template>
          <div
            v-for="(item, index) in rightPanelData.tablePropValueList"
            :key="index"
            style="margin-top: 20px"
          >
            <el-input v-model="item.label" style="width: 50%"
              ><template v-slot:append>title</template></el-input
            >
            <el-input v-model="item.prop" style="width: 50%"
              ><template v-slot:append>prop</template></el-input
            >
            <div style="margin: 10px">
              {{ $t('messages.generateFromConfig_fixed') }}:
              <el-radio-group v-model="item.fixed">
                <el-radio value="">{{ $t('messages.generateFromConfig_null') }}</el-radio>
                <el-radio value="left">{{ $t('messages.pageConfig_left') }}</el-radio>
                <el-radio value="right">{{ $t('messages.pageConfig_right') }}</el-radio>
              </el-radio-group>
            </div>
            <div style="margin: 10px">
              {{ $t('messages.generateFromConfig_dict') }}:
              <el-input
                v-model="item.dictionaryKey"
                :placeholder="$t('messages.current_input_placeholder')"
              />
            </div>
            <div style="display: flex; width: 100%">
              <span style="line-height: 40px"
                >{{ $t('messages.generateFromConfig_width') }}(px):</span
              >
              <el-input-number v-model="item['min-width']" />
            </div>
            <el-button
              v-if="rightPanelData.tablePropValueList.length !== 1"
              type="primary"
              circle
              icon="el-icon-minus"
              @click.prevent="removeSelectOptions(index, 'tablePropValueList')"
            ></el-button>
            <el-button
              type="danger"
              circle
              icon="el-icon-plus"
              @click="addSelectOptions('tablePropValueList')"
            ></el-button>
            <el-divider></el-divider>
          </div>
        </template>
      </el-form>
      <!-- </el-scrollbar> -->
    </div>
  </el-aside>
</template>
<script setup>
// import IconsDialog from './IconsDialog'
import * as dictionaryItem from '@/api/dataConfig/dictionaryItem'
import { getSelecteDatas } from '@/utils/select'
import { listAll } from '@/api/dataConfig/codeRuleConfig'
import { computed, onMounted, ref } from 'vue'

// export default {
//   name: 'RightAside',
// components: { IconsDialog },
const props = defineProps({
  rightPanelData: {
    type: Object,
    default: () => {},
  },
  pageType: {
    type: String,
    default: 'stationFrom',
  },
  classifyList: {
    type: Array,
  },
  filedList: {
    type: Array,
  },
  fromConfig: {
    type: Object,
    default: () => {},
  },
})
//获取可选数据模型
const newClassifyList = computed(() => {
  if (props.filedList && props.filedList.length > 0) {
    const list = []
    props.filedList.forEach((element) => {
      const data = list.find((item) => item.tableName === element.tableName)
      if (!data) list.push(element)
    })
    return list
  }
  return props.classifyList
})
//获取可选择字段
const newFieldList = computed(() => {
  if (props.filedList && props.filedList.length > 0) {
    // return props.filedList.filter(item => item.entityTable === props.rightPanelData.dataModel)
    return props.filedList.filter((item) => item.tableName === props.rightPanelData.dataModel)
  } else if (!props.rightPanelData.filedList || props.rightPanelData.filedList.length === 0) {
    getFiled(props.rightPanelData.dataModel)
  }
  return props.rightPanelData.filedList
})
const currentIconType = ref('')
const iconsVisible = ref(false)
// const inputLabelWidth = ref(this.labelWidth)
// const dialogFormVisible = ref(false)
const bucketMap = ref([])
const bizTypeMap = ref([])
// const type_list = ref(['primary', 'success', 'info', 'warning', 'danger'])
// const rules = ref(['number', 'boolean', 'string', 'integer', 'float', 'date', 'url', 'email', ''])
const codeRuleMap = ref([]) // 全量编码规则集合
onMounted(() => {
  // 获取全量编码规则集合
  listAll().then((res) => {
    codeRuleMap.value = res.data
  })
  if (props.rightPanelData.name === 'UploadMinIoFile') {
    getSelecteDatas('bucketName', bucketMap.value)
  }
  getSelecteDatas('bizType', bizTypeMap.value) // 树类型
})
// methods: {
//字段来源改变清空数据
function clearableData() {
  props.rightPanelData.dataModel = undefined
  props.rightPanelData.field = undefined
  props.rightPanelData.dataModel = undefined
  // props.rightPanelData.code = undefined
  if (props.rightPanelData.name !== 'Markdown') props.rightPanelData.valueType = undefined
}
//获取模型对应字段
function getFiled(val, bol = false) {
  if (!(props.filedList && props.filedList.length > 0)) {
    const data = props.classifyList.find((item) => item.entityTable === val)
    if (data) {
      dictionaryItem.listAll({ 'theme_id.EQ': data.id }).then((res) => {
        // this.$set(props.rightPanelData, 'filedList', res.data)
        props.rightPanelData.filedList = res.data
      })
    }
  }
  if (bol) props.rightPanelData.field = ''
}
//获取默认标题
function getLabel(val) {
  const list = props.filedList.length > 0 ? props.filedList : props.rightPanelData.filedList
  // const data = list.find(item => item.value === val || item.key === val)
  const data = list.find((item) => item.field === val || item.key === val)
  if (data) {
    // props.rightPanelData.label = data.valueName + ':'
    props.rightPanelData.label = data.field + ':'
    if (props.rightPanelData.name !== 'Markdown') props.rightPanelData.valueType = data.valueType
  }
}
//验证code是否重复
const emit = defineEmits('ruleCode')
function ruleCode() {
  // this.$emit('ruleCode')
  emit('ruleCode')
  props.rightPanelData.field = props.rightPanelData.code
}
function openIconsDialog(iconType) {
  iconsVisible.value = true
  currentIconType.value = iconType
}
function setIcon(val) {
  props.rightPanelData[currentIconType.value] = val
}
function removeSelectOptions(index, key) {
  props.rightPanelData[key].splice(index, 1)
}
function addSelectOptions(key) {
  if (key === 'selectOptions') {
    props.rightPanelData.selectOptions.push({ label: '', value: '' })
  } else if (key === 'tablePropValueList') {
    props.rightPanelData.tablePropValueList.push({
      label: '',
      prop: '',
      id: Math.random().toString(36).substring(3, 10),
      'min-width': 100,
      fixed: '',
    })
  }else if(key === 'fieldComparisonList'){
    props.rightPanelData.fieldComparisonList.push({
      field:'',
      selectField:''
    })
  }
}
//是否显示配置属性
function use(str) {
  if (props.pageType === 'stationFrom' && str === 'stationFrom') return true

  if (
    // JSON.stringify(props.rightPanelData) != '{}' &&
    // props.rightPanelData.from_type_list.indexOf(str) > -1
    props.rightPanelData.from_type_list &&
    JSON.stringify(props.rightPanelData) != '{}' &&
    props.rightPanelData.from_type_list.indexOf(str) > -1
  ) {
    return true
  }
  return false
}

//时间选择器类型选择后数据处理
function dateSelct() {
  if (props.rightPanelData.type == 'datetimerange') {
    props.rightPanelData.value = []
  } else {
    props.rightPanelData.value = undefined
  }
}
//   },
// }
</script>

<style lang="scss" scoped>
.right {
  width: 310px;
  padding: 10px;
  background: white;
  .new-from {
    margin-bottom: 10px;
    .row-:label {
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      align-items: flex-start;
      line-height: 12px;
      height: 36px;
      :label {
        font-size: 14px;
      }
    }
  }
}
.el-form-item {
  margin-bottom: 10px;
}
.right :deep(.el-scrollbar__wrap) {
  margin-bottom: 0px !important;
  margin-right: 0px !important;
  overflow: hidden;
}
</style>
