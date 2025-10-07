<template>
  <div class="dynamic-analysis-container">
    <div class="header">
      <button class="back-button" @click="handleBack">返回项目分析</button>
      <span class="title">碳排放动态性分析</span>
      <div class="header-buttons"></div>
    </div>

    <div class="controls">
      <el-form :inline="true" class="search-form">
        <!-- 新增：截止日期选择 -->
        <el-form-item label="截止日期">
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="选择截止日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            @change="handleEndDateChange"
            style="width: 220px"
          />
        </el-form-item>

        <!-- ：一键清空为"全部历史" -->
        <el-form-item>
          <el-button @click="clearEndDate" :loading="loading">清空日期</el-button>
        </el-form-item>

        <!-- 生成动态分布按钮 -->
        <el-form-item>
          <el-button type="primary" @click="openSimDialog"> 生成动态分布 </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 碳排放数据可视化图表 -->
    <div class="data-visualization" v-if="analysisResult && analysisResult.groups">
      <!-- 第一行：产品碳足迹监控 -->
      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="24">
          <el-card class="chart-card">
            <template #header>
              <span>产品碳足迹监控</span>
            </template>
            <div ref="carbonFootprintChart" class="chart-container-large"></div>
          </el-card>
        </el-col>
      </el-row>

      <!--根据source数据动态显示趋势图 -->
      <el-row :gutter="20" style="margin-bottom: 20px" v-if="shouldShowSourceCharts">
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <span>订单量趋势</span>
            </template>
            <div ref="ordersChart" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card class="chart-card">
            <template #header>
              <span>加工时间趋势</span>
            </template>
            <div ref="timeChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 三个能耗趋势 -->
      <el-row :gutter="20" v-if="shouldShowEnergyCharts">
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <span>喷涂总电量趋势</span>
            </template>
            <div ref="electricityChart" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <span>喷涂总水量趋势</span>
            </template>
            <div ref="waterChart" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="chart-card">
            <template #header>
              <span>喷涂总气量趋势</span>
            </template>
            <div ref="gasChart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 动态分布结果 Dialog -->
    <el-dialog
      v-model="simDialogVisible"
      width="90%"
      top="5vh"
      :close-on-click-modal="false"
      title="动态分布结果"
      @closed="onDialogClosed"
    >
      <div class="sim-controls">
        <el-date-picker
          v-model="dialogEndDate"
          type="date"
          placeholder="选择截止日期（可留空=全部历史）"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 260px"
        />
        <el-button type="primary" :loading="loading" @click="startSimulate"> 开始核算 </el-button>
      </div>

      <el-row :gutter="16" style="margin-top: 8px">
        <el-col :span="24">
          <el-card shadow="never">
            <template #header>
              <span>碳足迹分布</span>
            </template>
            <div ref="carbonChartRef" class="chart-lg"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="16" style="margin-top: 8px">
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <span>订单量概率</span>
            </template>
            <div ref="ordersChartRef" class="chart-sm"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <span>加工时长密度</span>
            </template>
            <div ref="timeChartRef" class="chart-sm"></div>
          </el-card>
        </el-col>
      </el-row>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, computed, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import axios from "axios";
import * as echarts from "echarts";
import { normalizeToGroups } from "@/utils/normalize";

// 通用排序函数：按时间升序排列
const sortGroupsByDateAsc = (groups: any[]) => {
  return [...groups].sort((a, b) => {
    const t1 = new Date(a.generated_at || a.generatedAt).getTime();
    const t2 = new Date(b.generated_at || b.generatedAt).getTime();
    return t1 - t2;
  });
};

const route = useRoute();
const router = useRouter();
const projectId = route.params.projectId as string;
const processId = route.query.processId as string;

// 响应式数据
const loading = ref(false);
const analysisResult = ref<any>(null);
const searchForm = ref({
  endDate: ""
});

// 图表引用（旧版）
const carbonFootprintChart = ref<HTMLElement>();
const ordersChart = ref<HTMLElement>();
const timeChart = ref<HTMLElement>();
const electricityChart = ref<HTMLElement>();
const waterChart = ref<HTMLElement>();
const gasChart = ref<HTMLElement>();

