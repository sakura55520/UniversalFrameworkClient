<template>
  <el-select
    class="min-width"
    @change="changeSelect"
    :disabled="propValues.disabled || (saveTemp?.id && propValues.updateDisabled)"
    v-model="propValues.value"
    :filterable="propValues.filterable"
    :clearable="propValues.clearable"
    :multiple="propValues.multiple"
    :filter-method="filterMethod"
    :multiple-limit="propValues['multiple-limit']"
    :placeholder="propValues.placeholder"
    :loading="loading"
    :loading-text="loadingText"
  >
    <el-option
      v-for="item in (filteredOptions.length === 0 ? propValues.selectOptions : filteredOptions)"
      :key="item.id || item.value"
      :label="item.label"
      :value="item.isNumber ? Number(item.value) : item.value"
      :disabled="item.disabled"
    ></el-option>
  </el-select>
</template>

<script>
import * as Api from '@/api/dataConfig/currencyApi'
import * as currencyApi from '@/api/currencyApi'
export default {
  name: 'BaseSelect',
  props: {
    saveTemp: {
      type: Object,
    },
    propValues: {
      type: Object,
    },
    lotId: {
      type: Number,
    },
  },
  data(){
    return{
      loading: false,
      loadingText: '加载中...',
      filteredOptions:[]
    }
  },
  created() {
    const { valueConfig, valueConfigKV, pullDownConfig, multiple,apiConfig,queryType,queryParams,apiKey,apiValue} = this.propValues
    if (pullDownConfig && valueConfigKV) {
      this.loading = true
      Api.selectPullDownList(null, {
        templateStr: pullDownConfig,
        field: valueConfigKV,
        lotId: this.lotId,
      }).then((res) => {
        const [key, value] = valueConfigKV.split(',')
        this.propValues.selectOptions = res.data.map((item) => {
          return {
            label: item[key],
            value: multiple ? item[value] + '' : item[value],
          }
        })
        this.filteredOptions = JSON.parse(JSON.stringify(this.propValues.selectOptions))
      }).finally(() => {
        this.loading = false
      })
    } else if (valueConfig && valueConfigKV) {
      this.loading = true
      Api.selectPullDownList(null, {
        templateStr: valueConfig,
        field: valueConfigKV,
        lotId: this.lotId,
      }).then((res) => {
        const [key, value] = valueConfigKV.split(',')
        this.propValues.selectOptions = res.data.map((item) => {
          return {
            label: item[key],
            value: item[value],
          }
        })
        this.filteredOptions = JSON.parse(JSON.stringify(this.propValues.selectOptions))
      }).finally(() => {
        this.loading = false
      })
    }
    if(apiConfig){
      const params = queryParams ? JSON.parse(queryParams) : {}
      const Keys = apiKey ? apiKey.split(',') : []
      if(Keys.length === 0)return
      this.loading = true
      currencyApi[queryType](apiConfig, params).then(res => {
        if(res.code == 200) {
          this.propValues.selectOptions = res.data.map(item => {
            const label = Keys.map(key => item[key]).join(' / ')
            return {
              label,
              value: item[apiValue],
              id: item.id
            }
          })
        }
        this.filteredOptions = JSON.parse(JSON.stringify(this.propValues.selectOptions))
      }).finally(() => {
        this.loading = false
      })
    }
  },
  methods: {
    changeSelect() {
      if (this.propValues.field)
        // this.$set(this.saveTemp, this.propValues.field, this.propValues.value)
        this.saveTemp[this.propValues.field] = this.propValues.value
      this.$emit('handleData', 'change')
    },
    filterMethod(query){
      if(!query)this.filteredOptions = JSON.parse(JSON.stringify(this.propValues.selectOptions))
      const { valueConfig, valueConfigKV, pullDownConfig,apiConfig,apiKey} = this.propValues
      if ((pullDownConfig && valueConfigKV) || (valueConfig && valueConfigKV)) {
        const list = this.propValues.selectOptions.filter(item => {
          return item.label.toLowerCase().includes(query.toLowerCase())
        })
        this.filteredOptions = JSON.parse(JSON.stringify(list))
      }else if(apiConfig){
        const Keys = apiKey ? apiKey.split(',') : []
        if(Keys.length === 0)return this.propValues.selectOptions
        const list = this.propValues.selectOptions.filter(item => {
          return item.label.toLowerCase().includes(query.toLowerCase())
        })
        this.filteredOptions = JSON.parse(JSON.stringify(list))
      }else{
        this.filteredOptions = JSON.parse(JSON.stringify(this.propValues.selectOptions))
      }
    }
  },
}
</script>
<style lang="scss" scoped>
.min-width{
  min-width: 184px;
}
</style>
