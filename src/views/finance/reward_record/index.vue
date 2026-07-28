<template>
    <div>
        <!-- ================== 顶部筛选 ================== -->
        <el-card class="!border-none" shadow="never">
            <el-form class="mb-[-16px]" :model="rewardQuery" :inline="true">
                <el-form-item class="w-[280px]" label="用户信息">
                    <el-input
                        v-model="rewardQuery.user_info"
                        placeholder="用户昵称/ID"
                        clearable
                        @keyup.enter="resetRewardPage"
                    />
                </el-form-item>
                <el-form-item class="w-[280px]" label="门店名称">
                    <el-select
                        v-model="rewardQuery.store_name"
                        clearable
                        filterable
                        placeholder="全部门店"
                        class="!w-[200px]"
                        @change="onStoreChange"
                    >
                        <el-option
                            v-for="s in storeOptions"
                            :key="s"
                            :label="s"
                            :value="s"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item class="w-[280px]" label="DM 名称">
                    <el-select
                        v-model="rewardQuery.dm_name"
                        clearable
                        filterable
                        placeholder="全部 DM"
                        class="!w-[200px]"
                        :disabled="!rewardQuery.store_name"
                    >
                        <el-option
                            v-for="d in dmOptions"
                            :key="d"
                            :label="d"
                            :value="d"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item label="期数">
                    <el-select
                        v-model="rewardQuery.period"
                        clearable
                        placeholder="全部期数"
                        class="!w-[140px]"
                    >
                        <el-option
                            v-for="p in periodOptions"
                            :key="p"
                            :label="`第 ${p} 期`"
                            :value="p"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item label="打赏时间">
                    <daterange-picker
                        v-model:startTime="rewardQuery.start_time"
                        v-model:endTime="rewardQuery.end_time"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="resetRewardPage">查询</el-button>
                    <el-button @click="resetRewardParams">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- ================== 卡片数据 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div class="stat-card">
                    <div class="stat-card__label">今日打赏总额（元）</div>
                    <div class="stat-card__value">
                        ¥ {{ kpi.todayAmount.toLocaleString() }}
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card__label">本月打赏总额（元）</div>
                    <div class="stat-card__value">
                        ¥ {{ kpi.monthAmount.toLocaleString() }}
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card__label">累计打赏积分总额</div>
                    <div class="stat-card__value">
                        {{ kpi.totalPoints.toLocaleString() }}
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card__label">累计打赏笔数</div>
                    <div class="stat-card__value">
                        {{ kpi.totalCount.toLocaleString() }}
                    </div>
                </div>
            </div>
        </el-card>

        <!-- ================== 打赏记录列表 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <template #header>
                <div class="flex items-center justify-between">
                    <span class="card-title">打赏记录</span>
                    <el-button
                        type="primary"
                        :loading="exporting"
                        @click="exportReward"
                    >
                        导出 Excel
                    </el-button>
                </div>
            </template>
            <el-table
                size="large"
                :data="pagedRewardList"
                v-loading="loading"
                border
                stripe
            >
                <el-table-column
                    label="用户 ID/昵称"
                    min-width="180"
                    align="left"
                    header-align="left"
                >
                    <template #default="{ row }">
                        <div class="flex items-center">
                            <image-contain
                                class="flex-none mr-2"
                                :src="row.avatar"
                                :width="32"
                                :height="32"
                                preview-teleported
                                fit="contain"
                            />
                            <span>{{ row.user_id }} / {{ row.nickname }}</span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column
                    label="DM 名称"
                    prop="dm_name"
                    min-width="160"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="所属门店"
                    prop="store_name"
                    min-width="180"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="期数"
                    min-width="100"
                    align="center"
                    header-align="center"
                >
                    <template #default="{ row }"> 第 {{ row.period }} 期 </template>
                </el-table-column>
                <el-table-column
                    label="打赏积分"
                    prop="points"
                    min-width="110"
                    align="right"
                    header-align="right"
                >
                    <template #default="{ row }">
                        {{ row.points.toLocaleString() }}
                    </template>
                </el-table-column>
                <el-table-column
                    label="打赏时间"
                    prop="create_time"
                    min-width="170"
                    align="left"
                    header-align="left"
                />
            </el-table>
            <div class="flex justify-end mt-4">
                <el-pagination
                    v-model:current-page="pager.page"
                    :page-size="pager.size"
                    :total="filteredRewardList.length"
                    layout="total, prev, pager, next"
                    background
                    small
                />
            </div>
        </el-card>

        <!-- ================== 规则说明 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <template #header>
                <span class="card-title">规则说明</span>
            </template>
            <el-table :data="ruleList" border>
                <el-table-column
                    label="规则"
                    prop="rule"
                    width="200"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="说明"
                    prop="desc"
                    align="left"
                    header-align="left"
                />
            </el-table>
        </el-card>
    </div>
