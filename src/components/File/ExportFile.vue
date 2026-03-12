<template>
  <el-button :disabled="!href.length || disabled" :type="type" :class="styleClass" @click="handleExport">
    <slot><i :class="icon"/> {{ displayText }}</slot>
  </el-button>
</template>

<script>
import { confirmExportExcel } from '@/utils/exportExcel'

export default {
  name: 'ExportFile',
  props: {
    href: {
      default: '',
      type: String
    },
    data:{
      default: ()=>{},
      type: Object
    },
    //文件名
    excelFileName: {
      default: '',
      type: String
    },
    buttonText: {
      type: String
    },
    type: {
      default: 'primary',
      type: String
    },
    icon: {
      default: 'el-icon-document',
      type: String
    },
    styleClass: {
      default: '',
      type: String
    },
    disabled: {
      default: false,
      type: Boolean
    },
    beforeExport: {
      default() {
        return Promise.resolve(true)
      },
      type: Function
    },
    method: {
      default: 'post',
      type: String
    }
  },
  computed: {
    displayText() {
      return this.$t('messages.inventoryQuery_export_button')
    }
  },
  methods: {
    handleExport() {
      this.beforeExport().then(b => {
        if (b) {
          confirmExportExcel(this.href, this.data, this.excelFileName, this.method)
        }
      })
    }
  }
}
</script>
