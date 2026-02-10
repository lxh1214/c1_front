<template>
  <div class="help-section">
    <h3>组织层 -> 直接生产层分配说明</h3>
    
    <h4>1. 分配逻辑说明</h4>
    <p>
      此步骤的核心目的是：将<strong>全厂层面的总能耗</strong>（组织层），按照合理的方式分摊到各个<strong>直接参与生产的车间</strong>（直接生产层）。
    </p>
    <p>
      工厂的总能耗通常包含了行政、后勤等非生产部门的消耗（如办公楼用电、厂区照明）。通过此步骤的分配，我们可以剥离非生产能耗，计算出主要生产车间实际承担的能耗份额。
    </p>

    <h4>2. 分配依据选择</h4>
    <p>您需要决定全厂总能耗中，有多少比例是属于<strong>直接生产能耗</strong>的：</p>
    <ul>
      <li>
        <strong>具体消耗：</strong>
        适用于已安装独立仪表的情况。如果您能精确读取直接生产车间实际的能耗表读数，请选择此项，直接录入数值。
      </li>
      <li>
        <strong>专家意见（按比例分摊）：</strong>
        适用于没有独立仪表的情况。您可以根据经验设定一个百分比（例如：全厂总电耗的 80% 用于直接生产，20% 用于行政办公），系统将自动进行分摊。
      </li>
    </ul>

    <p class="note">示例：全厂总电费单为 10000 度。已知行政楼估算用了 1000 度，剩下 9000 度都在生产车间。您可以在此设定“直接生产能耗占比”为 90%。</p>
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
