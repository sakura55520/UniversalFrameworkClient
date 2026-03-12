<!--弹窗: 打印组件-->
<template>
  <el-dialog v-model="visibleDialog" :title="title" class="print-preview" fullscreen append-to-body>
    <el-form class="print-select-container">
      <el-form-item :label="$t('messages.print_mould')">
        <el-select
          class="print-select-item"
          v-for="(item, index) in printTypes"
          :key="index"
          v-model="documentMoulds[index]"
          filterable
          @change="handlePrintTypesChange"
          clearable
        >
          <el-option
            v-for="(docItem, docIndex) in documentMouldOptionsList[index]"
            :key="docIndex"
            :label="docItem.documentMould"
            :value="docItem.documentMould"
          ></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div class="preview-wrap">
      <div v-loading="loading" class="print-wrap">
          <div v-for="(src, imgIdx) in previewList[page]" :key="imgIdx">
            <el-image v-if="src" :src="src" :style="{ backgroundColor: bgColor }">
              <template #error>
                <div class="image-slot">
                  <i class="el-icon-picture-outline" style="font-size: 40px"></i>
                </div>
              </template>
            </el-image>
          </div>
      </div>

      <template>
        <i
          v-show="page > 0"
          class="el-icon-arrow-left preview-prev"
          @click="handlePageChange(--page)"
        />
        <i
          v-show="page < previewList.length - 1"
          class="el-icon-arrow-right preview-next"
          @click="handlePageChange(++page)"
        />
      </template>
    </div>

    <template #footer>
      <div class="dialog-footer print-footer">
        <el-form>
          <el-form-item :label="$t('messages.NumberPrintedCopies_i18')">
            <el-input-number
              v-model="printNum"
              :min="1"
              :max="20"
              @focus="$event.target.select()"
            />
          </el-form-item>
        </el-form>
        <el-button class="save" @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button
          class="submit"
          type="primary"
          @click="confirmPrint"
          v-if="documentMoulds.some((item) => item)"
          >{{$t('messages.PrintLabel_i18')}}</el-button
        >
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as Api from '@/api/standardsAndRules/billPrint'
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
import { isEmpty } from 'lodash-es'