// 动态分布 Dialog 相关状态
const simDialogVisible = ref(false);
const dialogEndDate = ref<string>("");
const carbonChartRef = ref<HTMLElement>();
const ordersChartRef = ref<HTMLElement>();
const timeChartRef = ref<HTMLElement>();

// 图表实例缓存
const chartInstances = new Map<HTMLElement, any>();

// 统一的图表初始化函数（带实例复用/销毁）
const getOrCreateChart = (element: HTMLElement | undefined) => {
  if (!element) return null;

  // 如果已有实例，先销毁
  if (chartInstances.has(element)) {
    const oldInstance = chartInstances.get(element);
    oldInstance.dispose();
    chartInstances.delete(element);
  }

  // 创建新实例
  const chart = echarts.init(element);
  chartInstances.set(element, chart);
  return chart;
};

// 释放指定元素上的图表实例
const disposeChart = (el?: HTMLElement) => {
  if (!el) return;
  const inst = chartInstances.get(el);
  if (inst) {
    inst.dispose();
    chartInstances.delete(el);
  }
};

// 初始化
onMounted(async () => {
  try {
    await fetchAllData(); // 里面会读 localStorage 并调用后端
  } catch (e: any) {
    console.error(e);
    ElMessage.error(e.message || "初始化失败");
  }
});

// 从本地缓存读取最近一次的分配方法与参数
const getAllocParamsFromLocal = () => {
  const cacheKey = `dynamicAllocation_${projectId}_${processId}`;
  const cached = localStorage.getItem(cacheKey);
  if (!cached) {
    throw new Error('未找到参数配置，请先在"动态分配设置"里保存一次分配方法与参数');
  }
  return JSON.parse(cached);
};

// 打开动态分布 Dialog
const openSimDialog = () => {
  simDialogVisible.value = true;
  dialogEndDate.value = ""; // 重置日期
  // 打开后自适应一次，避免初次渲染尺寸不正确
  nextTick(() => {
    [carbonChartRef.value, ordersChartRef.value, timeChartRef.value].forEach(el => {
      const inst = el ? chartInstances.get(el as HTMLElement) : null;
      if (inst) inst.resize();
    });
  });
};

// Dialog 关闭时释放实例
const onDialogClosed = () => {
  disposeChart(carbonChartRef.value as any);
  disposeChart(ordersChartRef.value as any);
  disposeChart(timeChartRef.value as any);
};

// 窗口尺寸变化时统一自适配
const onResize = () => {
  chartInstances.forEach(inst => {
    if (inst && typeof inst.resize === "function") inst.resize();
  });
};

