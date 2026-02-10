<template>
  <div class="help-section">
    <h3>基础信息配置说明</h3>
    
    <h4>1. 分配参数组合名称</h4>
    <p>
      用于唯一标识当前设定的这套分配规则。建议在命名中包含<strong>适用的产品类型</strong>、<strong>生产区域</strong>或<strong>时间范围</strong>（例如：“2024Q1-A车间-注塑产品分配方案”），以便在进行具体产品的碳足迹核算时能够快速区分和选择。
    </p>

    <h4>2. 起始分配层级与各层级含义</h4>
    <p>
      <strong>起始分配层级</strong>决定了能耗数据分摊的起点。系统采用自上而下的四级模型，各层级定义如下：
    </p>
    <ul>
      <li>
        <strong>组织层（全厂级）：</strong>
        包含全厂性的公共能耗（如行政楼电耗、厂区照明、安保系统等）。此层级的数据将分摊给下设的各个直接生产车间。
      </li>
      <li>
        <strong>直接生产层（车间级）：</strong>
        指具体的生产车间或制造部门。此层级负责接收组织层的分摊，并管理车间内的公共能耗（如车间空调、通风），将其进一步分摊给内部的各条产线。
      </li>
      <li>
        <strong>产线层（流水线级）：</strong>
        指完成特定产品制造的一组设备集合。此层级接收车间分摊，并处理产线共用设备的能耗，最终分摊到具体的单一设备上。
      </li>
      <li>
        <strong>设备层（单元级）：</strong>
        最底层的具体生产设备（如某台冲压机、烤箱）。这是碳足迹核算中“单元过程”数据落地的最终承载点。
      </li>
    </ul>
    
    <div class="image-placeholder">
      <img src="./起始分配层级.png" alt="层级结构示意图" />
    </div>
    
    <p class="note">提示：例如您的数据直接从车间电表开始统计，则可选择从“直接生产层”开始。</p>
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
      margin-bottom: 8px;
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
