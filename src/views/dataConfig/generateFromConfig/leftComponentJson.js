import { fetchI18n } from '@/i18n/index'

// 动态载出国际化后组件库
let i18nData = fetchI18n().then((i18n) => {
  console.log(i18n)
  const GeneralAttributes = {
    filedList: [], //选择的字段[如果是数据模型需要获取到对应下的所有字段供选择]
    filedSource: '', //字段来源[数据模型/自定义]
    field: '', //选择的字段
    widthType: 0, //0为百分比 1为px
    percentageWidth: 100,
    pxWidth: 184,
    valueType: undefined, //字段类型
    valueConfigType: '0', //录入方式
    valueConfig: '',
    valueConfigKV: '',
    widgetClz: '', //数据来源为字典,暂时为输入框
    validateConfig: '', //验证配置
    description: '', //描述
    dataModel: '',
    click_check: 'click-false', //是否被选中---选中后作为颜色标识的class
    required: false,
    updateDisabled: false,
    rules: {
      type: '',
      message: i18n.global.t('messages.common_necessaryInput'),
    },
    disabled: false, //是否禁用
    span: 12, //占据栅格宽度
    labelWidth: 120, //label宽度
    placeholder: '',
    clearable: false,
  }
  return [
    {
      name: 'input', //组件唯一标识
      component: 'BaseInput', // 全局注册组件名称
      componentType: 'component',
      componentName: i18n.global.t('messages.componentJson_input'), //拖拽框组件的文本显示
      code: 'input', //唯一标识
      componentIcon: 'el-icon-edit', // 左侧显示的图标
      value: '', //对应值
      inputWidth: 184, //固定宽度
      label: `${i18n.global.t('messages.componentJson_input')}：`, //label文字
      ...GeneralAttributes, //通用属性
      show: true, //组件是否显示
      scan: false, //组件是否可以扫码
      from_type_list: [
        //对应表单配置属性显示
        'from_lable',
        'from_value',
        'from_required',
        'from_lable_width',
        'from_component_width',
        'from_disabled',
        'from_clearable',
        'from_placeholder',
        'from_rules',
        'from_scan',
      ],
    },
    {
      name: 'button',
      code: 'button',
      component: 'BaseButton',
      componentType: 'component',
      componentName: i18n.global.t('messages.componentJson_button'),
      componentIcon: 'el-icon-monitor',
      value: i18n.global.t('messages.componentJson_button'),
      disabled: false, //是否禁用
      span: 1,
      insideSpan: 24, //实际占据栅格宽度
      type: 'primary', //按钮类型
      loading: false, //按钮显示加载
      show: true, //组件是否显示
      icon: '', //按钮图标
      click_check: 'click-false',
      type_list: ['primary', 'success', 'info', 'warning', 'danger'], //按钮类型
      rules: {
        type: '',
        message: i18n.global.t('messages.current_input_placeholder'),
      },
      from_type_list: [
        'from_value',
        'from_button-icon',
        'from_disabled',
        'from_type',
        'from_inside_span',
      ],
    },
    {
      name: 'UploadMinIoFile',
      component: 'UploadMinIoFile',
      code: 'UploadMinIoFile',
      componentType: 'component',
      componentName: i18n.global.t('messages.common_click_upload'),
      componentIcon: 'el-icon-monitor',
      value: '',
      text: 'common_click_upload',
      ...GeneralAttributes,
      show: true, //组件是否显示
      disabled: false, //是否禁用
      span: 8,
      label: `${i18n.global.t('messages.common_click_upload')}：`, //label文字
      insideSpan: 24, //实际占据栅格宽度
      icon: '', //按钮图标
      bucket: 'print', //桶
      click_check: 'click-false',
      rules: {
        type: '',
        message: i18n.global.t('messages.current_input_placeholder'),
      },
      from_type_list: ['from_inside_span', 'from_lable', 'from_lable_width', 'from_bucket'],
    },
    {
      name: 'Markdown',
      component: 'Markdown',
      code: 'Markdown',
      componentType: 'component',
      componentName: i18n.global.t('messages.common_edit_markdown'),
      componentIcon: 'el-icon-monitor',
      value: '',
      text: 'common_click_upload',
      ...GeneralAttributes,
      show: true, //组件是否显示
      valueType: 'LongText',
      disabled: false, //是否禁用
      span: 8,
      label: `${i18n.global.t('messages.common_edit_markdown')}：`, //label文字
      insideSpan: 24, //实际占据栅格宽度
      icon: '', //按钮图标
      bucket: 'print', //桶
      click_check: 'click-false',
      rules: {
        type: '',
        message: i18n.global.t('messages.current_input_placeholder'),
      },
      from_type_list: ['from_inside_span', 'from_lable', 'from_lable_width', 'from_bucket'],
    },
    {
      name: 'select',
      component: 'BaseSelect',
      componentType: 'component',
      code: 'select',
      componentName: i18n.global.t('messages.componentJson_select'),
      componentIcon: 'el-icon-monitor', //框未图标显示
      value: '',
      inputWidth: 184,
      ...GeneralAttributes,
      show: true, //组件是否显示
      pullDownConfig: '',
      label: `${i18n.global.t('messages.componentJson_select')}：`,
      multiple: false, //是否为多选
      'multiple-limit': 0, // 多选时用户最多可以选择的项目数
      autocomplete: 'off',
      filterable: false, // 可过滤
      apiConfig: '', //接口地址
      queryType: 'currencyPost', //请求方式
      queryParams: '', //请求参数
      apiKey: '', //接口返回的作为label的字段
      apiValue: '', //接口返回的作为value的字段
      selectOptions: [
        { label: `${i18n.global.t('messages.componentJson_option')}1`, value: 1 },
        { label: `${i18n.global.t('messages.componentJson_option')}2`, value: 2 },
      ],
      from_type_list: [
        'from_lable',
        'from_value',
        'from_lable_width',
        'from_component_width',
        'from_placeholder',
        'from_clearable',
        'from_filterable',
        'from_multiple',
        'from_tree_options',
        'from_required',
        'from_disabled',
        'from_value_config_kv',
      ],
    },
    {
      name: 'equipmentCascader',
      component: 'EquipmentCascader',
      componentType: 'component',
      code: 'equipmentCascader',
      value: '',
      inputWidth: 184,
      componentName: i18n.global.t('messages.EquipmentCode_i18'),
      componentIcon: 'el-icon-date',
      label: `${i18n.global.t('messages.EquipmentCode_i18')}：`,
      ...GeneralAttributes,
      show: true, //组件是否显示
      from_type_list: [
        'from_lable',
        'from_value',
        'from_lable_width',
        'from_component_width',
        'from_required',
        'from_inside_span',
      ],
    },
    {
      name: 'datePicker',
      component: 'BaseDatePicker',
      componentType: 'component',
      code: 'datePicker',
      type: 'date',
      value: '',
      inputWidth: 184,
      componentName: i18n.global.t('messages.componentJson_dateSelect'),
      componentIcon: 'el-icon-date',
      label: `${i18n.global.t('messages.componentJson_dateSelect')}：`,
      ...GeneralAttributes,
      show: true, //组件是否显示
      type_list: ['date', 'datetime', 'datetimerange'],
      from_type_list: [
        'from_lable',
        'from_value',
        'from_type',
        'from_lable_width',
        'from_component_width',
        'from_clearable',
        'from_required',
        'from_inside_span',
      ],
    },
    {
      name: 'inputNumber',
      component: 'BaseInputNumber',
      componentType: 'component',
      code: 'inputNumber',
      componentName: i18n.global.t('messages.componentJson_inputNumber'),
      componentIcon: 'el-icon-edit',
      value: undefined,
      inputWidth: 184,
      label: `${i18n.global.t('messages.componentJson_inputNumber')}：`,
      ...GeneralAttributes,
      show: true, //组件是否显示
      min: 0, //最大值
      max: 99999, //最小值
      step: 1, //步数
      precision: 0, // 精度,
      'controls-position': '', //按钮位置
      fromSpan: 12,
      from_type_list: [
        'from_lable',
        'from_value',
        'from_required',
        'from_lable_width',
        'from_component_width',
        'from_step',
        'from_precision',
        'from_controls_position',
        'from_inside_span',
      ],
    },
    {
      name: 'textArea',
      component: 'BaseTextArea',
      componentType: 'component',
      code: 'textArea',
      componentName: i18n.global.t('messages.componentJson_textArea'),
      componentIcon: 'el-icon-monitor',
      value: '',
      inputWidth: 184,
      label: `${i18n.global.t('messages.componentJson_textArea')}：`,
      ...GeneralAttributes,
      show: true, //组件是否显示
      minRows: 2, //默认最小行数
      maxRows: 5, //默认最大行数
      from_type_list: [
        'from_lable',
        'from_value',
        'from_lable_width',
        'from_component_width',
        'from_placeholder',
        'from_required',
        'from_clearable',
        'from_text_rows',
        'from_text_isAutosize',
        'from_rules',
      ],
    },
    {
      name: 'radio',
      component: 'BaseRadio',
      componentType: 'component',
      code: 'radio',
      value: '',
      selectOptions: [{ label: `${i18n.global.t('messages.componentJson_option')}1`, value: 1 }],
      componentName: i18n.global.t('messages.componentJson_radio'),
      componentIcon: 'el-icon-date',
      label: `${i18n.global.t('messages.componentJson_radio')}：`,
      ...GeneralAttributes,
      show: true, //组件是否显示
      from_type_list: [
        'from_lable',
        'from_margin',
        'from_tree_options',
        'from_lable_width',
        'from_component_width',
        'from_inside_span',
        'from_required',
      ],
    },
    {
      name: 'checkbox',
      component: 'BaseCheckbox',
      componentType: 'component',
      code: 'checkbox',
      value: [],
      inputWidth: 184,
      selectOptions: [
        { label: `${i18n.global.t('messages.componentJson_option')}1`, value: 1 },
        { label: `${i18n.global.t('messages.componentJson_option')}2`, value: 2 },
      ],
      show: true, //组件是否显示
      componentName: i18n.global.t('messages.componentJson_checkbox'),
      componentIcon: 'el-icon-date',
      label: `${i18n.global.t('messages.componentJson_checkbox')}：`,
      ...GeneralAttributes,
      from_type_list: [
        'from_lable',
        'from_value',
        'from_tree_options',
        'from_lable_width',
        'from_component_width',
        'from_required',
      ],
    },
    {
      name: 'switch',
      component: 'BaseSwitch',
      componentType: 'component',
      code: 'switch',
      value: false,
      show: true, //组件是否显示
      label: `${i18n.global.t('messages.componentJson_switch')}：`,
      ...GeneralAttributes,
      activeText: i18n.global.t('messages.generateFromConfig_closeText'),
      inactiveText: i18n.global.t('messages.generateFromConfig_openText'),
      componentName: i18n.global.t('messages.componentJson_switch'),
      from_type_list: [
        'from_lable',
        'from_value',
        'from_lable_width',
        'from_component_width',
        'from_swith_text',
        'from_inside_span',
      ],
    },
    {
      name: 'colorPicker',
      component: 'BaseColorPicker',
      componentType: 'component',
      code: 'colorPicker',
      show: true, //组件是否显示
      value: undefined,
      componentName: i18n.global.t('messages.componentJson_colorPicker'),
      label: `${i18n.global.t('messages.componentJson_colorPicker')}：`,
      ...GeneralAttributes,
      from_type_list: [
        'from_lable',
        'from_value',
        'from_required',
        'from_lable_width',
        'from_component_width',
        'from_required',
      ],
    },
    {
      name: 'currencyTree',
      component: 'BaseCurrencyTree',
      componentType: 'component',
      code: 'currencyTree',
      value: undefined,
      treeType: 0,
      show: true, //组件是否显示
      componentName: i18n.global.t('messages.generateFromConfig_treeType'),
      label: `${i18n.global.t('messages.generateFromConfig_treeType')}：`,
      ...GeneralAttributes,
      from_type_list: [
        'from_lable',
        'from_value',
        'from_lable_width',
        'from_component_width',
        'from_required',
        'from_currency_tree',
      ],
    },
    // {
    //   name: 'permissionAllocation',
    //   component: 'PermissionAllocation',
    //   componentType: 'custom',
    //   code: 'permissionAllocation',
    //   ...GeneralAttributes,
    //   valueType: 'Object', //字段类型
    //   widthType: 0, //0为百分比 1为px
    //   percentageWidth: 100,
    //   pxWidth: 500,
    //   value: '{}',
    //   componentName: i18n.global.t('messages.componentJson_permissionAllocation'),
    //   label: '',
    //   ...GeneralAttributes,
    //   span: 24,
    //   show: true, //组件是否显示
    //   from_type_list: [
    //     'from_lable',
    //     'from_disabled',
    //     'from_component_width',
    //     'from_lable_width',
    //     'from_inside_span',
    //   ],
    // },
    {
      name: 'MaterialModelDialog',
      component: 'MaterialModelDialog',
      componentType: 'custom',
      code: 'MaterialModelDialog',
      ...GeneralAttributes,
      valueType: 'Object', //字段类型
      widthType: 0, //0为百分比 1为px
      percentageWidth: 100,
      pxWidth: 500,
      value: '{}',
      componentName: i18n.global.t('messages.componentJson_MaterialModelDialog'),
      label: '',
      ...GeneralAttributes,
      span: 24,
      show: true, //组件是否显示
      from_type_list: [
        'from_lable',
        'from_disabled',
        'from_component_width',
        'from_lable_width',
        'from_inside_span',
      ],
    },
    {
      name: "AccessoryMaterialLife",
      component: "AccessoryMaterialLife",
      componentType:'custom',//组件类型[普通组件为component,容器组件为container,自定义组件为custom]
      code:'AccessoryMaterialLife',
      componentName: i18n.global.t('messages.componentJson_accessoryMaterialLife'),
      valueType:'Object',//字段类型
      widthType:0,//0为百分比 1为px
      percentageWidth:100,
      pxWidth:500,
      value: '{}',
      span: 24,
      click_check: "click-false",
      from_type_list: [
        'from_component_width'
      ]
    },
    {
      name: "CurrencySelectPage",
      component: "CurrencySelectPage",
      componentType:'custom',//组件类型[普通组件为component,容器组件为container,自定义组件为custom]
      code:'CurrencySelectPage',
      componentName: i18n.global.t('messages.componentJson_currencySelectPage'),
      valueType:'Object',//字段类型
      widthType:0,//0为百分比 1为px
      percentageWidth:100,
      pxWidth:500,
      value: '{}',
      span: 24,
      selectPageKey:'',
      showField:'',
      fieldComparisonList:[
        {
          field:'',
          selectField:''
        }
      ],
      click_check: "click-false",
      from_type_list: [
        'from_component_width',
        'from_select_page'
      ]
    }
  ]
})
export default i18nData
