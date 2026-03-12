<template>
  <el-radio-group v-model="propValues.value" @change="changeNumber">
    <el-radio :value="item.value" v-for="(item, index) in propValues.selectOptions" :key="index">{{
      item.label
    }}</el-radio>
  </el-radio-group>
</template>

<script>
export default {
  name: 'BaseRadio',
  props: {
    saveTemp: {
      type: Object,
    },
    propValues: {
      type: Object,
    },
  },
  methods: {
    changeNumber() {
      if (this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
      this.$emit('handleData', 'change')
    },
  },
}
</script>
