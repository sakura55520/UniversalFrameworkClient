function getInput(el) {
  let inputEle
  // 检查是否为 input 或 textarea 元素
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
    inputEle = el
  } else {
    // 查找子元素中的 input 或 textarea
    inputEle = el.querySelector('input') || el.querySelector('textarea')
  }
  return inputEle
}

function dispatchEvent(el, type) {
  let evt = new Event(type, { bubbles: true })
  el.dispatchEvent(evt)
}

const Trim = {
  mounted: el => {
    let inputEle = getInput(el)
    const handler = function (event) {
      const newVal = event.target.value.trim()
      if (event.target.value != newVal) {
        event.target.value = newVal
        dispatchEvent(inputEle, 'input')
      }
    }
    el.inputEle = inputEle
    el._blurHandler = handler
    if (inputEle) inputEle.addEventListener('blur', handler)
  },
  unmounted(el) {
    const { inputEle } = el
    if (inputEle && el._blurHandler) {
      inputEle.removeEventListener('blur', el._blurHandler)
    }
  }
}

export default Trim