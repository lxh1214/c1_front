<template>
  <div class="query-card">
    <div class="query-header">
      <h3><i class="el-icon-search"></i> 产品追溯查询</h3>
    </div>
    <div class="query-body">
      <el-form :inline="true">
        <el-row :gutter="10" style="width: 100%; flex-wrap: nowrap;">
          <el-col :span="4">
            <el-form-item label="产品名称">
              <el-input v-model="localQuery.productName" placeholder="高压开关柜" style="width: 120px"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="产品编码">
              <el-input v-model="localQuery.productCode" placeholder="P014" style="width: 120px"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="批次信息">
              <el-input v-model="localQuery.batchInfo" placeholder="批次信息" style="width: 120px"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="身份类型">
              <el-select v-model="localQuery.role" placeholder="身份" style="width: 220px" popper-class="role-select-dropdown" @change="handleRoleChange">
                <el-option label="消费者" value="consumer"></el-option>
                <el-option label="供应商" value="supplier"></el-option>
                <el-option label="生产商" value="producer"></el-option>
                <el-option label="审计机构" value="auditor"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3" v-if="localQuery.role !== 'consumer'">
            <el-form-item label="验证ID">
              <el-input v-model="localQuery.authId" placeholder="验证ID" style="width: 120px"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item>
              <el-button type="primary" @click="handleSearch" size="default">查询</el-button>
              <el-button @click="resetQuery" size="default">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// 定义props
const props = defineProps({
  query: {
    type: Object,
    default: () => ({
      productName: '高压开关柜',
      productCode: 'P014',
      batchInfo: '',
      role: 'consumer',
      authId: ''
    })
  }
})

// 定义emits
const emit = defineEmits(['search', 'reset'])

// 响应式的查询参数 - 不使用双向绑定
const localQuery = ref({ ...props.query })

// 表单校验
const validateForm = () => {
  // 产品名称和编码校验：只有当输入为"高压开关柜"和"P014"时才显示数据
  if (localQuery.value.productName !== '高压开关柜' || localQuery.value.productCode !== 'P014') {
    ElMessage.warning('请输入正确的产品名称和编码组合：产品名称"高压开关柜"，产品编码"P014"')
    return false
  }
  
  // 批次信息校验：只有当输入为"4"时才显示数据
  if (localQuery.value.batchInfo !== '4') {
    ElMessage.warning('请输入正确的批次信息：4')
    return false
  }
  
  // 非消费者身份时，验证ID是可选的，只有在查询时才需要验证
  // 这样可以让用户自由切换身份类型而不被验证限制
  
  return true
}

// 查询处理 - 只有在查询时才进行完整验证
const handleSearch = () => {
  // 基础验证
  if (!validateForm()) {
    return
  }
  
  // 非消费者身份时的验证ID验证
  if (localQuery.value.role !== 'consumer') {
    if (!localQuery.value.authId) {
      ElMessage.warning('请提供身份验证ID')
      return false
    }
    
    // 供应商特定验证：必须输入"jiegou"才能查看
    if (localQuery.value.role === 'supplier' && localQuery.value.authId !== 'jiegou') {
      ElMessage.warning('供应商身份验证失败，请输入正确的验证ID')
      return false
    }
    
    // 生产商特定验证：必须输入"zongchang"才能查看
    if (localQuery.value.role === 'producer' && localQuery.value.authId !== 'zongchang') {
      ElMessage.warning('生产商身份验证失败，请输入正确的验证ID')
      return false
    }
    
    // 审计机构特定验证：必须输入"shenji"才能查看
    if (localQuery.value.role === 'auditor' && localQuery.value.authId !== 'shenji') {
      ElMessage.warning('审计机构身份验证失败，请输入正确的验证ID')
      return false
    }
  }
  
  // 将本地查询参数传递给父组件进行查询
  emit('search', { ...localQuery.value })
}

// 重置查询
const resetQuery = () => {
  localQuery.value = {
    productName: '高压开关柜',
    productCode: 'P014',
    batchInfo: '',
    role: 'consumer',
    authId: ''
  }
  emit('reset')
}

// 监听身份类型变化 - 移除验证提示，让用户可以自由切换
const handleRoleChange = () => {
  // 当从消费者切换到其他身份时，清空验证ID
  if (localQuery.value.role !== 'consumer') {
    localQuery.value.authId = ''
  }
}
</script>

<style scoped lang="scss">
.query-card {
  background-color: #fff;
  border-radius: 4px;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  
  .query-header {
    padding: 15px 20px;
    border-bottom: 1px solid #ebeef5;
    
    h3 {
      font-size: 16px;
      color: #303133;
      margin: 0;
      
      i {
        margin-right: 8px;
      }
    }
  }
  
  .query-body {
    padding: 20px;
  }
}
</style>