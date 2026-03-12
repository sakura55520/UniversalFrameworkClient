<!-- 页面集成组件 -->
<template>
  <el-container class="page-integration" :style="`height:${tableHeight - 121}px`">
    <el-aside width="500px">
      <el-tabs v-model="activeName" class="code-tabs" type="card" lazy>
        <el-tab-pane
          :label="`${codeItem.name}(${codeItem.version})`"
          :name="`${codeItem.versionKey}_${codeItem.version}`"
          v-for="codeItem in rundCodeList"
          :key="codeItem.versionKey"
        >
          <MonacoEditor
            class="codeEditorStyle"
            :style="`height:${tableHeight - 216}px `"
            v-if="activeName === `${codeItem.versionKey}_${codeItem.version}`"
            v-model:value="codeItem.code"
            language="html"
            theme="vs-dark"
            :options="editorOptions"
          />
          <div style="margin-top: 5px">
            <el-button type="primary" @click="previewCode">{{
              $t('messages.pageConfig_preview')
            }}</el-button>
            <!-- <el-button
              type="success"
              v-if="codeItem.version === '0'"
              @click="editComponent(codeItem)"
              >保存</el-button
            > -->
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-aside>
    <el-main style="position: relative">
      <el-button
        type="success"
        circle
        class="historyCodeList"
        @click="showComponentList()"
        :title="$t('messages.pageConfig_assembly')"
      >
        <el-icon><Coin /></el-icon>
      </el-button>
      <el-button
        type="success"
        circle
        style="top: 140px"
        class="historyCodeList"
        @click="pageConfigDiaog = true"
        :title="$t('messages.pageConfig_menu')"
      >
        <el-icon><Grid /></el-icon>
      </el-button>
      <el-button
        type="success"
        circle
        style="top: 180px"
        class="historyCodeList"
        @click="draggableVisible = true"
      >
        AI
      </el-button>
      <RunPage
        ref="runCode"
        @changeComponentList="changeComponentList"
        @changeComponentConfig="changeComponentConfig"
        @versionChange="versionChange"
        v-model:activeName="activeName"
        v-model:errorMessage="errorMessage"
        :componentActiveName="componentActiveName"
      ></RunPage>
    </el-main>
  </el-container>

  <div v-drag class="component-list" v-if="codeDialog">
    <div class="drag-header el-dialog__header">
      <div>{{ $t('messages.codePlayground_componentList') }}</div>
      <div class="colse-button" @click="codeDialog = false">
        <el-icon><Close></Close></el-icon>
      </div>
    </div>

    <el-tabs v-model="componentActiveName" class="code-tabs" type="card">
      <!-- <el-tab-pane :label="$t('messages.codePlayground_official')" name="official">
        <draggable
          class="components-draggable"
          :list="officialComponentList"
          :group="{ name: 'componentsGroup', put: false, pull: 'clone' }"
          animation="300"
          item-key="id"
        >
          <template #item="{ element }">
            <el-button type="primary" style="width: 182px; margin-left: 5px"
              >{{ element.name }}
            </el-button>
          </template>
        </draggable>
      </el-tab-pane> -->
      <el-tab-pane :label="$t('messages.generateFromConfig_custom')" name="custom">
        <draggable
          class="components-draggable"
          :list="componentList"
          :group="{ name: 'componentsGroup', put: false, pull: 'clone' }"
          animation="300"
          item-key="id"
          @clone="handleClone"
        >
          <template #item="{ element }">
            <el-dropdown
              split-button
              type="primary"
              style="width: 50%"
              @command="
                (value) => {
                  element.selectVersion = value
                }
              "
            >
              <span style="width: 123px; overflow: hidden">{{
                `${element.name}(${toVersions(element.selectVersion || element.version, element.recentVersions)})`
              }}</span>

              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="'0'">草稿</el-dropdown-item>
                  <el-dropdown-item :command="value.version" v-for="(value) in element.recentVersions" :key="value.version">{{
                      value.semanticVersion
                  }}</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </draggable>
      </el-tab-pane>
    </el-tabs>
  </div>

  <div v-drag class="component-list" v-if="componentConfigDiaog">
    <div class="drag-header el-dialog__header">
      <div>{{ $t('messages.codePlayground_configurationItem') }}</div>
      <div class="colse-button" @click="componentConfigDiaog = false">
        <el-icon><Close></Close></el-icon>
      </div>
    </div>
    <el-tabs
      v-model="activeNameConfig"
      class="code-tabs"
      type="card"
      style="height: calc(100% - 35px)"
    >
      <el-tab-pane
        :label="$t('messages.codePlayground_componentConfig')"
        name="page"
        style="height: 100%;overflow: auto;"
      >
        <MonacoEditor
          class="codeEditorStyle"
          style="height: 350px"
          v-if="activeNameConfig === 'page' && selectElement.official == 0"
          :id="'page-default'"
          v-model:value="pageComponentConfig"
          :key="indexId"
          language="html"
          theme="vs-dark"
          :options="editorOptions"
        />
        <component
          :is="settingComponent"
          :key="selectElement?.componentKey"
          v-model:modelValue="pageComponentConfigData"
          v-if="selectElement.official == 1"
        ></component>
        <el-button
          type="primary"
          style="margin-top: 5px"
          @click="
            application(
              'config',
              selectElement.official == 0
                ? pageComponentConfig
                : JSON.stringify(pageComponentConfigData),
            )
          "
          >{{ $t('messages.codePlayground_application') }}</el-button
        >
      </el-tab-pane>
      <el-tab-pane
        :label="$t('messages.codePlayground_componentFunction')"
        name="componentFunction"
        v-if="selectElement.official == 1"
      >
        <MonacoEditor
          class="codeEditorStyle"
          style="height: 350px"
          v-if="activeNameConfig === 'componentFunction'"
          :id="'page-default'"
          :key="indexId"
          v-model:value="componentFunctionConfig"
          language="html"
          theme="vs-dark"
          :options="editorOptions"
        />
        <el-button
          type="primary"
          style="margin-top: 5px"
          @click="application('componentFunctionConfig', componentFunctionConfig)"
          >{{ $t('messages.codePlayground_application') }}</el-button
        >
      </el-tab-pane>
      <el-tab-pane :label="$t('messages.codePlayground_generalConfig')" name="currencyConfig">
        <div style="height: calc(100% - 38px); width: 100%; overflow: auto">
          <CurrencyConfig
            :official="selectElement ? selectElement.official : 0"
            :groovyActionletList="groovyActionletList"
            :currencyForm="selectElement.currencyConfigForm"
            ref="currencyConfig"
          />
        </div>
        <!-- <el-button type="primary" style="margin-top: 5px" @click="applicationCurrencyConfig()">{{
          $t('messages.codePlayground_application')
        }}</el-button> -->
      </el-tab-pane>
    </el-tabs>
  </div>

  <div v-drag class="component-list" v-if="pageConfigDiaog">
    <div class="drag-header el-dialog__header">
      <div>{{ $t('messages.codePlayground_pageConfigurationTtem') }}</div>
      <div class="colse-button" @click="pageConfigDiaog = false">
        <el-icon><Close></Close></el-icon>
      </div>
    </div>
    <MonacoEditor
      class="codeEditorStyle"
      style="height: 350px"
      :id="'page-config'"
      v-model:value="pageConfig"
      language="html"
      theme="vs-dark"
      :options="editorOptions"
    />
    <el-button type="primary" style="margin-top: 5px" @click="applicationPageConfig()">{{
      $t('messages.codePlayground_application')
    }}</el-button>
  </div>

  <CodeAi
    v-model:draggableVisible="draggableVisible"
    v-if="draggableVisible"
    :code="editCode"
    :errorTip="errorMessage"
  ></CodeAi>