</template>

<script lang="ts" setup name="financeRewardRecord">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

// ========== Mock 数据 ==========
interface RewardRecord {
    id: number
    user_id: number
    nickname: string
    avatar: string
    dm_name: string
    store_name: string
    period: number
    points: number
    amount: number // 1元=100积分，则积分/100=金额（mock 换算）
    create_time: string
}

const mockRewardList: RewardRecord[] = [
    {
        id: 1,
        user_id: 10001,
        nickname: '张小明',
        avatar: '',
        dm_name: '虚拟主播·星河',
        store_name: '星辰咖啡 · 五道口店',
        period: 5,
        points: 200,
        amount: 2,
        create_time: '2026-07-27 09:32:18'
    },
    {
        id: 2,
        user_id: 10002,
        nickname: '李小红',
        avatar: '',
        dm_name: '虚拟主播·小爱',
        store_name: '云端音乐 · 国贸店',
        period: 3,
        points: 500,
        amount: 5,
        create_time: '2026-07-27 10:18:42'
    },
    {
        id: 3,
        user_id: 10003,
        nickname: '王大力',
        avatar: '',
        dm_name: '虚拟主播·洛丽塔',
        store_name: '次元空间 · 中关村店',
        period: 7,
        points: 1000,
        amount: 10,
        create_time: '2026-07-27 11:45:30'
    },
    {
        id: 4,
        user_id: 10004,
        nickname: '赵小芳',
        avatar: '',
        dm_name: '虚拟主播·小雪',
        store_name: '微醺酒馆 · 三里屯店',
        period: 2,
        points: 300,
        amount: 3,
        create_time: '2026-07-27 13:08:55'
    },
    {
        id: 5,
        user_id: 10005,
        nickname: '陈阿伟',
        avatar: '',
        dm_name: '虚拟主播·冰冰',
        store_name: '星空 KTV · 西直门店',
        period: 4,
        points: 800,
        amount: 8,
        create_time: '2026-07-27 14:22:11'
    },
    {
        id: 6,
        user_id: 10006,
        nickname: '林晓晓',
        avatar: '',
        dm_name: '虚拟主播·星野',
        store_name: '星辰咖啡 · 五道口店',
        period: 6,
        points: 1500,
        amount: 15,
        create_time: '2026-07-27 15:36:42'
    },
    {
        id: 7,
        user_id: 10007,
        nickname: '黄子轩',
        avatar: '',
        dm_name: '虚拟主播·星河',
        store_name: '云端音乐 · 国贸店',
        period: 1,
        points: 200,
        amount: 2,
        create_time: '2026-07-27 16:48:08'
    },
    {
        id: 8,
        user_id: 10008,
        nickname: '吴小敏',
        avatar: '',
        dm_name: '虚拟主播·小爱',
        store_name: '次元空间 · 中关村店',
        period: 5,
        points: 600,
        amount: 6,
        create_time: '2026-07-27 17:15:24'
    },
    {
        id: 9,
        user_id: 10009,
        nickname: '周大壮',
        avatar: '',
        dm_name: '虚拟主播·洛丽塔',
        store_name: '微醺酒馆 · 三里屯店',
        period: 3,
        points: 1000,
        amount: 10,
        create_time: '2026-07-27 18:42:36'
    },
    {
        id: 10,
        user_id: 10010,
        nickname: '郑文静',
        avatar: '',
        dm_name: '虚拟主播·小雪',
        store_name: '星空 KTV · 西直门店',
        period: 2,
        points: 400,
        amount: 4,
        create_time: '2026-07-27 19:08:55'
    },
    {
        id: 11,
        user_id: 10011,
        nickname: '钱多多',
        avatar: '',
        dm_name: '虚拟主播·冰冰',
        store_name: '星辰咖啡 · 五道口店',
        period: 4,
        points: 1200,
        amount: 12,
        create_time: '2026-07-26 10:25:18'
    },
    {
        id: 12,
        user_id: 10012,
        nickname: '孙小美',
        avatar: '',
        dm_name: '虚拟主播·星野',
        store_name: '云端音乐 · 国贸店',
        period: 6,
        points: 800,
        amount: 8,
        create_time: '2026-07-26 14:42:30'
    },
    {
        id: 13,
        user_id: 10013,
        nickname: '李子轩',
        avatar: '',
        dm_name: '虚拟主播·星河',
        store_name: '次元空间 · 中关村店',
        period: 7,
        points: 500,
        amount: 5,
        create_time: '2026-07-25 09:18:55'
    },
    {
        id: 14,
        user_id: 10014,
        nickname: '徐若兰',
        avatar: '',
        dm_name: '虚拟主播·小爱',
        store_name: '微醺酒馆 · 三里屯店',
        period: 1,
        points: 2000,
        amount: 20,
        create_time: '2026-07-25 11:32:08'
    },
    {
        id: 15,
        user_id: 10015,
        nickname: '何小军',
        avatar: '',
        dm_name: '虚拟主播·洛丽塔',
        store_name: '星空 KTV · 西直门店',
        period: 3,
        points: 300,
        amount: 3,
        create_time: '2026-07-24 13:46:22'
    },
    {
        id: 16,
        user_id: 10016,
        nickname: '范静静',
        avatar: '',
        dm_name: '虚拟主播·小雪',
        store_name: '星辰咖啡 · 五道口店',
        period: 5,
        points: 1000,
        amount: 10,
        create_time: '2026-07-23 15:08:42'
    },
    {
        id: 17,
        user_id: 10001,
        nickname: '张小明',
        avatar: '',
        dm_name: '虚拟主播·冰冰',
        store_name: '云端音乐 · 国贸店',
        period: 2,
        points: 500,
        amount: 5,
        create_time: '2026-07-22 16:24:18'
    },
    {
        id: 18,
        user_id: 10002,
        nickname: '李小红',
        avatar: '',
        dm_name: '虚拟主播·星野',
        store_name: '次元空间 · 中关村店',
        period: 4,
        points: 1500,
        amount: 15,
        create_time: '2026-07-21 18:36:30'
    },
    {
        id: 19,
        user_id: 10003,
        nickname: '王大力',
        avatar: '',
        dm_name: '虚拟主播·星河',
        store_name: '微醺酒馆 · 三里屯店',
        period: 6,
        points: 800,
        amount: 8,
        create_time: '2026-07-20 19:42:11'
    },
    {
        id: 20,
        user_id: 10004,
        nickname: '赵小芳',
        avatar: '',
        dm_name: '虚拟主播·小爱',
        store_name: '星空 KTV · 西直门店',
        period: 1,
        points: 200,
        amount: 2,
        create_time: '2026-07-18 21:08:55'
    },
    {
        id: 21,
        user_id: 10005,
        nickname: '陈阿伟',
        avatar: '',
        dm_name: '虚拟主播·洛丽塔',
        store_name: '星辰咖啡 · 五道口店',
        period: 7,
        points: 1200,
        amount: 12,
        create_time: '2026-07-15 10:15:32'
    },
    {
        id: 22,
        user_id: 10006,
        nickname: '林晓晓',
        avatar: '',
        dm_name: '虚拟主播·小雪',
        store_name: '云端音乐 · 国贸店',
        period: 3,
        points: 600,
        amount: 6,
        create_time: '2026-07-12 12:42:08'
    }
]

