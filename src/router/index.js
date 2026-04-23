import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../store/user'

const Login = () => import('../views/Login.vue')
const Layout = () => import('../layout/index.vue')
const Dashboard = () => import('../views/Dashboard.vue')
const DataList = () => import('../views/DataList.vue')
const StudentList = () => import('../views/StudentList.vue')

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: Login,
      meta: { title: '登录' },
    },
    {
      path: '/',
      component: Layout,
      redirect: '/dashboard',
      meta: { title: '主页' },
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: Dashboard,
          meta: { title: '首页' },
        },
        {
          path: 'data',
          name: 'Data',
          component: DataList,
          meta: { title: '数据管理' },
        },
        {
          path: 'students',
          name: 'Students',
          component: StudentList,
          meta: { title: '学生管理' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})

router.beforeEach((to) => {
  const user = useUserStore()

  if (!user.isLoggedIn && to.path !== '/login') {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (user.isLoggedIn && to.path === '/login') {
    return { path: '/dashboard' }
  }
})

export default router

