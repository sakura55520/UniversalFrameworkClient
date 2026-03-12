<!--弹窗: 打印组件-->
<template>
  <el-dialog
    v-model="dialogVisible"
    :title="title"
    class="print-preview"
    fullscreen
    append-to-body
  >
    <el-form class="print-select-container">
      <el-form-item label="打印模板">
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
        <template>
          <div v-for="(src, imgIdx) in previewList[page]" :key="imgIdx">
            <el-image
              v-if="src"
              :src="src"
              :style="{ backgroundColor: bgColor }"
            >
              <template #error>
                <div class="image-slot">
                  <i class="el-icon-picture-outline" style="font-size: 40px"></i>
                </div>
              </template>
            </el-image>
          </div>
        </template>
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
          <el-form-item label="打印份数">
            <el-input-number
              v-model="printNum"
              :min="1"
              :max="20"
              @focus="$event.target.select()"
            />
          </el-form-item>
        </el-form>
        <el-button class="save" @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
        <el-button
          class="submit"
          type="primary"
          @click="confirmPrint"
          v-if="documentMoulds.some((item) => item)"
          >打印标签</el-button
        >
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as Api from "@/api/standardsAndRules/billPrint";
import { getSelecteDatas } from "@/utils/select";
import { isEmpty } from "lodash-es";

export default {
  props: {
    visible: {
      type: Boolean,
      required: true,
    },
    // 打印模板名
    // 如果是数组, 则循环调用打印接口
    printTypes: Array,
    // 调用打印接口的传参
    // 如果是数组, 则循环调用打印接口
    printData: {
      type: Array,
      require: true,
    },
    // 是否翻页加载
    pagination: {
      type: Boolean,
      default: false,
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
      previewList: [],
      page: 0,
      printNum: 1,
      loading: false,
      colorMap: {},
      documentMoulds: [],
      documentMouldOptionsList: [],
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(visible) {
        this.$emit("update:visible", visible);
      },
    },
    title() {
      return (
        `打印预览【${this.page + 1}/${this.printData.length}】` +
        (this.titleSuffix || "")
      );
    },
    bgColor() {
      if (!this.printPaperColor) return "transparent";
      if (/^(#\w|rgb)/.test(this.printPaperColor)) return this.printPaperColor;
      return this.colorMap[this.printPaperColor] || "transparent";
    },
  },
  watch: {
    dialogVisible(visible) {
      if (visible) {
        this.init();
      } else {
        this.$emit("handleData");
      }
    },
  },
  methods: {
    async init() {
      this.printNum = this.printData.printNum || 1;
      this.fetchColor();
      this.fetchDocumentMouldOptionsList();
    },
    async handlePrintTypesChange() {
      this.page = 0;
      this.previewList = Array.from({ length: this.printData.length });
      this.preview(this.printData[0], 0);
    },
    async fetchDocumentMouldOptionsList() {
      for (let index = 0; index < this.printTypes.length; index++) {
        let data = [];
        const printTypes = this.printTypes[index].split(",");
        for (let i = 0; i < printTypes.length; i++) {
          let res = await Api.fetchAllDocumentMould({ pageKey: '2c9a682a' }, {
            'printType.EQ': printTypes[i],
            'documentType.EQ': 1,
          });
          data = data.concat(res.data || []);
        }

        this.documentMouldOptionsList[index] = data

        let documentMould;
        if (isEmpty(data)) documentMould = null;
        else {
          if (this.keyWord && this.keyWord[index]) {
            let match = data.find(
              (item) => item.documentMould.indexOf(this.keyWord[index]) > -1
            );
            documentMould = match ? match.documentMould : data[0].documentMould;
          } else documentMould = data[0].documentMould;
        }

        this.documentMoulds[index] = documentMould
      }

      this.handlePrintTypesChange();
    },
    fetchColor() {
      const list = [];
      getSelecteDatas("colorMap", list).then(() => {
        list.forEach((o) => this.colorMap[o.name] = o.value);
      });
    },
    preview(data, page) {
      this.loading = true;
      for (let docIdx = 0; docIdx < this.documentMoulds.length; docIdx++) {
        const documentMould = this.documentMoulds[docIdx];
        if (documentMould) this.postPreview(data, documentMould, page, docIdx);
        else this.loading = false;
      }
    },
    postPreview(data, documentMould, page, docIdx) {
      return Api.docketPrintPreview(
        {
          data, // 打印基础信息
          type: 1, // 执行类型：0：不填充数据，1：填充数据
          printNum: 1, // 打印份数
          documentMould,
        },
        true
      )
        .then((res) => {
          this.loading = false;
          if (!res.data) return $message.error("暂无预览数据");
          if (!Array.isArray(res.data) || !res.data.length) return;
          if (!this.previewList[page]) this.previewList[page] = [];

          this.previewList[page][docIdx] = res.data[0];
        })
        .catch((e) => {
          console.log(e);
          this.loading = false;
        });
    },
    async confirmPrint() {
      for (const item of this.printData) {
        await this.fnPrint(item);
      }
      this.handlePrintRes();
    },
    async fnPrint(data) {
      for (const documentMould of this.documentMoulds) {
        if (documentMould) await this.postPrint(data, documentMould);
      }
    },
    postPrint(data, documentMould) {
      return Api.docketPrint(
        {
          data, // 打印基础信息
          type: 1, // 执行类型：0：不填充数据，1：填充数据
          printNum: this.printNum, // 打印份数
          documentMould,
        },
        true
      );
    },
    handlePrintRes() {
      this.$message.success("正在打印标签...");
      this.dialogVisible = false;
      this.$emit("has-finished");
    },
    handlePageChange(page) {
      if (this.previewList[page]) return;
      this.preview(this.printData[page], page);
    },
  },
};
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
