<template>
  <div class="page-config">
    <el-container class="page-container">
      <el-aside width="280px">
        <p style="padding: 0 5px">Vue组件列表</p>
        <draggable
          :list="vueCodeList"
          :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
          :sort="false"
          :clone="cloneComponent"
          item-key="id"
        >
          <template #item="{ element }">
            <el-button style="width: 110px; margin-left: 12px">
              {{ element.codeKey }}
            </el-button>
          </template>
        </draggable>
      </el-aside>
      <el-container>
        <div class="components-main">
          <draggable
            class="components-draggable"
            :list="componentList"
            :group="{ name: 'componentsGroup', put: true }"
            animation="300"
            item-key="id"
          >
            <template #item="{ element }">
              <RunCode
                :code="element.code"
                :key="element.id"
                :pageVue="pageDataShareNode"
                :componentConfig="componentConfig"
                @click="getComponentConfig"
              ></RunCode>
            </template>
          </draggable>
        </div>
      </el-container>
      <el-aside width="280px">
        <p style="padding: 0 5px">组件配置</p>
        <el-form>
          <el-form-item label="是否能清空">
            <el-radio-group v-model="componentConfig.clearable">
              <el-radio :value="false">否</el-radio>
              <el-radio :value="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </el-aside>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { cloneDeep } from 'lodash-es'
import draggable from 'vuedraggable'
import * as Api from '@/api/pageConfig'
import RunCode from '@/views/runCode/index.vue'

const vueCodeList = ref([]) //后端返回vue代码列表
const componentList = ref([]) //自定义组件渲染列表
const pageDataShareNode = ref({}) //
const componentConfig = ref({
  clearable: false,
}) //

const getVueCode = () => {
  Api.selectList().then((res) => {
    vueCodeList.value = res.data
    vueCodeList.value.forEach((element) => {
      element.componentConfig = {}
    })
    console.log(vueCodeList)
  })
}

// 修改克隆方法
const cloneComponent = (item) => {
  return cloneDeep(item)
}
const getComponentConfig = (item) => {
  componentConfig.value = item
}

onMounted(() => {
  getVueCode()
})
</script>

<style scoped lang="scss">
.page-config {
  background-color: #fff;
  width: 100%;
  height: 100%;
  color: black;
  .page-container {
    height: 100%;
    .components-main {
      width: 100%;
      height: 100%;
      .components-draggable {
        height: 100%;
        width: 100%;
        min-height: 500px;
        padding: 12px;
      }
    }
  }
}
</style>
