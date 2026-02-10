<template>
  <div class="help-section">
    <h3>设备层 -> 产品层分配说明</h3>
    
    <h4>1. 分配逻辑说明</h4>
    <p>
      这是碳足迹核算的最后一步。此步骤的核心目的是：将<strong>具体设备的总能耗</strong>，分摊到该设备在核算期内加工的<strong>各种产品</strong>上。
    </p>
    <p>
      一台设备在一段时间内可能会加工多种不同型号的产品（A产品、B产品等）。我们需要计算出每种产品实际上消耗了该设备多少能量。
    </p>

    <h4>2. 分配依据选择</h4>
    <p>系统主要提供以下两种分配思路：</p>
    <ul>
      <li>
        <strong>根据特征工艺/运行时长占比（系统自动计算）：</strong>
        <p>系统根据您在<strong>“设备管理 —> 关联产品”</strong>中录入的基础数据，自动计算分摊比例。具体取决于设备的属性设置：</p>
        <div class="method-detail">
            <ul>
                <li><strong>按时长分配：</strong><br>
                适用于能耗与加工时间呈线性关系的设备。<br>
                <span class="formula">某产品分摊比例 = (该产品单件加工工时 × 订单量) / 设备总运行工时</span>
                </li>
                <li><strong>按特征工艺分配：</strong><br>
                适用于按工序次数或冲程计量的设备（如冲压机）。<br>
                <span class="formula">某产品分摊比例 = (该产品单件特征工艺数 × 订单量) / 设备总工艺数</span>
                </li>
            </ul>
             <p class="note" style="margin-top: 10px;">
                提示：请务必前往设备管理模块，找到对应设备并点击“关联产品”，准确录入每个产品所需的加工工时或特征工艺数量。
            </p>
        </div>
      </li>
      <li>
        <strong>专家意见（自定义比例）：</strong>
        <p>
          如果缺乏详细的工时或工艺数据，或者对于某些特殊设备（如烤箱同时烘烤多种产品），上述算法难以适用，您可以根据经验直接指定每个产品承担的能耗比例。
        </p>
      </li>
    </ul>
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
