import Vue from 'vue'

// v-forbidClick 禁止select的下拉箭头可点击，用来查看详情使用
//  bind 和 update 时触发相同行为，而不关心其它的钩子, 可以按照如下方式简写
Vue.directive('forbidClick', function (el, binding) {
  const anchor = el.querySelector('.el-input__suffix-inner');
  const { value } = binding;
  anchor.style.pointerEvents = (value === 'detail') ? 'none' : 'auto';
})