</template>
<script>
import * as Api from '@/api/codeOperate/detail'
import MonacoEditor from './MonacoEditor.vue'
import CurrencyConfig from './currencyConfig.vue'
import { selectList } from '@/api/dataConfig/codeExecute'
import CodeAi from '@/views/codeSave/modules/codeAi'
import draggable from 'vuedraggable'
import RunPage from './runPage'
import { markRaw } from 'vue'

export default {
  components: {
    MonacoEditor,
    draggable,
    RunPage,
    CodeAi,
    CurrencyConfig,
  },
  data() {
    return {
      activeName: '',
      componentActiveName: 'custom',
      title: '',
      componentList: [],
      codeDialog: false,
      componentConfigDiaog: false,
      draggableVisible: false,
      pageConfigDiaog: false,
      pageConfig: '',
      errorMessage: '',
      activeNameConfig: 'page',
      pageComponentConfig: '',
      pageComponentConfigData: {},
      indexId:0,
      componentFunctionConfig: 'return {}',
      officialComponentList: [],
      tableHeight: 0,
      selectElement: {},
      rundCodeList: [],
      configList: [],
      groovyActionletList: [],
      editorOptions: {
        fontSize: 14,
        minimap: { enabled: true },
        automaticLayout: true,
      },
      _attributeSettingComponents: {},
    }
  },
  computed: {
    settingComponent() {
      return this._attributeSettingComponents[this.selectElement.name] || null
    },
    editCode() {
      const data = this.rundCodeList.find(
        (element) => `${element.versionKey}_${element.version}` === this.activeName,
      )
      return data?.code || ''
    },
  },
  async mounted() {
    this.tableHeight = localStorage.getItem('clientHeight')
    // const modules = import.meta.glob('../../../CoreComponent/componentFolder/*.vue')
    // 遍历所有组件并处理它们
    // for (const path in modules) {
    //   const match = path.match(/\/([^.]+)\./)
    //   if (match && match[1]) {
    //     const list = match[1].split('/')
    //     this.officialComponentList.push({
    //       versionKey: this.getDateString('CC_'),
    //       version: 0,
    //       official: 1,
    //       name: list[list.length - 1],
    //       config: '{}',
    //       pageComponentConfigData: {},
    //       currencyConfigForm: {
    //         componentKey: this.getDateString('componentKey_'),
    //         span:6
    //       },
    //     })
    //   }
    // }
    // //根据文件名称去找对应的配置文件
    // await Promise.all(
    //   this.officialComponentList.map(async (e) => {
    //     const component = await import(`../../../CoreComponent/attibuteSetting/${e.name}.vue`)
    //     this._attributeSettingComponents[e.name] = markRaw(component.default)
    //   }),
    // )
  },
  methods: {
    toVersions(version,recentVersions){
      if (version === 0 ){
        return "草稿";
      }
      for (const key in recentVersions) {
        const value = recentVersions[key]
        if(value.version === version){
          return value.semanticVersion
        }
      }
      return version
    },
    //获取对应的组件列表
    showComponentList() {
      this.codeDialog = !this.codeDialog.value
      this.componentConfigDiaog = false
      if (this.codeDialog) {
        //获取所有的组件列表
        Api.selectList().then((res) => {
          this.componentList = res.data.map((item) => ({
            ...item,
            currencyConfigForm: {
              componentKey: this.getDateString('componentKey_'),
            },
          }))
        })
      }
    },
    //升级版本后同步代码编辑器
    versionChange(element ,bol,selectVersion,semanticVersion,code) {
      if(bol){
        const data = this.rundCodeList.find(
          (e) => e.versionKey === element.versionKey && e.version === selectVersion,
        )
        if(data){
          //如果当前版本已经存在则不进行操作
          return
        }else{
          const newElement = {...element}
          newElement.version = selectVersion
          newElement.semanticVersion = semanticVersion
          newElement.code = code
          this.rundCodeList.push(newElement)
        }
      }else{
        const i = this.rundCodeList.findIndex(
          (e) => e.versionKey === element.versionKey && e.version === element.version,
        )
        if (i !== -1) {
          this.rundCodeList[i].version = selectVersion
          this.rundCodeList[i].semanticVersion = semanticVersion
          this.rundCodeList[i].code = code
          this.activeName = `${this.rundCodeList[i].versionKey}_${this.rundCodeList[i].version}`
        }
      }
    },
    //拖拽进页面编辑器和在页面删除组件时被子组件调用
    changeComponentList(element, type) {
      const key = `${element.versionKey}_${element.version}`
      if (type === 'add') {
        //新增
        const data = this.rundCodeList.find(
          (e) =>
            e.versionKey === element.versionKey && e.version === element.version,
        )
        if (!data) {
          this.rundCodeList.push(element)
          this.activeName = key
        }
      } else {
        const i = this.rundCodeList.findIndex(
          (e) => e.currencyConfigForm.componentKey === element.currencyConfigForm.componentKey,
        )
        this.rundCodeList.splice(i, 1)
        if ((this.activeName = key && this.rundCodeList.length > 0))
          this.activeName = `${this.rundCodeList[0].versionKey}_${this.rundCodeList[0].version}`
      }
    },
    //配置配置项
    changeComponentConfig(element) {
      this.selectElement = element
      this.componentConfigDiaog = true
      this.codeDialog = false
      this.pageComponentConfig = element.config
      this.componentFunctionConfig = element.componentFunctionConfig
      this.indexId ++
      if (element.official == 1) {
        this.pageComponentConfigData = JSON.parse(element.config) || {}
        console.log(this.pageComponentConfigData)
      }
      this.$nextTick(() => {
        if (!element.currencyConfigForm) {
          element.currencyConfigForm = {
            componentKey: this.getDateString('componentKey_'),
            valueConfigType: element.official != 1 ? '9' : '',
            widgetClz: 'cc.cczn.mes.core.router.form.widget.OEMWidget',
          }
        }
        if (element.official != 1) {
          element.currencyConfigForm.valueConfigType = '9'
        }
        element.currencyConfigForm.widgetClz = 'cc.cczn.mes.core.router.form.widget.OEMWidget'

        // this.$refs.currencyConfig.currencyForm = JSON.parse(
        //   JSON.stringify(element.currencyConfigForm),
        // )
      })
    },
    //回显编辑组件
    initRunPage(list, configList, pageConfig) {
      this.configList = configList
      this.rundCodeList = []
      this.pageComponentConfig = ''
      this.componentConfigDiaog = this.codeDialog = false
      this.$refs.runCode.componentList = []
      this.pageConfig = pageConfig
      //获取GroovyL列表
      this.getGroovyConfigList()
      if (list.length > 0) {
        list.forEach((element) => {
          const data = this.configList.find(
            (item) => item.currencyConfigForm.componentKey === element.componentKey,
          )
          if (data) {
            element.config = data.config
            element.official = data.official
            element.version = data.version
            element.componentFunctionConfig = data.componentFunctionConfig
            element.currencyConfigForm = data.currencyConfigForm || {
              componentKey: this.getDateString('componentKey_'),
            }
            if (data.official == 1) {
              element.name = data.name
            }
          }
        })
        this.$refs.runCode.initData(list)
      }
    },
    //应用通用配置
    applicationCurrencyConfig() {
      const { currencyRef, currencyForm } = this.$refs.currencyConfig.returnRuleForm()
      currencyRef.validate((valid) => {
        if (valid) {
          const list = this.$refs.runCode.componentList.filter(
            (component) =>
              component.currencyConfigForm &&
              component.currencyConfigForm.componentKey === currencyForm.componentKey,
          )
          if (list.length > 1) return this.$message.warning('componentKey已存在,请确认')
          this.application('currencyConfigForm', currencyForm)
        }
      })
    },
    //页面配置进行应用
    application(key, value) {
      this.$refs.runCode.componentList.forEach((element) => {
        if (
          element.currencyConfigForm.componentKey ===
          this.selectElement.currencyConfigForm.componentKey
        )
          element[key] = value
      })
      this.$nextTick(() => {
        this.$refs.runCode.runCode(this.selectElement.currencyConfigForm.componentKey)
      })
    },
    applicationPageConfig() {
      this.$refs.runCode.pageConfig = this.pageConfig
    },
    //重新预览
    previewCode() {
      const keyList = []
      const data = this.rundCodeList.find(
        (element) => `${element.versionKey}_${element.version}` === this.activeName,
      )
      this.$refs.runCode.componentList.forEach((element) => {
        if (`${element.versionKey}_${element.version}` === this.activeName) {
          element.code = data.code
          keyList.push(element.currencyConfigForm.componentKey)
        }
      })
      this.$nextTick(() => {
        keyList.forEach((key) => {
          this.$refs.runCode.runCode(key)
        })
      })
    },
    getRunPageList() {
      return { list: this.$refs.runCode.componentList, pageConfig: this.$refs.runCode.pageConfig }
    },
    getDateString(start = 'component_') {
      return start + new Date().getTime() + Math.floor(Math.random() * 100)
    },
    getGroovyConfigList() {
      //获取groovy列表
      selectList({ 'language.EQ': 'groovy' }).then((res) => {
        if (res.code == 200) {
          this.groovyActionletList = res.data
        }
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.components-draggable {
  line-height: 40px;
  height: 390px;
  overflow: auto;
}
.components-draggable::-webkit-scrollbar {
  width: 0px !important;
  height: 0px;
}
::v-deep #pane-currencyConfig {
  height: 100%;
}
.page-integration {
  position: relative;
  .codeEditorStyle {
    width: 100%;
  }
  .historyCodeList {
    position: absolute;
    top: 100px;
    right: 0px;
    z-index: 10;
  }
}
.component-list {
  position: absolute;
  right: 5px;
  top: 100px;
  height: 500px;
  padding: 10px;
  width: 400px;
  max-height: 500px;
  border: 1px solid rgb(31 125 191);
  border-radius: 5px;
  background: #fff;
  z-index: 101;
  .drag-header {
    display: flex;
    justify-content: space-between;
  }
}
.colse-button {
  cursor: pointer;
}
.colse-button:hover {
  color: #409eff;
}
</style>
