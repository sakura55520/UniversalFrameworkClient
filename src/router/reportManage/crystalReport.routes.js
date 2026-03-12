/**
 * 单晶报表
 */
import Layout from '../../views/layout/Layout.vue'

export default {
  path: '/crystalReport',
  name: 'crystalReport',
  component: Layout,
  // text: 'crystalReport_menu',
  text: 'productHomeManage_menu',
  hidden: true,
  sort: 4,
  meta: {
    title: '单晶报表',
    icon: 'crystal_report',
  },
  children: [
    {
      path: 'crystalPullingInfo',
      name: 'crystalPullingInfo',
      // text: 'crystalPullingInfo_menu',
      text: 'productionOrder_menu',
      hidden: true,
      component: () => import('@/views/dataConfig/componentConfig'),
      meta: { title: '长晶棒产出' },
      props: {
        pageKey: '5a3653d1-f4b8-4449-8706-4edc885fef0d',
      },
    },
    {
      path: 'growthRecordJSG',
      name: 'growthRecordJSG',
      text: 'growthRecordJSG_menu',
      hidden: true,
      component: () => import('@/views/report/growthRecordJSG/index.vue'),
      meta: { title: 'JSG 生长记录' },
    },
    {
      path: 'growthRecordATW',
      name: 'growthRecordATW',
      text: 'growthRecordATW_menu',
      hidden: true,
      component: () => import('@/views/report/growthRecordATW/index.vue'),
      meta: { title: 'ATW 生长记录' },
    },
    {
      path: 'processParametersLength',
      name: 'processParametersLength',
      text: 'processParametersLength_menu',
      hidden: true,
      component: () => import('@/views/report/processParametersLength/index.vue'),
      meta: { title: 'Process Parameters-length' },
    },
    {
      path: 'ingotStrutureLoss',
      name: 'ingotStrutureLoss',
      text: 'ingotStrutureLoss_menu',
      hidden: true,
      component: () => import('@/views/report/ingotStrutureLoss/index.vue'),
      meta: { title: 'ingot struture loss' },
    },
    {
      path: 'processParametersTime',
      name: 'processParametersTime',
      text: 'processParametersTime_menu',
      hidden: true,
      component: () => import('@/views/report/processParametersTime/index.vue'),
      meta: { title: 'Process Parameters Time' },
    },
    {
      path: 'mcltResistOxygenMonitoring',
      name: 'mcltResistOxygenMonitoring',
      text: 'mcltResistOxygenMonitoring_menu',
      hidden: true,
      component: () => import('@/views/report/mcltResistOxygenMonitoring/index.vue'),
      meta: { title: 'MCLT-Resist-Oxygen-Monitoring' },
    },
    {
      path: 'productionKpiMonitoring',
      name: 'productionKpiMonitoring',
      text: 'productionKpiMonitoring_menu',
      hidden: true,
      component: () => import('@/views/report/productionKpiMonitoring/index.vue'),
      meta: { title: '生产指标监控看板' },
    },
    {
      path: 'storageOfRawIngot',
      name: 'storageOfRawIngot',
      text: 'storageOfRawIngot_menu',
      hidden: true,
      component: () => import('@/views/report/storageOfRawIngot/index.vue'),
      meta: { title: 'Storage of raw ingot' },
    },
    // {
    //   path: 'materialDaySummary',
    //   name: 'materialDaySummary',
    //   text: 'materialDaySummary_menu',
    //   hidden: true,
    //   meta: { title: '投料汇总报表日汇总', fileName: '投料汇总报表日汇总' }
    // },
    // {
    //   path: 'materialInformation',
    //   name: 'materialInformation',
    //   text: 'materialInformation_menu',
    //   hidden: true,
    //   meta: { title: '投料信息查询', fileName: '投料信息查询' }
    // },
    // {
    //   path: 'materialInformationNew',
    //   name: 'materialInformationNew',
    //   text: 'materialInformationNew_menu',
    //   hidden: true,
    //   meta: { title: '投料信息查询(新)', fileName: '投料信息查询（新）' }
    // },
    // {
    //   path: 'crystallizationRate',
    //   name: 'crystallizationRate',
    //   text: 'crystallizationRate_menu',
    //   hidden: true,
    //   meta: {title: '成晶率报表', fileName: '单晶生产成晶率报表' }
    // },
    // {
    //   path: 'productionOutput',
    //   name: 'productionOutput',
    //   text: 'productionOutput_menu',
    //   hidden: true,
    //   meta: {title: '单晶生产产量报表', fileName: '单晶生产产量报表' }
    // },
    // {
    //   path: 'crystalPullingInfo',
    //   name: 'crystalPullingInfo',
    //   text: 'crystalPullingInfo_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/runTypeReport/crystalPullingInfo'),
    //   meta: { title: '拉晶情况-实时' }
    // },
    // {
    //   path: 'crystalPullingInfoLog',
    //   name: 'crystalPullingInfoLog',
    //   text: 'crystalPullingInfoLog_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/runTypeReport/crystalPullingInfoLog'),
    //   meta: { title: '拉晶情况-记录' }
    // },
    // {
    //   path: 'processWorkingHours',
    //   name: 'processWorkingHours',
    //   text: 'processWorkingHours_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/runTypeReport/processWorkingHours'),
    //   meta: { title: '工时日志' }
    // },
    // {
    //   path: 'shoulderSurvivalRate',
    //   name: 'shoulderSurvivalRate',
    //   text: 'shoulderSurvivalRate_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/runTypeReport/shoulderSurvivalRate'),
    //   meta: { title: '扩肩成活率' }
    // },
    // {
    //   path: 'seedingSurvivalRate',
    //   name: 'seedingSurvivalRate',
    //   text: 'seedingSurvivalRate_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/runTypeReport/seedingSurvivalRate'),
    //   meta: { title: '引晶成活率' }
    // },
    // {
    //   path: 'expansionBase',
    //   name: 'expansionBase',
    //   text: 'expansionBase_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/runTypeReport/expansionBase'),
    //   meta: { title: '扩断基础表' }
    // },
    // {
    //   path: 'crackBud',
    //   name: 'crackBud',
    //   text: 'crackBud_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/crackBud'),
    //   meta: { title: '断苞基础表' }
    // },
    // {
    //   path: 'crackBudDispatch',
    //   name: 'crackBudDispatch',
    //   text: 'crackBudDispatch_menu',
    //   hidden: true,
    //   meta: { title: '断苞发送', fileName: '断苞发送' }
    // },
    // {
    //   path: 'crystalBrokenBase',
    //   name: 'crystalBrokenBase',
    //   text: 'crystalBrokenBase_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/crystalBrokenBase'),
    //   meta: { title: '引断基础表' }
    // },
    // {
    //   path: 'stockRecord',
    //   name: 'stockRecord',
    //   text: 'stockRecord_menu',
    //   hidden: true,
    //   meta: { title: '备料表', fileName: '备料表' }
    // },
    // {
    //   path: 'statisOfLinesideStore',
    //   name: 'statisOfLinesideStore',
    //   text: 'statisOfLinesideStore_menu',
    //   hidden: true,
    //   meta: { title: '线边仓物料统计表', fileName: '线边仓物料统计表' }
    // },
    // {
    //   path: 'oneRoomOfCrystal',
    //   name: 'oneRoomOfCrystal',
    //   text: 'oneRoomOfCrystal_menu',
    //   hidden: true,
    //   meta: { title: '单晶一车间送产汇报', fileName: '单晶一车间送产汇报' }
    // },
    // {
    //   path: 'twoRoomOfCrystal',
    //   name: 'twoRoomOfCrystal',
    //   text: 'twoRoomOfCrystal_menu',
    //   hidden: true,
    //   meta: { title: '单晶二车间送产汇报', fileName: '单晶二车间送产汇报' }
    // },
    // {
    //   path: 'threeRoomOfCrystal',
    //   name: 'threeRoomOfCrystal',
    //   text: 'threeRoomOfCrystal_menu',
    //   hidden: true,
    //   meta: { title: '单晶三车间送产汇报', fileName: '单晶三车间送产汇报' }
    // },
    // {
    //   path: 'fiveRoomOfCrystal',
    //   name: 'fiveRoomOfCrystal',
    //   text: 'fiveRoomOfCrystal_menu',
    //   hidden: true,
    //   meta: { title: '单晶五车间送产汇报', fileName: '单晶五车间送产汇报' }
    // },
    // {
    //   path: 'realityIndividualYield',
    //   name: 'realityIndividualYield',
    //   text: 'realityIndividualYield_menu',
    //   hidden: true,
    //   meta: { title: '实际单产', fileName: '实际单产'}
    // },
    // {
    //   path: 'singleCrystalCapacity',
    //   name: 'singleCrystalCapacity',
    //   text: 'singleCrystalCapacity_menu',
    //   hidden: true,
    //   meta: { title: '单晶产能', fileName: '单晶产能'}
    // },
    // {
    //   path: 'singleCrystalOneCapacity',
    //   name: 'singleCrystalOneCapacity',
    //   text: 'singleCrystalOneCapacity_menu',
    //   hidden: true,
    //   meta: { title: '单晶单产', fileName: '单晶单产'}
    // },
    // {
    //   path: 'crystalPullingSituation',
    //   name: 'crystalPullingSituation',
    //   text: 'crystalPullingSituation_menu',
    //   hidden: true,
    //   meta: { title: '拉晶情况', fileName: '拉晶情况'}
    // },
    // {
    //   path: 'paragraphsWorkingHoursPush',
    //   name: 'paragraphsWorkingHoursPush',
    //   text: 'paragraphsWorkingHoursPush_menu',
    //   hidden: true,
    //   meta: { title: '各段工时推送', fileName: '各段工时推送'}
    // },
    // {
    //   path: 'orderExceedAbnormal',
    //   name: 'orderExceedAbnormal',
    //   text: 'orderExceedAbnormal_menu',
    //   hidden: true,
    //   meta: { title: '工单超收异常', fileName: '工单超收异常'}
    // },
    // {
    //   path: 'capacityInput',
    //   name: 'capacityInput',
    //   text: 'capacityInput_menu',
    //   hidden: true,
    //   meta: { title: '产能录入', fileName: '产能录入'}
    // },
    // {
    //   path: 'XZXDJ_Screen',
    //   name: 'XZXDJ_Screen',
    //   text: 'XZXDJ_Screen_menu',
    //   hidden: true,
    //   meta: { title: '芯中心等径看板', fileName: '芯中心等径看板'}
    // },
    // {
    //   path: 'endOneOutput',
    //   name: 'endOneOutput',
    //   text: 'endOneOutput_menu',
    //   hidden: true,
    //   meta: { title: '完结单产', fileName: '完结单产'}
    // },
    // {
    //   path: 'towJiaWorkingHours',
    //   name: 'towJiaWorkingHours',
    //   text: 'towJiaWorkingHours_menu',
    //   hidden: true,
    //   meta: { title: '二加工时', fileName: '二加工时'}
    // },
    // {
    //   path: 'oxygenDataRecord',
    //   name: 'oxygenDataRecord',
    //   text: 'oxygenDataRecord_menu',
    //   hidden: true,
    //   meta: { title: '氧数据报表', fileName: '氧数据报表'}
    // },
    // {
    //   path: 'operatingHourProportion',
    //   name: 'operatingHourProportion',
    //   text: 'operatingHourProportion_menu',
    //   hidden: true,
    //   meta: { title: '运行工时占比', fileName: '运行工时占比'}
    // },
    // {
    //   path: 'batchingReport',
    //   name: 'batchingReport',
    //   text: 'batchingReport_menu',
    //   hidden: true,
    //   meta: { title: '配料报表', fileName: '配料报表'}
    // },
    // {
    //   path: 'lotNoSingleOutput',
    //   name: 'lotNoSingleOutput',
    //   text: 'lotNoSingleOutput_menu',
    //   hidden: true,
    //   meta: { title: '炉次单产', fileName: '炉次单产'}
    // },
    // {
    //   path: 'brokenLineDataPush',
    //   name: 'brokenLineDataPush',
    //   text: 'brokenLineDataPush_menu',
    //   hidden: true,
    //   meta: { title: '断线数据推送', fileName: '断线数据推送'}
    // },
    // {
    //   path: 'nullOrderPush',
    //   name: 'nullOrderPush',
    //   text: 'nullOrderPush_menu',
    //   hidden: true,
    //   meta: { title: '空工单推送', fileName: '空工单推送'}
    // },
    // {
    //   path: 'resistanceMonitor',
    //   name: 'resistanceMonitor',
    //   text: 'resistanceMonitor_menu',
    //   hidden: true,
    //   meta: { title: '少子电阻监控', fileName: '少子电阻监控'}
    // },
    // {
    //   path: 'LJ_BasicData',
    //   name: 'LJ_BasicData',
    //   text: 'LJ_BasicData_menu',
    //   hidden: true,
    //   meta: { title: '拉晶基础数据报表', fileName: '拉晶基础数据报表'}
    // },
    // {
    //   path: 'alarmData',
    //   name: 'alarmData',
    //   text: 'alarmData_menu',
    //   hidden: true,
    //   component: () => import('@/views/report/runTypeReport/alarmData'),
    //   meta: { title: '事故异常预警' }
    // }
  ],
}
