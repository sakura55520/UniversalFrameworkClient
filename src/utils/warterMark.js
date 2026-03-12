
'use strict'

let watermark = {}

let setWatermark = (str) => {
  let id = '1.23452384164.123412415'
  const container = document.getElementById('app-main')
  if (!container) return

  if (document.getElementById(id) !== null) {
    container.removeChild(document.getElementById(id))
  }

  let can = document.createElement('canvas')
  can.width = 500
  can.height = 270

  let cans = can.getContext('2d')
  cans.rotate(-20 * Math.PI / 180)
  cans.font = '12px Vedana'
  cans.fillStyle = 'rgba(0, 0, 0, .1)'
  cans.textAlign = 'left'
  cans.textBaseline = 'Middle'
  cans.fillText(str, can.width / 200, can.height / 2)

  let div = document.createElement('div')
  div.id = id
  div.style.pointerEvents = 'none'
  div.style.top = '0'
  div.style.left = '0'
  div.style.right = '0'
  div.style.bottom = '0'
  div.style.position = 'absolute'
  div.style.zIndex = '100000'
  div.style.background = 'url(' + can.toDataURL('image/png') + ') left top repeat'
  container.appendChild(div)
  return id
}

// 该方法只允许调用一次
watermark.set = (str) => {
  let id = setWatermark(str)
  setInterval(() => {
    if (document.getElementById(id) === null) {
      id = setWatermark(str)
    }
  }, 500)
}

export default watermark