// ========== 联动筛选项 ==========
const storeOptions = computed(() =>
    Array.from(new Set(mockRewardList.map((r) => r.store_name)))
)

const dmOptions = computed(() => {
    const store = rewardQuery.store_name
    if (!store) return []
    return Array.from(
        new Set(
            mockRewardList
                .filter((r) => r.store_name === store)
                .map((r) => r.dm_name)
        )
    )
})

const periodOptions = computed(() => {
    let pool = mockRewardList
    if (rewardQuery.store_name) {
        pool = pool.filter((r) => r.store_name === rewardQuery.store_name)
    }
    if (rewardQuery.dm_name) {
        pool = pool.filter((r) => r.dm_name === rewardQuery.dm_name)
    }
    return Array.from(new Set(pool.map((r) => r.period))).sort((a, b) => a - b)
})

const onStoreChange = () => {
    // 切换门店时清空 DM 与期数，避免数据矛盾
    rewardQuery.dm_name = ''
    rewardQuery.period = ''
}

// ========== 顶部筛选 ==========
const rewardQuery = reactive({
    user_info: '',
    store_name: '',
    dm_name: '',
    period: '' as number | '',
    start_time: '',
    end_time: ''
})

const resetRewardParams = () => {
    rewardQuery.user_info = ''
    rewardQuery.store_name = ''
    rewardQuery.dm_name = ''
    rewardQuery.period = ''
    rewardQuery.start_time = ''
    rewardQuery.end_time = ''
    pager.page = 1
}

