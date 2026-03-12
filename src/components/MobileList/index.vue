<template>
  <div class="mobile-list-container">
    <div
      v-for="(item, index) in data"
      :key="index"
      :class="{ 'mobile-item-container': true, 'mobile-item-selected': index == selectedIndex }"
      @click="selectable ? rowClick(index) : () => {}"
    >
      <slot name="item" v-bind="item"></slot>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    selectable: {
      type: Boolean,
      default: () => false,
    },
    data: {
      required: true,
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      selectedIndex: null,
    }
  },
  methods: {
    rowClick(index) {
      this.selectedIndex = index
      this.$emit('row-click', this.data[index])
    },
  },
  mounted() {},
}
</script>
<style lang="scss" scoped>
.mobile-list-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 10px;
  background: #fff;
  padding: 10px;
  .mobile-item-container {
    border: 1px solid #e2e5ea;
    border-radius: 5px;
    padding: 10px;
    cursor: pointer;
  }
  .mobile-item-selected {
    border-color: #75b7fa;
    background-color: #edf6ff;
  }
}
</style>