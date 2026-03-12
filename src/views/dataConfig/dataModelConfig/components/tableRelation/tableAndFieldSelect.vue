<template>
  <div>
    <el-select
      v-model="computedSelectTable"
      value-key="tableName"
      style="width: 150px"
      @change="changeChoose"
    >
      <el-option
        :key="item.tableName"
        :value="item"
        :label="item.tableName"
        v-for="item in allTables"
      />
    </el-select>

    <template v-if="!!selectTable.tableName">
      <el-select
        v-model="computedSelectField"
        value-key="id"
        style="width: 150px"
        @change="changeChooseField"
      >
        <el-option
          :key="item.id"
          :value="item"
          :label="item.isExtra ? item.tableField + ':' + item.extraField : item.tableField"
          :disabled="!item.isExtra && item.tableField === 'extra'"
          v-for="item in tableFields"
        />
      </el-select>
    </template>
  </div>
</template>
<script setup>
import { computed, defineProps } from 'vue'
// import Vue from "vue";
// export default Vue.extend({
// export default {
//   components: {},
const props = defineProps({
  allFields: {
    type: Array,
  },
  allTables: {
    type: Array,
  },
  selectTable: {
    type: Object,
  },
  selectField: {
    type: Object,
  },
})
const computedSelectTable = computed({
  get() {
    return props.selectTable
  },
  set(value) {
    emit('update:selectTable', value)
  },
})
const computedSelectField = computed({
  get() {
    return props.selectField
  },
  set(value) {
    emit('update:selectField', value)
  },
})
const emit = defineEmits(['update:selectTable', 'update:selectField'])
// methods: {
function changeChoose(value) {
  console.log('tableAndFieldSelect changeChoose', value)
  emit('update:selectTable', value)
  emit('update:selectField', {})
}
function changeChooseField(value) {
  console.log('tableAndFieldSelect changeChooseField', value)
  emit('update:selectField', value)
}
// },
// computed: {
const tableFields = computed(() => {
  if (!props.selectTable) {
    return []
  }
  if (!!props.selectTable && !!props.selectTable.tableName) {
    if (!!props.allFields) {
      return props.allFields.filter((f) => {
        return f.tableName === props.selectTable.tableName
      })
    } else {
      return []
    }
  } else {
    return []
  }
})
// },
// }
</script>
