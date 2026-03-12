<!--调整优先级 弹窗-->
<template>
  <el-dialog
    v-model="dialogFormVisible"
    title="【字典分类】调整优先级"
    width="500px"
    append-to-body
  >
    <ul ref="listRef" class="priority-list-group">
      <li v-for="row in list" :key="row.id" class="priority-list-item">
        {{ row.priority }}.{{ row.name }}
      </li>
    </ul>

    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="handleConfirm">{{$t('messages.current_close')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import Sortable from 'sortablejs'
import { cloneDeep } from 'lodash-es'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as Api from '@/api/dataConfig/dictClass'
import { defineProps, ref, watch, computed, nextTick } from 'vue'
// export default {
//   name: 'PriorityDialog',
const props = defineProps({
  propList: {
    required: true,
    type: Array,
  },
  visible: {
    required: true,
    type: Boolean,
  },
})
// props: {
//   propList: {
//     required: true,
//     type: Array,
//   },
//   visible: {
//     required: true,
//     type: Boolean,
//   },
// },
// data() {
//   return {
const sortable = ref(null)
const list = ref([])
//   }
// },
const emit = defineEmits(['update:visible'])
const listRef = ref(null)
const dialogFormVisible = computed({
  get() {
    return props.visible
  },
  set(visible) {
    emit('update:visible', visible)
  },
})
// computed: {
//   dialogFormVisible: {
//     get() {
//       return this.visible
//     },
//     set(visible) {
//       this.$emit('update:visible', visible)
//     },
//   },
// },
watch(
  () => props.visible,
  (val) => {
    if (val) {
      init()
    }
  },
)
watch(
  () => props.propList,
  (val) => {
    list.value = cloneDeep(props.propList)
  },
)
// watch: {
//   visible: {
//     immediate: true,
//     handler(visible) {
//       if (visible) this.init()
//     },
//   },
//   propList: {
//     deep: true,
//     handler(list) {
//       this.list = cloneDeep(this.propList)
//     },
//   },
// },
// methods: {
function init() {
  list.value = cloneDeep(props.propList)
  nextTick(() => {
    setSort()
  })
}
function handleConfirm() {
  dialogFormVisible.value = false
}
// 调整优先级
function setSort() {
  const el = listRef.value
  sortable.value = Sortable.create(el, {
    ghostClass: 'sortable-ghost',
    setData: function (dataTransfer) {
      dataTransfer.setData('Text', '')
    },
    onEnd: (event) => {
      const { newIndex, oldIndex } = event
      if (oldIndex === newIndex) return
      const { priority } = list.value[newIndex]
      const targetRow = list.value.splice(oldIndex, 1)[0]
      list.value.splice(newIndex, 0, targetRow)
      const revert = (e) => {
        list.value.splice(newIndex, 1)
        list.value.splice(oldIndex, 0, targetRow)
      }
      ElMessageBox.confirm(`「${targetRow.name}」的优先级设置为「${priority}」, 请确定`, '提示', {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      })
        .then(() => {
          const formData = new FormData()
          formData.append('id', targetRow.id)
          formData.append('priority', priority)
          Api.editClass({
            id: targetRow.id,
            priority,
          })
            .then((res) => {
              this.$emit('has-finished')
            })
            .catch(revert)
        })
        .catch(revert)
    },
  })
}
// },
// }
</script>

<style lang="less" scoped>
.sortable-ghost {
  opacity: 0.8;
  color: #fff !important;
  background: #c8ebfb !important;
}
.priority-list-group {
  margin: 0;
  padding: 0;
  list-style: none;
}
.priority-list-item {
  position: relative;
  display: block;
  padding: 0.75rem 1.25rem;
  margin-bottom: -1px;
  background-color: #fff;
  border: 1px solid rgba(0, 0, 0, 0.125);
  cursor: move;
  &:first-child {
    border-top-left-radius: 0.25rem;
    border-top-right-radius: 0.25rem;
  }
  &:last-child {
    margin-bottom: 0;
    border-bottom-right-radius: 0.25rem;
    border-bottom-left-radius: 0.25rem;
  }
}
</style>
