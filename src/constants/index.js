export const valTypeEnum = [
  { value: 1, label: "STRING", valName: "charVal" },
  { value: 2, label: "INT", valName: "intVal" },
  { value: 3, label: "FLOAT", valName: "floatVal" },
  { value: 4, label: "DECIMAL", valName: "decimalVal" },
  { value: 5, label: "OBJECT", valName: "jsonVal" },
  { value: 6, label: "DATE", valName: "dateVal" },
];

export const targetIpAddressMap = {
  companyEnv: {
    mesAddress: 'http://10.60.120.65:8082',
    eapAddress: 'http://10.60.120.65:8083',
    pmsAddress: 'http://10.60.120.69:88',
    qmsAddress: 'http://10.60.120.69:8895',
    // qmsAddress: 'http://localhost:5174/',
    cReportAddress: 'http://10.60.120.65:8085',
    spcAddress: 'http://10.60.120.69:93',
    ocapAddress: '',
  },
  testHnSemi: {
    mesAddress: 'http://172.16.57.40:8010',
    eapAddress: 'http://172.16.57.53:9300',
    pmsAddress: 'http://172.16.57.53:9112',
    qmsAddress: 'http://172.16.57.53:8014',
    cReportAddress: 'http://report-test.hainaseminer.com:9000',
    spcAddress: 'http://spc-test.hainaseminer.com:9103',
    ocapAddress: 'http://172.16.57.40:8015',
  },
  prodHnSemi: {
    mesAddress: 'http://172.16.57.63:8081',
    eapAddress: 'http://172.16.57.63:9300',
    pmsAddress: 'http://172.16.57.63:8092',
    qmsAddress: 'http://172.16.57.63:8084',
    cReportAddress: 'http://172.16.57.48:9000',
    spcAddress: 'http://172.16.57.63:8083',
    ocapAddress: 'http://172.16.57.63:9002',
  },
}
export const currentEnv = import.meta.env.VITE_portalEnv
