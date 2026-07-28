import { defineStore } from 'pinia'
import type { RouteRecordRaw } from 'vue-router'

import { getUserInfo, login, logout } from '@/api/user'
import { TOKEN_KEY } from '@/enums/cacheEnums'
import { MenuEnum } from '@/enums/appEnums'
import { PageEnum } from '@/enums/pageEnum'
import router, { filterAsyncRoutes } from '@/router'
import { clearAuthInfo, getToken } from '@/utils/auth'
import cache from '@/utils/cache'

// 前端兜底注入「实名认证」栏目：作为「用户管理」的下级菜单，
// 不依赖后端菜单配置即可在侧边栏出现并直接访问。
const injectVerifyMenu = (menus: any[]): boolean => {
    if (!Array.isArray(menus)) return false
    for (const menu of menus) {
        if (Array.isArray(menu.children)) {
            // 找到包含「用户列表」页面的父级（用户管理）。
            // 后端 component 可能带 /index 后缀，故用 includes 模糊匹配。
            const isParent = menu.children.some((child: any) =>
                typeof child.component === 'string' &&
                child.component.includes('consumer/lists')
            )
            if (isParent) {
                const exists = menu.children.some((child: any) =>
                    typeof child.component === 'string' &&
                    child.component.includes('consumer/verify')
                )
                if (!exists) {
                    menu.children.push({
                        id: 'frontend_consumer_verify',
                        pid: menu.id,
                        name: '实名认证',
                        paths: 'verify',
                        // 必须写完整文件前缀，loadRouteView 按 `/${component}.vue` 匹配
                        component: 'consumer/verify/index',
                        type: MenuEnum.MENU,
                        is_show: 1,
                        is_cache: 0,
                        perms: '',
                        params: '',
                        icon: '',
                        selected: '',
                        children: []
                    })
                }
                return true
            }
            if (injectVerifyMenu(menu.children)) return true
        }
    }
    return false
}

export interface UserState {
    token: string
    userInfo: Record<string, any>
    routes: RouteRecordRaw[]
    perms: string[]
}

const useUserStore = defineStore({
    id: 'user',
    state: (): UserState => ({
        token: getToken() || '',
        // 用户信息
        userInfo: {},
        // 路由
        routes: [],
        // 权限
        perms: []
    }),
    getters: {},
    actions: {
        resetState() {
            this.token = ''
            this.userInfo = {}
            this.perms = []
        },
        login(playload: any) {
            const { account, password } = playload
            return new Promise((resolve, reject) => {
                login({
                    account: account.trim(),
                    password: password
                })
                    .then((data) => {
                        this.token = data.token
                        cache.set(TOKEN_KEY, data.token)
                        resolve(data)
                    })
                    .catch((error) => {
                        reject(error)
                    })
            })
        },
        logout() {
            return new Promise((resolve, reject) => {
                logout()
                    .then(async (data) => {
                        this.token = ''
                        await router.push(PageEnum.LOGIN)
                        clearAuthInfo()
                        resolve(data)
                    })
                    .catch((error) => {
                        reject(error)
                    })
            })
        },
        getUserInfo() {
            return new Promise((resolve, reject) => {
                getUserInfo()
                    .then((data) => {
                        this.userInfo = data.user
                        this.perms = data.permissions
                        // 前端兜底注入「实名认证」栏目到用户管理下级
                        injectVerifyMenu(data.menu)
                        this.routes = filterAsyncRoutes(data.menu)
                        resolve(data)
                    })
                    .catch((error) => {
                        reject(error)
                    })
            })
        }
    }
})

export default useUserStore
