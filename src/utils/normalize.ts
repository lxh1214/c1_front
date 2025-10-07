// utils/normalize.ts
type CarbonAPI = {
  method: string
  items: Array<{
    sampleId: number
    processCarbon: number
    totalCarbonFootprint: number
    sourceData?: Record<string, any>
  }>
  params?: Record<string, any>
  totalsByType?: Record<string, number>
}

type Group = {
  sampleId: number
  total_carbon: number
  process_carbon: number
  generated_at?: string
  source?: Record<string, any>
  // 供能耗图表使用（可选回填）
  paint_e_tot_kwh?: number
  paint_w_tot_m3?: number
  paint_g_tot_m3?: number
}

type Mapper = (data: CarbonAPI) => { groups: Group[] }

/** —— 通用基础映射（所有方法共享） —— */
const baseMap = (items: CarbonAPI["items"]) =>
  items.map<Group>(it => ({
    sampleId: it.sampleId,
    total_carbon: it.totalCarbonFootprint ?? 0,
    process_carbon: it.processCarbon ?? 0,
    generated_at: it.sourceData?.generatedAt,
    source: it.sourceData ?? {}
  }))

/** —— 方法适配器合集：按 method 字符串挑选 —— */
const mappers: Record<string, Mapper> = {
  /** 订单+时长法 */
  ordersAndDuration: (data) => {
    const groups = baseMap(data.items).map(g => ({
      ...g,
      // 前端图表需要的统一字段名：
      source: {
        ...g.source,
        productOrders: g.source?.ordersA ?? 0,           // 如需总订单可改为 (ordersA + ordersB)
        productProcessingTime: g.source?.timeAH ?? 0
      }
    }))
    return { groups }
  },

  /** 单位面积法 */
  area: (data) => {
    const groups = baseMap(data.items).map(g => {
      const ele = g.source?.electricityPerArea ?? 0
      const wat = g.source?.waterPerArea ?? 0
      const gas = g.source?.gasPerArea ?? 0
      return {
        ...g,
        // 供第三行能耗趋势使用（你现有图表读的是这三个顶层字段）
        paint_e_tot_kwh: ele,
        paint_w_tot_m3:  wat,
        paint_g_tot_m3:  gas
      }
    })
    return { groups }
  }
}

/** —— 兜底映射：未知方法也能工作（只画总碳曲线） —— */
const fallback: Mapper = (data) => ({ groups: baseMap(data.items) })

/** —— 对外暴露的统一归一化函数 —— */
export function normalizeToGroups(apiData: CarbonAPI) {
  const map = mappers[apiData.method] ?? fallback
  return map(apiData)
}

