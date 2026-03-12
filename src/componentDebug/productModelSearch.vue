<template>
  <el-form ref="formRef" :model="saveFromData" :inline="true">
    <el-form-item :label="$t('messages.current_productCode')" prop="code">
      <el-input
        v-model="saveFromData['code']"
        style="width: 200px"
        clearable
      />
    </el-form-item>
    <el-form-item :label="$t('messages.processPath_name')" prop="routeName">
      <el-select v-model="saveFromData['routeName']" style="width: 300px" clearable filterable>
        <el-option
          v-for="(item, index) in processInfo"
          :key="index"
          :label="item.name"
          :value="item.name"
        />
      </el-select>
    </el-form-item>
  </el-form>
</template>
<script>
export default {
  data() {
    return {
      saveFromData: {},
      processInfo: [],
    }
  },
  methods: {
    valueGet() {
      return this.saveFromData
    },
    valueSet(value) {
      try {
        this.saveFromData = JSON.parse(value)
      } catch (error) {
        console.log(error)
      }
    },
    async valueRule() {
      return true
    },
    getProcessInfo() {
      this.currencyApi.currencyGet('/routerx/v2/route/list').then((res) => {
        if (res.code == 200) {
          this.processInfo = res.data
        }
      })
    },
  },
  mounted() {
    this.getProcessInfo()
  },
}
</script>
<style>
</style>
  