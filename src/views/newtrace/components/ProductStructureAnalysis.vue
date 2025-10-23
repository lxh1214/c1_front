<template>
  <div v-if="showLayer('L1') || showLayer('L6')" class="result-card">
    <div class="card-header">
      <h3><i class="el-icon-set-up"></i> 产品结构与可视化分析</h3>
    </div>
    <div class="card-body">
      <el-tabs v-model="activeTab" type="card">
        <!-- 产品结构 -->
        <el-tab-pane label="产品结构" name="structure" v-if="showLayer('L1')">
          <div class="bom-structure">
            <div class="bom-level">
              <div class="bom-node main">
                <div class="bom-title">开关柜</div>
                <div class="bom-desc">总碳排放: {{ formatNumber(carbonData.total) }} kg CO₂e</div>
              </div>
            </div>
            <div class="bom-children">
              <div class="bom-level" v-for="(part, index) in bomData" :key="index">
                <div class="bom-node part">
                  <div class="bom-title">{{ part.name }}</div>
                  <div class="bom-desc">{{ part.material }} × {{ part.quantity }}</div>
                  <div v-if="showLayer('L6')" class="bom-carbon">{{ part.carbon }} kg CO₂e</div>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 各零部件碳足迹贡献占比 -->
        <el-tab-pane label="可视化分析" name="carbon" v-if="showLayer('L6')">
          <div class="carbon-analysis">
            <div class="chart-container">
              <div class="chart-title">各零部件碳足迹贡献占比</div>
              <div ref="pieChart" class="chart-content" style="height: 350px;"></div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'

// Props定义
const props = defineProps({
  carbonData: {
    type: Object,
    required: true
  },
  bomData: {
    type: Array,
    required: true
  },
  showLayer: {
    type: Function,
    required: true
  },
  formatNumber: {
    type: Function,
    required: true
  },
  showResults: {
    type: Boolean,
    default: false
  }
})

// 响应式数据
const activeTab = ref('structure')
const pieChart = ref(null)

// 初始化饼状图
const initPieChart = () => {
  if (!pieChart.value) {
    console.error('饼图容器未找到')
    return
  }
  
  try {
    // 先销毁已存在的图表实例
    const existingChart = echarts.getInstanceByDom(pieChart.value)
    if (existingChart) {
      existingChart.dispose()
    }
    
    const chart = echarts.init(pieChart.value)
    
    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c}kg ({d}%)'
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
        textStyle: {
          fontSize: 12
        }
      },
      series: [
        {
          name: '碳足迹贡献',
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['40%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: true,
            formatter: '{b}: {d}%'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: true
          },
          data: props.bomData.map(item => ({
            value: parseFloat(item.carbon),
            name: item.name
          }))
        }
      ]
    }
    
    chart.setOption(option)
    
    // 响应式调整
    const handleResize = () => {
      chart.resize()
    }
    window.addEventListener('resize', handleResize)
    
    // 返回清理函数
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  } catch (error) {
    console.error('饼图初始化失败:', error)
  }
}

// 监听标签页切换，重新初始化图表
watch(activeTab, (newTab) => {
  if (newTab === 'carbon' && props.showResults) {
    nextTick(() => {
      initPieChart()
    })
  }
})

// 监听showResults变化，初始化图表
watch(() => props.showResults, (newVal) => {
  if (newVal && activeTab.value === 'carbon') {
    nextTick(() => {
      initPieChart()
    })
  } else {
    // 重置时销毁图表
    if (pieChart.value) {
      const chart = echarts.getInstanceByDom(pieChart.value)
      if (chart) {
        chart.dispose()
      }
    }
  }
})

// 组件挂载时初始化
onMounted(() => {
  // 设置定时器确保图表初始化
  setTimeout(() => {
    if (props.showResults && activeTab.value === 'carbon' && pieChart.value) {
      initPieChart()
    }
  }, 100)
})
</script>

<style scoped lang="scss">
.bom-structure {
  text-align: center;
  
  .bom-level {
    margin-bottom: 30px;
    
    .bom-node {
      display: inline-block;
      padding: 15px 25px;
      border-radius: 8px;
      margin: 0 10px;
      background: #f5f7fa;
      border: 1px solid #ebeef5;
      
      &.main {
        background: linear-gradient(135deg, #409EFF, #66B1FF);
        color: white;
        font-weight: bold;
      }
      
      &.part {
        background: #fff;
        border-left: 4px solid #67C23A;
      }
      
      .bom-title {
        font-weight: bold;
        margin-bottom: 5px;
      }
      
      .bom-desc {
        font-size: 12px;
        color: #909399;
      }
      
      .bom-carbon {
        font-size: 12px;
        color: #E6A23C;
        margin-top: 5px;
      }
    }
  }
  
  .bom-children {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 15px;
  }
}

.carbon-analysis {
  .chart-container {
    height: 350px;
    background-color: #f5f7fa;
    border-radius: 4px;
    padding: 20px;
    
    .chart-title {
      text-align: center;
      margin-bottom: 15px;
      font-weight: bold;
      color: #303133;
    }
    
    .chart-content {
      height: 280px;
      border-radius: 4px;
    }
    
    .chart-placeholder {
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #909399;
      background: #e4e7ed;
      border-radius: 4px;
      text-align: center;
      line-height: 1.5;
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .bom-children {
    flex-direction: column;
    align-items: center;
  }
}
.result-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  overflow: hidden;
}
.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
  display: flex;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 500;
    color: #333;
    display: flex;
    align-items: center;

    i {
      margin-right: 8px;
    }
  }
}

.card-body {
  padding: 20px;
}

</style>