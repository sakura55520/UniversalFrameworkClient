function judgeAndFormateFunction(val: string | Function) {
  if (!val) {
    return () => {}
  } else {
    // if (Object.prototype.toString.call(val).slice(8, -1) === 'String') {
    //   const funcCallback = new Function(val)
    //   return funcCallback
    // } else {
    //   return val
    // }
    if (typeof val === 'string') {
      const funcCallback = new Function(val)()
      return funcCallback
    } else {
      return val
    }
  }
}
export { judgeAndFormateFunction }