onMounted(() => {
  window.addEventListener("resize", onResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", onResize);
  // 卸载前统一释放所有图表实例
  chartInstances.forEach(inst => {
    if (inst && typeof inst.dispose === "function") inst.dispose();
  });
  chartInstances.clear();
});

// 点击"开始核算"
const startSimulate = async () => {
  loading.value = true;
  try {
    const allocParams = getAllocParamsFromLocal();
    const body = {
      projectId,
      processId,
      endDate: dialogEndDate.value || "", // 可空=全部历史
      nSamples: 5000,
      allocParams
    };
    console.log("动态分布请求参数", body);
    const res = await axios.post(`${import.meta.env.VITE_BASE_URL}/api/carbon/simulate`, body);
    console.log("动态分布结果", res.data);

    if (res.data.code === 200) {
      const data = res.data.data;

      // 画图
      await nextTick();
      drawCarbonChartDialog(data?.carbon);
      drawOrdersChartDialog(data?.sampler?.orderPDF);
      drawTimeChartDialog(data?.sampler?.timePDF);

      ElMessage.success("动态分布已生成");
    } else {
      ElMessage.error(res.data.msg || "核算失败");
    }
  } catch (e: any) {
    console.error(e);
    ElMessage.error(e.message || "核算失败");
  } finally {
    loading.value = false;
  }
};

// 获取全部数据
const fetchAllData = async () => {
  loading.value = true;
  try {
    const params = getAllocParamsFromLocal(); // 本地读
    const requestData = {
      projectId, // 后端必需
      processId, // 后端必需
      ...params, // 分配方法与参数（来自本地）
      endDate: "" // 全部历史
    };

    const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/api/carbon/processDynamicAllocation`, requestData);
    console.log("获取全部数据", response.data);
    if (response.data.code === 200) {
      const raw = response.data.data; // 后端 CarbonEmissionResult
      analysisResult.value = normalizeToGroups(raw);
      ElMessage.success("获取分析数据成功");
      await nextTick();
      initCharts();
    } else {
      ElMessage.error(response.data.msg || "获取数据失败");
    }
  } catch (error) {
    console.error("获取数据失败:", error);
    ElMessage.error("获取数据失败");
  } finally {
    loading.value = false;
  }
};

// 根据截止日期获取数据
const fetchDataUpToDate = async () => {
  if (!searchForm.value.endDate) {
    ElMessage.warning("请选择截止日期");
    return;
  }

  loading.value = true;
  try {
    const params = getAllocParamsFromLocal(); // 本地读
    const requestData = {
      projectId,
      processId,
      ...params,
      endDate: searchForm.value.endDate
    };
    console.log("获取截止日期数据请求参数", requestData);
    const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/api/carbon/processDynamicAllocation`, requestData);
    console.log("获取截止日期数据", response.data);
    if (response.data.code === 200) {
      const raw = response.data.data;
      analysisResult.value = normalizeToGroups(raw);
      ElMessage.success("已获取截至所选日期的数据");
      await nextTick();
      initCharts();
    } else {
      ElMessage.error(response.data.msg || "获取数据失败");
    }
  } catch (error) {
    console.error("获取数据失败:", error);
    ElMessage.error("获取数据失败");
  } finally {
    loading.value = false;
  }
};

// 截止日期变化处理
const handleEndDateChange = (date: string) => {
  if (date) {
    fetchDataUpToDate();
  }
};

// 新增：清空日期=取全部历史（复用原来的 fetchAllData）
const clearEndDate = async () => {
  searchForm.value.endDate = "";
  await fetchAllData(); // 这里沿用你现有的"读取全部历史"的实现
};

// 返回项目分析页面
const handleBack = () => {
  router.push("/project/index");
};

// 判断是否显示source相关的图表
const shouldShowSourceCharts = computed(() => {
  if (!analysisResult.value?.groups?.length) {
    console.log("没有groups数据");
    return false;
  }
  const firstGroup = analysisResult.value.groups[0];
  console.log("第一个group的source:", firstGroup?.source);
  const hasProductOrders = firstGroup?.source?.productOrders !== undefined;
  const hasProcessingTime = firstGroup?.source?.productProcessingTime !== undefined;
  console.log("hasProductOrders:", hasProductOrders, "hasProcessingTime:", hasProcessingTime);
  return hasProductOrders && hasProcessingTime;
});

// 判断是否显示能耗图表
const shouldShowEnergyCharts = computed(() => {
  if (!analysisResult.value?.groups?.length) return true;
  const firstGroup = analysisResult.value.groups[0];
  return !(firstGroup?.source?.productOrders !== undefined && firstGroup?.source?.productProcessingTime !== undefined);
});

// 初始化图表
const initCharts = () => {
  if (!analysisResult.value?.groups?.length) return;

  // 产品碳足迹监控（显示最新的100条数据）
  initCarbonFootprintChart();

  // 根据source数据动态显示趋势图
  const firstGroup = analysisResult.value.groups[0];
  if (firstGroup?.source?.productOrders !== undefined && firstGroup?.source?.productProcessingTime !== undefined) {
    // 如果有productOrders和productProcessingTime，条形图下面显示两个均分的趋势图
    initOrdersChart();
    initTimeChart();
  } else {
    // 否则显示原有的能耗趋势图
    initElectricityChart();
    initWaterChart();
    initGasChart();
  }
};

