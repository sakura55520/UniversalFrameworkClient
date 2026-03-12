<!-- value必须为毫秒数 -->
<template>
  <el-statistic @finish="hilarity" :value="Number(propValues.value)" v-bind="propValues"/>
</template>
<script>

export default {
  name: 'BaseInput',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  methods:{
    hilarity() {
      this.$notify({
        title: this.$t('messages.current_message_box'),
        message: "Time is up",
        duration: 0,
      });
    }
  }
}
</script>
