<script setup>
</script>

<template>
  <div class="page">
    <el-row :gutter="12">
      <el-col :xs="24" :sm="12" :md="8">
        <el-card>
          <template #header>今日访问</template>
          <div class="kpi">1,248</div>
          <div class="kpi-sub">较昨日 +12%</div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="8">
        <el-card>
          <template #header>待处理</template>
          <div class="kpi">23</div>
          <div class="kpi-sub">需要你关注</div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="8">
        <el-card>
          <template #header>系统状态</template>
          <div class="kpi">正常</div>
          <div class="kpi-sub">所有服务运行中</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card {
  border-radius: 10px;
}

.pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.kpi {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
}

.kpi-sub {
  margin-top: 6px;
  font-size: 13px;
  color: #6b7280;
}
</style>

