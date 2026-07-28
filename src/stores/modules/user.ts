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

// 前端兜底注入「门店管理」顶级栏目：位于「用户管理」下方，
// 下含「门店统计」「门店列表」两个二级栏目。
const injectStoreMenu = (menus: any[]): void => {
    if (!Array.isArray(menus)) return
    // 1. 找到「用户管理」顶级栏目（其 children 含 consumer/lists）
    const userMgmtIndex = menus.findIndex(
        (menu: any) =>
            Array.isArray(menu.children) &&
            menu.children.some(
                (child: any) =>
                    typeof child.component === 'string' &&
                    child.component.includes('consumer/lists')
            )
    )
    if (userMgmtIndex < 0) return
    // 2. 防止重复注入
    if (
        menus.some(
            (menu: any) =>
                typeof menu.component === 'string' &&
                menu.component.includes('store/statistics')
        )
    )
        return
    // 3. 构造「门店管理」顶级菜单 + 两个二级栏目
    const storeMenu = {
        id: 'frontend_store',
        pid: 0,
        name: '门店管理',
        paths: 'store',
        component: 'store/index',
        type: MenuEnum.MENU,
        is_show: 1,
        is_cache: 0,
        perms: '',
        params: '',
        icon: '',
        selected: '',
        children: [
            {
                id: 'frontend_store_statistics',
                pid: 'frontend_store',
                name: '门店统计',
                paths: 'statistics',
                component: 'store/statistics/index',
                type: MenuEnum.MENU,
                is_show: 1,
                is_cache: 0,
                perms: '',
                params: '',
                icon: '',
                selected: '',
                children: []
            },
            {
                id: 'frontend_store_lists',
                pid: 'frontend_store',
                name: '门店列表',
                paths: 'lists',
                component: 'store/lists/index',
                type: MenuEnum.MENU,
                is_show: 1,
                is_cache: 0,
                perms: '',
                params: '',
                icon: '',
                selected: '',
                children: []
            }
        ]
    }
    // 4. 插入到「用户管理」之后（splice 会修改原数组，进而被 filterAsyncRoutes 读取）
    menus.splice(userMgmtIndex + 1, 0, storeMenu)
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
                        // 前端兜底注入「门店管理」顶级栏目（位于用户管理下方）
                        injectStoreMenu(data.menu)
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
