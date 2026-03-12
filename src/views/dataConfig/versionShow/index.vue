<template>
  <div style="height: 100%;">
  <el-form :inline="true" :model="searchForm">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.Process_Route')">
          <el-select clearable v-model="processPathCode" @change="getStionPageList('path')" style="width: 200px;">
            <el-option
              v-for="item in prossesList"
              :key="item.code"
              :label="item.name"
              :value="item.code"/>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.current_version')">
          <el-select clearable v-model="processPathVesion" @change="getStionPageList('vesion')" style="width: 200px;">
            <el-option
              v-for="v in prossesVesionList"
              :key="v"
              :label="v"
              :value="v"/>
          </el-select>
        </el-form-item>
      </div>
    </el-form>
  <el-tree
      :data="dataSource"
      :load="loadNode"
      lazy
      style="height: calc(100% - 50px);overflow: auto;"
      :expand-on-click-node="false"
      default-expand-all
      node-key="code">
      <template #default="{ node, data }">
        <div class="custom-tree-node">
          <div>{{ data.name }} - {{ data.code }}</div>
          <div style="width: 120px;">
            <el-select size="small" style="width: 80px;" placeholder="version" v-model="data.versionN" @click="getVesionList(node,data)">
              <el-option
                v-for="item in data.versionList"
                :key="item"
                :label="item"
                :value="item"/>
            </el-select>
            <el-button size="small" link type="primary" style="margin-right: 5px;" @click="changeVersion(node,data)">切换</el-button>
          </div>
        </div>
      </template>
    </el-tree>
  </div>
</template>

<script>
import * as ProcessPath from '@/api/craft/processPath'
import * as codeOperate from '@/api/codeOperate/index'
import * as versionShow from '@/api/dataConfig/versionShow'
export default {
  data() {
    return {
      dataSource:[],
      prossesList:[],
      prossesVesionList:[],
      processPathCode:undefined,
      processPathVesion:undefined,
      searchForm:{}
    }
  },
  methods: {
    //主节点数据
    fetchData() {
      ProcessPath.getPathListByPage().then((res) => {
        this.prossesList = res.data
      })
    },
    //加载节点
    async loadNode(node, resolve) {
      if (node.level === 1) {
        return resolve(node.data.processes)
      }else if(node.level === 2){
        const {inForm,outForm} = node.data
        const children = []
        if(outForm && outForm.frontConfig){
          const data = JSON.parse(outForm.frontConfig)
          children.push({
            name: '出站表单',
            code: data.dynamicPageKey,
            versionN: data.version
          })
        }
        if(inForm && inForm.frontConfig){
          const data = JSON.parse(inForm.frontConfig)
          children.push({
            name: '进站表单',
            code: data.dynamicPageKey,
            versionN: data.version
          })
        }
        node.data.resolve = resolve
        return resolve(children)
      }else if(node.level === 3){
        const res = await codeOperate.getDetail({dynamicPageKey:node.data.code,version:node.data.versionN })
        const list = res.data.components.map(item => {
          return {
            name: item.name,
            code: item.dynamicComponentKey,
            versionN: item.version
          }
        })
        node.data.resolve = resolve
        return resolve(list)
      }else{
        return resolve([])
      }
    },
    //获取版本列表
    async getVesionList(node,data){
      if (node.level === 1) {
        data.versionList = this.prossesVesionList
      }else if(node.level === 2){
        const res = await versionShow.getAllStationVesion({code:data.code})
        data.versionList = (res.data || []).map(item => item.versionN)
        data.stationList = (res.data || [])
      }else if(node.level === 3){
        const res = await versionShow.getAllPageVesion({'versionKey.EQ':data.code})
        const length = res.data && res.data.length > 0 ? res.data[0].version : 0
        const arr = Array.from({ length }, (_, index) => index + 1);
        data.versionList = arr
      }else if(node.level === 4){
        const res = await versionShow.getAllComponentVesion({'versionKey.LIKE':data.code})
        data.versionList = (res.data || []).map(item => item.version)
        const length = res.data && res.data.length > 0 ? res.data[0].version : 0
        const arr = Array.from({ length }, (_, index) => index + 1);
        data.versionList = arr
      }
    },
    resetData() {
      this.searchForm = {}
      this.fetchData()
    },
    //获取站点对应的页面列表
    async getStionPageList(type){
      this.dataSource = []
      if(type === 'path'){
        if(!this.processPathCode){
          return
        }
        this.processPathVesion = undefined
        const data = this.prossesList.find(item => item.code === this.processPathCode)
        const res = await ProcessPath.getByCode({ routeCode: data.code })
        this.prossesVesionList = res.data.map(item => item.versionN)
        if(this.prossesVesionList.length === 1){
          this.processPathVesion = this.prossesVesionList[0]
          this.getStionPageList('vesion')
        }
      }else{
        if((!this.processPathVesion && this.processPathVesion !== 0) || !this.processPathCode){
          return
        }
        const res = await versionShow.getAllRouteVesion(this.processPathCode,this.processPathVesion)
        if(res.data){
          this.dataSource = [res.data]
        }
      }
    },
    //切换版本
    async changeVersion(node,data){
      if(node.level === 1){
        const res = await versionShow.getAllRouteVesion(data.code,data.versionN)
        if(res.data){
          data.children = [res.data]
          this.processPathVesion = data.versionN
        }
      }else if(node.level === 2){
        const nData = data.stationList.find(item => item.versionN === data.versionN)
        const res = await versionShow.getStationDatils({id:nData.id})
        const {inForm,outForm} = res.data
        const children = []
        if(outForm && outForm.frontConfig){
          const data = JSON.parse(outForm.frontConfig)
          children.push({
            name: '出站表单',
            code: data.dynamicPageKey,
            versionN: data.version
          })
        }
        if(inForm && inForm.frontConfig){
          const data = JSON.parse(inForm.frontConfig)
          children.push({
            name: '进站表单',
            code: data.dynamicPageKey,
            versionN: data.version
          })
        }
        data.resolve(children)
      }else if(node.level === 3){
        const res = await codeOperate.getDetail({dynamicPageKey:node.data.code,version:node.data.versionN })
        const list = res.data.components.map(item => {
          return {
            name: item.name,
            code: item.dynamicComponentKey,
            versionN: item.version
          }
        })
        data.resolve(list)
      }
    }
  },
  mounted() {
    this.fetchData()
  }
}
</script>

<style scoped lang="less">
.custom-tree-node{
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
