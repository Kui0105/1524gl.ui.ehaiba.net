<template>
    <div class="workbench">
        <!-- 1. 卡片数据统计：用户总数 / 入驻门店数 / DM 总数 / 待审实名用户 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <el-card
                v-for="card in summaryCards"
                :key="card.label"
                class="!border-none"
                shadow="never"
            >
                <div class="text-tx-secondary text-sm leading-9">{{ card.label }}</div>
                <div class="text-3xl font-semibold text-tx-primary">{{ card.value }}</div>
            </el-card>
        </div>

        <!-- 2. 签到数据统计 -->
        <el-card class="!border-none mb-4" shadow="never">
            <template #header>
                <span class="card-title">签到数据统计</span>
            </template>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div v-for="item in signinStats" :key="item.label">
                    <div class="text-tx-secondary text-sm leading-9">{{ item.label }}</div>
                    <div class="text-2xl font-semibold text-tx-primary">
                        {{ item.value }}
                    </div>
                </div>
            </div>
        </el-card>

        <!-- 3. 充值数据统计 -->
        <el-card class="!border-none mb-4" shadow="never">
            <template #header>
                <span class="card-title">充值数据统计</span>
            </template>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div v-for="item in rechargeStats" :key="item.label">
                    <div class="text-tx-secondary text-sm leading-9">{{ item.label }}</div>
                    <div class="text-2xl font-semibold text-tx-primary">
                        {{ item.value }}
                    </div>
                </div>
            </div>
        </el-card>

        <!-- 4 & 5. 门店打赏排行 + 最近充值记录 -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <el-card class="!border-none" shadow="never">
                <template #header>
                    <span class="card-title">门店打赏排行</span>
                </template>
                <el-table :data="shopRewardRank" stripe>
                    <el-table-column
                        label="排名"
                        prop="rank"
                        width="80"
                        align="center"
                    />
                    <el-table-column label="门店名称" prop="name" />
                    <el-table-column
                        label="累计打赏积分"
                        prop="points"
                        align="right"
                    />
                </el-table>
            </el-card>

            <el-card class="!border-none" shadow="never">
                <template #header>
                    <div class="flex items-center justify-between">
                        <span class="card-title">最近充值记录</span>
                        <el-button type="primary" link>查看全部</el-button>
                    </div>
                </template>
                <el-table :data="recentRecharges" stripe>
                    <el-table-column
                        label="订单号"
                        prop="orderId"
                        min-width="140"
                    />
                    <el-table-column label="用户" prop="user" width="100" />
                    <el-table-column
                        label="金额"
                        prop="amount"
                        width="110"
                        align="right"
                    />
                    <el-table-column
                        label="时间"
                        prop="time"
                        width="160"
                    />
                    <el-table-column label="状态" width="90" align="center">
                        <template #default="{ row }">
                            <el-tag
                                :type="statusTagType(row.status)"
                                size="small"
                            >
                                {{ row.status }}
                            </el-tag>
                        </template>
                    </el-table-column>
                </el-table>
            </el-card>
        </div>
    </div>
</template>

<script lang="ts" setup name="workbench">
// 卡片数据统计
const summaryCards = [
    { label: '用户总数', value: '12,386' },
    { label: '入驻门店数', value: '528' },
    { label: 'DM 总数', value: '3,042' },
    { label: '待审实名用户', value: '17' }
]

// 签到数据统计
const signinStats = [
    { label: '今日签到用户', value: '326' },
    { label: '累计签到次数', value: '24,518' },
    { label: '签到累计发放积分', value: '186,420' }
]

// 充值数据统计
const rechargeStats = [
    { label: '今日充值金额', value: '¥ 8,260.00' },
    { label: '本月充值金额', value: '¥ 142,830.00' },
    { label: '累计充值金额', value: '¥ 1,326,540.00' }
]

// 门店打赏排行（Top 10）
const shopRewardRank = [
    { rank: 1, name: '星巴克·万达店', points: 18620 },
    { rank: 2, name: '麦当劳·中山路店', points: 15840 },
    { rank: 3, name: '喜茶·解放路店', points: 14720 },
    { rank: 4, name: '瑞幸·科技园店', points: 12580 },
    { rank: 5, name: '海底捞·人民广场店', points: 11260 },
    { rank: 6, name: '肯德基·南门店', points: 9870 },
    { rank: 7, name: '奈雪·中央大街店', points: 8640 },
    { rank: 8, name: '必胜客·滨江店', points: 7520 },
    { rank: 9, name: 'DQ·大学城店', points: 6340 },
    { rank: 10, name: '蜜雪冰城·老城店', points: 5180 }
]

// 最近充值记录（10 条）
const recentRecharges = [
    {
        orderId: 'CZ202607270001',
        user: '张三',
        amount: '¥ 200.00',
        time: '2026-07-27 10:42',
        status: '已支付'
    },
    {
        orderId: 'CZ202607270002',
        user: '李四',
        amount: '¥ 500.00',
        time: '2026-07-27 11:15',
        status: '已支付'
    },
    {
        orderId: 'CZ202607260003',
        user: '王五',
        amount: '¥ 1,000.00',
        time: '2026-07-26 14:08',
        status: '处理中'
    },
    {
        orderId: 'CZ202607260004',
        user: '赵六',
        amount: '¥ 100.00',
        time: '2026-07-26 09:21',
        status: '已支付'
    },
    {
        orderId: 'CZ202607250005',
        user: '钱七',
        amount: '¥ 300.00',
        time: '2026-07-25 18:30',
        status: '已支付'
    },
    {
        orderId: 'CZ202607240006',
        user: '孙八',
        amount: '¥ 800.00',
        time: '2026-07-24 16:45',
        status: '已退款'
    },
    {
        orderId: 'CZ202607240007',
        user: '周九',
        amount: '¥ 150.00',
        time: '2026-07-24 12:20',
        status: '已支付'
    },
    {
        orderId: 'CZ202607230008',
        user: '吴十',
        amount: '¥ 600.00',
        time: '2026-07-23 20:11',
        status: '已支付'
    },
    {
        orderId: 'CZ202607220009',
        user: '郑十一',
        amount: '¥ 400.00',
        time: '2026-07-22 13:55',
        status: '处理中'
    },
    {
        orderId: 'CZ202607210010',
        user: '王十二',
        amount: '¥ 250.00',
        time: '2026-07-21 19:08',
        status: '已支付'
    }
]

// 状态 → el-tag 类型映射
const statusTagType = (status: string) => {
    switch (status) {
        case '已支付':
            return 'success'
        case '处理中':
            return 'warning'
        case '已退款':
            return 'danger'
        default:
            return 'info'
    }
}
</script>

<style lang="scss" scoped></style>