// 产品碳足迹监控图表
const initCarbonFootprintChart = () => {
  const chart = getOrCreateChart(carbonFootprintChart.value);
  if (!chart) return;
  // 确保时间升序，取最新的100条数据
  const groups = sortGroupsByDateAsc(analysisResult.value?.groups || []).slice(-100);
  const xData = groups.map((item: any) => item.generated_at || "未知日期");
  const totalData = groups.map((item: any) => Number(item.total_carbon || 0));

  // 动态计算 min 和 max
  const minVal = Math.min(...totalData);
  const maxVal = Math.max(...totalData);

  // 给 yAxis 设置范围
  const yMin = Math.floor(minVal - 1);
  const yMax = Math.ceil(maxVal + 1);

  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: {
        color: "#fff"
      },
      formatter: (params: any) => {
        let result = `<div style="padding: 10px;">
          <div style="font-weight: bold; margin-bottom: 8px;">${params[0].name}</div>`;
        params.forEach((param: any) => {
          result += `<div style="margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; background: ${
              param.color
            }; margin-right: 8px; border-radius: 2px;"></span>
            ${param.seriesName}: ${Number(param.value).toFixed(2)} kgCO₂eq
          </div>`;
        });
        result += `</div>`;
        return result;
      }
    },
    grid: {
      top: "10%",
      left: "3%",
      right: "4%",
      bottom: "8%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12,
        interval: Math.ceil(xData.length / 10) - 1, // 动态调整标签间隔
        rotate: 45 // 斜向显示
      }
    },
    yAxis: {
      type: "value",
      min: yMin,
      max: yMax,
      name: "kgCO₂eq",
      nameTextStyle: {
        color: "#606266"
      },
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: "#f0f0f0",
          type: "dashed"
        }
      }
    },
    series: [
      {
        name: "总碳排放",
        type: "bar",
        data: totalData,
        itemStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "#409eff" },
              { offset: 1, color: "#67c23a" }
            ]
          },
          borderRadius: [4, 4, 0, 0]
        },
        barWidth: "60%"
      }
    ]
  });
};

// 订单量趋势图表
const initOrdersChart = () => {
  const chart = getOrCreateChart(ordersChart.value);
  if (!chart) return;
  // 确保时间升序，取最新的100条数据
  const groups = sortGroupsByDateAsc(analysisResult.value?.groups || []).slice(-100);
  const xData = groups.map((item: any) => item.generated_at || "未知日期");
  const ordersData = groups.map((item: any) => Number(item.source?.productOrders || 0));

  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: {
        color: "#fff"
      },
      formatter: (params: any) => {
        const param = params[0];
        return `<div style="padding: 10px;">
          <div style="font-weight: bold; margin-bottom: 8px;">${param.name}</div>
          <div style="margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; background: ${
              param.color
            }; margin-right: 8px; border-radius: 2px;"></span>
            订单量: ${Number(param.value).toFixed(0)} 个
          </div>
        </div>`;
      }
    },
    grid: {
      top: "10%",
      left: "3%",
      right: "4%",
      bottom: "8%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12,
        interval: Math.ceil(xData.length / 10) - 1,
        rotate: 45 // 斜向显示
      }
    },
    yAxis: {
      type: "value",
      name: "订单量",
      nameTextStyle: {
        color: "#606266"
      },
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: "#f0f0f0",
          type: "dashed"
        }
      }
    },
    series: [
      {
        name: "订单量",
        type: "line",
        data: ordersData,
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#409eff"
        },
        itemStyle: {
          color: "#409eff"
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(64, 158, 255, 0.3)" },
              { offset: 1, color: "rgba(64, 158, 255, 0.05)" }
            ]
          }
        }
      }
    ]
  });
};