// ========== 过滤 + 分页 ==========
const loading = ref(false)
const pager = reactive({ page: 1, size: 20 })

const filteredRewardList = computed(() => {
    const kw = rewardQuery.user_info.trim()
    return mockRewardList.filter((row) => {
        if (rewardQuery.store_name && row.store_name !== rewardQuery.store_name)
            return false
        if (rewardQuery.dm_name && row.dm_name !== rewardQuery.dm_name)
            return false
        if (
            rewardQuery.period !== '' &&
            rewardQuery.period !== null &&
            rewardQuery.period !== undefined &&
            row.period !== Number(rewardQuery.period)
        )
            return false
        if (kw) {
            const hit =
                row.nickname.includes(kw) ||
                String(row.user_id) === kw ||
                String(row.user_id).includes(kw)
            if (!hit) return false
        }
        if (
            rewardQuery.start_time &&
            row.create_time < rewardQuery.start_time
        )
            return false
        if (
            rewardQuery.end_time &&
            row.create_time > rewardQuery.end_time
        )
            return false
        return true
    })
})

const pagedRewardList = computed(() => {
    const start = (pager.page - 1) * pager.size
    return filteredRewardList.value.slice(start, start + pager.size)
})

const resetRewardPage = () => {
    pager.page = 1
}

// ========== 卡片数据 ==========
const kpi = computed(() => {
    const todayPrefix = '2026-07-27'
    const monthPrefix = '2026-07'
    let todayAmount = 0
    let monthAmount = 0
    let totalPoints = 0
    let totalCount = 0
    mockRewardList.forEach((row) => {
        totalPoints += row.points
        totalCount += 1
        if (row.create_time.startsWith(monthPrefix)) {
            monthAmount += row.amount
        }
        if (row.create_time.startsWith(todayPrefix)) {
            todayAmount += row.amount
        }
    })
    return { todayAmount, monthAmount, totalPoints, totalCount }
})

// ========== 导出 Excel（CSV + BOM） ==========
const exporting = ref(false)
const exportReward = () => {
    const rows = filteredRewardList.value
    if (!rows.length) {
        ElMessage.warning('当前筛选条件下没有可导出的数据')
        return
    }
    exporting.value = true
    try {
        const headers = [
            '用户ID',
            '用户昵称',
            'DM名称',
            '所属门店',
            '期数',
            '打赏积分',
            '打赏时间'
        ]
        const lines = [headers.join(',')]
        rows.forEach((row) => {
            lines.push(
                [
                    row.user_id,
                    `"${row.nickname}"`,
                    `"${row.dm_name}"`,
                    `"${row.store_name}"`,
                    `第${row.period}期`,
                    row.points,
                    `"${row.create_time}"`
                ].join(',')
            )
        })
        const csv = '﻿' + lines.join('\r\n')
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        const stamp = new Date().toISOString().slice(0, 10)
        a.href = url
        a.download = `打赏记录_${stamp}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        ElMessage.success(`已导出 ${rows.length} 条打赏记录`)
    } finally {
        exporting.value = false
    }
}

// ========== 规则说明 ==========
const ruleList = [
    {
        rule: '列表数据',
        desc: '分页展示，每页展示 20 条打赏记录'
    },
    {
        rule: '卡片数据',
        desc: '可根据门店名称、用户、DM 单项联动统计数据'
    },
    {
        rule: '数据筛选',
        desc: '所属门店与 DM 及期数联动筛选'
    },
    {
        rule: '数据导出',
        desc: '导出文件为 Excel 格式（CSV + BOM，避免中文乱码）'
    }
]
</script>

<style lang="scss" scoped>
.stat-card {
    @apply rounded-lg border border-gray-100 p-4 bg-white;
    &__label {
        @apply text-sm text-gray-500;
    }
    &__value {
        @apply text-2xl font-semibold mt-2 text-gray-800;
    }
}
</style>