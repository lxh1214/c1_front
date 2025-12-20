<template>
  <div class="unit-process-table-container">
    <div class="table-header">
      <span class="table-title">{{ title }}</span>
      <div class="header-buttons">
        <slot name="header-buttons"></slot>
      </div>
    </div>
    <el-table class="unit-table" :data="tableData" border :span-method="spanMethod" style="width: 100%">
      <el-table-column prop="activity" label="生产活动" width="180" fixed="left" header-align="center">
        <template #default="{ row }">
          <div class="activity-cell">
            <el-icon><Box /></el-icon>
            <span>{{ row.activity }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="processName" label="单元过程名称" width="180" fixed="left" header-align="center">
        <template #default="{ row }">
          <div class="process-cell">
            <el-icon><Operation /></el-icon>
            <span>{{ row.processName }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="单元过程表述" width="auto" class-name="col-io-desc" header-align="center">
        <template #default="{ row }">
          <div class="io-cell">
            <div
              v-for="(block, bIdx) in splitByIO(row.details)"
              :key="bIdx"
              class="io-block"
              :style="{ gridTemplateColumns: gridTemplateColumns }"
            >
              <div class="io-merge" :style="{ gridRow: `1 / span ${block.rows.length}` }">{{ block.io }}</div>
              <template v-for="(d, i) in block.rows" :key="i">
                <!-- 空行：合并所有列显示 "——" -->
                <template v-if="d.rowType === 'empty'">
                  <div class="grid-cell empty-cell" style="grid-column: 1 / -1; text-align: center">
                    <span>——</span>
                  </div>
                </template>

                <!-- 正常行 -->
                <template v-else>
                  <!-- 名称列 -->
                  <div class="grid-cell name-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <span v-if="d.rowType === 'item'" class="dot"></span>
                    <span class="txt ellipsis">{{ d.name }}</span>
                  </div>

                  <!-- 用量 -->
                  <div class="grid-cell consumption-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">用量</template>
                    <template v-else>
                      <span class="ellipsis">{{
                        onlyShowManualConsumption ? (d.source === "手工输入过程值" ? d.consumption : "-") : d.consumption || "-"
                      }}</span>
                    </template>
                  </div>

                  <!-- 单位 -->
                  <div class="grid-cell unit-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">单位</template>
                    <template v-else>
                      <span class="ellipsis">{{ d.unit || "-" }}</span>
                    </template>
                  </div>

                  <!-- 生产设备 -->
                  <div class="grid-cell equipment-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">生产设备</template>
                    <template v-else>
                      <span class="ellipsis">{{ d.equipment || "——" }}</span>
                    </template>
                  </div>

                  <!-- 取样程序表述 -->
                  <div class="grid-cell sampling-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">取样程序表述</template>
                    <template v-else>
                      <el-tooltip :content="d.sampling" placement="top" effect="dark" :disabled="!d.sampling">
                        <span class="ellipsis">{{ d.sampling || "——" }}</span>
                      </el-tooltip>
                    </template>
                  </div>

                  <!-- 碳足迹（可选） -->
                  <div
                    v-if="showCarbonFootprint"
                    class="grid-cell carbon-cell"
                    :class="d.rowType === 'category' ? 'category-row' : 'item-row'"
                  >
                    <template v-if="d.rowType === 'category'">碳足迹</template>
                    <template v-else>
                      <div class="carbon-footprint">
                        <span class="amount">{{ d.carbonFootprint || 0 }}</span>
                        <span class="unit">kgCO2eq</span>
                      </div>
                    </template>
                  </div>

                  <!-- 操作列（仅对 item 行显示，且 showOperation 为 true） -->
                  <div v-if="showOperation && d.rowType === 'item'" class="grid-cell operation-cell item-row">
                    <slot name="detail-operation" :detail="d" :row="row" :block="block" :detailIndex="i">
                      <!-- 默认空内容，由父组件传入操作按钮 -->
                    </slot>
                  </div>
                  <!-- category 行也需要占位，但不显示内容 -->
                  <div v-else-if="showOperation && d.rowType === 'category'" class="grid-cell operation-cell category-row">
                    <span>操作</span>
                  </div>

                  <!-- 数据收集 -->
                  <div
                    v-if="showDataCollection"
                    class="grid-cell data-collection-cell"
                    :class="d.rowType === 'category' ? 'category-row' : 'item-row'"
                  >
                    <template v-if="d.rowType === 'category'">数据收集</template>
                    <template v-else>
                      <el-button
                        link
                        type="primary"
                        size="small"
                        :disabled="d.source !== '手工输入过程值'"
                        @click="handleDataCollection(d)"
                        >数据收集</el-button
                      >
                    </template>
                  </div>
                </template>
              </template>
            </div>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Box, Operation } from "@element-plus/icons-vue";
import { splitByIO, spanMethod } from "@/utils/tableUtils";

interface Props {
  /** 表格标题 */
  title?: string;
  /** 表格数据 */
  tableData: any[];
  /** 是否显示碳足迹列 */
  showCarbonFootprint?: boolean;
  /** 是否显示操作列（仅 selfMadeEmission 使用） */
  showOperation?: boolean;
  /** 是否显示数据收集列（仅 index_new 使用） */
  showDataCollection?: boolean;
  /** 是否仅显示手工输入的用量（仅 index_new 使用） */
  onlyShowManualConsumption?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  title: "单元过程数据收集表",
  showCarbonFootprint: false,
  showOperation: false,
  showDataCollection: false,
  onlyShowManualConsumption: false
});

const emit = defineEmits<{
  (e: "data-collection", row: any): void;
}>();

const gridTemplateColumns = computed(() => {
  const cols = ["var(--io-col-io)", "var(--io-col-name)"];
  cols.push("var(--io-col-consumption)");
  cols.push("var(--io-col-unit)");
  cols.push("var(--io-col-equip)");
  cols.push("var(--io-col-sampling)");
  if (props.showCarbonFootprint) cols.push("var(--io-col-carbon)");
  if (props.showOperation) cols.push("var(--io-col-operation)");
  if (props.showDataCollection) cols.push("var(--io-col-data-collection)");
  return cols.join(" ");
});

const handleDataCollection = (row: any) => {
  emit("data-collection", row);
};
</script>

<script lang="ts">
export default {
  name: "UnitProcessTable"
};
</script>

<style scoped lang="scss">
@import "./index.scss";
</style>
