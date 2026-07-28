<template>
    <div>
        <!-- ================== 用户列表 ================== -->
        <el-card class="!border-none" shadow="never">
            <el-form class="mb-[-16px]" :model="userQuery" :inline="true">
                <el-form-item class="w-[280px]" label="用户昵称">
                    <el-input
                        v-model="userQuery.keyword"
                        placeholder="请输入用户昵称"
                        clearable
                        @keyup.enter="resetUserPage"
                    />
                </el-form-item>
                <el-form-item label="认证状态">
                    <el-select
                        v-model="userQuery.verify_status"
                        clearable
                        placeholder="全部"
                        class="!w-[140px]"
                    >
                        <el-option label="已认证" :value="1" />
                        <el-option label="未认证" :value="0" />
                    </el-select>
                </el-form-item>
                <el-form-item label="用户状态">
                    <el-select
                        v-model="userQuery.status"
                        clearable
                        placeholder="全部"
                        class="!w-[140px]"
                    >
                        <el-option label="启用" :value="1" />
                        <el-option label="禁用" :value="0" />
                    </el-select>
                </el-form-item>
                <el-form-item label="注册时间">
                    <daterange-picker
                        v-model:startTime="userQuery.create_time_start"
                        v-model:endTime="userQuery.create_time_end"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="resetUserPage">查询</el-button>
                    <el-button @click="resetUserParams">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="!border-none mt-4" shadow="never">
            <el-table
                size="large"
                v-loading="userPager.loading"
                :data="userPager.lists"
            >
                <el-table-column label="用户ID" prop="id" min-width="80" align="left" header-align="left" />
                <el-table-column label="用户头像" min-width="80" align="left" header-align="left">
                    <template #default="{ row }">
                        <el-avatar :src="row.avatar" :size="40" />
                    </template>
                </el-table-column>
                <el-table-column
                    label="用户昵称"
                    prop="nickname"
                    min-width="120"
                    align="left"
                    header-align="left"
                />
                <el-table-column label="手机号" prop="mobile" min-width="120" align="left" header-align="left" />
                <el-table-column
                    label="积分余额"
                    prop="integral"
                    min-width="100"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="累计打赏"
                    prop="total_reward"
                    min-width="100"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="累计充值"
                    prop="total_recharge"
                    min-width="110"
                    align="left"
                    header-align="left"
                />
                <el-table-column label="认证状态" min-width="90" align="left" header-align="left">
                    <template #default="{ row }">
                        <el-tag
                            :type="row.verify_status === 1 ? 'success' : 'info'"
                        >
                            {{
                                row.verify_status === 1 ? '已认证' : '未认证'
                            }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="用户状态" min-width="90" align="left" header-align="left">
                    <template #default="{ row }">
                        <el-tag
                            :type="row.status === 1 ? 'success' : 'danger'"
                        >
                            {{ row.status === 1 ? '启用' : '禁用' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column
                    label="注册时间"
                    prop="create_time"
                    min-width="150"
                    align="left"
                    header-align="left"
                />
                <el-table-column label="操作" min-width="140" align="left" header-align="left">
                    <template #default="{ row }">
                        <el-button
                            type="primary"
                            link
                            @click="openUserDetail(row)"
                        >
                            详情
                        </el-button>
                        <el-button
                            :type="row.status === 1 ? 'danger' : 'success'"
                            link
                            @click="toggleUserStatus(row)"
                        >
                            {{ row.status === 1 ? '禁用' : '启用' }}
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="flex justify-end mt-4">
                <pagination v-model="userPager" @change="getUserLists" />
            </div>
        </el-card>

        <!-- ================== 用户详情弹窗 ================== -->
        <el-dialog
            v-model="detailVisible"
            title="用户详情"
            width="960px"
            destroy-on-close
        >
            <template v-if="currentUser">
                <el-descriptions title="基本信息" :column="3" border>
                    <el-descriptions-item label="用户头像">
                        <el-avatar :src="currentUser.avatar" :size="50" />
                    </el-descriptions-item>
                    <el-descriptions-item label="用户昵称">
                        {{ currentUser.nickname }}
                    </el-descriptions-item>
                    <el-descriptions-item label="手机号码">
                        {{ currentUser.mobile }}
                    </el-descriptions-item>
                <el-descriptions-item label="积分余额">
                    {{ currentUser.integral }}
                    <el-button
                        class="ml-2"
                        type="primary"
                        link
                        size="small"
                        @click="openDeduct"
                    >
                        扣减积分
                    </el-button>
                </el-descriptions-item>
                    <el-descriptions-item label="累计打赏">
                        {{ currentUser.total_reward }}
                    </el-descriptions-item>
                    <el-descriptions-item label="累计充值">
                        {{ currentUser.total_recharge }}
                    </el-descriptions-item>
                    <el-descriptions-item label="用户状态">
                        <el-tag
                            :type="currentUser.status === 1 ? 'success' : 'danger'"
                        >
                            {{ currentUser.status === 1 ? '启用' : '禁用' }}
                        </el-tag>
                    </el-descriptions-item>
                </el-descriptions>

                <el-descriptions
                    class="mt-4"
                    title="认证信息"
                    :column="2"
                    border
                >
                    <el-descriptions-item label="微信号">
                        {{ currentUser.wechat || '-' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="真实姓名">
                        {{ currentUser.real_name || '-' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="身份证号码">
                        {{ currentUser.id_card || '-' }}
                    </el-descriptions-item>
                    <el-descriptions-item label="认证状态">
                        <el-tag
                            :type="
                                currentUser.verify_status === 1
                                    ? 'success'
                                    : 'info'
                            "
                        >
                            {{
                                currentUser.verify_status === 1
                                    ? '已认证'
                                    : '未认证'
                            }}
                        </el-tag>
                    </el-descriptions-item>
                </el-descriptions>

                <el-tabs v-model="detailTab" class="mt-4">
                    <el-tab-pane label="充值记录" name="recharge">
                        <el-table :data="pagedRecharge" size="default" border>
                            <el-table-column
                                type="index"
                                label="排序"
                                width="80"
                                align="center"
                                header-align="center"
                            />
                            <el-table-column
                                label="充值金额"
                                prop="amount"
                                align="right"
                                header-align="right"
                            />
                            <el-table-column
                                label="获得积分"
                                prop="integral"
                                align="right"
                                header-align="right"
                            />
                            <el-table-column
                                label="充值时间"
                                prop="time"
                                min-width="170"
                            />
                        </el-table>
                        <div class="flex justify-end mt-4">
                            <el-pagination
                                v-model:current-page="rechargePager.page"
                                :page-size="rechargePager.size"
                                :total="rechargeRecords.length"
                                layout="total, prev, pager, next"
                                background
                                small
                            />
                        </div>
                    </el-tab-pane>
                    <el-tab-pane label="打赏记录" name="reward">
                        <el-table :data="pagedReward" size="default" border>
                            <el-table-column
                                type="index"
                                label="排序"
                                width="80"
                                align="center"
                                header-align="center"
                            />
                            <el-table-column
                                label="DM 名称"
                                prop="dm_name"
                                min-width="170"
                            />
                            <el-table-column
                                label="打赏积分"
                                prop="points"
                                align="right"
                                header-align="right"
                            />
                            <el-table-column
                                label="剩余积分"
                                prop="remain"
                                align="right"
                                header-align="right"
                            />
                            <el-table-column
                                label="打赏时间"
                                prop="time"
                                min-width="170"
                            />
                        </el-table>
                        <div class="flex justify-end mt-4">
                            <el-pagination
                                v-model:current-page="rewardPager.page"
                                :page-size="rewardPager.size"
                                :total="rewardRecords.length"
                                layout="total, prev, pager, next"
                                background
                                small
                            />
                        </div>
                    </el-tab-pane>
                </el-tabs>
            </template>
        </el-dialog>

        <!-- ================== 扣减积分弹窗 ================== -->
        <el-dialog
            v-model="deductVisible"
            title="扣减积分"
            width="420px"
            destroy-on-close
        >
            <el-form label-width="80px">
                <el-form-item label="当前积分">
                    <span class="text-base">{{ currentUser?.integral }}</span>
                </el-form-item>
                <el-form-item label="扣减数量" required>
                    <el-input-number
                        v-model="deductAmount"
                        :min="1"
                        :max="currentUser?.integral || 0"
                        controls-position="right"
                    />
                </el-form-item>
                <el-form-item label="扣减后">
                    <span class="text-base">
                        {{ (currentUser?.integral || 0) - deductAmount }}
                    </span>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="deductVisible = false">取消</el-button>
                <el-button type="primary" @click="submitDeduct">
                    确认扣减
                </el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup name="consumerLists">
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import { usePaging } from '@/hooks/usePaging'

// ========== Mock 数据（对接后端时直接替换 fetchUserListMock 即可） ==========

const mockUserList = [
    {
        id: 10001,
        avatar: 'https://i.pravatar.cc/80?img=11',
        nickname: '张小明',
        mobile: '13800138001',
        integral: 2580,
        total_reward: 1280,
        total_recharge: '¥ 3,200.00',
        verify_status: 1,
        status: 1,
        create_time: '2026-05-12 14:32:10',
        wechat: 'zhangxm_05',
        real_name: '张小明',
        id_card: '320101199005121234'
    },
    {
        id: 10002,
        avatar: 'https://i.pravatar.cc/80?img=12',
        nickname: '李小红',
        mobile: '13900139002',
        integral: 1860,
        total_reward: 980,
        total_recharge: '¥ 1,800.00',
        verify_status: 1,
        status: 1,
        create_time: '2026-05-15 09:21:45',
        wechat: 'lixh_99',
        real_name: '李小红',
        id_card: '320101199103051234'
    },
    {
        id: 10003,
        avatar: 'https://i.pravatar.cc/80?img=13',
        nickname: '王大力',
        mobile: '13700137003',
        integral: 920,
        total_reward: 460,
        total_recharge: '¥ 800.00',
        verify_status: 0,
        status: 1,
        create_time: '2026-06-02 11:08:30',
        wechat: '',
        real_name: '',
        id_card: ''
    },
    {
        id: 10004,
        avatar: 'https://i.pravatar.cc/80?img=14',
        nickname: '赵小芳',
        mobile: '13600136004',
        integral: 5240,
        total_reward: 3200,
        total_recharge: '¥ 6,500.00',
        verify_status: 1,
        status: 1,
        create_time: '2026-06-08 16:55:20',
        wechat: 'zhaoxf_88',
        real_name: '赵小芳',
        id_card: '320101199207081234'
    },
    {
        id: 10005,
        avatar: 'https://i.pravatar.cc/80?img=15',
        nickname: '陈阿伟',
        mobile: '13500135005',
        integral: 320,
        total_reward: 120,
        total_recharge: '¥ 200.00',
        verify_status: 0,
        status: 0,
        create_time: '2026-06-15 20:14:08',
        wechat: '',
        real_name: '',
        id_card: ''
    },
    {
        id: 10006,
        avatar: 'https://i.pravatar.cc/80?img=16',
        nickname: '林晓晓',
        mobile: '13400134006',
        integral: 4180,
        total_reward: 2100,
        total_recharge: '¥ 4,200.00',
        verify_status: 1,
        status: 1,
        create_time: '2026-06-22 10:42:18',
        wechat: 'linxx_xx',
        real_name: '林晓晓',
        id_card: '320101199311221234'
    },
    {
        id: 10007,
        avatar: 'https://i.pravatar.cc/80?img=17',
        nickname: '黄子轩',
        mobile: '13300133007',
        integral: 1560,
        total_reward: 720,
        total_recharge: '¥ 1,500.00',
        verify_status: 0,
        status: 1,
        create_time: '2026-07-01 13:28:55',
        wechat: '',
        real_name: '',
        id_card: ''
    },
    {
        id: 10008,
        avatar: 'https://i.pravatar.cc/80?img=18',
        nickname: '吴小敏',
        mobile: '13200132008',
        integral: 6890,
        total_reward: 4200,
        total_recharge: '¥ 8,800.00',
        verify_status: 1,
        status: 1,
        create_time: '2026-07-08 17:06:32',
        wechat: 'wuxm_mm',
        real_name: '吴小敏',
        id_card: '320101199402151234'
    },
    {
        id: 10009,
        avatar: 'https://i.pravatar.cc/80?img=19',
        nickname: '周大壮',
        mobile: '13100131009',
        integral: 480,
        total_reward: 200,
        total_recharge: '¥ 500.00',
        verify_status: 0,
        status: 0,
        create_time: '2026-07-15 09:14:47',
        wechat: '',
        real_name: '',
        id_card: ''
    },
    {
        id: 10010,
        avatar: 'https://i.pravatar.cc/80?img=20',
        nickname: '郑文静',
        mobile: '13000130010',
        integral: 3760,
        total_reward: 1860,
        total_recharge: '¥ 3,600.00',
        verify_status: 1,
        status: 1,
        create_time: '2026-07-20 14:50:22',
        wechat: 'zhengwj_jing',
        real_name: '郑文静',
        id_card: '320101199505031234'
    }
]

const mockRecharge = [
    { amount: '¥ 500.00', integral: 500, time: '2026-07-20 14:30:22' },
    { amount: '¥ 1,000.00', integral: 1000, time: '2026-07-15 10:12:08' },
    { amount: '¥ 200.00', integral: 200, time: '2026-06-30 19:45:33' },
    { amount: '¥ 800.00', integral: 800, time: '2026-06-15 11:25:17' },
    { amount: '¥ 1,500.00', integral: 1500, time: '2026-05-28 16:08:52' }
]

const mockReward = [
    {
        dm_name: '虚拟主播·小爱',
        points: 500,
        remain: 2080,
        time: '2026-07-22 21:15:42'
    },
    {
        dm_name: '虚拟主播·星河',
        points: 300,
        remain: 2580,
        time: '2026-07-18 20:42:18'
    },
    {
        dm_name: '虚拟主播·洛丽塔',
        points: 200,
        remain: 2880,
        time: '2026-07-12 14:08:55'
    },
    {
        dm_name: '虚拟主播·小雪',
        points: 180,
        remain: 3080,
        time: '2026-07-05 19:30:24'
    },
    {
        dm_name: '虚拟主播·冰冰',
        points: 100,
        remain: 3260,
        time: '2026-06-28 22:55:08'
    }
]

// 通用筛选 + 分页（mock 过滤）
const filterAndPaginate = (list: any[], params: any) => {
    let result = [...list]
    const keyword = (params.keyword || '').trim()
    if (keyword) {
        result = result.filter(
            (it) =>
                (it.nickname && it.nickname.includes(keyword)) ||
                (it.real_name && it.real_name.includes(keyword))
        )
    }
    if (
        params.verify_status !== '' &&
        params.verify_status !== undefined &&
        params.verify_status !== null
    ) {
        result = result.filter(
            (it) => it.verify_status === Number(params.verify_status)
        )
    }
    if (
        params.status !== '' &&
        params.status !== undefined &&
        params.status !== null
    ) {
        result = result.filter((it) => it.status === Number(params.status))
    }
    const total = result.length
    const page = params.page_no || 1
    const size = params.page_size || 15
    const lists = result.slice((page - 1) * size, page * size)
    return { count: total, lists, extend: {} }
}

const fetchUserListMock = (params: any) =>
    new Promise((resolve) =>
        setTimeout(() => resolve(filterAndPaginate(mockUserList, params)), 150)
    )

// ========== 用户列表 ==========
const userQuery = reactive({
    keyword: '',
    verify_status: '' as number | '',
    status: '' as number | '',
    create_time_start: '',
    create_time_end: ''
})

const {
    pager: userPager,
    getLists: getUserLists,
    resetPage: resetUserPage,
    resetParams: resetUserParams
} = usePaging({
    fetchFun: fetchUserListMock,
    params: userQuery
})

// ========== 用户详情弹窗 ==========
const detailVisible = ref(false)
const detailTab = ref<'recharge' | 'reward'>('recharge')
const currentUser = ref<any>(null)
const rechargeRecords = ref<any[]>([])
const rewardRecords = ref<any[]>([])

const rechargePager = reactive({ page: 1, size: 5 })
const rewardPager = reactive({ page: 1, size: 5 })

const pagedRecharge = computed(() =>
    rechargeRecords.value.slice(
        (rechargePager.page - 1) * rechargePager.size,
        rechargePager.page * rechargePager.size
    )
)
const pagedReward = computed(() =>
    rewardRecords.value.slice(
        (rewardPager.page - 1) * rewardPager.size,
        rewardPager.page * rewardPager.size
    )
)

const openUserDetail = (row: any) => {
    currentUser.value = { ...row }
    rechargeRecords.value = [...mockRecharge]
    rewardRecords.value = [...mockReward]
    rechargePager.page = 1
    rewardPager.page = 1
    detailTab.value = 'recharge'
    detailVisible.value = true
}

// ========== 扣减积分弹窗（仅能减少，不可增加） ==========
const deductVisible = ref(false)
const deductAmount = ref(1)

const openDeduct = () => {
    if (!currentUser.value) return
    if (currentUser.value.integral <= 0) {
        ElMessage.warning('该用户积分已为 0，无法扣减')
        return
    }
    deductAmount.value = 1
    deductVisible.value = true
}

const submitDeduct = () => {
    if (!currentUser.value) return
    const max = currentUser.value.integral
    // 扣减数量只能在 1 ~ 当前余额 之间，从设计上杜绝「增加」积分
    if (deductAmount.value < 1 || deductAmount.value > max) {
        ElMessage.warning(`扣减数量需在 1 ~ ${max} 之间`)
        return
    }
    const idx = mockUserList.findIndex((u) => u.id === currentUser.value.id)
    if (idx >= 0) mockUserList[idx].integral -= deductAmount.value
    currentUser.value.integral -= deductAmount.value
    ElMessage.success(`已扣减 ${deductAmount.value} 积分`)
    deductVisible.value = false
    getUserLists()
}

const toggleUserStatus = (row: any) => {
    const next = row.status === 1 ? 0 : 1
    const text = next === 1 ? '启用' : '禁用'
    ElMessageBox.confirm(`确认${text}该用户吗？`, '提示', { type: 'warning' })
        .then(() => {
            const idx = mockUserList.findIndex((u) => u.id === row.id)
            if (idx >= 0) mockUserList[idx].status = next
            ElMessage.success(`${text}成功`)
            getUserLists()
        })
        .catch(() => {})
}

getUserLists()
</script>

<style lang="scss" scoped></style>
