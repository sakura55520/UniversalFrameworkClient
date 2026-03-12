<!--配置生成页面-->
<template>
  <div class="admin_wrapper componentConfig">
    <!-- :code="searchPostion.needRenderCode" -->
    <RenderCode
      ref="searchPostionRef"
      :code="searchPostion.needRenderCode"
      :runElement="searchPostion.needRenderComponents"
      :pageConfig="searchPostion.needRenderConfig"
      :pageVue="pageSearchVueGetValue"
      :currencyConfigForm="searchPostion.currencyConfigForm"
      :componentFunctionConfig="searchPostion.needRenderComponentFunctionConfig"
    />
    <el-form
      ref="searchList"
      :model="searchList"
      :inline="true"
      v-if="asComponentShow.headerShow && (searchComponent.length > 0 || searchPostion.needRenderCode)"
      @submit.native.prevent
    >
      <div class="search-header-style" style="display: flex; flex-wrap: wrap">
        <el-form-item :label="element.label" v-for="(element, i) in searchComponent" :key="i">
          <component
            v-if="element && element.component"
            :is="element.component"
            :componentInfo="element"
            :propValues="element"
            :saveTemp="searchList"
            :style="
              element.widthType == 0
                ? `width:${element.percentageWidth}%`
                : `width:${element.pxWidth}px`
            "
            @handleData="handleData($event, element, 'emptyData')"
            @keyup.enter="searchRows"
          />
        </el-form-item>
        <el-form-item class="form-seach-button">
          <el-button type="primary" @click="searchRows">
            <el-icon><Search></Search></el-icon>
            {{ $t('messages.current_search') }}</el-button
          >
          <el-button @click="clearData" v-if="(searchComponent.length > 0 || searchPostion.needRenderCode)">
            <el-icon><RefreshLeft></RefreshLeft></el-icon>
            {{ $t('messages.current_clear') }}</el-button
          >
          <template v-if="asComponentShow.selectType === 'none'">
            <export-file
              :buttonText="$t(`messages.${pageBaseConfig.importButtonText || 'sys_button_Export'}`)"
              :href="urlExport"
              :data="exportData"
              :excel-file-name="pageTitle"
              v-if="pageBaseConfig.exportExcel"
              :before-export="handleBeforeExport"
              style="margin-left: 10px"
            />
            <upload-excel
              :buttonText="$t(`messages.${pageBaseConfig.exportButtonText || 'commom_upload'}`)"
              :action="getUploadUrl(pageBaseConfig.importExcelUrl)"
              :callback="searchRows"
              :before-export="handleBeforeUpload"
              v-if="pageBaseConfig.importExcel"
              style="margin-left: 10px"
            />
            <component
              :is="'BaseButton'"
              v-for="(element, i) in additionalSearchComponent"
              :key="i"
              style="margin-left: 10px"
              :propValues="element"
              @handleData="handleButtonEvent(element)"
            />
          </template>
        </el-form-item>
      </div>
    </el-form>
    <div :style="`overflow-x: hidden;height: ${asComponentShow.headerShow && searchComponent.length > 0 ? 'calc(100% - 53px)' : '100%'};`">
      <el-skeleton animated :throttle="500" :loading="tableComponent.length === 0">
        <template #template>
          <el-skeleton-item variant="text" style="width: 100%; height: 500px" />
        </template>
        <template #default>
          <div class="table_body">
            <!-- v-model:selectId="classifyId" -->
            <CurrencyTree
              v-if="isTree && asComponentShow.treeShow"
              style="width: 350px; margin-right: 10px"
              @node-click="searchRows"
              :type="treeType"
              v-model="classifyId"
              @updateSelectId="updateSelectId"
              ref="CurrencyTree"
            />
            <div class="right_table">
              <div class="btn-wrap" v-if="asComponentShow.tableisEditAble">
                <div style="margin-bottom: 8px">
                  <el-button
                    type="primary"
                    style="margin-left: 5px;"
                    v-if="pageBaseConfig.create"
                    v-permission="pageBaseConfig.createPermission"
                    :disabled="handleButtonDisabled('create')"
                    @click="handleCreate"
                  >
                    <el-icon><Plus></Plus></el-icon>
                    {{ $t('messages.current_create') }}</el-button
                  >
                  <!-- <RenderCode
                    ref="tableHeaderPostionRef"
                    :code="tableHeaderPostion.needRenderCode"
                    :runElement="tableHeaderPostion.needRenderComponents"
                    :pageConfig="tableHeaderPostion.needRenderConfig"
                    :pageVue="pageTableHeaderGetValue"
                    :currencyConfigForm="tableHeaderPostion.currencyConfigForm"
                    :componentFunctionConfig="tableHeaderPostion.needRenderComponentFunctionConfig"
                  /> -->
                  <el-button
                    v-for="(item, index) in tableHeaderPostionComponent"
                    :key="index"
                    @click="tableRowClick(undefined, item)"
                    :type="item.buttonType"
                  >
                    {{ item.buttonText }}
                  </el-button>
                  <!-- <RenderCode
                    ref="tableHeaderPostionRef"
                    :code="tableHeaderPostion.needRenderCode"
                    :runElement="tableHeaderPostion.needRenderComponents"
                    :pageConfig="tableHeaderPostion.needRenderConfig"
                    :pageVue="pageTableHeaderGetValue"
                    :currencyConfigForm="tableHeaderPostion.currencyConfigForm"
                    :componentFunctionConfig="tableHeaderPostion.needRenderComponentFunctionConfig"
                  /> -->
                  <component
                    :is="'BaseButton'"
                    v-for="(element, i) in additionalAddComponent"
                    :key="i"
                    :propValues="element"
                    @handleData="handleButtonEvent(element)"
                  />
                </div>
              </div>
              <el-table
                v-if="tableShow"
                :data="tableList"
                ref="commonTableRef"
                :height="(tableHeight) +'px'"
                border
                fit
                table-layout="auto"
                :key="tableList.length"
                highlight-current-row
                class="admin_table"
                style="width: 100%"
                :default-sort="sortData"
                row-key="id"
                reserve-selection
                @sort-change="sortChange"
                @row-click="mainRowClick"
                @selection-change="handleSelectionChange"
                :header-cell-class-name="handleHeadAddClass"
                :row-style="rowStyle"
                :cell-style="cellStyle"
              >
                <!-- 多选 -->
                <el-table-column
                  v-if="asComponentShow.selectType == 'multiple'"
                  fixed="left"
                  type="selection"
                  width="60"
                  :reserve-selection="true"
                />
                <!-- 单选 -->
                <el-table-column
                  v-else-if="asComponentShow.selectType == 'single'"
                  fixed="left"
                  width="60"
                  align="center"
                >
                  <template v-slot="scope">
                    <el-radio
                      v-model="selectedRadio"
                      @change="handleSelectionChange(selectedRadio)"
                      :label="scope.row"
                      ><i
                    /></el-radio>
                  </template>
                </el-table-column>
                <el-table-column type="index" width="50" fixed="left" />
                <el-table-column
                  v-for="item in tableComponent"
                  :formatter="(row) => getTableValue(item, row)"
                  :key="item.afProp"
                  :label="item.label"
                  :prop="item.field"
                  :sortable="item.sortable"
                  :fixed="item.fixed || false"
                  :min-width="item.filedWidth ? `${item.filedWidth}` : ''"
                  :show-overflow-tooltip="true"
                  align="center"
                >
                </el-table-column>
                <el-table-column
                  :label="$t('messages.current__operate')"
                  :show-overflow-tooltip="false"
                  :width="pageBaseConfig.operationWidth || 120"
                  fixed="right"
                  v-if="asComponentShow.tableisEditAble && operateShow"
                >
                  <template v-slot="scope">
                    <div style="display: flex; align-items: center">
                      <template v-for="(element, i) in additionalTableComponent" :key="i">
                        <component
                          class="table-rowBtn table-delBtn"
                          :is="'BaseButton'"
                          :propValues="element"
                          :tableButtonDisabled="handleButtonDisabled(element, scope.row)"
                          link
                          @handleData="handleButtonEvent(element, scope.$index)"
                          v-if="handleButtonShow(element, scope.$index)"
                        />
                      </template>
                      <!-- @click.stop.prevent="startToRenderCode('tableHeaderPostion', item)" -->
                      <el-button
                        class="table-rowBtn table-delBtn"
                        v-for="(item, index) in tableOperationPositionComponent"
                        :key="index"
                        @click.stop.prevent="tableRowClick(scope.row, item)"
                        :type="item.buttonType"
                        link
                      >
                        {{ item.buttonText }}
                      </el-button>
                      <!-- <div @click.stop.prevent="tableRowClick(scope.row)"> -->
                      <!-- <RenderCode
                          class="table-rowBtn table-delBtn"
                          :ref="`tableOperationPositionRef${scope.$index}`"
                          :code="tableOperationPosition.needRenderCode"
                          :runElement="tableOperationPosition.needRenderComponents"
                          :pageConfig="tableOperationPosition.needRenderConfig"
                          :pageVue="pageTableOperationGetValue"
                          :currencyConfigForm="tableOperationPosition.currencyConfigForm"
                          :componentFunctionConfig="
                            tableOperationPosition.needRenderComponentFunctionConfig
                          "
                        /> -->
                      <!-- </div> -->
                      <el-button
                        class="table-rowBtn table-delBtn"
                        style="margin: 0;"
                        type="primary"
                        link
                        v-if="pageBaseConfig.detail"
                        @click="handleUpdate(scope.row, 'detail')"
                        >{{ $t('messages.current_detail') }}</el-button
                      >
                      <el-button
                        class="table-rowBtn table-delBtn"
                        link
                        type="primary"
                        v-if="pageBaseConfig.edit"
                        v-permission="pageBaseConfig.editPermission"
                        :disabled="handleButtonDisabled('edit', scope.row)"
                        @click="handleUpdate(scope.row, 'update')"
                      >
                        <el-icon><Edit></Edit></el-icon>
                      </el-button>
                      <el-button
                        class="table-rowBtn table-delBtn"
                        v-if="pageBaseConfig.delete"
                        link
                        type="primary"
                        v-permission="pageBaseConfig.deletePermission"
                        :disabled="handleButtonDisabled('delete', scope.row)"
                        @click="handleDelete(scope.row)"
                      >
                        <el-icon><Delete></Delete></el-icon>
                      </el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
              <!-- 插入的组件 -->
              <component
                :is="item.componentKey"
                :ref="item.componentKey"
                v-for="item in pageBaseConfig.customComponentList || []"
                :key="item.componentKey"
                @getList="fetchData"
                :saveTemp="saveTemp"
                :searchParams="searchParams"
              />
              <el-pagination
                v-show="asComponentShow.paginationShow"
                :total="total"
                style="margin-left: 10px;"
                :current-page="currentPage"
                :page-sizes="[10, 20, 30, 40]"
                :page-size="pageSize"
                layout="total, sizes, prev, pager, next, jumper"
                class="admin_pagination"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
              />
            </div>
          </div>
        </template>
      </el-skeleton>
    </div>
    <!-- 表格头部渲染逻辑 -->
    <RenderCode
      ref="tableHeaderPostionRef"
      :code="tableHeaderPostion.needRenderCode"
      :runElement="tableHeaderPostion.needRenderComponents"
      :pageConfig="tableHeaderPostion.needRenderConfig"
      :pageVue="pageTableHeaderGetValue"
      :getList="fetchData"
      :currencyConfigForm="tableHeaderPostion.currencyConfigForm"
      :componentFunctionConfig="tableHeaderPostion.needRenderComponentFunctionConfig"
    />
    <!-- 表格操作栏渲染逻辑 -->
    <RenderCode
      ref="tableOperationPositionRef"
      :code="tableOperationPosition.needRenderCode"
      :runElement="tableOperationPosition.needRenderComponents"
      :pageConfig="tableOperationPosition.needRenderConfig"
      :pageVue="pageTableOperationGetValue"
      :getList="fetchData"
      :currencyConfigForm="tableOperationPosition.currencyConfigForm"
      :componentFunctionConfig="tableOperationPosition.needRenderComponentFunctionConfig"
    />
    <!--新建编辑dialog-->
    <!-- v-model:visible="dialogFormVisible" -->
    <el-dialog
      destroy-on-close
      :fullscreen="pageBaseConfig.fullscreen"
      v-model="dialogFormVisible"
      :width="`${pageBaseConfig.dialogWidth || 1000}px`"
      @opened="opened"
    >
      <div style="float: left; width: 100%">
        <el-form
          ref="dataForm"
          :model="saveTemp"
          inline
          :label-position="pageLayout.labelPosition"
          class="el-row"
        >
          <el-form-item
            :label="element.label"
            v-for="(element, i) in dialogStatus === 'detail'
              ? cloneComponentList
              : pageLayout.componentList"
            :key="i"
            class="components-item"
            :prop="element.field"
            :label-width="`${String(element.labelWidth || 0)}px`"
            :class="`el-col-${element.span}`"
            :rules="[
              {
                required: element.required,
                message: $t('messages.current_required'),
                trigger: 'blur',
              },
            ]"
          >
            <!-- 原始的官方的基础组件 -->
            <!-- v-if="element.componentType == 'component'" -->
            <component
              :is="element.component"
              :ref="element.code"
              :saveTemp="saveTemp"
              :componentInfo="element"
              :dialogFormVisible="dialogFormVisible"
              @handleData="handleData($event, element)"
              :propValues="element"
              :style="
                element.widthType == 0
                  ? `width:${element.percentageWidth}%`
                  : `width:${element.pxWidth}px`
              "
              :searchParams="searchParams"
            />
            <!-- 自定义组件 -->
          </el-form-item>
        </el-form>
      </div>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">{{ $t('messages.current_close') }}</el-button>
          <el-button type="primary" v-if="dialogStatus !== 'detail'" @click="saveData">{{
            $t('messages.current_confirm')
          }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from '@/api/dataConfig/currencyApi'
import * as pageSetting from '@/api/dataConfig/pageSetting'
import { cloneDeep } from 'lodash-es'
import { setComponentDictionary, getSelectList } from '@/utils/select'
import CurrencyTree from '@/components/selectTree/newTree'
import { getAtobBase64 } from '@/utils'
import ExportFile from '@/components/File/ExportFile'
import UploadExcel from '@/components/File/UploadExcel'
import qeurystring from 'querystring'
import RenderCode from '@/views/runCode/index'
import { getBatchDetail } from '@/api/codeOperate/index'
export default {
  components: {
    CurrencyTree,
    ExportFile,
    UploadExcel,
    RenderCode,
  },
  props: {
    pageKey: {
      type: String,
    },
    rowClick: {
      type: Function,
    },
    asComponentShow: {
      type: Object,
      default: () => {
        return {
          headerShow: true, // 是否显示搜索框
          treeShow: true, // 是否显示左边树
          tableisEditAble: true, // 是否显示表格的操作相关按钮
          dialogShow: true, // 是否显示form表单
          selectType: 'none', // 选择模式， none为不显示选择框，single为单选模式， multiple为多选模式
          paginationShow: true,
        }
      },
    },
    pageStatus: {
      type: String,
    },
    // 需要传入的固定的参数
    searchParams: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      searchList: {},
      url: 'ProductionOrder',
      pageTitle: '',
      saveTemp: {},
      mainTableRow: {},
      pageRelevancyConfigVO: {},
      mainPageRelevancyConfigVO: {},
      tableList: [],
      allCompoentList: [],
      extendCompoentList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      dialogFormVisible: false,
      tableShow: true,
      dialogStatus: '',
      dialogTextMap: {
        create: 'messages.current_create',
        update: 'messages.current_update',
        detail: 'messages.current_detail',
      },
      requestPrefix: undefined,
      treeType: undefined,
      pageType: undefined,
      pageCode: undefined,
      classifyId: '', //树选择id
      pageBaseConfig: {},
      sortData: { prop: '', order: '' },
      sortOrderArray: [],
      selectTable: undefined,
      pageLayout: {},
      defaultSearchList: {},
      defaultForm: { extra: {} },
      searchComponent: [],
      tableComponent: [],
      tableDictionary: [],
      cloneComponentList: [],
      // roleFieldConfigVOS:[],
      selectedRadio: {}, // 用户选择的表格的单条数据
      _pageJs: {},
      // 搜索组件render时，需要传给render组件的属性
      searchPostion: {
        needRenderCode: '',
        needRenderComponents: { official: 2 },
        needRenderConfig: '',
        needRenderComponentFunctionConfig: '',
        needComponentKey: '',
        currencyConfigForm: {},
      },
      // 表格头部组件render时，需要传给render组件的属性
      tableHeaderPostion: {
        needRenderCode: '',
        needRenderComponents: { official: 2 },
        needRenderConfig: '',
        needRenderComponentFunctionConfig: '',
        needComponentKey: '',
        currencyConfigForm: {},
      },
      // 表格操作栏组件render时，需要传给render组件的属性
      tableOperationPosition: {
        needRenderCode: '',
        needRenderComponents: { official: 2 },
        needRenderConfig: '',
        needRenderComponentFunctionConfig: '',
        needComponentKey: '',
        currencyConfigForm: {},
      },
      pageSettingExtra: {}, // 页面配置额外参数
      pageSearchVueGetValue: {}, // 搜索组件获取get和set方法,组件绑定的变量
      pageTableHeaderGetValue: {}, // 表格头部组件获取get和set方法,组件绑定的变量
      pageTableOperationGetValue: {}, // 表格操作栏组件获取get和set方法,组件绑定的变量
      pageCustomComponent: {}, // 自定义组件的配置, 记录位置，以及对应的页面code
      renderCodeMap: [], // 根据定义的页面组件集合，获取到的对应的代码， 记录所有页面需要渲染的数据
      searchPostionComponent: [], // 筛选出搜索框组件数据
      tableHeaderPostionComponent: [], // 筛选出来的表格头部的组件
      tableOperationPositionComponent: [], // 筛选出 表格操作栏的数据
    }
  },
  computed: {
    operateShow() {
      return (
        this.additionalTableComponent.length > 0 ||
        this.tableOperationPositionComponent.length > 0 ||
        this.pageBaseConfig.edit ||
        this.pageBaseConfig.delete ||
        this.pageBaseConfig.detail
      )
    },
    isTree() {
      return this.pageType == 1 && (!!this.treeType || this.treeType == 0)
    },
    additionalSearchComponent() {
      return (this.pageBaseConfig.pageButtonConfigList || []).filter(
        (item) => item.position === 'seach',
      )
    },
    additionalAddComponent() {
      return (this.pageBaseConfig.pageButtonConfigList || []).filter(
        (item) => item.position === 'tableTop',
      )
    },
    additionalTableComponent() {
      return (this.pageBaseConfig.pageButtonConfigList || []).filter(
        (item) => item.position === 'table',
      )
    },
    urlExport() {
      const params = {pageKey: this.pageKey}
      let url = ''
      if(this.pageBaseConfig.exportUrl){
        url = this.pageBaseConfig.exportUrl
      }else{
        url = `${this.url}/export`
      }
      return (
        `${import.meta.env[this.requestPrefix]}${url}` +
        '?' +
        qeurystring.stringify(params)
      )
    },
    importUrl() {
      return `${import.meta.env[this.requestPrefix]}${this.url}/import`
    },
    exportData() {
      const exportSearchParams = this.getSeachParams()
      /**
       * 有时在同一个页面，多次调用该组件进行显示，所以pageKey可能会冲突
       * 所以在导出时，统一删除，然后用当前主页面的pageKey进行导出
       */
      if (exportSearchParams.pageKey) {
        delete exportSearchParams.pageKey
      }
      exportSearchParams.pageKey = this.pageKey
      return exportSearchParams
    },
    tableHeight(){
      if(this.pageBaseConfig.tableHeight){
        return this.pageBaseConfig.tableHeight
      }else if(this.pageStatus === 'detailed' || this.pageStatus === 'main'){
        const height = (localStorage.getItem('clientHeight') - 280) / 2 + (this.searchComponent.length > 0 || this.searchPostion.needRenderCode ? 0 : 32)
        return this.pageBaseConfig.create ? height - 53 : height
      }
      return localStorage.getItem('clientHeight') - 280
    }
  },
  watch: {
    saveTemp: {
      deep: true,
      handler() {
        this.completionComponentData(this.pageLayout.componentList, 'update')
      },
    },
  },
  mounted() {
    this.getOriginalData()
  },
  methods: {
    getUploadUrl(val) {
      let businessUrl = ''
      if (val) {
        businessUrl = val
      } else {
        businessUrl = `${this.url}/import`
      }
      return `${import.meta.env[this.requestPrefix]}${businessUrl}`
    },
    updateSelectId(val) {
      this.classifyId = val
    },
    rowStyle({ row, rowIndex }) {
      if (this._pageJs.rowStyle) {
        return this._pageJs.rowStyle(row, rowIndex)
      }
      return ''
    },
    cellStyle({ row, column, rowIndex, columnIndex }) {
      if (this._pageJs.cellStyle) {
        return this._pageJs.cellStyle(row, column, rowIndex, columnIndex)
      }
      return ''
    },
    // 行点击
    tableRowClick(val, compoentData) {
      this.startToRenderCode('tableOperationPosition', compoentData)
      this.$nextTick(() => {
        if (
          this.pageTableOperationGetValue[this.tableOperationPosition.needComponentKey] &&
          this.pageTableOperationGetValue[this.tableOperationPosition.needComponentKey].valueSet
        ) {
          if (val) {
            const id = this.getId(val)
            const { functionName, urlController } = this.getController()
            Api[functionName](
              urlController,
              id,
              { pageKey: this.pageKey },
              this.requestPrefix,
            ).then((res) => {
              this.pageTableOperationGetValue[
                this.tableOperationPosition.needComponentKey
              ].valueSet(res.data)
            })
          } else {
            this.pageTableOperationGetValue[this.tableOperationPosition.needComponentKey].valueSet(
              undefined,
            )
          }
        }
      })
    },
    // 获取页面代码
    getDetailCode(pageCustomComponent) {
      if (Object.prototype.toString.call(pageCustomComponent).slice(8, -1) !== 'Object') return
      const pageListTemp = Object.values(pageCustomComponent)
      const pageList = pageListTemp.flat(Infinity)
      getBatchDetail(pageList).then((res) => {
        this.renderCodeMap = res.data
        console.log('test,res.data', res.data)
        // 分别筛选出，搜索框，表格头部， 表格操作栏的组件
        // 清空变量
        this.searchPostionComponent = []
        this.tableHeaderPostionComponent = []
        this.tableOperationPositionComponent = []
        const positionKeys = Object.keys(this.pageCustomComponent)
        positionKeys.forEach((key) => {
          this.pageCustomComponent[key].forEach((el) => {
            if (el.dynamicPageKey) {
              const singleComponetData = this.renderCodeMap.find(
                (single) => single.versionKey == el.dynamicPageKey,
              )
              if (singleComponetData) {
                this[`${key}Component`].push({
                  position: key,
                  dynamicPageKey: el.dynamicPageKey,
                  buttonText: el.buttonText || '默认文字',
                  buttonType: el.buttonType || 'primary',
                  ...singleComponetData,
                })
              }
            }
          })
        })
        //直接渲染搜索框的数据
        if (this.searchPostionComponent && this.searchPostionComponent.length == 1) {
          this.startToRenderCode('searchPostion', this.searchPostionComponent[0])
        }
        // else {
        //   this.$message.warning('搜索框自定义参数异常，请检查')
        // }
      })
    },
    /**
     * @params position 页面需要渲染的位置
     * @params componentPageCode 需要渲染页面的key
     */
    startToRenderCode(position, componentPageCode) {
      // 将config的配置，拿出来，覆盖到组件内
      let componentConfigtToJson = []
      try {
        componentConfigtToJson = JSON.parse(componentPageCode.componentConfig)
      } catch {}
      Object.assign(componentPageCode.components[0], componentConfigtToJson[0])
      // 对数据进行赋值
      this[position].needRenderCode = componentPageCode.components[0].code
      this[position].needRenderComponents = componentPageCode.components[0]
      this[position].needRenderConfig = componentPageCode.components[0].config
      this[position].needRenderComponentFunctionConfig =
        componentPageCode.components[0].componentFunctionConfig
      this[position].needComponentKey = componentPageCode.components[0].componentKey
      this[position].currencyConfigForm = componentPageCode.components[0]
      this.$nextTick(() => {
        if (this.$refs[`${position}Ref`]) {
          this.$refs[`${position}Ref`].renderCode()
        }
      })
    },
    handleData(event, component = 'emptyDom', data = 'emptyData') {
      if (!this._pageJs) return { status: 'continue' }
      if (this._pageJs && typeof this._pageJs.unified_handleData === 'function') {
        /**
         * @param {this} this //实例本身
         * @param {string} event //事件类型,除去普通的还有delete,update,create,save
         * @param {obj} component //触发组件,没有默认传'emptyDom'
         * @param {obj} data //出入参数,没有默认传'emptyData'
         * @return {*} //暂时save,create,update使用后需要给返回值,如果返回值为'continue'则继续走后续流程,反之则直接中断
         */
        if (component && component.component === 'BaseButton') {
          const button = this.handleButtonEvent(component)
          return button
        } else {
          // const unifiedData = this._pageJs.unified_handleData(this,event,component = 'emptyDom',data = 'emptyData')
          const unifiedData = this._pageJs.unified_handleData(this, event, component, data)
          return unifiedData
        }
      } else {
        return { status: 'continue' }
      }
    },
    handleButtonEvent(component, tableIndex = undefined) {
      if (!this._pageJs) return 'continue'
      if (typeof this._pageJs.unified_buttonEvent === 'function') {
        /**
         * @param {this} this //实例本身
         * @param {obj} component //触发组件,没有可以不传
         * @param {number} tableIndex //行数据索引
         * @return {*} //暂时没有处理
         */
        this._pageJs.unified_buttonEvent(this, component, tableIndex)
      }
    },
    handleButtonDisabled(component, row) {
      if (!this._pageJs) return false
      if (typeof this._pageJs.unified_buttonDisabled === 'function') {
        /**
         * @param {this} this //实例本身
         * @param {obj || string} component //触发组件,固定三个字段为create,delete,edit
         * @param {obj} row //列表里面的行数据
         * @return {Boolean} //返回Boolean判断是否禁用
         */
        const bol = this._pageJs.unified_buttonDisabled(component, row)
        return bol
      }
    },
    handleButtonShow(component, row) {
      if (!this._pageJs || !this._pageJs.unified_buttonShow) return true
      if (typeof this._pageJs.unified_buttonShow === 'function') {
        /**
         * @param {this} this //实例本身
         * @param {obj || string} component //触发组件,固定三个字段为create,delete,edit
         * @param {obj} row //列表里面的行数据
         * @return {Boolean} //返回Boolean判断是否禁用
         */
        const bol = this._pageJs.unified_buttonShow(component, row)
        return bol
      }
    },
    handleBeforeExport() {
      //Promise
      if (!this._pageJs) return Promise.resolve(true)
      if (typeof this._pageJs.unified_BeforeExport === 'function') {
        /**
         * @param {this} this //实例本身
         * @return {Boolean} //返回Promise
         */
        return this._pageJs.unified_BeforeExport(this)
      } else {
        return Promise.resolve(true)
      }
    },
    handleBeforeUpload() {
      //Promise
      if (!this._pageJs) return Promise.resolve(true)
      if (typeof this._pageJs.unified_BeforeUpload === 'function') {
        /**
         * @param {this} this //实例本身
         * @return {Boolean} //返回Promise
         */
        return this._pageJs.unified_BeforeUpload(this)
      } else {
        return Promise.resolve(true)
      }
    },
    //获取原始数据
    getOriginalData() {
      this.searchComponent = []
      this.tableComponent = []
      this.getPageByKey()
    },
    getPageByKey() {
      const originalPageKey = this.pageKey
      // pageConfig.findPageConfigByPageKey(
      pageSetting
        .getPageConfigByPageKey({
          pageKey: this.pageKey,
        })
        .then((res) => {
          const {
            pageTitle,
            controller,
            extra,
            requestPrefix,
            pageLayout,
            pageCode,
            pageBaseConfig,
            treeType,
            pageType,
            modelFields,
            childPage,
            pageCustomComponent,
          } = res.data
          this.pageRelevancyConfigVO = childPage
          this.pageSettingExtra = extra
          this.treeType = treeType
          this.pageType = pageType
          this.pageTitle = pageTitle
          this.pageCode = pageCode ? pageCode : ''
          this.pageBaseConfig = pageBaseConfig ? getAtobBase64(pageBaseConfig) : extra
          this.pageLayout = null
          this.requestPrefix = requestPrefix || 'VITE_BASE_API'
          if (pageLayout) {
            this.pageLayout = getAtobBase64(pageLayout)
          }
          this.pageBaseConfig.pageButtonConfigList.forEach((element) => {
            element.isI18 = true
          })
          // 获取自定义组件的配置
          this.pageCustomComponent = pageCustomComponent
          console.log(this.pageBaseConfig, 'pageBaseConfig')
          console.log(this.pageLayout, 'pageLayout')
          this.url = controller || 'GeneralController'
          this.getPageJs()
          this.generateData(modelFields, originalPageKey)
          // 获取自定义组件代码
          this.getDetailCode(pageCustomComponent)
        })
        .catch((err) => {
          console.log(err)
          this.$message.error(err || '获取页面配置失败')
        })
    },
    async getPageJs() {
      if (this.url && this.pageKey) {
        try {
          // 动态导入JS文件
          const list = (this.pageKey.toString()).split('-')
          if (list.length <= 0) return this.$message.error('pageKey格式异常')
          this._pageJs = await import(`../../../componentjs/${this.url}_${list[0]}.js`)
          if (this._pageJs && typeof this._pageJs.unified_init === 'function')
            this._pageJs.unified_init()
          console.log('JS文件加载成功')
        } catch (error) {
          console.error('JS文件加载失败:', error)
        }
      }
    },
    //通用生成逻辑
    generateData(filedList, originalPageKey) {
      this.tableComponent = []
      this.allCompoentList = cloneDeep(filedList)
      const list = filedList.filter((item) => item.tableField !== 'id')
      const fromDictionaryKeyList = []
      const seachictionaryKeyList = []
      list.sort((x, y) => x.tableOrder - y.tableOrder)
      const layoutList = []
      this.getALLComponentList(this.pageLayout.componentList, layoutList, fromDictionaryKeyList)
      this.pageLayout.componentList = cloneDeep(layoutList)
      this.cloneComponentList = cloneDeep(
        layoutList.filter((item) => item.componentType !== 'custom'),
      )
      this.cloneComponentList.forEach((element) => {
        element.disabled = true
      })
      this.sortOrderArray = []
      list.forEach((element, i) => {
        const sortable = element.orderType !== 0 ? 'custom' : false
        // 设置默认排序
        if ((!this.sortData.prop || !this.sortData.order) && sortable === 'custom') {
          this.sortData.prop = element.field
          this.sortData.order = element.orderType === 1 ? 'ascending' : 'descending'
        }
        // 压栈到排序集合
        const temp = this.sortOrderArray.find((item) => item.field === element.field)
        if (!temp && sortable) {
          this.sortOrderArray.push({
            prop: element.field,
            order: element.orderType === 1 ? 'ascending' : 'descending',
            sort:element.extra.sortOrder
          })
        }
        const data = {
          ...element,
          sortable,
          filedItem: element,
          label: element.fieldName,
        }
        if (element.searchable) {
          data.clearable = true
          const searchItemComponent = {
            ...data.extra,
            ...data,
            value: data.fieldentityField,
          }
          // 如果是下拉选项，提取字典名称，塞到seachictionaryKeyList里面
          if (searchItemComponent.component == 'BaseSelect' && searchItemComponent.dictionaryKey) {
            seachictionaryKeyList.push(searchItemComponent.dictionaryKey)
          }
          let value = data.extra.value
          if (['Integer', 'Long', 'BigDecimal', 'Double', 'Float'].includes(data.javaType)) {
            if (data.extra.value !== 0 && data.extra.value !== '0' && !data.extra.value) {
              value = undefined
            } else {
              value = Number(data.extra.value)
            }
          }
          searchItemComponent.value = value
          this.searchComponent.push(cloneDeep(searchItemComponent))
          this.searchList[data.field] = value
          this.defaultSearchList[data.field] = value
        }
        if (element.displayable) {
          this.tableComponent.push(data)
        }
      })
      this.$nextTick(()=>{
        this.fetchData(originalPageKey)
      })
      this.sortOrderArray = this.sortOrderArray.sort((a, b) => a.sort - b.sort)
      this.tableDictionary = []
      const dictionaryKeys = this.tableComponent.map((item) => item.extra && item.extra.dictionaryKey).filter(Boolean)
      // 批量获取字典
      if(dictionaryKeys.length > 0)getSelectList( dictionaryKeys, this.tableDictionary)
      console.log(this.tableComponent, 'this.tableComponent')

      //统一处理组件内的字典
      if (seachictionaryKeyList.length > 0 && this.searchComponent.length > 0)
        this.initDictionary(seachictionaryKeyList, this.searchComponent)
      if (fromDictionaryKeyList.length > 0 && this.pageLayout.componentList.length > 0)
        this.initDictionary(fromDictionaryKeyList, this.pageLayout.componentList)
    },
    //获取所有有权限的组件
    getALLComponentList(newlist, layoutList, dictionaryKeyList) {
      newlist.forEach((element) => {
        if (!element.widthType && element.widthType != 0) {
          element.widthType = 0
          element.percentageWidth = 100
          element.pxWidth = 184
        }
        if (element.componentType === 'component') {
          const data = this.getComponentByRole(element)
          if (data) {
            layoutList.push(data)
            if (data.dictionaryKey) dictionaryKeyList.push(data.dictionaryKey)
          }
        } else if (element.componentType === 'container') {
          const containerData = cloneDeep(element)
          containerData.frameList.length = 0
          layoutList.push(containerData)
        } else if (
          element.componentType === 'custom' ||
          element.componentType === 'component_decoration'
        ) {
          layoutList.push(element)
        }
      })
    },
    //判断满足权限的基础组件,将后端返回的带有权限的字段实体，和组件实体进行比较
    getComponentByRole(element) {
      const roleData = this.allCompoentList.find((item) => item.field === element.field)
      if (roleData) {
        if (roleData) {
          const field = element.field
          if (
            element.valueType &&
            ['Integer', 'Long', 'BigDecimal', 'Double', 'Float'].includes(element.valueType) &&
            element.value
          )
            element.value = Number(element.value)
          this.defaultForm[field] = element.value
          element['field'] = field
          element['key'] = field
          // 要求交互修改，所有组件都显示，后端返回不可编辑，则控件设置为disabled
          element.disabled = !Boolean(roleData.editable)
          return element
        }
      }
      return null
    },
    //获取基本字典数据
    initDictionary(keyList, componentList) {
      const setList = Array.from(new Set(keyList))
      if(setList.length > 0)setComponentDictionary(setList, componentList)
    },
    //获取表格显示值
    getTableValue(item, row) {
      const value = row[item.field]
      //判断有字典获取字典的值
      if (item.extra && item.extra.dictionaryKey) {
        const list = this.tableDictionary[item.extra.dictionaryKey]
        if (list && list.length > 0) {
          const labelList = []
          // 应对有拼接的情况
          if (!value && value !== 0) {
            const data = list.find((item) => item.value == value)
            return data?.name
          } else {
            const valueList = value.toString().split(',')
            valueList.forEach((v) => {
              const data = list.find((item) => item.value == v)
              labelList.push(data ? data.label : v)
            })
            return labelList.join(',')
          }
        }
      }
      return value
    },
    //触发排序
    sortChange({ column, prop, order }) {
      this.sortData = {
        prop,
        order,
      }
      // 更改排序列表里的数据
      this.sortOrderArray.forEach((el) => {
        if (el.prop == prop) {
          el.order = order
        }
      })
      this.fetchData()
    },
    //点击表格触发事件--暂时为上下表传递数据
    mainRowClick(row) {
      this.rowClick && this.rowClick(row, this.pageRelevancyConfigVO)
    },
    //触发绑定事件
    changeRowClick(row, pageRelevancyConfigVO) {
      this.mainPageRelevancyConfigVO = pageRelevancyConfigVO
      this.mainTableRow = row
      this.pageSize = 10
      this.currentPage = 1
      this.fetchData()
    },
    handleHeadAddClass({column}){
      if(column.sortable === 'custom'){
        const data = this.sortOrderArray.find(item => item.prop === column.property)
        column.order = data.order
      }
    },
    getSeachParams() {
      const search = cloneDeep(this.searchList)
      let extraSearch = {}
      if (
        this.pageSearchVueGetValue[this.searchPostion.needComponentKey] &&
        this.pageSearchVueGetValue[this.searchPostion.needComponentKey].valueGet
      ) {
        extraSearch = this.pageSearchVueGetValue[this.searchPostion.needComponentKey].valueGet()
      }
      // 拼接查询参数
      Object.assign(
        search,
        extraSearch,
      )
      const seachFrom = {
        ...this.searchParams, //外部传入的需要固定筛选的参数
      }
      //拼接树表结构树的查询参数
      if (this.isTree && (this.classifyId || this.classifyId === 0)) {
        const ids = this.$refs.CurrencyTree.getCheckedKeys()
        seachFrom['classifyId.IN'] = ids.join(',')
      }
      //拼接正常查询参数
      for (const key in search) {
        const data = this.searchComponent.find((item) => item.field === key)
        if (data) {
          if (search[key] || search[key] === 0) {
            if (
              data.component === 'BaseDatePicker' &&
              data.type === 'datetimerange'
            ) {
              if(search[key].length > 0){
                seachFrom[`${key}.GE`] = search[key][0]
                seachFrom[`${key}.LE`] = search[key][1]
              }
            }else if(this.isMultiple(data) && data.filedItem.fieldCondition === 'IN'){
              seachFrom[`${filedKey}.IN`] = search[key].join(',')
            } else {
              seachFrom[`${key}.${data.filedItem.fieldCondition}`] = search[key]
            }
          }
        } else {
          seachFrom[key] = search[key]
        }
      }
      const orderList = this.sortOrderArray.filter(item => item.order)
      seachFrom.orderByRule = orderList.map((el) => {
        return {
          fieldName: el.prop,
          orderBy: el.order === 'ascending' ? 'ASC' : 'DESC',
        }
      })
      //为上下表查询触发子表查询
      if (JSON.stringify(this.mainTableRow) !== '{}') {
        this.mainPageRelevancyConfigVO.fields.forEach((element) => {
          if (element.chilePageField && element.mainPageField) {
            seachFrom[`${element.chilePageField}.EQ`] = this.mainTableRow[element.mainPageField]
          }
        })
      }
      return seachFrom
    },
    fetchData(originalPageKey) {
      console.log('fetchData', this.pageLayout)
      const seachFrom = this.getSeachParams()
      this.handleData('fetchData', undefined, seachFrom)
      const searchController = this.url || 'GeneralController'
      Api.listByPage(
        this.pageSettingExtra.isUseCutomController ? searchController : 'GeneralController',
        { rows: this.pageSize, page: this.currentPage, pageKey: originalPageKey || this.pageKey },
        {
          ...seachFrom,
        },
        this.requestPrefix,
      ).then((res) => {
        this.tableList = res.data
        this.total = parseInt(res.total)
        this.handleData('fetchData_then')
      })
    },
    handleCreate() {
      if (this.isTree) {
        if (this.classifyId !== 0 && !this.classifyId) {
          return this.$message.warning(this.$t('messages.current_page_tip1'))
        }
        const ids = this.$refs.CurrencyTree.getCheckedKeys()
        if (ids && ids.length > 1)
          return this.$message.warning(this.$t('messages.current_tree_select_tip'))
      }
      if (this.pageStatus === 'detailed' && JSON.stringify(this.mainTableRow) === '{}')
        return this.$message.warning(this.$t('messages.current_page_tip2'))
      this.saveTemp = cloneDeep(this.defaultForm)
      const create = this.handleData('create')
      if (create.status !== 'continue') return
      this.completionComponentData(this.pageLayout.componentList, 'create')
      this.dialogStatus = 'create'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.handleData('create_then')
        this.$refs['dataForm'].clearValidate()
      })
    },
    getId(row) {
      //判断是否是多表,取id方式有调整
      const pageCodeList = this.pageCode.split(',')
      let id
      if (pageCodeList.length > 1) {
        id = row.id
      } else {
        id = row.id
      }
      return id
    },
    getController() {
      let functionName = null
      let urlController = null
      const pageCodeList = this.pageCode.split(',')
      if (pageCodeList.length == 2) {
        urlController = pageCodeList[0] + 'Controller'
        functionName = 'getById'
      } else {
        urlController = this.url
        if (this.url === 'SingleGeneralController') {
          urlController = 'SingleGeneralController'
          functionName = 'getSingleGeneralById'
        } else if (this.url === 'GeneralController') {
          urlController = 'GeneralController'
          functionName = 'getGeneralById'
        } else {
          functionName = 'getById'
        }
      }
      return { functionName, urlController }
    },
    getDetailController() {
      let functionName = null
      let urlController = this.url
      if (this.url === 'SingleGeneralController') {
        urlController = 'SingleGeneralController'
        functionName = 'getSingleGeneralById'
      } else if (this.url === 'GeneralController') {
        functionName = 'selectById'
      } else {
        functionName = 'getById'
      }
      return { functionName, urlController }
    },
    handleUpdate(row, titleStatus) {
      this.dialogStatus = titleStatus
      this.saveTemp = {}
      const update = this.handleData(titleStatus, undefined, row)
      if (update.status !== 'continue') return
      const id = this.getId(row)
      /**
       * this.url 共有 3种情况
       * SingleGeneralController 虚拟的
       * GeneralController 联表查询
       * 其他单表，controller是表名的驼峰
       */
      const { functionName, urlController } =
        this.dialogStatus !== 'detail' ? this.getController() : this.getDetailController()
      Api[functionName](urlController, id, { pageKey: this.pageKey }, this.requestPrefix).then(
        (res) => {
          if (res.code == 200) {
            this.saveTemp = {
              ...this.saveTemp,
              ...res.data,
              ...res.data.extra,
            }
            // 对请求得到的数据进行格式化
            const update = this.handleData('update_after_request', undefined, row)
            if (update.status !== 'continue') return
            this.formateUpdateExtendAndDom()
          }
        },
      )
    },
    // 格式化数据，并处理dom
    formateUpdateExtendAndDom() {
      this.extendCompoentList.forEach((element) => {
        if (!this.saveTemp[element.field]) {
          this.saveTemp[element.field] = undefined
        }
      })
      this.completionComponentData(
        this.dialogStatus === 'detail' ? this.cloneComponentList : this.pageLayout.componentList,
        'update',
      )
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'] && this.$refs['dataForm'].clearValidate()
      })
    },
    //弹框渲染完毕后的回调
    opened() {
      this.handleData('dialog_opened')
    },
    //数据补全
    completionComponentData(newlist, status) {
      newlist.forEach((element) => {
        if (element.componentType === 'component') {
          if (status === 'create') {
            element.value = this.defaultForm[element.field]
          } else {
            if (this.isMultiple(element)) {
              if (
                Object.prototype.toString.call(this.saveTemp[element.field]).slice(8, -1) ==
                'String'
              ) {
                let list = (this.saveTemp[element.field] || '').split(',').filter(Boolean)
                if (list.length > 0 && element.field.includes('IdList')) {
                  list = list.map((id) => {
                    return Number(id)
                  })
                }
                element.value = list
              }
            } else {
              const keys = Object.keys(this.saveTemp)
              const bol = keys.filter((key) => key.includes('$')).length > 0
              element.value = this.saveTemp[bol ? element.key : element.field]
            }
          }
        } else if (element.componentType === 'container') {
          this.completionComponentData(element.frameList, status)
        }
      })
    },
    //判断是否是多选
    isMultiple(element) {
      return (element.name === 'select' && element.multiple) || element.name === 'checkbox'
    },
    //处理多选数据
    handeleMultipleData(newlist, tempData) {
      newlist.forEach((element) => {
        if (element.componentType === 'component') {
          if (this.isMultiple(element)) {
            if (
              Object.prototype.toString.call(this.saveTemp[element.field]).slice(8, -1) == 'Array'
            ) {
              tempData[element.field] = this.saveTemp[element.field].join(',')
            }
          }
        } else if (element.componentType === 'container') {
          this.completionComponentData(element.frameList, tempData)
        }
      })
    },
    async saveData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          setTimeout(() => {
            let tempData = null
            tempData = this.getSaveData()
            this.handeleMultipleData(this.pageLayout.componentList, tempData)
            tempData.pageKey = this.pageKey
            if (this.pageStatus === 'detailed' && this.dialogStatus !== 'update') {
              //为上下表保存主表信息
              this.mainPageRelevancyConfigVO.pageFieldRelevancyConfigVOS.forEach((element) => {
                const data = this.allCompoentList.find(
                  (item) => element.childField === item.tableField,
                )
                if (data && this.mainTableRow[element.homeField]) {
                  tempData[`${data.dictionaryItemVO.value}`] = this.mainTableRow[element.homeField]
                }
              })
            }

            if (this.isTree && !tempData.classifyId && tempData.classifyId != 0)
              tempData.classifyId = this.classifyId
            const save = this.handleData('save', undefined, tempData)
            if (save.status !== 'continue') return
            if (save.data && JSON.stringify(save.data) !== '{}') {
              // 存在主表关联页面,tempData中存在主表信息，saveTemp中存在业务组件中增加的信息，所以需要合并
              Object.assign(tempData, save.data)
            }
            const { urlController } = this.getController()

            Api[this.dialogStatus](urlController, tempData, this.requestPrefix, {
              pageKey: this.pageKey,
            }).then((data) => {
              const save = this.handleData('save_then', undefined, this.tempData)
              if (save.status !== 'continue') return
              this.$message.success(
                this.$t('messages.success', {
                  operate: this.$t(this.dialogTextMap[this.dialogStatus]),
                }),
              )
              this.closeDialog()
              this.fetchData()
            })
          }, 100)
        }
      })
    },
    getSaveData() {
      const extendList = this.extendCompoentList.map((item) => item.field)
      if (!this.saveTemp.extra) this.saveTemp.extra = {}
      extendList.forEach((field) => {
        this.saveTemp.extra[field] = this.saveTemp[field]
        delete this.saveTemp[field]
      })
      return {
        ...this.saveTemp,
      }
    },
    handleDelete(row) {
      this.$confirm(
        this.$t('messages.current_page_del_alert'),
        this.$t('messages.current_message_box'),
        {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning',
        },
      )
        .then(() => {
          const { urlController } = this.getController()
          Api.deleteByIds(urlController, row, { pageKey: this.pageKey }, this.requestPrefix).then(
            (res) => {
              this.$message({
                type: 'success',
                message: this.$t('messages.current_page_del_success'),
              })
              // 删除最后一页的最后一条，需要页码减一
              if (this.tableList && this.tableList.length === 1 && this.currentPage > 1) {
                this.currentPage--
              }
              this.fetchData()
            },
          )
        })
        .catch(() => {
          this.$message({ type: 'info', message: this.$t('messages.current_page_del_clear') })
        })
    },
    searchRows() {
      this.currentPage = 1
      this.fetchData()
      this.initPageData()
    },
    clearData() {
      this.searchList = cloneDeep(this.defaultSearchList)
      this.pageSearchVueGetValue?.[this.searchPostion.needComponentKey]?.valueSet('{}')
      this.searchComponent.forEach((element) => {
        element.value = undefined
      })
      this.searchRows()
      this.handleData()
    },
    handleSelectionChange(val) {
      this.selectTableData = val
      this.$emit('getSelection', {
        dataType: this.asComponentShow.selectType == 'single' ? 'Object' : 'Array',
        data: val,
      })
    },
    // 关闭弹窗使用
    closeDialog() {
      const save = this.handleData('resetData', undefined, this.tempData)
      if (save.status !== 'continue') return
      this.dialogFormVisible = false
    },
    // 暂时用作组件调入时，清空自身缓存、初始化数据使用
    initPageData() {
      this.selectedRadio = {}
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData()
    },
  },
}
</script>
<style lang="less" scoped>
.componentConfig {
  overflow-x: hidden !important;
  height: 100%;
  .table_body {
    display: flex;
    min-height: 350px;
    margin: 0 -14px;
    padding: 8px 12px;
    background: #fff;
    .aside {
      padding-right: 10px;
    }

    .right_table {
      width: 300px;
      flex: 1;
    }
  }
  .components-item {
    display: flex;
    :deep(.el-form-item__content) {
      flex: 1;
    }
  }
  :deep(.el-form-item) {
    margin-right: 0px;
    // margin-right: 10px;
    padding-left: 10px;
    padding-right: 10px;
  }
  .choose-model-btn {
    float: right;
  }
  .model-icon-selected {
    color: #409eff;
  }
}

:deep(.el-input__wrapper) {
  position: relative;
  .el-input__inner {
    padding-right: 18px;
  }
  .el-input__suffix {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
  }
}
</style>
