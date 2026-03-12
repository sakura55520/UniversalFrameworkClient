<template>
  <el-button
    :link="link"
    @click="clickButton"
    :disabled="typeof tableButtonDisabled === 'boolean' ? tableButtonDisabled : propsData.disabled"
    :type="(propsData?.type && propsData?.type != 'text') ? propsData.type : 'primary'"
  >
    {{
      propsData.isI18
        ? $t(`messages.${propsData.text || propsData.value}`)
        : propsData.text || propsData.value
    }}
    <!-- {{ getText(propsData.isI18, propsData) }} -->
  </el-button>
</template>

<script>
export default {
  name: 'BaseButton',
  props: {
    tableButtonDisabled: {
      type: Boolean,
    },
    link: {
      type: Boolean,
      default: false,
    }
  },
  computed: {
    propsData() {
      return this.$attrs.propValues
    },
  },
  methods: {
    getText(isI18n) {
      if (isI18n) {
        return this.$t(`messages.${propsData.text || propsData.value}`)
      } else {
        if (propsData.text) {
          return propsData.text
        } else {
          return propsData.value
        }
      }
    },
    clickButton() {
      this.$emit('handleData', 'click')
    },
  },
}
</script>