// 时间趋势图表
const initTimeChart = () => {
  const chart = getOrCreateChart(timeChart.value);
  if (!chart) return;
  // 确保时间升序，取最新的100条数据
  const groups = sortGroupsByDateAsc(analysisResult.value?.groups || []).slice(-100);
  const xData = groups.map((item: any) => item.generated_at || "未知日期");
  const timeData = groups.map((item: any) => Number(item.source?.productProcessingTime || 0));

  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: {
        color: "#fff"
      },
      formatter: (params: any) => {
        const param = params[0];
        return `<div style="padding: 10px;">
          <div style="font-weight: bold; margin-bottom: 8px;">${param.name}</div>
          <div style="margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; background: ${
              param.color
            }; margin-right: 8px; border-radius: 2px;"></span>
            时间: ${Number(param.value).toFixed(2)} 小时
          </div>
        </div>`;
      }
    },
    grid: {
      top: "10%",
      left: "3%",
      right: "4%",
      bottom: "8%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12,
        interval: Math.ceil(xData.length / 10) - 1,
        rotate: 45 // 斜向显示
      }
    },
    yAxis: {
      type: "value",
      name: "时间(小时)",
      nameTextStyle: {
        color: "#606266"
      },
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: "#f0f0f0",
          type: "dashed"
        }
      }
    },
    series: [
      {
        name: "时间",
        type: "line",
        data: timeData,
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#67c23a"
        },
        itemStyle: {
          color: "#67c23a"
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(103, 194, 58, 0.3)" },
              { offset: 1, color: "rgba(103, 194, 58, 0.05)" }
            ]
          }
        }
      }
    ]
  });
};

// 电量趋势图表
const initElectricityChart = () => {
  const chart = getOrCreateChart(electricityChart.value);
  if (!chart) return;
  // 确保时间升序，取最新的50条数据
  const groups = sortGroupsByDateAsc(analysisResult.value?.groups || []).slice(-50);
  const xData = groups.map((item: any) => item.generated_at || "未知日期");
  const electricityData = groups.map((item: any) => Number(item.paint_e_tot_kwh || 0));

  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: {
        color: "#fff"
      },
      formatter: (params: any) => {
        const param = params[0];
        return `<div style="padding: 10px;">
          <div style="font-weight: bold; margin-bottom: 8px;">${param.name}</div>
          <div style="margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; background: ${
              param.color
            }; margin-right: 8px; border-radius: 2px;"></span>
            电量: ${Number(param.value).toFixed(2)} kWh
          </div>
        </div>`;
      }
    },
    grid: {
      top: "10%",
      left: "3%",
      right: "4%",
      bottom: "8%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12,
        interval: Math.ceil(xData.length / 10) - 1,
        rotate: 45 // 斜向显示
      }
    },
    yAxis: {
      type: "value",
      name: "电量(kWh)",
      nameTextStyle: {
        color: "#606266"
      },
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: "#f0f0f0",
          type: "dashed"
        }
      }
    },
    series: [
      {
        name: "电量",
        type: "line",
        data: electricityData,
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#e6a23c"
        },
        itemStyle: {
          color: "#e6a23c"
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(230, 162, 60, 0.3)" },
              { offset: 1, color: "rgba(230, 162, 60, 0.05)" }
            ]
          }
        }
      }
    ]
  });
};

// 水量趋势图表
const initWaterChart = () => {
  const chart = getOrCreateChart(waterChart.value);
  if (!chart) return;
  // 确保时间升序，取最新的50条数据
  const groups = sortGroupsByDateAsc(analysisResult.value?.groups || []).slice(-50);
  const xData = groups.map((item: any) => item.generated_at || "未知日期");
  const waterData = groups.map((item: any) => Number(item.paint_w_tot_m3 || 0));

  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: {
        color: "#fff"
      },
      formatter: (params: any) => {
        const param = params[0];
        return `<div style="padding: 10px;">
          <div style="font-weight: bold; margin-bottom: 8px;">${param.name}</div>
          <div style="margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; background: ${
              param.color
            }; margin-right: 8px; border-radius: 2px;"></span>
            水量: ${Number(param.value).toFixed(4)} m³
          </div>
        </div>`;
      }
    },
    grid: {
      top: "10%",
      left: "3%",
      right: "4%",
      bottom: "8%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12,
        interval: Math.ceil(xData.length / 10) - 1,
        rotate: 45 // 斜向显示
      }
    },
    yAxis: {
      type: "value",
      name: "水量(m³)",
      nameTextStyle: {
        color: "#606266"
      },
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: "#f0f0f0",
          type: "dashed"
        }
      }
    },
    series: [
      {
        name: "水量",
        type: "line",
        data: waterData,
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#409eff"
        },
        itemStyle: {
          color: "#409eff"
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(64, 158, 255, 0.3)" },
              { offset: 1, color: "rgba(64, 158, 255, 0.05)" }
            ]
          }
        }
      }
    ]
  });
};

