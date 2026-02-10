<template>
  <div class="help-section">
    <h3>直接生产层 -> 产线层分配说明</h3>
    
    <h4>1. 分配逻辑说明</h4>
    <p>
      此步骤的核心目的是：将<strong>车间层面的总能耗</strong>（直接生产层），进一步细分到车间内的<strong>具体生产线</strong>（产线层）。
    </p>
    <p>
      一个车间内往往包含多条生产线，它们共用车间的照明、通风、空调等辅助设施。通过此步骤，我们可以将车间的总能耗（包含分摊来的和车间自有的），合理分摊到每一条具体的生产线上。
    </p>

    <h4>2. 分配依据选择</h4>
    <p>您需要决定如何将车间总能耗拆分给各条产线：</p>
    <ul>
      <li>
        <strong>产品产量占比：</strong>
        适用于车间内各产线生产的产品能耗消耗与产量成正比的情况。系统将自动根据产量比例计算分摊系数。
      </li>
      <li>
        <strong>专家意见（自定义比例）：</strong>
        适用于各产线工艺差异较大的情况。例如：A产线是高能耗自动化线，B产线是低能耗组装线，单纯按产量分摊不准确。此时建议根据经验手动设定分摊比例。
      </li>
    </ul>

    <p class="note">提示：若您的车间只有一条产线，或者只生产一种单一产品，该车间的能耗将 100% 流向该产线。</p>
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
