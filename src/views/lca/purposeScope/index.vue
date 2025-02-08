<template>
  <div class="form-container">
    <form @submit.prevent="submitForm">
      <div class="form-group">
        <h2>基本信息</h2>
        <label for="projectNumber"> <i class="fas fa-hashtag"></i> 项目编号 </label>
        <input type="text" id="projectNumber" v-model="formData.projectNumber" />
      </div>

      <div class="form-group">
        <label for="productCode"> <i class="fas fa-barcode"></i> 产品编号 </label>
        <input type="text" id="productCode" v-model="formData.productCode" />
      </div>

      <div class="form-group">
        <label for="productType"> <i class="fas fa-box"></i> 产品类型 </label>
        <input type="text" id="productType" v-model="formData.productType" />
      </div>

      <div class="form-group">
        <label for="name"> <i class="fas fa-tag"></i> 名称 </label>
        <input type="text" id="name" v-model="formData.name" />
      </div>

      <div class="form-group">
        <label for="evaluationObjective"> <i class="fas fa-bullseye"></i> 评价目的 </label>
        <input type="text" id="evaluationObjective" v-model="formData.evaluationObjective" />
      </div>

      <div class="form-group">
        <label for="lifeCycle"> <i class="fas fa-recycle"></i> 产品生命周期 </label>
        <select id="lifeCycle" v-model="formData.lifeCycle">
          <option value="从摇篮到大门">从摇篮到大门</option>
        </select>
      </div>

      <div class="form-group">
        <label for="functionalUnit"> <i class="fas fa-cogs"></i> 功能单元 </label>
        <input type="number" id="functionalUnit" v-model="formData.functionalUnit" />
      </div>

      <div class="form-group">
        <label for="dataCollectionPeriod"> <i class="fas fa-calendar"></i> 数据收集时间 </label>
        <input type="date" v-model="formData.dataCollectionStart" /> -
        <input type="date" v-model="formData.dataCollectionEnd" />
      </div>

      <div class="form-group">
        <label for="evaluationMethod"> <i class="fas fa-comment"></i> 影响评价方法 </label>
        <select id="evaluationMethod" v-model="formData.evaluationMethod">
          <option value="ISO14067">ISO14067</option>
        </select>
      </div>

      <div class="form-group">
        <label for="environmentalIndex"> <i class="fas fa-comment"></i> 环境评价指标 </label>
        <select id="environmentalIndex" v-model="formData.environmentalIndex">
          <option value="全球变暖潜势GWP">全球变暖潜势GWP</option>
        </select>
      </div>

      <div class="form-group">
        <label for="dataExtractionPrinciple"> <i class="fas fa-database"></i> 数据取舍原则 </label>
        <input type="text" id="dataExtractionPrinciple" v-model="formData.dataExtractionPrinciple" />
      </div>

      <div class="form-group">
        <label for="dataQualityRequirement"> <i class="fas fa-star"></i> 数据质量要求 </label>
        <input type="text" id="dataQualityRequirement" v-model="formData.dataQualityRequirement" />
      </div>

      <button type="submit">提交</button>
    </form>
  </div>
</template>

<script>
export default {
  data() {
    return {
      formData: {
        projectNumber: "",
        productCode: "",
        productType: "",
        name: "",
        evaluationObjective: "",
        lifeCycle: "",
        functionalUnit: "",
        dataCollectionStart: "",
        dataCollectionEnd: "",
        evaluationMethod: "",
        environmentalIndex: "",
        dataExtractionPrinciple: "",
        dataQualityRequirement: ""
      }
    };
  },
  methods: {
    submitForm() {
      console.log("Form submitted:", this.formData);
      alert("提交成功了!");
    }
  }
};
</script>

<style scoped lang="scss">
@import "./index.scss";
</style>