// 气量趋势图表
const initGasChart = () => {
  const chart = getOrCreateChart(gasChart.value);
  if (!chart) return;
  // 确保时间升序，取最新的50条数据
  const groups = sortGroupsByDateAsc(analysisResult.value?.groups || []).slice(-50);
  const xData = groups.map((item: any) => item.generated_at || "未知日期");
  const gasData = groups.map((item: any) => Number(item.paint_g_tot_m3 || 0));

  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: {
        color: "#fff"
      },
      formatter: (params: any) => {
        const param = params[0];
        return `<div style="padding: 10px;">
          <div style="font-weight: bold; margin-bottom: 8px;">${param.name}</div>
          <div style="margin: 4px 0;">
            <span style="display: inline-block; width: 10px; height: 10px; background: ${
              param.color
            }; margin-right: 8px; border-radius: 2px;"></span>
            气量: ${Number(param.value).toFixed(4)} m³
          </div>
        </div>`;
      }
    },
    grid: {
      top: "10%",
      left: "3%",
      right: "4%",
      bottom: "8%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12,
        interval: Math.ceil(xData.length / 10) - 1,
        rotate: 45 // 斜向显示
      }
    },
    yAxis: {
      type: "value",
      name: "气量(m³)",
      nameTextStyle: {
        color: "#606266"
      },
      axisLine: {
        lineStyle: {
          color: "#e0e6ed"
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: "#f0f0f0",
          type: "dashed"
        }
      }
    },
    series: [
      {
        name: "气量",
        type: "line",
        data: gasData,
        smooth: true,
        lineStyle: {
          width: 3,
          color: "#f56c6c"
        },
        itemStyle: {
          color: "#f56c6c"
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(245, 108, 108, 0.3)" },
              { offset: 1, color: "rgba(245, 108, 108, 0.05)" }
            ]
          }
        }
      }
    ]
  });
};

// ==================== Dialog 画图函数 ====================

// 碳足迹分布图（直方图 + KDE + 正态）
const drawCarbonChartDialog = (carbon: any) => {
  const chart = getOrCreateChart(carbonChartRef.value as any);
  if (!chart || !carbon) return;

  const histSeries = {
    name: "Histogram",
    type: "bar",
    barWidth: "95%",
    itemStyle: {
      color: {
        type: "linear",
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: "#409eff" },
          { offset: 1, color: "#67c23a" }
        ]
      }
    },
    data: (carbon.histogram || []).map((p: any) => [p.x, p.y])
  };

  const kdeSeries = {
    name: "KDE",
    type: "line",
    smooth: true,
    lineStyle: {
      width: 3,
      color: "#e6a23c"
    },
    data: (carbon.kde || []).map((p: any) => [p.x, p.y])
  };

  const normalSeries = {
    name: "Normal",
    type: "line",
    smooth: true,
    lineStyle: {
      width: 2,
      type: "dashed",
      color: "#909399"
    },
    data: (carbon.normal || []).map((p: any) => [p.x, p.y])
  };

  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: { color: "#fff" }
    },
    legend: {
      data: ["Histogram", "KDE", "Normal"],
      top: 10
    },
    grid: { left: 60, right: 40, top: 50, bottom: 50 },
    xAxis: {
      type: "value",
      name: "碳足迹 (kgCO₂eq)",
      nameLocation: "middle",
      nameGap: 30
    },
    yAxis: {
      type: "value",
      name: "密度",
      nameLocation: "middle",
      nameGap: 40
    },
    series: [histSeries, kdeSeries, normalSeries]
  });
};

