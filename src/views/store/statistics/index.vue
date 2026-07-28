<template>
    <div>
        <!-- ================== 顶部筛选 ================== -->
        <el-card class="!border-none" shadow="never">
            <el-form class="mb-[-16px]" :model="statQuery" :inline="true">
                <el-form-item class="w-[280px]" label="门店名称">
                    <el-input
                        v-model="statQuery.keyword"
                        placeholder="请输入门店名称"
                        clearable
                        @keyup.enter="refresh"
                    />
                </el-form-item>
                <el-form-item label="时间段">
                    <daterange-picker
                        v-model:startTime="statQuery.start_time"
                        v-model:endTime="statQuery.end_time"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="refresh">查询</el-button>
                    <el-button @click="resetQuery">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- ================== 卡片数据 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="stat-card">
                    <div class="stat-card__label">活跃用户数</div>
                    <div class="stat-card__value">{{ kpi.activeUsers.toLocaleString() }}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card__label">DM 数量</div>
                    <div class="stat-card__value">{{ kpi.dmCount.toLocaleString() }}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card__label">门店总数</div>
                    <div class="stat-card__value">{{ kpi.storeCount.toLocaleString() }}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card__label">总打赏积分</div>
                    <div class="stat-card__value">{{ kpi.totalReward.toLocaleString() }}</div>
                </div>
            </div>
        </el-card>

        <!-- ================== 趋势图 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <template #header>
                <div class="flex items-center justify-between">
                    <span class="card-title">趋势分析</span>
                    <el-radio-group v-model="trendType" size="small">
                        <el-radio-button label="day">日</el-radio-button>
                        <el-radio-button label="week">周</el-radio-button>
                        <el-radio-button label="month">月</el-radio-button>
                    </el-radio-group>
                </div>
            </template>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <div class="text-sm text-gray-500 mb-2">充值趋势</div>
                    <MockBarChart :data="trend.recharge" color="#5b8def" />
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-2">打赏趋势</div>
                    <MockBarChart :data="trend.reward" color="#f59e0b" />
                </div>
            </div>
        </el-card>

        <!-- ================== 门店数据对比 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <template #header>
                <div class="flex items-center justify-between">
                    <span class="card-title">门店数据对比</span>
                    <div class="flex items-center gap-2">
                        <daterange-picker
                            v-model:startTime="rankRange.start_time"
                            v-model:endTime="rankRange.end_time"
                            placeholder="筛选时间段"
                        />
                        <el-button
                            type="primary"
                            :loading="exporting"
                            @click="exportStoreRank"
                        >
                            导出
                        </el-button>
                    </div>
                </div>
            </template>
            <div class="flex items-center justify-between mb-2">
                <el-radio-group v-model="rankPeriod" size="small">
                    <el-radio-button label="day">日</el-radio-button>
                    <el-radio-button label="week">周</el-radio-button>
                    <el-radio-button label="month">月</el-radio-button>
                </el-radio-group>
                <span class="text-sm text-gray-400">
                    共 {{ filteredStoreRank.length }} 家门店
                </span>
            </div>
            <el-table size="large" :data="pagedStoreRank" v-loading="loading">
                <el-table-column type="index" label="序号" width="80" align="left" header-align="left" />
                <el-table-column label="门店名称" prop="name" min-width="160" align="left" header-align="left" />
                <el-table-column
                    label="打赏积分"
                    prop="reward_points"
                    min-width="110"
                    align="right"
                    header-align="right"
                />
                <el-table-column
                    label="打赏笔数"
                    prop="reward_count"
                    min-width="100"
                    align="right"
                    header-align="right"
                />
                <el-table-column
                    label="DM 总数"
                    prop="dm_count"
                    min-width="90"
                    align="left"
                    header-align="left"
                />
                <el-table-column label="操作" min-width="100" align="left" header-align="left">
                    <template #default="{ row }">
                        <el-button type="primary" link @click="openDetail(row)">
                            查看明细
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="flex justify-end mt-4">
                <el-pagination
                    v-model:current-page="pager.page"
                    :page-size="pager.size"
                    :total="filteredStoreRank.length"
                    layout="total, prev, pager, next"
                    background
                    small
                />
            </div>
        </el-card>

        <!-- ================== 查看明细弹窗 ================== -->
        <el-dialog
            v-model="detailVisible"
            :title="`查看明细 — ${detailStore?.name || ''}`"
            width="780px"
            destroy-on-close
        >
            <el-tabs v-model="detailTab">
                <el-tab-pane label="DM 总排名" name="dm">
                    <el-table :data="pagedDmRank" size="default" border>
                        <el-table-column type="index" label="序号" width="80" align="center" header-align="center" />
                        <el-table-column label="DM 名称" prop="dm_name" min-width="200" align="left" header-align="left" />
                        <el-table-column
                            label="累计打赏积分"
                            prop="points"
                            align="right"
                            header-align="right"
                        />
                    </el-table>
                    <div class="flex justify-end mt-3">
                        <el-pagination
                            v-model:current-page="detailDmPager.page"
                            :page-size="detailDmPager.size"
                            :total="detailStore?.dm_rank?.length || 0"
                            layout="total, prev, pager, next"
                            background
                            small
                        />
                    </div>
                </el-tab-pane>
                <el-tab-pane label="用户打赏总排名" name="user">
                    <el-table :data="pagedUserRank" size="default" border>
                        <el-table-column type="index" label="序号" width="80" align="center" header-align="center" />
                        <el-table-column label="用户 ID/昵称" prop="user" min-width="220" align="left" header-align="left" />
                        <el-table-column
                            label="累计打赏积分"
                            prop="points"
                            align="right"
                            header-align="right"
                        />
                    </el-table>
                    <div class="flex justify-end mt-3">
                        <el-pagination
                            v-model:current-page="detailUserPager.page"
                            :page-size="detailUserPager.size"
                            :total="detailStore?.user_rank?.length || 0"
                            layout="total, prev, pager, next"
                            background
                            small
                        />
                    </div>
                </el-tab-pane>
            </el-tabs>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup name="storeStatistics">
