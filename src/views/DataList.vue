<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const STORAGE_KEY = 'admin_demo_data_list'

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function persist(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

function createSeed() {
  return Array.from({ length: 87 }).map((_, i) => {
    const id = i + 1
    const statuses = ['启用', '禁用']
    const status = statuses[id % 2]
    return {
      id,
      name: `数据项 #${id}`,
      status,
      createdAt: new Date(Date.now() - id * 86400000).toISOString().slice(0, 10),
    }
  })
}

const allData = ref(loadPersisted() ?? createSeed())

watch(
  allData,
  (val) => {
    persist(val)
  },
  { deep: true },
)

const query = reactive({
  keyword: '',
  status: '',
})

const page = reactive({
  current: 1,
  size: 10,
})

const selection = ref([])

const filtered = computed(() => {
  const kw = query.keyword.trim().toLowerCase()
  return allData.value.filter((row) => {
    const okKw = !kw || row.name.toLowerCase().includes(kw) || String(row.id).includes(kw)
    const okStatus = !query.status || row.status === query.status
    return okKw && okStatus
  })
})

const total = computed(() => filtered.value.length)

const maxPage = computed(() => Math.max(1, Math.ceil(total.value / page.size)))

watch(
  () => [total.value, page.size],
  () => {
    if (page.current > maxPage.value) page.current = maxPage.value
  },
)

const pageRows = computed(() => {
  const start = (page.current - 1) * page.size
  return filtered.value.slice(start, start + page.size)
})

function onSearch() {
  page.current = 1
}

function onReset() {
  query.keyword = ''
  query.status = ''
  page.current = 1
}

const dialog = reactive({
  open: false,
  mode: 'create', // create | edit
  saving: false,
})

const formRef = ref()
const form = reactive({
  id: null,
  name: '',
  status: '启用',
})

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
}

const dialogTitle = computed(() => (dialog.mode === 'create' ? '新增数据' : '编辑数据'))

function onSelectionChange(rows) {
  selection.value = rows
}

function openCreate() {
  dialog.mode = 'create'
  dialog.open = true
  form.id = null
  form.name = ''
  form.status = '启用'
}

function openEdit(row) {
  dialog.mode = 'edit'
  dialog.open = true
  form.id = row.id
  form.name = row.name
  form.status = row.status
}

function nextId() {
  return allData.value.reduce((m, r) => Math.max(m, r.id), 0) + 1
}

async function save() {
  if (!formRef.value) return
  await formRef.value.validate()

  dialog.saving = true
  try {
    if (dialog.mode === 'create') {
      const id = nextId()
      allData.value.unshift({
        id,
        name: form.name.trim(),
        status: form.status,
        createdAt: new Date().toISOString().slice(0, 10),
      })
      ElMessage.success('新增成功')
      dialog.open = false
      page.current = 1
      return
    }

    const idx = allData.value.findIndex((r) => r.id === form.id)
    if (idx === -1) {
      ElMessage.error('记录不存在或已被删除')
      dialog.open = false
      return
    }
    allData.value[idx] = {
      ...allData.value[idx],
      name: form.name.trim(),
      status: form.status,
    }
    ElMessage.success('保存成功')
    dialog.open = false
  } finally {
    dialog.saving = false
  }
}

async function removeOne(row) {
  await ElMessageBox.confirm(`确认删除「${row.name}」？`, '提示', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  })
  allData.value = allData.value.filter((r) => r.id !== row.id)
  ElMessage.success('删除成功')
}

const hasSelection = computed(() => selection.value.length > 0)

async function removeSelected() {
  const count = selection.value.length
  if (!count) return

  await ElMessageBox.confirm(`确认批量删除选中的 ${count} 条记录？`, '提示', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  })

  const ids = new Set(selection.value.map((r) => r.id))
  allData.value = allData.value.filter((r) => !ids.has(r.id))
  selection.value = []
  ElMessage.success('批量删除成功')
}
</script>

<template>
  <div class="page">
    <el-card class="card" shadow="never">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" placeholder="ID / 名称" clearable style="width: 220px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 160px">
            <el-option label="启用" value="启用" />
            <el-option label="禁用" value="禁用" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">搜索</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="card" shadow="never">
      <div class="toolbar">
        <div class="left">
          <el-button type="primary" @click="openCreate">新增</el-button>
          <el-button type="danger" :disabled="!hasSelection" @click="removeSelected">批量删除</el-button>
        </div>
        <div class="right">
          <el-text type="info">共 {{ total }} 条</el-text>
        </div>
      </div>

      <el-table
        :data="pageRows"
        height="520"
        border
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="name" label="名称" min-width="220" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === '启用' ? 'success' : 'info'">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="140" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="removeOne(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="page.current"
          v-model:page-size="page.size"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialog.open" :title="dialogTitle" width="520px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" maxlength="50" show-word-limit placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio-button label="启用" />
            <el-radio-button label="禁用" />
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog.open = false">取消</el-button>
        <el-button type="primary" :loading="dialog.saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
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

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}
</style>

