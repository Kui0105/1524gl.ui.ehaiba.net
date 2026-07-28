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
            const isParent = menu.children.some(
                (child: any) =>
                    typeof child.component === 'string' &&
                    child.component.includes('consumer/lists')
            )
            if (isParent) {
                const exists = menu.children.some(
                    (child: any) =>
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
                typeof menu.component === 'string' && menu.component.includes('store/statistics')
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

// 前端兜底替换【财务管理】的二级栏目：充值配置 / 充值记录 / 打赏记录。
// 后端 menu 中"财务管理"下原本含余额明细/退款记录等不再需要的二级菜单，
// 这里直接覆盖其 children，让侧边栏展示为新的三个栏目。
const injectFinanceMenu = (menus: any[]): void => {
    if (!Array.isArray(menus)) return
    // 兼容两种位置：
    // 1) "财务管理"作为顶级菜单（含 finance 子项的菜单）
    // 2) "财务管理"被嵌套在别的顶级菜单里
    const findFinanceMenu = (list: any[]): any | null => {
        for (const m of list) {
            if (
                Array.isArray(m.children) &&
                m.children.some(
                    (c: any) =>
                        typeof c.component === 'string' &&
                        (c.component.includes('finance/recharge_record') ||
                            c.component.includes('finance/refund_record') ||
                            c.component.includes('finance/balance_details'))
                )
            ) {
                return m
            }
            if (Array.isArray(m.children)) {
                const found = findFinanceMenu(m.children)
                if (found) return found
            }
        }
        return null
    }
    const financeMenu = findFinanceMenu(menus)
    if (!financeMenu) return
    // 覆盖 children：充值配置 / 充值记录 / 打赏记录
    financeMenu.children = [
        {
            id: 'frontend_finance_recharge_config',
            pid: financeMenu.id,
            name: '充值配置',
            paths: 'recharge_config',
            component: 'finance/recharge_config/index',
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
            id: 'frontend_finance_recharge_record',
            pid: financeMenu.id,
            name: '充值记录',
            paths: 'recharge_record',
            component: 'finance/recharge_record/index',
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
            id: 'frontend_finance_reward_record',
            pid: financeMenu.id,
            name: '打赏记录',
            paths: 'reward_record',
            component: 'finance/reward_record/index',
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

// 前端兜底注入「签到管理」顶级栏目：位于「财务管理」下方，
// 下含「签到配置」「签到记录」两个二级栏目。
const injectSigninMenu = (menus: any[]): void => {
    if (!Array.isArray(menus)) return
    // 防止重复注入
    if (menus.some((m: any) => m.id === 'frontend_signin')) return
    // 找到「财务管理」顶级菜单（其 children 含 finance 子项）
    const financeIdx = menus.findIndex(
        (m: any) =>
            Array.isArray(m.children) &&
            m.children.some(
                (c: any) =>
                    typeof c.component === 'string' &&
                    (c.component.includes('finance/recharge_config') ||
                        c.component.includes('finance/recharge_record') ||
                        c.component.includes('finance/reward_record'))
            )
    )
    if (financeIdx < 0) return
    const signinMenu = {
        id: 'frontend_signin',
        pid: 0,
        name: '签到管理',
        paths: 'signin',
        component: '',
        type: MenuEnum.CATALOGUE,
        is_show: 1,
        is_cache: 0,
        perms: '',
        params: '',
        icon: '',
        selected: '',
        children: [
            {
                id: 'frontend_signin_config',
                pid: 'frontend_signin',
                name: '签到配置',
                paths: 'config',
                component: 'signin/config/index',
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
                id: 'frontend_signin_record',
                pid: 'frontend_signin',
                name: '签到记录',
                paths: 'record',
                component: 'signin/record/index',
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
    menus.splice(financeIdx + 1, 0, signinMenu)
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
                        // 前端兜底替换【财务管理】二级栏目：充值配置/充值记录/打赏记录
                        injectFinanceMenu(data.menu)
                        // 前端兜底注入「签到管理」顶级栏目到财务管理下方
                        injectSigninMenu(data.menu)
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
