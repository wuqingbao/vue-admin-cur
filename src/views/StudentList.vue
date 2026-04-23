<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const STORAGE_KEY = 'admin_demo_student_list'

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

function pad2(n) {
  return String(n).padStart(2, '0')
}

function formatYmd(d) {
  const dt = new Date(d)
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`
}

function createSeed() {
  const jobs = ['前端开发', '后端开发', '测试工程师', '产品经理', 'UI 设计', '数据分析']
  const cities = ['上海', '北京', '深圳', '杭州', '成都', '南京']
  const majors = ['计算机科学与技术', '软件工程', '信息管理', '电子信息', '数学与应用数学']
  const schools = ['复旦大学', '上海交通大学', '同济大学', '华东师范大学', '上海大学']
  const statuses = ['在校', '已毕业', '实习中', '求职中']

  return Array.from({ length: 56 }).map((_, i) => {
    const id = i + 1
    const name = `学生${id}`
    const gender = id % 2 === 0 ? '女' : '男'
    const phone = `13${pad2((id % 90) + 10)}${String(10000000 + id).slice(1)}`
    const school = schools[id % schools.length]
    const major = majors[id % majors.length]
    const grade = ['大二', '大三', '大四', '研一', '研二'][id % 5]
    const jobIntention = jobs[id % jobs.length]
    const expectedCity = cities[(id + 2) % cities.length]
    const expectedSalaryK = 10 + (id % 8) * 2
    const jobStatus = statuses[id % statuses.length]
    const createdAt = formatYmd(Date.now() - id * 86400000)

    return {
      id,
      name,
      gender,
      phone,
      school,
      major,
      grade,
      graduationYear: 2026 + (id % 2),
      jobStatus,
      jobIntention,
      expectedCity,
      expectedSalaryMinK: expectedSalaryK,
      expectedSalaryMaxK: expectedSalaryK + 4,
      skills: id % 3 === 0 ? ['Vue', 'TypeScript'] : id % 3 === 1 ? ['Java', 'Spring'] : ['Python', 'SQL'],
      note: '',
      createdAt,
    }
  })
}

const students = ref(loadPersisted() ?? createSeed())

watch(
  students,
  (val) => persist(val),
  { deep: true },
)

const query = reactive({
  keyword: '',
  jobIntention: '',
  expectedCity: '',
  jobStatus: '',
})

const page = reactive({
  current: 1,
  size: 10,
})

const selection = ref([])

const jobIntentionOptions = computed(() =>
  Array.from(new Set(students.value.map((s) => s.jobIntention))).sort((a, b) => a.localeCompare(b)),
)
const cityOptions = computed(() =>
  Array.from(new Set(students.value.map((s) => s.expectedCity))).sort((a, b) => a.localeCompare(b)),
)
const jobStatusOptions = ['在校', '已毕业', '实习中', '求职中']

const filtered = computed(() => {
  const kw = query.keyword.trim().toLowerCase()
  return students.value.filter((s) => {
    const okKw =
      !kw ||
      s.name.toLowerCase().includes(kw) ||
      s.phone.includes(kw) ||
      s.school.toLowerCase().includes(kw) ||
      s.major.toLowerCase().includes(kw)
    const okJob = !query.jobIntention || s.jobIntention === query.jobIntention
    const okCity = !query.expectedCity || s.expectedCity === query.expectedCity
    const okStatus = !query.jobStatus || s.jobStatus === query.jobStatus
    return okKw && okJob && okCity && okStatus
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
  query.jobIntention = ''
  query.expectedCity = ''
  query.jobStatus = ''
  page.current = 1
}

function onSelectionChange(rows) {
  selection.value = rows
}

const hasSelection = computed(() => selection.value.length > 0)

const dialog = reactive({
  open: false,
  mode: 'create', // create | edit
  saving: false,
})

const formRef = ref()
const form = reactive({
  id: null,
  name: '',
  gender: '男',
  phone: '',
  school: '',
  major: '',
  grade: '',
  graduationYear: new Date().getFullYear(),
  jobStatus: '在校',
  jobIntention: '',
  expectedCity: '',
  expectedSalaryMinK: 10,
  expectedSalaryMaxK: 14,
  skills: [],
  note: '',
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '手机号格式不正确', trigger: 'blur' },
  ],
  school: [{ required: true, message: '请输入学校', trigger: 'blur' }],
  major: [{ required: true, message: '请输入专业', trigger: 'blur' }],
  grade: [{ required: true, message: '请输入年级', trigger: 'blur' }],
  graduationYear: [{ required: true, message: '请选择毕业年份', trigger: 'change' }],
  jobStatus: [{ required: true, message: '请选择求职状态', trigger: 'change' }],
  jobIntention: [{ required: true, message: '请输入意向岗位', trigger: 'blur' }],
  expectedCity: [{ required: true, message: '请输入期望城市', trigger: 'blur' }],
  expectedSalaryMinK: [{ required: true, message: '请输入期望薪资下限', trigger: 'blur' }],
  expectedSalaryMaxK: [{ required: true, message: '请输入期望薪资上限', trigger: 'blur' }],
}

const dialogTitle = computed(() => (dialog.mode === 'create' ? '新增学生' : '编辑学生'))

function nextId() {
  return students.value.reduce((m, r) => Math.max(m, r.id), 0) + 1
}

function openCreate() {
  dialog.mode = 'create'
  dialog.open = true
  Object.assign(form, {
    id: null,
    name: '',
    gender: '男',
    phone: '',
    school: '',
    major: '',
    grade: '',
    graduationYear: new Date().getFullYear(),
    jobStatus: '在校',
    jobIntention: '',
    expectedCity: '',
    expectedSalaryMinK: 10,
    expectedSalaryMaxK: 14,
    skills: [],
    note: '',
  })
}

function openEdit(row) {
  dialog.mode = 'edit'
  dialog.open = true
  Object.assign(form, JSON.parse(JSON.stringify(row)))
}

async function save() {
  if (!formRef.value) return
  await formRef.value.validate()

  if (Number(form.expectedSalaryMinK) > Number(form.expectedSalaryMaxK)) {
    ElMessage.error('期望薪资下限不能大于上限')
    return
  }

  dialog.saving = true
  try {
    const payload = {
      ...JSON.parse(JSON.stringify(form)),
      name: form.name.trim(),
      phone: String(form.phone).trim(),
      school: form.school.trim(),
      major: form.major.trim(),
      grade: form.grade.trim(),
      jobIntention: form.jobIntention.trim(),
      expectedCity: form.expectedCity.trim(),
      expectedSalaryMinK: Number(form.expectedSalaryMinK),
      expectedSalaryMaxK: Number(form.expectedSalaryMaxK),
    }

    if (dialog.mode === 'create') {
      students.value.unshift({
        ...payload,
        id: nextId(),
        createdAt: formatYmd(new Date()),
      })
      ElMessage.success('新增成功')
      dialog.open = false
      page.current = 1
      return
    }

    const idx = students.value.findIndex((s) => s.id === payload.id)
    if (idx === -1) {
      ElMessage.error('记录不存在或已被删除')
      dialog.open = false
      return
    }
    students.value[idx] = { ...students.value[idx], ...payload }
    ElMessage.success('保存成功')
    dialog.open = false
  } finally {
    dialog.saving = false
  }
}

async function removeOne(row) {
  await ElMessageBox.confirm(`确认删除学生「${row.name}」？`, '提示', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  })
  students.value = students.value.filter((s) => s.id !== row.id)
  ElMessage.success('删除成功')
}

async function removeSelected() {
  const count = selection.value.length
  if (!count) return

  await ElMessageBox.confirm(`确认批量删除选中的 ${count} 条学生记录？`, '提示', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  })

  const ids = new Set(selection.value.map((r) => r.id))
  students.value = students.value.filter((s) => !ids.has(s.id))
  selection.value = []
  ElMessage.success('批量删除成功')
}
</script>

<template>
  <div class="page">
    <el-card class="card" shadow="never">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" placeholder="姓名/手机号/学校/专业" clearable style="width: 240px" />
        </el-form-item>
        <el-form-item label="意向岗位">
          <el-select v-model="query.jobIntention" placeholder="全部" clearable style="width: 160px">
            <el-option v-for="j in jobIntentionOptions" :key="j" :label="j" :value="j" />
          </el-select>
        </el-form-item>
        <el-form-item label="期望城市">
          <el-select v-model="query.expectedCity" placeholder="全部" clearable style="width: 140px">
            <el-option v-for="c in cityOptions" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.jobStatus" placeholder="全部" clearable style="width: 140px">
            <el-option v-for="s in jobStatusOptions" :key="s" :label="s" :value="s" />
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
          <el-button type="primary" @click="openCreate">新增学生</el-button>
          <el-button type="danger" :disabled="!hasSelection" @click="removeSelected">批量删除</el-button>
        </div>
        <div class="right">
          <el-text type="info">共 {{ total }} 条</el-text>
        </div>
      </div>

      <el-table :data="pageRows" height="520" border @selection-change="onSelectionChange">
        <el-table-column type="selection" width="46" />
        <el-table-column prop="name" label="姓名" width="110" />
        <el-table-column prop="gender" label="性别" width="80" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="school" label="学校" min-width="150" />
        <el-table-column prop="major" label="专业" min-width="150" />
        <el-table-column prop="grade" label="年级" width="90" />
        <el-table-column prop="graduationYear" label="毕业" width="90" />
        <el-table-column prop="jobStatus" label="状态" width="90" />
        <el-table-column prop="jobIntention" label="意向岗位" min-width="140" />
        <el-table-column label="期望" width="150">
          <template #default="{ row }">{{ row.expectedCity }} / {{ row.expectedSalaryMinK }}-{{ row.expectedSalaryMaxK }}k</template>
        </el-table-column>
        <el-table-column label="技能" min-width="150">
          <template #default="{ row }">
            <el-space wrap>
              <el-tag v-for="t in row.skills" :key="t" size="small">{{ t }}</el-tag>
            </el-space>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="录入时间" width="110" />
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

    <el-dialog v-model="dialog.open" :title="dialogTitle" width="720px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="98px">
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" maxlength="20" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender">
                <el-radio-button label="男" />
                <el-radio-button label="女" />
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="11 位手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年级" prop="grade">
              <el-input v-model="form.grade" placeholder="如：大三 / 研一" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学校" prop="school">
              <el-input v-model="form.school" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="专业" prop="major">
              <el-input v-model="form.major" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="毕业年份" prop="graduationYear">
              <el-input-number v-model="form.graduationYear" :min="2020" :max="2035" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="求职状态" prop="jobStatus">
              <el-select v-model="form.jobStatus" style="width: 100%">
                <el-option v-for="s in jobStatusOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="意向岗位" prop="jobIntention">
              <el-input v-model="form.jobIntention" placeholder="如：前端开发" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="期望城市" prop="expectedCity">
              <el-input v-model="form.expectedCity" placeholder="如：上海" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="期望薪资(k)" prop="expectedSalaryMinK">
              <el-input-number v-model="form.expectedSalaryMinK" :min="1" :max="200" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="薪资上限(k)" prop="expectedSalaryMaxK">
              <el-input-number v-model="form.expectedSalaryMaxK" :min="1" :max="200" style="width: 100%" />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="技能标签">
              <el-select v-model="form.skills" multiple filterable allow-create default-first-option style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.note" type="textarea" :rows="3" maxlength="200" show-word-limit />
            </el-form-item>
          </el-col>
        </el-row>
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

