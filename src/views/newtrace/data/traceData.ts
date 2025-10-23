// 产品碳足迹追溯系统 - 模拟数据文件

// 碳足迹总览数据
export const carbonData = {
  total: 86.45,
  structureCount: 6,
  supplierCount: 4
}

// BOM结构数据
export const bomData = [
  { name: '外购开关柜结构件', material: 'SPCC、敷铝锌板、304不锈钢', quantity: '1套', carbon: '2.12' },
  { name: '外购铜排组件', material: 'T2紫铜', quantity: '2套', carbon: '3.22' },
  { name: '外购行程开关', material: '塑料+金属', quantity: '3个', carbon: '2.12' },
  { name: '外购密封条', material: '橡胶', quantity: '1套', carbon: '73.66' },
  { name: '外购橡胶垫', material: '橡胶', quantity: '2块', carbon: '2.12' },
  { name: '外购20目不锈钢网', material: '不锈钢', quantity: '1张', carbon: '3.21' }
]

// 完整的六层数据
export const layerData = {
  L1: {
    structure_parts: [
      { part_id: 'P01', part_name: '开关柜结构件', material: 'SPCC、敷铝锌板、304不锈钢', quantity: '1套', description: '柜体框架，含左侧板、右侧板、顶板、底板', producer: '结构厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P02', part_name: '铜排组件', material: 'T2紫铜', quantity: '2套', description: '主电路导电连接件', producer: '电器厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P03', part_name: '行程开关', material: '塑料+金属触点', quantity: '3个', description: '柜门联动安全装置', producer: '电子厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P04', part_name: '密封条', material: 'EPDM橡胶', quantity: '1套', description: '柜门密封防水', producer: '橡胶厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P05', part_name: '橡胶垫', material: '橡胶', quantity: '2块', description: '减震缓冲垫片', producer: '橡胶制品厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P06', part_name: '20目不锈钢网', material: '不锈钢', quantity: '1张', description: '通风散热过滤网', producer: '金属制品厂', level: '零部件层', parentId: 'PROD001' }
    ]
  },
  L2: {
    supply_chain: [
      // 产品层供应链（总厂采购零部件）
      { level: '产品层', parentId: null, item_id: 'PROD001', item_name: '高压开关柜', supplier: '总厂', order_id: 'ORD-PROD001', quantity: '100台', delivery_time: '2023-12-15', quality_cert: 'ISO 9001' },
      
      // 零部件层供应链（开关厂统一负责所有零部件）
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP001', item_name: '开关柜结构件', supplier: '结构厂', order_id: 'ORD-COMP001', quantity: '100套', delivery_time: '2023-12-02', quality_cert: 'GB/T 3047.1-2013' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP002', item_name: '铜排组件', supplier: '开关厂', order_id: 'ORD-COMP002', quantity: '200套', delivery_time: '2023-11-28', quality_cert: 'GB/T 5585.1-2005' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP003', item_name: '行程开关', supplier: '开关厂', order_id: 'ORD-COMP003', quantity: '300个', delivery_time: '2023-11-25', quality_cert: 'GB/T 14048.1' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP004', item_name: '密封条', supplier: '开关厂', order_id: 'ORD-COMP004', quantity: '100套', delivery_time: '2023-11-30', quality_cert: 'GB/T 3452.1' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP005', item_name: '橡胶垫', supplier: '开关厂', order_id: 'ORD-COMP005', quantity: '200块', delivery_time: '2023-11-29', quality_cert: 'GB/T 5574' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP006', item_name: '20目不锈钢网', supplier: '开关厂', order_id: 'ORD-COMP006', quantity: '100张', delivery_time: '2023-11-27', quality_cert: 'GB/T 5330' },
      
      // 原材料层供应链（开关厂统一采购所有原材料）
      { level: '原材料层', parentId: 'COMP001', item_id: 'RAW001', item_name: 'SPCC钢板', supplier: '钢材供应商A', order_id: 'ORD-RAW001', quantity: '5000kg', delivery_time: '2023-11-20', quality_cert: 'GB/T 708' },
      { level: '原材料层', parentId: 'COMP001', item_id: 'RAW002', item_name: '敷铝锌板', supplier: '金属材料厂B', order_id: 'ORD-RAW002', quantity: '3000kg', delivery_time: '2023-11-18', quality_cert: 'GB/T 2518' },
      { level: '原材料层', parentId: 'COMP001', item_id: 'RAW003', item_name: '304不锈钢', supplier: '不锈钢厂C', order_id: 'ORD-RAW003', quantity: '2000kg', delivery_time: '2023-11-22', quality_cert: 'GB/T 3280' },
      { level: '原材料层', parentId: 'COMP002', item_id: 'RAW004', item_name: 'T2紫铜', supplier: '铜材供应商D', order_id: 'ORD-RAW004', quantity: '1500kg', delivery_time: '2023-11-15', quality_cert: 'GB/T 5231' },
      { level: '原材料层', parentId: 'COMP003', item_id: 'RAW005', item_name: '工程塑料', supplier: '塑料厂E', order_id: 'ORD-RAW005', quantity: '200kg', delivery_time: '2023-11-12', quality_cert: 'GB/T 1843' },
      { level: '原材料层', parentId: 'COMP003', item_id: 'RAW006', item_name: '金属触点', supplier: '电子元件厂F', order_id: 'ORD-RAW006', quantity: '50kg', delivery_time: '2023-11-10', quality_cert: 'GB/T 2423' },
      { level: '原材料层', parentId: 'COMP004', item_id: 'RAW007', item_name: 'EPDM橡胶', supplier: '橡胶原料厂G', order_id: 'ORD-RAW007', quantity: '500kg', delivery_time: '2023-11-08', quality_cert: 'GB/T 5576' },
      { level: '原材料层', parentId: 'COMP005', item_id: 'RAW008', item_name: '天然橡胶', supplier: '橡胶原料厂H', order_id: 'ORD-RAW008', quantity: '100kg', delivery_time: '2023-11-05', quality_cert: 'GB/T 8081' },
      { level: '原材料层', parentId: 'COMP006', item_id: 'RAW009', item_name: '不锈钢丝', supplier: '金属丝网厂I', order_id: 'ORD-RAW009', quantity: '300kg', delivery_time: '2023-11-03', quality_cert: 'GB/T 4240' }
    ]
  },
  L3: {
    production_info: [
      // 总厂生产信息
      {
        factory: '总厂',
        data_source: 'MES系统',
        order_id: 'ORD-PROD001',
        order_detail: '高压开关柜生产订单-批次20231215',
        production_plan: '2023年12月生产计划-批次001',
        production_line: 'PL-05',
        line_name: '总装生产线',
        processes: [
          { process_id: 'P001', process_name: '零部件组装', equipment: ['组装台EQ01', '传送带CV01'], duration: '2小时', operator: '张三' },
          { process_id: 'P002', process_name: '电气接线', equipment: ['接线台EQ02', '测试仪EQ03'], duration: '1.5小时', operator: '李四' },
          { process_id: 'P003', process_name: '耐压测试', equipment: ['耐压测试仪EQ08', '绝缘测试仪EQ09'], duration: '0.5小时', operator: '王五' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231215-001',
          planned_quantity: 100,
          actual_quantity: 98,
          start_date: '2023-12-01',
          end_date: '2023-12-15',
          status: '已完成'
        }
      },
      
      // 结构厂生产信息
      {
        factory: '结构厂',
        data_source: 'ERP系统+MES系统',
        order_id: 'ORD-COMP001',
        order_detail: '开关柜结构件生产订单-批次20231202',
        production_plan: '2023年11月结构件生产计划',
        production_line: 'PL-03',
        line_name: '结构件生产线',
        processes: [
          { process_id: 'P101', process_name: '钢材切割', equipment: ['激光切割机EQ03', '剪板机EQ11'], duration: '3小时', operator: '赵六' },
          { process_id: 'P102', process_name: '折弯成型', equipment: ['折弯机EQ04', '冲压机EQ12'], duration: '2小时', operator: '钱七' },
          { process_id: 'P103', process_name: '焊接', equipment: ['焊接机器人EQ15', '焊接台EQ16'], duration: '4小时', operator: '孙八' },
          { process_id: 'P104', process_name: '表面喷涂', equipment: ['喷涂机EQ17', '烘干炉EQ18'], duration: '1.5小时', operator: '周九' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231202-001',
          planned_quantity: 100,
          actual_quantity: 100,
          start_date: '2023-11-20',
          end_date: '2023-12-02',
          status: '已完成'
        }
      },
      
      // 开关厂生产信息（统一负责多个零部件）
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP002',
        order_detail: '铜排组件生产订单-批次20231128',
        production_plan: '2023年11月铜排生产计划',
        production_line: 'PL-07',
        line_name: '铜排生产线',
        processes: [
          { process_id: 'P201', process_name: '铜材切割', equipment: ['铜材切割机EQ21', '校直机EQ22'], duration: '1小时', operator: '吴十' },
          { process_id: 'P202', process_name: '冲孔加工', equipment: ['冲孔机EQ23', '钻孔机EQ24'], duration: '0.5小时', operator: '郑十一' },
          { process_id: 'P203', process_name: '表面处理', equipment: ['镀锡机EQ25', '清洗机EQ26'], duration: '0.5小时', operator: '王十二' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231128-001',
          planned_quantity: 200,
          actual_quantity: 198,
          start_date: '2023-11-15',
          end_date: '2023-11-28',
          status: '已完成'
        }
      },
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP003',
        order_detail: '行程开关生产订单-批次20231125',
        production_plan: '2023年11月开关生产计划',
        production_line: 'PL-08',
        line_name: '开关生产线',
        processes: [
          { process_id: 'P301', process_name: '注塑成型', equipment: ['注塑机EQ31', '模具EQ32'], duration: '0.5小时', operator: '冯十三' },
          { process_id: 'P302', process_name: '触点安装', equipment: ['触点安装机EQ33', '检测仪EQ34'], duration: '0.3小时', operator: '陈十四' },
          { process_id: 'P303', process_name: '组装测试', equipment: ['组装台EQ35', '功能测试仪EQ36'], duration: '0.2小时', operator: '褚十五' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231125-001',
          planned_quantity: 300,
          actual_quantity: 295,
          start_date: '2023-11-10',
          end_date: '2023-11-25',
          status: '已完成'
        }
      },
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP004',
        order_detail: '密封条生产订单-批次20231130',
        production_plan: '2023年11月橡胶件生产计划',
        production_line: 'PL-09',
        line_name: '橡胶制品线',
        processes: [
          { process_id: 'P401', process_name: '混炼', equipment: ['密炼机EQ41', '开炼机EQ42'], duration: '1小时', operator: '卫十六' },
          { process_id: 'P402', process_name: '挤出成型', equipment: ['挤出机EQ43', '冷却槽EQ44'], duration: '0.5小时', operator: '蒋十七' },
          { process_id: 'P403', process_name: '硫化处理', equipment: ['硫化机EQ45', '修边机EQ46'], duration: '0.5小时', operator: '沈十八' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231130-001',
          planned_quantity: 100,
          actual_quantity: 100,
          start_date: '2023-11-20',
          end_date: '2023-11-30',
          status: '已完成'
        }
      },
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP005',
        order_detail: '橡胶垫生产订单-批次20231129',
        production_plan: '2023年11月橡胶件生产计划',
        production_line: 'PL-09',
        line_name: '橡胶制品线',
        processes: [
          { process_id: 'P501', process_name: '模压成型', equipment: ['平板硫化机EQ47', '模具EQ48'], duration: '0.3小时', operator: '韩十九' },
          { process_id: 'P502', process_name: '修边整理', equipment: ['修边机EQ49', '检验台EQ50'], duration: '0.2小时', operator: '杨二十' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231129-001',
          planned_quantity: 200,
          actual_quantity: 200,
          start_date: '2023-11-18',
          end_date: '2023-11-29',
          status: '已完成'
        }
      },
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP006',
        order_detail: '20目不锈钢网生产订单-批次20231127',
        production_plan: '2023年11月金属网生产计划',
        production_line: 'PL-10',
        line_name: '金属网生产线',
        processes: [
          { process_id: 'P601', process_name: '拉丝', equipment: ['拉丝机EQ51', '退火炉EQ52'], duration: '1小时', operator: '朱二十一' },
          { process_id: 'P602', process_name: '编织', equipment: ['编织机EQ53', '定型机EQ54'], duration: '1.5小时', operator: '秦二十二' },
          { process_id: 'P603', process_name: '裁剪包装', equipment: ['裁剪机EQ55', '包装机EQ56'], duration: '0.5小时', operator: '尤二十三' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231127-001',
          planned_quantity: 100,
          actual_quantity: 100,
          start_date: '2023-11-15',
          end_date: '2023-11-27',
          status: '已完成'
        }
      },
      
      // 原材料工厂生产信息
      {
        factory: '钢材供应商A',
        data_source: 'ERP系统+生产管理系统',
        order_id: 'ORD-RAW001',
        order_detail: 'SPCC钢板生产订单-批次20231120',
        production_plan: '2023年11月钢材生产计划',
        production_line: 'PL-11',
        line_name: '冷轧钢板生产线',
        processes: [
          { process_id: 'P701', process_name: '热轧处理', equipment: ['热轧机EQ61', '加热炉EQ62'], duration: '4小时', operator: '许二十四' },
          { process_id: 'P702', process_name: '冷轧精整', equipment: ['冷轧机EQ63', '平整机EQ64'], duration: '3小时', operator: '何二十五' },
          { process_id: 'P703', process_name: '酸洗钝化', equipment: ['酸洗槽EQ65', '钝化机EQ66'], duration: '2小时', operator: '吕二十六' },
          { process_id: 'P704', process_name: '检验包装', equipment: ['检验台EQ67', '包装机EQ68'], duration: '1小时', operator: '施二十七' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231120-001',
          planned_quantity: 5000,
          actual_quantity: 4980,
          start_date: '2023-11-10',
          end_date: '2023-11-20',
          status: '已完成'
        }
      },
      {
        factory: '金属材料厂B',
        data_source: 'MES系统+质量管理系统',
        order_id: 'ORD-RAW002',
        order_detail: '敷铝锌板生产订单-批次20231118',
        production_plan: '2023年11月金属板材生产计划',
        production_line: 'PL-12',
        line_name: '镀层板材生产线',
        processes: [
          { process_id: 'P801', process_name: '基板清洗', equipment: ['清洗机EQ71', '烘干机EQ72'], duration: '1小时', operator: '张二十八' },
          { process_id: 'P802', process_name: '热浸镀铝锌', equipment: ['镀槽EQ73', '冷却塔EQ74'], duration: '3小时', operator: '孔二十九' },
          { process_id: 'P803', process_name: '表面处理', equipment: ['钝化机EQ75', '涂油机EQ76'], duration: '1小时', operator: '曹三十' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231118-001',
          planned_quantity: 3000,
          actual_quantity: 3000,
          start_date: '2023-11-08',
          end_date: '2023-11-18',
          status: '已完成'
        }
      },
      {
        factory: '不锈钢厂C',
        data_source: 'ERP系统+生产执行系统',
        order_id: 'ORD-RAW003',
        order_detail: '304不锈钢生产订单-批次20231122',
        production_plan: '2023年11月不锈钢生产计划',
        production_line: 'PL-13',
        line_name: '不锈钢冶炼生产线',
        processes: [
          { process_id: 'P901', process_name: '原料配比', equipment: ['配料系统EQ81', '混料机EQ82'], duration: '2小时', operator: '严三十一' },
          { process_id: 'P902', process_name: '电弧炉冶炼', equipment: ['电弧炉EQ83', '精炼炉EQ84'], duration: '6小时', operator: '华三十二' },
          { process_id: 'P903', process_name: '连铸连轧', equipment: ['连铸机EQ85', '热连轧机EQ86'], duration: '4小时', operator: '金三十三' },
          { process_id: 'P904', process_name: '固溶处理', equipment: ['固溶炉EQ87', '水淬槽EQ88'], duration: '2小时', operator: '魏三十四' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231122-001',
          planned_quantity: 2000,
          actual_quantity: 1985,
          start_date: '2023-11-12',
          end_date: '2023-11-22',
          status: '已完成'
        }
      },
      {
        factory: '铜材供应商D',
        data_source: '生产管理系统+质量追溯系统',
        order_id: 'ORD-RAW004',
        order_detail: 'T2紫铜生产订单-批次20231115',
        production_plan: '2023年11月铜材生产计划',
        production_line: 'PL-14',
        line_name: '铜材加工生产线',
        processes: [
          { process_id: 'P1001', process_name: '电解精炼', equipment: ['电解槽EQ91', '阴极板EQ92'], duration: '8小时', operator: '陶三十五' },
          { process_id: 'P1002', process_name: '熔铸成型', equipment: ['熔炼炉EQ93', '连铸机EQ94'], duration: '4小时', operator: '姜三十六' },
          { process_id: 'P1003', process_name: '轧制加工', equipment: ['热轧机EQ95', '冷轧机EQ96'], duration: '3小时', operator: '戚三十七' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231115-001',
          planned_quantity: 1500,
          actual_quantity: 1492,
          start_date: '2023-11-05',
          end_date: '2023-11-15',
          status: '已完成'
        }
      },
      {
        factory: '塑料厂E',
        data_source: '注塑管理系统+ERP系统',
        order_id: 'ORD-RAW005',
        order_detail: '工程塑料生产订单-批次20231112',
        production_plan: '2023年11月塑料原料生产计划',
        production_line: 'PL-15',
        line_name: '工程塑料生产线',
        processes: [
          { process_id: 'P1101', process_name: '原料混合', equipment: ['高速混合机EQ101', '冷却混合机EQ102'], duration: '1小时', operator: '谢三十八' },
          { process_id: 'P1102', process_name: '挤出造粒', equipment: ['双螺杆挤出机EQ103', '切粒机EQ104'], duration: '2小时', operator: '邹三十九' },
          { process_id: 'P1103', process_name: '干燥包装', equipment: ['干燥机EQ105', '包装机EQ106'], duration: '1小时', operator: '喻四十' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231112-001',
          planned_quantity: 200,
          actual_quantity: 200,
          start_date: '2023-11-02',
          end_date: '2023-11-12',
          status: '已完成'
        }
      },
      {
        factory: '电子元件厂F',
        data_source: '精密制造系统+质量控制系统',
        order_id: 'ORD-RAW006',
        order_detail: '金属触点生产订单-批次20231110',
        production_plan: '2023年11月电子元件生产计划',
        production_line: 'PL-16',
        line_name: '精密触点生产线',
        processes: [
          { process_id: 'P1201', process_name: '冲压成型', equipment: ['精密冲床EQ111', '模具EQ112'], duration: '0.5小时', operator: '柏四十一' },
          { process_id: 'P1202', process_name: '电镀处理', equipment: ['电镀槽EQ113', '清洗机EQ114'], duration: '0.3小时', operator: '水四十二' },
          { process_id: 'P1203', process_name: '质量检测', equipment: ['显微镜EQ115', '测试仪EQ116'], duration: '0.2小时', operator: '窦四十三' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231110-001',
          planned_quantity: 50,
          actual_quantity: 50,
          start_date: '2023-11-05',
          end_date: '2023-11-10',
          status: '已完成'
        }
      },
      {
        factory: '橡胶原料厂G',
        data_source: '橡胶生产系统+ERP系统',
        order_id: 'ORD-RAW007',
        order_detail: 'EPDM橡胶生产订单-批次20231108',
        production_plan: '2023年11月橡胶原料生产计划',
        production_line: 'PL-17',
        line_name: '合成橡胶生产线',
        processes: [
          { process_id: 'P1301', process_name: '聚合反应', equipment: ['反应釜EQ121', '催化剂系统EQ122'], duration: '6小时', operator: '章四十四' },
          { process_id: 'P1302', process_name: '脱水干燥', equipment: ['脱水机EQ123', '干燥塔EQ124'], duration: '2小时', operator: '云四十五' },
          { process_id: 'P1303', process_name: '造粒包装', equipment: ['造粒机EQ125', '自动包装机EQ126'], duration: '1小时', operator: '苏四十六' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231108-001',
          planned_quantity: 500,
          actual_quantity: 495,
          start_date: '2023-11-01',
          end_date: '2023-11-08',
          status: '已完成'
        }
      },
      {
        factory: '橡胶原料厂H',
        data_source: '天然橡胶加工系统',
        order_id: 'ORD-RAW008',
        order_detail: '天然橡胶生产订单-批次20231105',
        production_plan: '2023年11月天然橡胶生产计划',
        production_line: 'PL-18',
        line_name: '天然橡胶加工线',
        processes: [
          { process_id: 'P1401', process_name: '胶乳采集', equipment: ['采集设备EQ131', '储罐EQ132'], duration: '2小时', operator: '潘四十七' },
          { process_id: 'P1402', process_name: '凝固处理', equipment: ['凝固槽EQ133', '压片机EQ134'], duration: '3小时', operator: '葛四十八' },
          { process_id: 'P1403', process_name: '干燥打包', equipment: ['干燥房EQ135', '打包机EQ136'], duration: '2小时', operator: '奚四十九' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231105-001',
          planned_quantity: 100,
          actual_quantity: 100,
          start_date: '2023-10-30',
          end_date: '2023-11-05',
          status: '已完成'
        }
      },
      {
        factory: '金属丝网厂I',
        data_source: '金属加工系统+质量追溯系统',
        order_id: 'ORD-RAW009',
        order_detail: '不锈钢丝生产订单-批次20231103',
        production_plan: '2023年11月金属丝生产计划',
        production_line: 'PL-19',
        line_name: '金属丝拉拔生产线',
        processes: [
          { process_id: 'P1501', process_name: '原料准备', equipment: ['退火炉EQ141', '酸洗槽EQ142'], duration: '2小时', operator: '范五十' },
          { process_id: 'P1502', process_name: '多道拉拔', equipment: ['拉丝机EQ143', '润滑系统EQ144'], duration: '4小时', operator: '彭五十一' },
          { process_id: 'P1503', process_name: '热处理', equipment: ['热处理炉EQ145', '冷却系统EQ146'], duration: '1小时', operator: '郎五十二' },
          { process_id: 'P1504', process_name: '检验包装', equipment: ['检验台EQ147', '绕线机EQ148'], duration: '0.5小时', operator: '鲁五十三' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231103-001',
          planned_quantity: 300,
          actual_quantity: 300,
          start_date: '2023-10-28',
          end_date: '2023-11-03',
          status: '已完成'
        }
      }
    ]
  },
  L4: {
    emission_activities: [
      { factory: '总厂', part_id: 'PROD001', process: '组装', energy_input: { electricity: '120kWh/台', compressed_air: '5m³/台' }, emission_output: 'CO₂ 74.76kg/台' },
      { factory: '结构厂', part_id: 'P01', process: '焊接+喷涂', energy_input: { electricity: '80kWh/套', natural_gas: '0.5m³/套' }, emission_output: 'CO₂ 50.96kg/套' }
    ]
  },
  L5: {
    inventory_data: [
      { factory: '总厂', part_id: 'PROD001', data_source: 'MES系统', energy_consumption: { electricity: '120kWh/台' }, emission_factor: '电力0.623kgCO₂eq/kWh' },
      { factory: '结构厂', part_id: 'P01', data_source: 'ERP系统+能源账单', energy_consumption: { electricity: '80kWh/套', natural_gas: '0.5m³/套' }, emission_factor: '电力0.623kgCO₂eq/kWh，天然气2.24kgCO₂eq/m³' }
    ]
  },
  L6: {
    total_carbon_footprint: '86.45',
    breakdown: [
      { part_id: 'P01', part_name: '外购开关柜结构件', contribution: '2.12kg（2.5%）' },
      { part_id: 'P02', part_name: '外购铜排组件', contribution: '3.22kg（3.7%）' },
      { part_id: 'P03', part_name: '外购行程开关', contribution: '2.12kg（2.5%）' },
      { part_id: 'P04', part_name: '外购密封条', contribution: '73.66kg（85.2%）' },
      { part_id: 'P05', part_name: '外购橡胶垫', contribution: '2.12kg（2.5%）' },
      { part_id: 'P06', part_name: '外购20目不锈钢网', contribution: '3.21kg（3.7%）' }
    ],
    standard: 'ISO 14067:2018',
    validity: '2023-12至2024-12'
  }
}

// 供应商列表数据
export const supplierList = [
  {
    id: 1,
    name: "结构厂",
    creditCode: "91330000MA2C3XTC23",
    contact: "张伟",
    email: "154324212@qq.com",
    phone: "16575424562",
    type: "sub",
    registerTime: "2025-07-29 14:48:05",
    products: "开关柜结构件、铜排组件"
  },
  {
    id: 2,
    name: "开关厂",
    creditCode: "91330000MA2C3XTD02", 
    contact: "刘莉",
    email: "13800138000@qq.com",
    phone: "13800138000",
    type: "sub",
    registerTime: "2025-07-29 14:48:05",
    products: "开关柜结构件、行程开关"
  },
  {
    id: 3,
    name: "喷涂厂",
    creditCode: "91330000MA2C3XTD01",
    contact: "张明", 
    email: "13800138002@qq.com",
    phone: "13800138002",
    type: "sub",
    registerTime: "2025-07-29 14:48:05",
    products: "表面处理、防腐涂层"
  },
  {
    id: 4,
    name: "不设定具体来源",
    creditCode: "1234",
    contact: "123",
    email: "1380123999@11.com",
    phone: "13801320999",
    type: "external",
    registerTime: "2025-07-30 15:04:58",
    products: "密封条、橡胶垫、20目不锈钢网等"
  }
]

// 权限相关数据
export const rolePermissions = {
  consumer: ['L1', 'L6'],
  supplier: ['L1', 'L2', 'L6'],
  producer: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'],
  auditor: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6']
}

export const permissionMessages = {
  consumer: {
    title: '消费者权限提示',
    type: 'info',
    message: '您当前以消费者身份查看，仅显示公开的碳足迹信息。如需查看详细数据，请联系相关企业。'
  },
  supplier: {
    title: '供应商权限提示',
    type: 'warning',
    message: '您当前以供应商身份查看，可查看产品结构、您参与的供应链上下游信息及碳足迹结果。部分敏感数据受权限限制，请联系相关企业'
  },
  producer: {
    title: '生产商权限提示',
    type: 'warning',
    message: '您当前以生产商身份查看，可查看产品结构、您参与的供应链上下游信息及碳足迹结果。部分敏感数据受权限限制，请联系相关企业'
  },
  auditor: {
    title: '审计机构权限提示',
    type: 'success',
    message: '您当前以审计机构身份查看，拥有最高权限，可查看所有数据的完整细节用于审计验证。'
  }
}

// 模拟API请求函数
export const fetchTraceData = async () => {
  // 模拟网络延迟
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        carbonData,
        bomData,
        layerData,
        supplierList,
        rolePermissions,
        permissionMessages
      })
    }, 300)
  })
}

// 导出所有数据
export default {
  carbonData,
  bomData,
  layerData,
  supplierList,
  rolePermissions,
  permissionMessages,
  fetchTraceData
}