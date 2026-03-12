<template>
  <el-date-picker
    @change="changeDate"
    v-model="propValues.value"
    value-format="YYYY-MM-DD HH:mm:ss"
    v-bind="propValues"
  />
  <!-- :format="returnFormatType()" -->
</template>

<script>
export default {
  name: 'BaseDatePicker',
  props: {
    saveTemp: {
      type: Object,
    },
    propValues: {
      type: Object,
    }
  },
  methods: {
    changeDate() {
      if (this.propValues.field)this.saveTemp[this.propValues.field] = this.propValues.value
      this.$emit('handleData', 'change')
    }
  },
}
</script>
