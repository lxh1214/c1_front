<template>
  <div class="help-section">
    <h3>产线层 -> 设备层分配说明</h3>
    
    <h4>1. 分配逻辑说明</h4>
    <p>
      此步骤的核心目的是：将<strong>某一生产线的总能耗</strong>（产线层），进一步细分到该产线上的<strong>具体设备</strong>（设备层）。
    </p>
    <p>
      一条生产线通常由多个设备组成（如切割机、焊接机、包装机等）。产线的总能耗通常通过产线主电表获取，我们需要将其合理分配给各个设备，以便后续计算每个设备加工特定产品时的碳排放。
    </p>

    <h4>2. 分配依据选择</h4>
    <p>您需要决定如何将产线总能耗拆分给各个设备：</p>
    <ul>
      <li>
        <strong>根据每个设备预估能耗占比求比例（推荐）：</strong>
        <p>此方法通过“功率 × 时间”估算出每个设备的理论能耗，再根据理论能耗的比例来分摊实际总能耗。适用于大多数场景。</p>
        <div class="method-detail">
            <p><strong>计算过程详解：</strong></p>
            <ol>
                <li>
                    <strong>计算设备在核算范围内的估计总时长：</strong><br>
                    对于产线上的每个设备，汇总核算范围内所有订单的加工时长。<br>
                    <span class="formula">设备估计总时长 = ∑ [ (单件空闲时间 + 单件加工时间) × 订单量 ]</span>
                </li>
                <li>
                    <strong>计算设备预估总能耗：</strong><br>
                    <span class="formula">设备预估能耗 = 设备加工功率 × 设备月估计总时长</span>
                </li>
                 <li>
                    <strong>计算分摊比例：</strong><br>
                    <span class="formula">设备分摊比例 = 该设备预估能耗 / 产线所有设备预估能耗之和</span>
                </li>
                <li>
                    <strong>得出分配结果：</strong><br>
                    <span class="formula">分摊到设备的实际能耗 = 产线实际总能耗 × 设备分摊比例</span>
                </li>
            </ol>
            <p class="example">
                <strong>示例：</strong><br>
                产线实际总耗电 1000kWh。<br>
                设备A（10kW）估计总时间 10h，预估能耗 = 10 × 10 = 100kWh。<br>
                设备B（50kW）估计总时间 4h，预估能耗 = 50 × 4 = 200kWh。<br>
                总预估能耗 = 300kWh。<br>
                设备A分摊比例 = 100/300 = 1/3，实际分得 ≈ 333.33kWh。<br>
                设备B分摊比例 = 200/300 = 2/3，实际分得 ≈ 666.67kWh。
            </p>
        </div>
      </li>
      <li>
        <strong>专家意见（自定义比例）：</strong>
        适用于设备功率难以确定，或者某些设备虽然运行时间长但处于低功耗待机状态，导致“功率×时间”算法偏差较大的情况。由专家直接指定各设备的能耗占比。
      </li>
    </ul>

    <p class="note">注意：若产线上的设备并未全部开启，或者某些设备处于维修状态，请在计算“预估总能耗”时排除这些设备。</p>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped lang="scss">
.help-section {
  h3 {
    margin-top: 0;
    margin-bottom: 20px;
    color: #303133;
    font-size: 18px;
    border-bottom: 1px solid #ebeef5;
    padding-bottom: 15px;
  }

  h4 {
    margin: 20px 0 10px;
    font-size: 15px;
    font-weight: 600;
    color: #303133;
    display: flex;
    align-items: center;
    
    &::before {
      content: "";
      display: inline-block;
      width: 4px;
      height: 14px;
      background-color: #409eff;
      margin-right: 8px;
      border-radius: 2px;
    }
  }

  p {
    margin-bottom: 10px;
    text-align: justify;
    line-height: 1.6;
    font-size: 14px;
  }

  ul {
    padding-left: 15px;
    margin-bottom: 15px;
    
    li {
      margin-bottom: 15px; // Increased margin for better separation of large items
      font-size: 14px;
      color: #606266;
      line-height: 1.6;
      list-style-type: disc;
      
      strong {
        color: #303133;
        font-weight: 600;
      }
    }
  }

  .note {
    background-color: #fdf6ec;
    color: #e6a23c;
    padding: 12px;
    border-radius: 4px;
    font-size: 13px;
    border: 1px solid #faecd8;
    margin-top: 15px;
    display: flex;
    align-items: flex-start;
    line-height: 1.5;
  }

  .method-detail {
    background-color: #f5f7fa;
    padding: 15px;
    border-radius: 4px;
    margin-top: 10px;
    border: 1px solid #ebeef5;

    ol {
      padding-left: 20px;
      margin: 10px 0;
      
      li {
        margin-bottom: 10px;
        list-style-type: decimal;
      }
    }
  }

  .formula {
    display: block;
    font-family: Consolas, Monaco, monospace;
    background-color: #fff;
    padding: 5px 10px;
    border-radius: 3px;
    border: 1px solid #e4e7ed;
    margin-top: 5px;
    color: #409eff;
    font-weight: bold;
    font-size: 13px;
  }

  .example {
    margin-top: 15px;
    padding-top: 10px;
    border-top: 1px dashed #dcdfe6;
    font-size: 13px;
    color: #606266;
    
    strong {
      color: #303133;
    }
  }
}

.image-placeholder {
  width: 100%;
  margin: 15px 0;
  display: flex;
  justify-content: center;
  background-color: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
  border: 1px dashed #dcdfe6;
  padding: 10px;

  img {
    max-width: 100%;
    max-height: 200px;
    object-fit: contain;
  }
}
</style>