export default {
  props: {
    visible: {
      type: Boolean,
    },
    type: {
      type: String,
    },
    title: {
      type: String,
    },
    lotInfo: {
      type: Object,
      default: () => {
        return {}
      },
    },
    // 标题后缀
    titleSuffix: String,
    // 打印纸张颜色
    printPaperColor: String,
    // 根据关键词查找模板
    keyWord: Array,
  },
  data() {
    return {
      printTypes: ['预清洗标签'],
      previewList: [],
      page: 0,
      printNum: 1,
      loading: false,
      colorMap: {},
      documentMoulds: [],
      documentMouldOptionsList: [],
      printData: [],
    }
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible
      },
      set(visible) {
        this.$emit('update:visible', visible)
      },
    },
    bgColor() {
      if (!this.printPaperColor) return 'transparent'
      if (/^(#\w|rgb)/.test(this.printPaperColor)) return this.printPaperColor
      return this.colorMap[this.printPaperColor] || 'transparent'
    },
  },
  mounted() {
    this.init()
  },
  methods: {
    async init() {
      let subLots = this.lotInfo.subLots || []
      if (!isEmpty(this.lotInfo.subLotIds))
        subLots = subLots.filter((item) => this.lotInfo.subLotIds.includes(item.id))
      subLots = subLots
        .sort((a, b) => (a.idx || 0) - (b.idx || 0))
        .map((item, index) => ({
          index: item.idx,
          subLotCode: item.routerxLot$currentLotCode,
          processCode: item.currentProcess?.code,
          processStatus: item.processStatus?.key,
        }))
      this.printData = [
        {
          lotCode: this.lotInfo.routerxLot$currentLotCode,
          productCode: this.lotInfo.productModel?.productCode,
          productId: this.lotInfo.productModel?.id,
          resistivity: this.lotInfo.productModel?.resistivity,
          subLots,
        },
      ]
      this.printNum = this.printData.printNum || 1
      this.fetchColor()
      this.fetchDocumentMouldOptionsList()
    },
    async handlePrintTypesChange() {
      this.page = 0
      this.previewList = Array.from({ length: this.printData.length })
      this.preview(this.printData[0], 0)
    },
    async fetchDocumentMouldOptionsList() {
      for (let index = 0; index < this.printTypes.length; index++) {
        let data = []
        const printTypes = this.printTypes[index].split(',')
        for (let i = 0; i < printTypes.length; i++) {
          let res = await Api.fetchAllDocumentMould(
            { pageKey: '2c9a682a' },
            {
              'printType.EQ': printTypes[i],
              'documentType.EQ': 1,
            }
          )
          data = data.concat(res.data || [])
        }

        this.documentMouldOptionsList[index] = data

        let documentMould
        if (isEmpty(data)) documentMould = null
        else {
          if (this.keyWord && this.keyWord[index]) {
            let match = data.find((item) => item.documentMould.indexOf(this.keyWord[index]) > -1)
            documentMould = match ? match.documentMould : data[0].documentMould
          } else documentMould = data[0].documentMould
        }

        this.documentMoulds[index] = documentMould
      }

      this.handlePrintTypesChange()
    },
    fetchColor() {
      const list = []
      getSelecteDatas('colorMap', list).then(() => {
        list.forEach((o) => (this.colorMap[o.name] = o.value))
      })
    },
    preview(data, page) {
      this.loading = true
      for (let docIdx = 0; docIdx < this.documentMoulds.length; docIdx++) {
        const documentMould = this.documentMoulds[docIdx]
        if (documentMould) this.postPreview(data, documentMould, page, docIdx)
        else this.loading = false
      }
    },
    postPreview(data, documentMould, page, docIdx) {
      return currencyApi
        .currencyPost(
          '/preCleaningLabelPrint/printShow',
          {
            data, // 打印基础信息
            type: 1, // 执行类型：0：不填充数据，1：填充数据
            printNum: 1, // 打印份数
            documentMould,
            code: this.lotInfo.routerxLot$currentLotCode,
          },
          true
        )
        .then((res) => {
          this.loading = false
          if (!res.data) return this.$message.error(this.$t('messages.transferPrintRule_i18'))
          if (!Array.isArray(res.data) || !res.data.length) return
          if (!this.previewList[page]) this.previewList[page] = []

          this.previewList[page][docIdx] = res.data[0]
        })
        .catch((e) => {
          console.log(e)
          this.loading = false
        })
    },
    async confirmPrint() {
      for (const item of this.printData) {
        await this.fnPrint(item)
      }
      this.handlePrintRes()
    },
    async fnPrint(data) {
      for (const documentMould of this.documentMoulds) {
        if (documentMould) await this.postPrint(data, documentMould)
      }
    },
    postPrint(data, documentMould) {
      return currencyApi.currencyPost(
        '/preCleaningLabelPrint/print',
        {
          data, // 打印基础信息
          type: 1, // 执行类型：0：不填充数据，1：填充数据
          printNum: this.printNum, // 打印份数
          documentMould,
          code: this.lotInfo.routerxLot$currentLotCode,
        },
        true
      )
    },
    handlePrintRes() {
      this.$message.success(`${this.$t('messages.PrintingLabel_i18')}...`)
      this.visibleDialog = false
      this.$emit('getList')
    },
    handlePageChange(page) {
      if (this.previewList[page]) return
      this.preview(this.printData[page], page)
    },
  },
}
</script>
<style lang="scss" scoped>
.preview-wrap {
  position: relative;
  padding: 40px 30px 60px;
}
.print-wrap {
  margin-bottom: 20px;
  text-align: center;
}
.preview-prev,
.preview-next {
  position: fixed;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  opacity: 0.8;
  cursor: pointer;
  box-sizing: border-box;
  user-select: none;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  font-size: 24px;
  color: #fff;
  background-color: #606266;
  border-color: #fff;
}
.preview-prev {
  left: 6px;
}
.preview-next {
  right: 10px;
  text-indent: 2px;
}
.el-image ::v-deep img {
  mix-blend-mode: multiply;
}
.print-preview {
  ::v-deep .el-dialog__header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1;
    background: #fff;
  }
  ::v-deep .el-dialog__footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #fff;
  }
}
.print-select-container {
  width: 100%;
  padding: 40px 0px;
  .print-select-item {
    margin-right: 10px;
  }
}
</style>
