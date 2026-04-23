<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '../store/user'

const route = useRoute()
const router = useRouter()
const user = useUserStore()

const activeMenu = computed(() => {
  if (route.path.startsWith('/data')) return '/data'
  if (route.path.startsWith('/students')) return '/students'
  return '/dashboard'
})

const breadcrumbs = computed(() => {
  return route.matched
    .filter((r) => r.meta?.title && r.path !== '/')
    .map((r) => ({ title: r.meta.title, path: r.path }))
})

async function logout() {
  await ElMessageBox.confirm('确认退出登录？', '提示', {
    confirmButtonText: '退出',
    cancelButtonText: '取消',
    type: 'warning',
  })

  user.logout()
  router.replace('/login')
}
</script>

<template>
  <el-container class="layout-root">
    <el-aside width="200px" class="aside">
      <div class="logo">Admin Demo</div>
      <el-menu :default-active="activeMenu" router class="menu">
        <el-menu-item index="/dashboard">首页</el-menu-item>
        <el-menu-item index="/data">数据管理</el-menu-item>
        <el-menu-item index="/students">学生管理</el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item v-for="bc in breadcrumbs" :key="bc.path">
            {{ bc.title }}
          </el-breadcrumb-item>
        </el-breadcrumb>

        <div class="header-right">
          <div class="user">你好，{{ user.username || 'admin' }}</div>
          <el-button size="small" @click="logout">退出</el-button>
        </div>
      </el-header>

      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout-root {
  height: 100vh;
}

.aside {
  border-right: 1px solid var(--el-border-color);
  background: var(--el-bg-color);
}

.logo {
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  font-weight: 700;
  letter-spacing: 0.2px;
  border-bottom: 1px solid var(--el-border-color);
}

.menu {
  border-right: none;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--el-border-color);
  background: var(--el-bg-color);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user {
  color: var(--el-text-color-regular);
  font-size: 14px;
}

.main {
  background: #f6f7fb;
}
</style>

