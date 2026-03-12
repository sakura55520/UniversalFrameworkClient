import hainaLogo from '@assets/logo/HaiNaLogo.png'
import hainaLogoMini from '@assets/logo/HaiNaLogoMini.png'
import ccLogo from '@assets/logo/logo.png'
import ccLogoMini from '@assets/logo/logoMini.png'
export const isYunTest =
  // /^10\.60\.120/.test(window.location.hostname)
  /^10\.60\.120/.test(window.location.hostname) || window.location.hostname === 'localhost'
// export const isYunTest = true
export const appTitle = isYunTest ? 'CCZN' : '浦江海纳MES'
export const appName = isYunTest ? 'CCZN' : '浦江海纳MES'
export const appLogo = isYunTest ? ccLogo : hainaLogo
export const appLogoMini = isYunTest ? ccLogoMini : hainaLogoMini

document.title = appName
