<template>
    <div>
        <!-- ================== 顶部筛选 ================== -->
        <el-card class="!border-none" shadow="never">
            <el-form class="mb-[-16px]" :model="rechargeQuery" :inline="true">
                <el-form-item class="w-[280px]" label="门店名称">
                    <el-input
                        v-model="rechargeQuery.store_name"
                        placeholder="请输入门店名称"
                        clearable
                        @keyup.enter="resetRechargePage"
                    />
                </el-form-item>
                <el-form-item class="w-[280px]" label="用户信息">
                    <el-input
                        v-model="rechargeQuery.user_info"
                        placeholder="用户昵称/ID"
                        clearable
                        @keyup.enter="resetRechargePage"
                    />
                </el-form-item>
                <el-form-item label="充值状态">
                    <el-select
                        v-model="rechargeQuery.status"
                        clearable
                        placeholder="全部"
                        class="!w-[140px]"
                    >
                        <el-option label="待支付" :value="0" />
                        <el-option label="已支付" :value="1" />
                        <el-option label="已到账" :value="2" />
                        <el-option label="已关闭" :value="3" />
                    </el-select>
                </el-form-item>
                <el-form-item label="充值时间">
                    <daterange-picker
                        v-model:startTime="rechargeQuery.start_time"
                        v-model:endTime="rechargeQuery.end_time"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="resetRechargePage">查询</el-button>
                    <el-button @click="resetRechargeParams">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- ================== 卡片数据 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div class="stat-card">
                    <div class="stat-card__label">今日充值金额（元）</div>
                    <div class="stat-card__value">
                        ¥ {{ kpi.today.toLocaleString() }}
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card__label">本月充值金额（元）</div>
                    <div class="stat-card__value">
                        ¥ {{ kpi.month.toLocaleString() }}
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card__label">累计充值金额（元）</div>
                    <div class="stat-card__value">
                        ¥ {{ kpi.total.toLocaleString() }}
                    </div>
                </div>
            </div>
        </el-card>

        <!-- ================== 充值记录列表 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <template #header>
                <div class="flex items-center justify-between">
                    <span class="card-title">充值记录</span>
                    <el-button
                        type="primary"
                        :loading="exporting"
                        @click="exportRecharge"
                    >
                        导出 Excel
                    </el-button>
                </div>
            </template>
            <el-table
                size="large"
                :data="pagedRechargeList"
                v-loading="loading"
                border
                stripe
            >
                <el-table-column
                    label="订单号"
                    prop="order_sn"
                    min-width="190"
                    align="left"
                    header-align="left"
                />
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
                    label="所属门店"
                    prop="store_name"
                    min-width="180"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="充值金额（元）"
                    min-width="130"
                    align="right"
                    header-align="right"
                >
                    <template #default="{ row }">
                        ¥ {{ row.amount.toLocaleString() }}
                    </template>
                </el-table-column>
                <el-table-column
                    label="获得积分"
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
                    label="充值状态"
                    min-width="110"
                    align="left"
                    header-align="left"
                >
                    <template #default="{ row }">
                        <el-tag :type="rechargeStatusType(row.status)">
                            {{ rechargeStatusText(row.status) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column
                    label="充值时间"
                    prop="pay_time"
                    min-width="170"
                    align="left"
                    header-align="left"
                />
            </el-table>
            <div class="flex justify-end mt-4">
                <el-pagination
                    v-model:current-page="pager.page"
                    :page-size="pager.size"
                    :total="filteredRechargeList.length"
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

<script lang="ts" setup name="financeRechargeRecord">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

// ========== Mock 数据 ==========
interface RechargeRecord {
    id: number
    order_sn: string
    user_id: number
    nickname: string
    avatar: string
    store_name: string
    amount: number
    points: number
    status: number // 0 待支付 1 已支付 2 已到账 3 已关闭
    pay_time: string
}

const mockRechargeList: RechargeRecord[] = [
    {
        id: 1,
        order_sn: 'RC202607270001',
        user_id: 10001,
        nickname: '张小明',
        avatar: '',
        store_name: '星辰咖啡 · 五道口店',
        amount: 100,
        points: 11000,
        status: 2,
        pay_time: '2026-07-27 09:15:32'
    },
    {
        id: 2,
        order_sn: 'RC202607270002',
        user_id: 10002,
        nickname: '李小红',
        avatar: '',
        store_name: '云端音乐 · 国贸店',
        amount: 50,
        points: 5000,
        status: 1,
        pay_time: '2026-07-27 10:42:18'
    },
    {
        id: 3,
        order_sn: 'RC202607260015',
        user_id: 10003,
        nickname: '王大力',
        avatar: '',
        store_name: '次元空间 · 中关村店',
        amount: 200,
        points: 23000,
        status: 2,
        pay_time: '2026-07-26 16:08:55'
    },
    {
        id: 4,
        order_sn: 'RC202607260016',
        user_id: 10004,
        nickname: '赵小芳',
        avatar: '',
        store_name: '微醺酒馆 · 三里屯店',
        amount: 30,
        points: 3000,
        status: 0,
        pay_time: '2026-07-26 18:24:09'
    },
    {
        id: 5,
        order_sn: 'RC202607250020',
        user_id: 10005,
        nickname: '陈阿伟',
        avatar: '',
        store_name: '星空 KTV · 西直门店',
        amount: 500,
        points: 60000,
        status: 2,
        pay_time: '2026-07-25 11:32:46'
    },
    {
        id: 6,
        order_sn: 'RC202607240008',
        user_id: 10006,
        nickname: '林晓晓',
        avatar: '',
        store_name: '星辰咖啡 · 五道口店',
        amount: 1000,
        points: 130000,
        status: 2,
        pay_time: '2026-07-24 14:55:21'
    },
    {
        id: 7,
        order_sn: 'RC202607230031',
        user_id: 10007,
        nickname: '黄子轩',
        avatar: '',
        store_name: '云端音乐 · 国贸店',
        amount: 30,
        points: 3000,
        status: 3,
        pay_time: '2026-07-23 08:46:13'
    },
    {
        id: 8,
        order_sn: 'RC202607220017',
        user_id: 10008,
        nickname: '吴小敏',
        avatar: '',
        store_name: '次元空间 · 中关村店',
        amount: 50,
        points: 5000,
        status: 2,
        pay_time: '2026-07-22 17:38:02'
    },
    {
        id: 9,
        order_sn: 'RC202607210009',
        user_id: 10009,
        nickname: '周大壮',
        avatar: '',
        store_name: '微醺酒馆 · 三里屯店',
        amount: 100,
        points: 11000,
        status: 2,
        pay_time: '2026-07-21 12:11:40'
    },
    {
        id: 10,
        order_sn: 'RC202607200023',
        user_id: 10010,
        nickname: '郑文静',
        avatar: '',
        store_name: '星空 KTV · 西直门店',
        amount: 200,
        points: 23000,
        status: 1,
        pay_time: '2026-07-20 19:25:18'
    },
    {
        id: 11,
        order_sn: 'RC202607180004',
        user_id: 10011,
        nickname: '钱多多',
        avatar: '',
        store_name: '星辰咖啡 · 五道口店',
        amount: 500,
        points: 60000,
        status: 2,
        pay_time: '2026-07-18 13:02:55'
    },
    {
        id: 12,
        order_sn: 'RC202607150026',
        user_id: 10012,
        nickname: '孙小美',
        avatar: '',
        store_name: '云端音乐 · 国贸店',
        amount: 30,
        points: 3000,
        status: 2,
        pay_time: '2026-07-15 16:48:30'
    },
    {
        id: 13,
        order_sn: 'RC202607100005',
        user_id: 10013,
        nickname: '李子轩',
        avatar: '',
        store_name: '次元空间 · 中关村店',
        amount: 100,
        points: 11000,
        status: 2,
        pay_time: '2026-07-10 10:20:14'
    },
    {
        id: 14,
        order_sn: 'RC202607050012',
        user_id: 10014,
        nickname: '徐若兰',
        avatar: '',
        store_name: '微醺酒馆 · 三里屯店',
        amount: 1000,
        points: 130000,
        status: 2,
        pay_time: '2026-07-05 21:55:09'
    },
    {
        id: 15,
        order_sn: 'RC202607010031',
        user_id: 10015,
        nickname: '何小军',
        avatar: '',
        store_name: '星空 KTV · 西直门店',
        amount: 50,
        points: 5000,
        status: 2,
        pay_time: '2026-07-01 11:38:42'
    },
    {
        id: 16,
        order_sn: 'RC202606280007',
        user_id: 10016,
        nickname: '范静静',
        avatar: '',
        store_name: '星辰咖啡 · 五道口店',
        amount: 200,
        points: 23000,
        status: 2,
        pay_time: '2026-06-28 14:12:36'
    },
    {
        id: 17,
        order_sn: 'RC202606250018',
        user_id: 10001,
        nickname: '张小明',
        avatar: '',
        store_name: '云端音乐 · 国贸店',
        amount: 500,
        points: 60000,
        status: 2,
        pay_time: '2026-06-25 09:45:21'
    },
    {
        id: 18,
        order_sn: 'RC202606200003',
        user_id: 10002,
        nickname: '李小红',
        avatar: '',
        store_name: '次元空间 · 中关村店',
        amount: 30,
        points: 3000,
        status: 0,
        pay_time: '2026-06-20 16:30:08'
    },
    {
        id: 19,
        order_sn: 'RC202606150022',
        user_id: 10003,
        nickname: '王大力',
        avatar: '',
        store_name: '微醺酒馆 · 三里屯店',
        amount: 100,
        points: 11000,
        status: 2,
        pay_time: '2026-06-15 12:18:55'
    },
    {
        id: 20,
        order_sn: 'RC202606100026',
        user_id: 10004,
        nickname: '赵小芳',
        avatar: '',
        store_name: '星空 KTV · 西直门店',
        amount: 1000,
        points: 130000,
        status: 2,
        pay_time: '2026-06-10 19:42:13'
    },
    {
        id: 21,
        order_sn: 'RC202606050011',
        user_id: 10005,
        nickname: '陈阿伟',
        avatar: '',
        store_name: '星辰咖啡 · 五道口店',
        amount: 50,
        points: 5000,
        status: 3,
        pay_time: '2026-06-05 08:15:30'
    },
    {
        id: 22,
        order_sn: 'RC202606010004',
        user_id: 10006,
        nickname: '林晓晓',
        avatar: '',
        store_name: '云端音乐 · 国贸店',
        amount: 200,
        points: 23000,
        status: 2,
        pay_time: '2026-06-01 13:24:48'
    }
]

// ========== 顶部筛选 ==========
const rechargeQuery = reactive({
    store_name: '',
    user_info: '',
    status: '' as number | '',
    start_time: '',
    end_time: ''
})

const resetRechargeParams = () => {
    rechargeQuery.store_name = ''
    rechargeQuery.user_info = ''
    rechargeQuery.status = ''
    rechargeQuery.start_time = ''
    rechargeQuery.end_time = ''
    pager.page = 1
}

// ========== 过滤 + 分页 ==========
const loading = ref(false)
const pager = reactive({ page: 1, size: 20 })

const filteredRechargeList = computed(() => {
    const kw = rechargeQuery.user_info.trim()
    const storeKw = rechargeQuery.store_name.trim()
    return mockRechargeList.filter((row) => {
        if (storeKw && !row.store_name.includes(storeKw)) return false
        if (kw) {
            const hit =
                row.nickname.includes(kw) ||
                String(row.user_id) === kw ||
                String(row.user_id).includes(kw)
            if (!hit) return false
        }
        if (
            rechargeQuery.status !== '' &&
            rechargeQuery.status !== null &&
            rechargeQuery.status !== undefined &&
            row.status !== Number(rechargeQuery.status)
        ) {
            return false
        }
        if (
            rechargeQuery.start_time &&
            row.pay_time < rechargeQuery.start_time
        )
            return false
        if (rechargeQuery.end_time && row.pay_time > rechargeQuery.end_time)
            return false
        return true
    })
})

const pagedRechargeList = computed(() => {
    const start = (pager.page - 1) * pager.size
    return filteredRechargeList.value.slice(start, start + pager.size)
})

const resetRechargePage = () => {
    pager.page = 1
}

// ========== 卡片数据 ==========
const kpi = computed(() => {
    const todayPrefix = '2026-07-27'
    const monthPrefix = '2026-07'
    let today = 0
    let month = 0
    let total = 0
    mockRechargeList.forEach((row) => {
        // 只统计"已到账"作为结算金额
        if (row.status !== 2) return
        total += row.amount
        if (row.pay_time.startsWith(monthPrefix)) month += row.amount
        if (row.pay_time.startsWith(todayPrefix)) today += row.amount
    })
    return { today, month, total }
})

// ========== 充值状态辅助 ==========
const rechargeStatusText = (status: number) =>
    ['待支付', '已支付', '已到账', '已关闭'][status] || '未知'

const rechargeStatusType = (
    status: number
): 'warning' | 'success' | 'primary' | 'info' => {
    const map: Record<number, 'warning' | 'success' | 'primary' | 'info'> = {
        0: 'warning',
        1: 'primary',
        2: 'success',
        3: 'info'
    }
    return map[status] || 'info'
}

// ========== 导出 Excel（CSV + BOM） ==========
const exporting = ref(false)
const exportRecharge = () => {
    const rows = filteredRechargeList.value
    if (!rows.length) {
        ElMessage.warning('当前筛选条件下没有可导出的数据')
        return
    }
    exporting.value = true
    try {
        const headers = [
            '订单号',
            '用户ID',
            '用户昵称',
            '所属门店',
            '充值金额',
            '获得积分',
            '充值状态',
            '充值时间'
        ]
        const lines = [headers.join(',')]
        rows.forEach((row) => {
            lines.push(
                [
                    `"${row.order_sn}"`,
                    row.user_id,
                    `"${row.nickname}"`,
                    `"${row.store_name}"`,
                    row.amount,
                    row.points,
                    `"${rechargeStatusText(row.status)}"`,
                    `"${row.pay_time}"`
                ].join(',')
            )
        })
        const csv = '﻿' + lines.join('\r\n')
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        const stamp = new Date().toISOString().slice(0, 10)
        a.href = url
        a.download = `充值记录_${stamp}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        ElMessage.success(`已导出 ${rows.length} 条充值记录`)
    } finally {
        exporting.value = false
    }
}

// ========== 规则说明 ==========
const ruleList = [
    {
        rule: '列表数据',
        desc: '分页展示，每页展示 20 条充值记录'
    },
    {
        rule: '卡片数据',
        desc: '可根据门店名称、用户、单项联动统计数据'
    },
    {
        rule: '数据导出',
        desc: '导出文件为 Excel 格式（CSV + BOM，避免中文乱码）'
    },
    {
        rule: '充值状态',
        desc: '待支付、已支付、已到账、已关闭'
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