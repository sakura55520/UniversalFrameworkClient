/**
 * 其他路由*/
import { importAll } from '../constants'

// 获取当前目录的父目录下的所有以routes.js结尾的文件，得到的是路径字符串组成的数组
// const otherRouterArr = import.meta.globEager('./*.routes.js')
const otherRouterArr = import.meta.glob('./*.routes.js', { eager: true, import: 'default' })
console.log('otherRouterArr', otherRouterArr)
const otherMap = importAll(otherRouterArr)
export default otherMap