import { computed, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import MockBarChart from './components/MockBarChart.vue'

// ========== Mock 数据 ==========
const kpi = reactive({
    activeUsers: 8426,
    dmCount: 136,
    storeCount: 528,
    totalReward: 1286400
})

const trend = reactive({
    recharge: [
        { label: '周一', value: 320 },
        { label: '周二', value: 480 },
        { label: '周三', value: 260 },
        { label: '周四', value: 540 },
        { label: '周五', value: 720 },
        { label: '周六', value: 980 },
        { label: '周日', value: 860 }
    ],
    reward: [
        { label: '周一', value: 240 },
        { label: '周二', value: 360 },
        { label: '周三', value: 180 },
        { label: '周四', value: 420 },
        { label: '周五', value: 580 },
        { label: '周六', value: 820 },
        { label: '周日', value: 720 }
    ]
})

const storeRank = ref<any[]>([
    {
        id: 1,
        name: '星辰咖啡 · 五道口店',
        created_at: '2026-03-15',
        reward_points: 86420,
        reward_count: 328,
        dm_count: 8,
        dm_rank: [
            { dm_name: '虚拟主播·星河', points: 32000 },
            { dm_name: '虚拟主播·小爱', points: 28000 },
            { dm_name: '虚拟主播·洛丽塔', points: 18000 }
        ],
        user_rank: [
            { user: '吴小敏 (ID:10008)', points: 4200 },
            { user: '赵小芳 (ID:10004)', points: 3200 },
            { user: '林晓晓 (ID:10006)', points: 2100 }
        ]
    },
    {
        id: 2,
        name: '云端音乐 · 国贸店',
        created_at: '2026-05-20',
        reward_points: 72380,
        reward_count: 286,
        dm_count: 6,
        dm_rank: [
            { dm_name: '虚拟主播·小雪', points: 30000 },
            { dm_name: '虚拟主播·冰冰', points: 24000 },
            { dm_name: '虚拟主播·星野', points: 18000 }
        ],
        user_rank: [
            { user: '林晓晓 (ID:10006)', points: 4180 },
            { user: '张小明 (ID:10001)', points: 2580 }
        ]
    },
    {
        id: 3,
        name: '次元空间 · 中关村店',
        created_at: '2026-01-10',
        reward_points: 64250,
        reward_count: 246,
        dm_count: 5,
        dm_rank: [
            { dm_name: '虚拟主播·洛丽塔', points: 28000 },
            { dm_name: '虚拟主播·星河', points: 22000 }
        ],
        user_rank: [
            { user: '郑文静 (ID:10010)', points: 3760 },
            { user: '李小红 (ID:10002)', points: 1860 }
        ]
    },
    {
        id: 4,
        name: '微醺酒馆 · 三里屯店',
        created_at: '2026-06-01',
        reward_points: 58940,
        reward_count: 218,
        dm_count: 4,
        dm_rank: [{ dm_name: '虚拟主播·小爱', points: 32000 }],
        user_rank: [
            { user: '吴小敏 (ID:10008)', points: 6890 },
            { user: '赵小芳 (ID:10004)', points: 5240 }
        ]
    },
    {
        id: 5,
        name: '星空 KTV · 西直门店',
        created_at: '2026-02-28',
        reward_points: 47820,
        reward_count: 192,
        dm_count: 4,
        dm_rank: [{ dm_name: '虚拟主播·星野', points: 24000 }],
        user_rank: [{ user: '吴小敏 (ID:10008)', points: 4200 }]
    }
])

// ========== 顶部筛选 ==========
const statQuery = reactive({
    keyword: '',
    start_time: '',
    end_time: ''
})

// 门店数据对比专属时间段筛选
const rankRange = reactive({
    start_time: '',
    end_time: ''
})

const trendType = ref<'day' | 'week' | 'month'>('day')
const rankPeriod = ref<'day' | 'week' | 'month'>('day')

const resetQuery = () => {
    statQuery.keyword = ''
    statQuery.start_time = ''
    statQuery.end_time = ''
}

const refresh = () => {
    // mock：直接走本地数据筛选
    // 这里只示意，实际接接口时由后端按 keyword + 时间段过滤
}

// ========== 门店排行分页 ==========
const pager = reactive({ page: 1, size: 20 })
const loading = ref(false)

// 按「门店名称关键词 + 时间段」过滤后的完整列表
const filteredStoreRank = computed(() => {
    const kw = (statQuery.keyword || '').trim()
    const s = rankRange.start_time
    const e = rankRange.end_time
    return storeRank.value.filter((row: any) => {
        if (kw && !row.name.includes(kw)) return false
        if (s && row.created_at < s) return false
        if (e && row.created_at > e) return false
        return true
    })
})

const pagedStoreRank = computed(() => {
    const start = (pager.page - 1) * pager.size
    return filteredStoreRank.value.slice(start, start + pager.size)
})

// ========== 查看明细 ==========
const detailVisible = ref(false)
const detailTab = ref<'dm' | 'user'>('dm')
const detailStore = ref<any>(null)

// 明细弹窗内两个排名列表各 10 条/页
const detailDmPager = reactive({ page: 1, size: 10 })
const detailUserPager = reactive({ page: 1, size: 10 })

const pagedDmRank = computed(() => {
    const list = detailStore.value?.dm_rank || []
    const start = (detailDmPager.page - 1) * detailDmPager.size
    return list.slice(start, start + detailDmPager.size)
})

const pagedUserRank = computed(() => {
    const list = detailStore.value?.user_rank || []
    const start = (detailUserPager.page - 1) * detailUserPager.size
    return list.slice(start, start + detailUserPager.size)
})

const openDetail = (row: any) => {
    detailStore.value = row
    detailTab.value = 'dm'
    // 每次打开重置两个分页到第一页
    detailDmPager.page = 1
    detailUserPager.page = 1
    detailVisible.value = true
}

// ========== 导出当前筛选结果（CSV） ==========
const exporting = ref(false)

const exportStoreRank = () => {
    const rows = filteredStoreRank.value
    if (!rows.length) {
        ElMessage.warning('当前筛选条件下没有可导出的数据')
        return
    }
    exporting.value = true
    try {
        const headers = ['序号', '门店名称', '打赏积分', '打赏笔数', 'DM总数', '入驻时间']
        const lines = [headers.join(',')]
        rows.forEach((row: any, idx: number) => {
            lines.push(
                [
                    idx + 1,
                    `"${row.name}"`,
                    row.reward_points,
                    row.reward_count,
                    row.dm_count,
                    row.created_at
                ].join(',')
            )
        })
        // 加 BOM 头，避免 Excel 打开中文乱码
        const csv = '﻿' + lines.join('\r\n')
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        const stamp = new Date().toISOString().slice(0, 10)
        a.href = url
        a.download = `门店数据对比_${stamp}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        ElMessage.success(`已导出 ${rows.length} 家门店数据`)
    } finally {
        exporting.value = false
    }
}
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