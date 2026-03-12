<!--批次信息-->
<template>
  <el-dialog
    v-dialogDrag
    v-model="stationDialogVisible"
    fullscreen
    :title="`【${stationName}】 ${type === 0 ? $t('messages.BatchInformation_inStation') : $t('messages.BatchInformation_outStation')}`"
    class="batchInformation"
    :modal="false"
    append-to-body
  >
    <el-tabs v-model="activeName" stretch>
      <el-tab-pane
        v-for="(item, i) in lotList"
        :key="item.lotId"
        :label="item.currentLotCode"
        :name="item.currentLotCode"
      >
        <div style="float: left; width: 100%">
          <el-form
            :ref="`dataForm${i}`"
            :model="item.temp"
            inline
            :label-position="item.fromComponent.labelPosition"
            class="el-col"
          >
            <el-form-item
              v-show="getShow(element)"
              :label="element.label"
              v-for="(element, i) in item.fromComponent.componentList"
              :key="i"
              class="components-item"
              :prop="element.field || ''"
              :label-width="`${String(element.labelWidth || 0)}px`"
              :class="'el-col-' + element.span"
              :rules="[
                {
                  required: element.required,
                  message: $t('messages.current_required'),
                  trigger: 'blur',
                },
              ]"
            >
              <component
                :is="element.component"
                :stationDialogVisible="stationDialogVisible"
                :lotId="item.lotId"
                :routerId="item.routerId"
                :code="item.processCode"
                :currentLotCode="item.currentLotCode"
                :ref="element.code"
                :saveTemp="item.temp"
                :propValues="element"
                style="max-height: 600px !important"
                :style="
                  element.widthType == 0
                    ? `width:${element.percentageWidth}%`
                    : `width:${element.pxWidth}px`
                "
              />
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>
    </el-tabs>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="stationDialogVisible = false">{{
          $t('messages.current_close')
        }}</el-button>
        <el-button @click="visible = true" type="success">{{
          $t('messages.batchInformation_documentVerification')
        }}</el-button>
        <el-button v-if="type || type === 0" type="primary" @click="saveStaion()">{{
          type === 0
            ? $t('messages.BatchInformation_inStation')
            : $t('messages.BatchInformation_outStation')
        }}</el-button>
      </div>
    </template>
    <!-- <LocalStorage :localStorageData="localStorageData[activeName]" :showCache="showCache" @cacheData="cacheData" @setInitialData="setInitialData" @setCacheData="setCacheData"/> -->
    <!-- <DocumentAiCheck :componentList="currentComponentList" v-model:visible="visible"/> -->
  </el-dialog>
</template>

<script>
import * as Api from '@/api/dataConfig/passingStation'
// import LocalStorage from '@/views/components/localStorage'
// import DocumentAiCheck from '@/views/components/documentAiCheck'
import { cloneDeep, isArray } from 'lodash-es'
import { getAtobBase64, parseTime } from '@/utils'
import { setComponentDictionary } from '@/utils/select'
import { getSelecteDatas } from '@/utils/select' //字典接口