// 订单量概率图（Poisson 拟合）
const drawOrdersChartDialog = (pdf: any[]) => {
  const chart = getOrCreateChart(ordersChartRef.value as any);
  if (!chart) return;
  if (!pdf || !pdf.length) {
    chart.clear();
    return;
  }
  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: { color: "#fff" }
    },
    grid: { left: 50, right: 30, top: 30, bottom: 50 },
    xAxis: {
      type: "category",
      name: "订单数",
      nameLocation: "middle",
      nameGap: 30,
      data: pdf.map(p => p.x)
    },
    yAxis: {
      type: "value",
      name: "概率",
      nameLocation: "middle",
      nameGap: 40
    },
    series: [
      {
        type: "bar",
        name: "P(n)",
        itemStyle: {
          color: "#409eff"
        },
        data: pdf.map(p => p.y)
      }
    ]
  });
};

// 加工时长密度图（Gamma 拟合）
const drawTimeChartDialog = (pdf: any[]) => {
  const chart = getOrCreateChart(timeChartRef.value as any);
  if (!chart) return;
  if (!pdf || !pdf.length) {
    chart.clear();
    return;
  }
  chart.setOption({
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: { color: "#fff" }
    },
    grid: { left: 50, right: 30, top: 30, bottom: 50 },
    xAxis: {
      type: "value",
      name: "加工时长 (小时)",
      nameLocation: "middle",
      nameGap: 30
    },
    yAxis: {
      type: "value",
      name: "密度",
      nameLocation: "middle",
      nameGap: 40
    },
    series: [
      {
        type: "line",
        smooth: true,
        name: "f(t)",
        lineStyle: {
          width: 3,
          color: "#67c23a"
        },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(103, 194, 58, 0.3)" },
              { offset: 1, color: "rgba(103, 194, 58, 0.05)" }
            ]
          }
        },
        data: pdf.map(p => [p.x, p.y])
      }
    ]
  });
};
</script>

<style scoped>
.dynamic-analysis-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-x: hidden;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  margin: 0 20px 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #dddddd;
  border-radius: 8px;
}
.header-buttons {
  display: flex;
  gap: 10px;
  margin-left: auto;
}
.back-button {
  padding: 8px 12px;
  margin-right: 20px;
  font-size: 14px;
  color: white;
  cursor: pointer;
  background-color: #009688;
  border: none;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}
.back-button:hover {
  background-color: #007d6a;
}
.title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}
.controls {
  margin: 0 20px 20px;
}
.search-form {
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgb(0 0 0 / 10%);
}
.data-visualization {
  flex: unset;
  width: calc(100% - 40px);
  margin: 0 20px 20px;
  overflow: unset;
}

/* 修正 Element Plus 默认 gutter 导致的溢出 */
:deep(.el-row) {
  margin-right: -10px !important;
  margin-left: -10px !important; /* 保持 gutter 的计算 */
}
:deep(.el-col) {
  padding-right: 10px !important;
  padding-left: 10px !important;
}
.chart-card {
  width: 100%; /* 关键：卡片填满列宽 */
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: #303133;
}
.legend-info {
  display: flex;
  gap: 20px;
}
.legend-item {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #606266;
}
.legend-color {
  width: 12px;
  height: 12px;
  margin-right: 6px;
  border-radius: 2px;
}
.legend-color.total {
  background: #409eff;
}
.legend-color.punching {
  background: #67c23a;
}
.legend-color.painting {
  background: #e6a23c;
}
.data-info {
  font-size: 12px;
  font-weight: normal;
  color: #909399;
}
.chart-container {
  width: 100%;
  height: 350px;
}
.chart-container-large {
  width: 100%;
  height: 400px;
}

/* Dialog 相关样式 */
.sim-controls {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 12px;
  margin-bottom: 6px;
  background: #f5f7fa;
  border-radius: 4px;
}
.chart-lg {
  width: 100%;
  height: 460px;
}
.chart-sm {
  width: 100%;
  height: 320px;
}
</style>
