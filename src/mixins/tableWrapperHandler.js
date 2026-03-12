import { debounce } from '@/utils'

export const myTableWrapperMixin = {
  mounted() {
    this.handler();
    window.addEventListener('resize', this.calculateHeight)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.calculateHeight)
  },
  methods: {
    handler() {
      // 获取上层搜索dom
      const formEle = document.querySelector('.search-header-style');
      const formHeight = formEle ? formEle.clientHeight : 0;
      // 获取底层页码dom
      const pageEle = document.querySelector('.pageContain');
      const pageHeight = pageEle ? pageEle.clientHeight : 0;
      // 计算表格高度
      const adminWrapperEle = document.querySelector('.admin-table-wrap');
      const remainHeight = (document.body.clientHeight - pageHeight - formHeight - 95);
      if(adminWrapperEle) {
        adminWrapperEle.style.height = remainHeight + 'px';
      }

      // table数据为空时，更改默认的最小高度
      const emptyTableBlock = document.querySelector('.el-table__empty-block');
      if(emptyTableBlock) {
        emptyTableBlock.style.minHeight = 300 +'px'
      }
    },
    calculateHeight: debounce(function() { // 动态计算除了搜索栏之外剩余的高度大小，赋值给admin-table-wrap
      this.handler();
    },300)
  }
}