export default {
  name: 'BatchInformation',
  components: {
    // LocalStorage,
    // DocumentAiCheck
  },
  data() {
    return {
      stationDialogVisible: false,
      visible: false,
      showCache: false,
      temp: {},
      type: '',
      fromData: {},
      widgetValueMap: new Map(),
      stationName: '',
      activeName: '',
      localStorageData: {},
      resList: [],
      uploadHtmlList: [],
      globalSwitchMap: [],
      lotList: [
        {
          temp: {},
          fromComponent: {},
          widgetValueMap: new Map(),
        },
      ],
    }
  },
  computed: {
    currentComponentList() {
      const i = this.lotList.findIndex((item) => item.currentLotCode === this.activeName)
      return this.lotList[i].fromComponent.componentList || []
    },
    switchShow() {
      const data = this.globalSwitchMap.find((item) => item.name === 'close_component_hiding')
      return data && data.value === '1' ? true : false
    },
  },
  mounted() {
    getSelecteDatas('global_switch', this.globalSwitchMap)
  },
  methods: {
    getShow(item) {
      if (this.switchShow) {
        return true
      } else {
        if (item.hasOwnProperty('show')) {
          return item.show
        } else {
          return true
        }
      }
    },
    getTitleShow(type = 'init') {
      this.resList.forEach
      for (let index = 0; index < this.resList.length; index++) {
        const componentList = this.lotList[index].fromComponent.componentList
        const markdownList = componentList.filter((item) => item.name === 'Markdown')
        const titleDocData =
          componentList.find((item) => item.code === 'do-action-title') ||
          componentList.find((item) => item.code === 'ves-project-name')
        if (titleDocData) {
          return this.ruleMdTitle(titleDocData, type, '')
        } else {
          for (let index = 0; index < markdownList.length; index++) {
            const Melement = markdownList[index]
            if (Melement.code === 'do-action-doc') {
              const doActionTitleDocData = componentList.find(
                (item) => item.code === 'do-action-title',
              )
              if (!doActionTitleDocData) {
                this.$message.warning(
                  'code:do-action-doc的markdown内容未获取到title! 请重新进入获取或联系管理员',
                )
                return false
              } else {
                return this.ruleMdTitle(
                  doActionTitleDocData,
                  type,
                  'code:do-action-doc的markdown内容',
                )
              }
            } else if (Melement.code === 'reportDoc') {
              const reportTitleData = componentList.find((item) => item.code === 'reportTitle')
              if (!reportTitleData) {
                this.$message.warning(
                  'code:reportDoc的markdown内容未获取到title! 请重新进入获取或联系管理员',
                )
                return false
              } else {
                return this.ruleMdTitle(reportTitleData, type, 'code:reportDoc的markdown内容')
              }
            }
          }
        }
        return true
      }
    },
    ruleMdTitle(titleDocData, type, code) {
      if (type === 'init') {
        //初始化进入,如果title能编辑则验证通过
        if (titleDocData.disabled && !titleDocData.value) {
          this.$message.warning(code + '未获取到title! 请重新进入获取或联系管理员')
          return false
        }
      } else {
        //保存时验证,必须有值
        if (!titleDocData.value) {
          this.$message.warning(
            code + `未获取到title! 请重新进入获取或填写【${titleDocData.label}】`,
          )
          return false
        }
      }
      return true
    },
    //获取站点渲染from数据
    getComponent(name, resList) {
      this.resList = resList
      this.stationDialogVisible = true
      this.stationName = name
      this.activeName = resList[0].currentLotCode
      this.type = resList[0].type
      this.lotList = []
      resList.forEach((element) => {
        this.temp = {}
        const { frontConfig, widgetList, currentLotCode, lotId, routerId, processCode, code } =
          element
        this.localStorageData[currentLotCode] = {}
        this.localStorageData['currentLotCode'] = {}
        const fromComponent = getAtobBase64(frontConfig)
        // fromComponent.componentList = fromComponent.componentList.filter(item => item.show || !item.hasOwnProperty('show'))
        const dictionaryKeyList = []
        const widgetValueMap = new Map()
        widgetList.forEach((item) => {
          widgetValueMap.set(item.code, item.value)
        })
        //缓存数据
        const jsonLocalItemCache = localStorage.getItem('Cache' + name + currentLotCode)
        //判断有值的话进行序列化转化
        this.showCache = !!jsonLocalItemCache
        const localItemCache = jsonLocalItemCache
          ? new Map(Object.entries(JSON.parse(jsonLocalItemCache)))
          : undefined
        this.localStorageData[currentLotCode]['localItemCache'] = localItemCache
        //初始数据
        this.localStorageData[currentLotCode].localItemInitial = widgetValueMap
        localStorage.setItem(
          'Initial' + name + currentLotCode,
          JSON.stringify(Object.fromEntries(widgetValueMap)),
        )

        //判断有缓存数据就走缓存数据没有还是原始数据
        this.handleComponentValue(
          fromComponent.componentList,
          dictionaryKeyList,
          localItemCache || widgetValueMap,
          null,
          widgetValueMap,
        )
        if (dictionaryKeyList.length > 0)
          setComponentDictionary(dictionaryKeyList, fromComponent.componentList)

        const data = {
          temp: JSON.parse(JSON.stringify(this.temp)),
          fromComponent: fromComponent,
          widgetValueMap: widgetValueMap,
          currentLotCode: currentLotCode,
          routerId: routerId,
          lotId: lotId,
          code,
          processCode: processCode,
        }
        this.lotList.push(data)
      })
      // this.$nextTick(()=>{
      //   this.getTitleShow()
      // })
    },
    handleComponentValue(
      componentList,
      dictionaryKeyList,
      widgetValueMap,
      saveWidgetList,
      originalWidgetList,
    ) {
      componentList.forEach((element) => {
        if (element.componentType === 'component' || element.componentType === 'custom') {
          if (dictionaryKeyList && element.dictionaryKey)
            dictionaryKeyList.push(element.dictionaryKey)
          if (saveWidgetList) {
            const i = saveWidgetList.findIndex((item) => item.code === element.code)
            if (i !== -1) {
              if (
                element.componentType === 'custom' ||
                element.name === 'table' ||
                element.name === 'permissionAllocation'
              ) {
                saveWidgetList[i].value = JSON.stringify(element.value)
              } else {
                saveWidgetList[i].value = this.isMultiple(element)
                  ? element.value.join(',')
                  : element.value
              }
            }
          } else {
            let widgetValue = element.disabled
              ? originalWidgetList.get(element.code)
              : widgetValueMap.get(element.code)
            if (widgetValue === 'null') widgetValue = null
            if (element.component === 'BaseDatePicker') {
              if (element.type === 'datetimerange') {
                widgetValue = []
              } else {
                if (widgetValue) widgetValue = parseTime(new Date(widgetValue))
              }
            }
            const setValue =
              element.componentType === 'custom' || element.name === 'table'
                ? JSON.parse(widgetValue)
                : this.isMultiple(element)
                  ? (widgetValue || '').split(',')
                  : widgetValue
            let extraField
            if (element.componentType === 'component' && element.field) {
              const extend = element.field.includes('extra.')
              extraField = element.field
              if (extend) {
                extraField = element.field.split('.')[1]
                element.field = extraField
              }
              this.temp[extraField] = setValue
            }
            element.value = setValue
          }
        }
      })
    },
    //判断是否是多选
    isMultiple(element) {
      return (element.name === 'select' && element.multiple) || element.name === 'checkbox'
    },
    //进出站
    async saveStaion() {
      const validList = []
      for (let index = 0; index < this.lotList.length; index++) {
        try {
          // 处理结果
          const valid = await this.$refs[`dataForm${index}`][0].validate()
          console.log(valid)

          validList.push(valid)
        } catch (error) {
          // 处理错误
          console.log(error, 'error')
          this.activeName = this.lotList[index].currentLotCode
          return
        }
      }
      if (validList.length !== this.lotList.length) return
      const apiList = []
      // const bol = this.getTitleShow('save')
      // if(!bol)return
      this.uploadHtmlList = []
      this.resList.forEach((element, i) => {
        const cloneFromComponent = cloneDeep(element)
        delete cloneFromComponent.frontConfig
        const codeList = this.lotList[i].fromComponent.componentList
          .filter((item) => item.name === 'table')
          .map((item) => item.code)
        cloneFromComponent.widgetList = cloneFromComponent.widgetList.filter(
          (item) => !codeList.includes(item.code),
        )
        this.handleComponentValue(
          this.lotList[i].fromComponent.componentList,
          null,
          null,
          cloneFromComponent.widgetList,
          this.localStorageData[element.currentLotCode].localItemInitial,
        )
        this.getUploadHtmlList(
          this.lotList[i].fromComponent.componentList,
          element,
          this.lotList[i].code,
        )
        apiList.push(
          Api[element.type === 0 ? 'inStation' : 'outStation']({
            lotId: element.lotId,
            form: cloneFromComponent,
          }),
        )
      })
      Promise.all(apiList).then((all) => {
        this.uploadHtml().then((res) => {
          this.$nextTick(() => {
            this.stationDialogVisible = false
            this.$message.success(
              `${this.type === 0 ? this.$t('messages.BatchInformation_inStation') : this.$t('messages.BatchInformation_outStation')}  ${this.$t('messages.current_success')}`,
            )
            this.type = undefined
            this.lotList.forEach((element) => {
              localStorage.removeItem('Cache' + this.stationName + element.currentLotCode)
              localStorage.removeItem('Initial' + this.stationName + element.currentLotCode)
            })
            this.$emit('getList')
          })
        })
      })
    },
    //获取上传数据
    getUploadHtmlList(componentList, lot, code) {
      const list = componentList.filter(
        (item) => item.componentType === 'component' && item.name !== 'Markdown',
      )
      const projectData = componentList.find((item) => item.code === 'projectCode') || {}
      const subProjectData = componentList.find((item) => item.code === 'sProjectCode') || {}
      const reportTypeData = componentList.find((item) => item.code === 'reportType') || {}
      const departProjectCodeData =
        componentList.find((item) => item.code === 'departProjectCode') || {}
      const markdownList = componentList.filter((item) => item.name === 'Markdown')
      let str = `<br/><br/>站点信息自动获取 提交人:${sessionStorage.getItem('realName')}<br/>`
      //todo 这边需要加一个 提交人：用户名
      list.forEach((element) => {
        str += `${element.code}:${element.value}<br/>`
      })
      markdownList.forEach((element) => {
        let title = ''
        const titleDocData =
          componentList.find((item) => item.code === 'do-action-title') ||
          componentList.find((item) => item.code === 'ves-project-name')
        if (titleDocData) {
          title = titleDocData.value
        } else {
          if (element.code === 'do-action-doc') {
            const doActionTitleDocData =
              componentList.find((item) => item.code === 'do-action-title') || {}
            const doActionTypeData =
              componentList.find((item) => item.code === 'do-action-type') || {}
            title = `${doActionTitleDocData.value || ''}-${doActionTypeData.value || ''}`
          } else if (element.code === 'reportDoc') {
            const reportTitleData = componentList.find((item) => item.code === 'reportTitle') || {}
            const reportTypeData = componentList.find((item) => item.code === 'reportType') || {}
            title = `${reportTitleData.value || ''}-${reportTypeData.value || ''}`
          }
        }
        this.uploadHtmlList.push({
          ref: element.code,
          value: str,
          extra: {
            projectCode: projectData.value,
            lotCode: lot.currentLotCode,
            processCode: lot.processCode,
            sProjectCode: subProjectData.value,
            fileClassify: reportTypeData.value,
            departProjectCode: departProjectCodeData.value,
            title,
            code,
          },
        })
      })
      console.log(this.uploadHtmlList)
    },
    uploadHtml() {
      const uploadList = []
      this.uploadHtmlList.forEach((item) => {
        const refList = this.$refs[item.ref]
        if (isArray(refList)) {
          refList.forEach((ref) => {
            uploadList.push(ref.unifiedUploadHtml(item.value, item.extra))
          })
        } else {
          uploadList.push(this.$refs[item.code].unifiedUploadHtml(item.value, item.extra))
        }
      })
      return Promise.all(uploadList)
    },
    //缓存当前数据
    cacheData() {
      this.temp = {}
      const cacheWidgetValueMap = new Map()
      const data = this.lotList.find((item) => item.currentLotCode === this.activeName)
      data.fromComponent.componentList.forEach((item) => {
        cacheWidgetValueMap.set(
          item.code,
          typeof item.value === 'object' ? JSON.stringify(item.value) : item.value,
        )
      })
      localStorage.setItem(
        'Cache' + this.stationName + this.activeName,
        JSON.stringify(Object.fromEntries(cacheWidgetValueMap)),
      )
      this.localStorageData[this.activeName]['localItemCache'] = cacheWidgetValueMap
      this.$message.success(this.$t('messages.localStorage_cacheSuccess'))
      this.showCache = true
    },
    //应用原始数据
    setInitialData() {
      this.setData(this.localStorageData[this.activeName].localItemInitial)
      this.$message.success(this.$t('messages.localStorage_successfullyAppliedRawData'))
    },
    //应用缓存数据
    setCacheData() {
      this.setData(this.localStorageData[this.activeName].localItemCache)
      this.$message.success(this.$t('messages.localStorage_applicationCachedDataSuccessfully'))
    },
    //应用数据
    setData(widgetValueMap) {
      const i = this.lotList.findIndex((item) => item.currentLotCode === this.activeName)
      this.temp = {}
      this.handleComponentValue(
        this.lotList[i].fromComponent.componentList,
        undefined,
        widgetValueMap,
        null,
        this.localStorageData[this.activeName].localItemInitial,
      )
      this.lotList[i].temp = JSON.parse(JSON.stringify(this.temp))
    },
  },
}
</script>
<style scoped lang="less">
.batchInformation {
  .components-item {
    display: flex;
    :deep(.el-form-item__label) {
      text-indent: 1em;
    }
    :deep(.el-form-item__content) {
      flex: 1;
    }
  }
  :deep(.el-form-item) {
    margin-right: 0px;
  }
}
</style>
