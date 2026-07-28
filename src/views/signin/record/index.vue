<template>
    <div class="signin-record">
        <!-- ================== 顶部筛选 ================== -->
        <el-card shadow="never" class="!border-none">
            <template #header>
                <span class="card-title">筛选条件</span>
            </template>
            <el-form :inline="true" :model="recordQuery">
                <el-form-item label="用户昵称/ID">
                    <el-input
                        v-model="recordQuery.user_info"
                        placeholder="请输入用户昵称或 ID"
                        clearable
                        class="!w-[220px]"
                        @keyup.enter="resetPage"
                    />
                </el-form-item>
                <el-form-item label="签到时间">
                    <el-date-picker
                        v-model="recordQuery.date_range"
                        type="datetimerange"
                        range-separator="至"
                        start-placeholder="开始时间"
                        end-placeholder="结束时间"
                        value-format="YYYY-MM-DD HH:mm:ss"
                        class="!w-[420px]"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="resetPage">查询</el-button>
                    <el-button @click="resetQuery">重置</el-button>
                    <el-button type="success" :loading="exporting" @click="exportRecord">
                        <el-icon><Download /></el-icon>
                        <span class="ml-1">导出 Excel</span>
                    </el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- ================== 卡片数据 ================== -->
        <div class="grid grid-cols-4 gap-4 mt-4">
            <div class="stat-card">
                <div class="stat-card__label">今日签到人数</div>
                <div class="stat-card__value">
                    {{ kpi.todayUsers.toLocaleString() }}
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card__label">今日发放积分</div>
                <div class="stat-card__value">
                    {{ kpi.todayPoints.toLocaleString() }}
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card__label">累计签到次数</div>
                <div class="stat-card__value">
                    {{ kpi.totalCount.toLocaleString() }}
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card__label">累计发放积分</div>
                <div class="stat-card__value">
                    {{ kpi.totalPoints.toLocaleString() }}
                </div>
            </div>
        </div>

        <!-- ================== 列表 ================== -->
        <el-card shadow="never" class="!border-none mt-4">
            <template #header>
                <span class="card-title">签到记录</span>
            </template>
            <el-table :data="pagedRecordList" border v-loading="loading">
                <el-table-column
                    label="用户ID"
                    prop="user_id"
                    min-width="120"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="用户昵称"
                    prop="nickname"
                    min-width="200"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="签到获得积分"
                    prop="points"
                    min-width="180"
                    align="right"
                    header-align="right"
                >
                    <template #default="{ row }">
                        {{ row.points.toLocaleString() }}
                    </template>
                </el-table-column>
                <el-table-column
                    label="连续签到天数"
                    prop="streak_days"
                    min-width="180"
                    align="center"
                    header-align="center"
                >
                    <template #default="{ row }">
                        <el-tag
                            :type="
                                row.streak_days >= 30
                                    ? 'danger'
                                    : row.streak_days >= 7
                                      ? 'warning'
                                      : 'info'
                            "
                        >
                            {{ row.streak_days }} 天
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column
                    label="签到时间"
                    prop="create_time"
                    min-width="200"
                    align="left"
                    header-align="left"
                />
            </el-table>
            <div class="flex justify-end mt-4">
                <el-pagination
                    v-model:current-page="pager.page"
                    :page-size="pager.size"
                    :total="filteredRecordList.length"
                    layout="total, prev, pager, next"
                    background
                    small
                />
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'

interface SigninRecord {
    id: number
    user_id: number
    nickname: string
    points: number
    streak_days: number
    create_time: string
}

const today = new Date()
const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)
const fmt = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
        d.getHours()
    )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`

const todayPrefix = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`

const mockRecordList: SigninRecord[] = [
    {
        id: 1,
        user_id: 10001,
        nickname: '浅夏微凉',
        points: 10,
        streak_days: 5,
        create_time: `${todayPrefix} 09:08:21`
    },
    {
        id: 2,
        user_id: 10002,
        nickname: '星辰大海',
        points: 30,
        streak_days: 3,
        create_time: `${todayPrefix} 09:32:18`
    },
    {
        id: 3,
        user_id: 10003,
        nickname: '云端之上',
        points: 100,
        streak_days: 7,
        create_time: `${todayPrefix} 10:18:42`
    },
    {
        id: 4,
        user_id: 10004,
        nickname: '柚子味的猫',
        points: 10,
        streak_days: 1,
        create_time: `${todayPrefix} 11:45:30`
    },
    {
        id: 5,
        user_id: 10005,
        nickname: '咖啡不加糖',
        points: 300,
        streak_days: 15,
        create_time: `${todayPrefix} 13:08:55`
    },
    {
        id: 6,
        user_id: 10006,
        nickname: '深夜诗人',
        points: 800,
        streak_days: 30,
        create_time: `${todayPrefix} 14:22:11`
    },
    {
        id: 7,
        user_id: 10007,
        nickname: '南风知我意',
        points: 10,
        streak_days: 2,
        create_time: `${todayPrefix} 15:36:42`
    },
    {
        id: 8,
        user_id: 10008,
        nickname: '微凉仲夏',
        points: 30,
        streak_days: 3,
        create_time: `${todayPrefix} 16:48:08`
    },
    {
        id: 9,
        user_id: 10009,
        nickname: '薄荷少年',
        points: 100,
        streak_days: 7,
        create_time: `${todayPrefix} 17:15:24`
    },
    {
        id: 10,
        user_id: 10010,
        nickname: '清风明月',
        points: 10,
        streak_days: 4,
        create_time: `${todayPrefix} 18:42:36`
    },
    {
        id: 11,
        user_id: 10011,
        nickname: '橘子汽水',
        points: 300,
        streak_days: 15,
        create_time: `${todayPrefix} 19:08:55`
    },
    {
        id: 12,
        user_id: 10012,
        nickname: '蓝色多瑙',
        points: 10,
        streak_days: 1,
        create_time: `${todayPrefix} 20:25:12`
    },
    {
        id: 13,
        user_id: 10013,
        nickname: '云朵与海',
        points: 30,
        streak_days: 3,
        create_time: `${todayPrefix} 21:18:08`
    },
    {
        id: 14,
        user_id: 10014,
        nickname: '草莓味的糖',
        points: 100,
        streak_days: 7,
        create_time: `${todayPrefix} 22:05:33`
    },
    {
        id: 15,
        user_id: 10015,
        nickname: '夏日蝉鸣',
        points: 10,
        streak_days: 2,
        create_time: `2026-07-27 08:36:21`
    },
    {
        id: 16,
        user_id: 10016,
        nickname: '青柠与茶',
        points: 30,
        streak_days: 3,
        create_time: `2026-07-27 10:25:18`
    },
    {
        id: 17,
        user_id: 10017,
        nickname: '白茶清欢',
        points: 100,
        streak_days: 7,
        create_time: `2026-07-27 14:42:30`
    },
    {
        id: 18,
        user_id: 10018,
        nickname: '鹿港小镇',
        points: 10,
        streak_days: 1,
        create_time: `2026-07-26 09:18:55`
    },
    {
        id: 19,
        user_id: 10019,
        nickname: '橘子洲头',
        points: 30,
        streak_days: 3,
        create_time: `2026-07-26 11:32:08`
    },
    {
        id: 20,
        user_id: 10020,
        nickname: '银杏树下',
        points: 100,
        streak_days: 7,
        create_time: `2026-07-25 13:46:22`
    },
    {
        id: 21,
        user_id: 10021,
        nickname: '南山的花',
        points: 10,
        streak_days: 2,
        create_time: `2026-07-25 15:08:42`
    },
    {
        id: 22,
        user_id: 10022,
        nickname: '北方的雪',
        points: 30,
        streak_days: 3,
        create_time: `2026-07-24 16:24:18`
    },
    {
        id: 23,
        user_id: 10023,
        nickname: '长安旧事',
        points: 100,
        streak_days: 7,
        create_time: `2026-07-23 18:36:30`
    },
    {
        id: 24,
        user_id: 10024,
        nickname: '苏堤春晓',
        points: 300,
        streak_days: 15,
        create_time: `2026-07-22 19:42:11`
    },
    {
        id: 25,
        user_id: 10025,
        nickname: '断桥残雪',
        points: 10,
        streak_days: 1,
        create_time: `2026-07-20 21:08:55`
    }
]

const recordQuery = reactive({
    user_info: '',
    date_range: [] as string[]
})

const resetQuery = () => {
    recordQuery.user_info = ''
    recordQuery.date_range = []
    pager.page = 1
}
const resetPage = () => {
    pager.page = 1
}

const filteredRecordList = computed(() => {
    const kw = recordQuery.user_info.trim()
    const [start, end] = recordQuery.date_range || []
    return mockRecordList
        .filter((row) => {
            if (kw) {
                const hit =
                    row.nickname.includes(kw) ||
                    String(row.user_id) === kw ||
                    String(row.user_id).includes(kw)
                if (!hit) return false
            }
            if (start && row.create_time < start) return false
            if (end && row.create_time > end) return false
            return true
        })
        .sort((a, b) => b.create_time.localeCompare(a.create_time))
})

const pager = reactive({ page: 1, size: 20 })

const pagedRecordList = computed(() => {
    const start = (pager.page - 1) * pager.size
    return filteredRecordList.value.slice(start, start + pager.size)
})

const kpi = computed(() => {
    const [start, end] = recordQuery.date_range || []
    let todayUsers = 0
    let todayPoints = 0
    let totalCount = 0
    let totalPoints = 0
    filteredRecordList.value.forEach((row) => {
        totalCount += 1
        totalPoints += row.points
        if (row.create_time.startsWith(todayPrefix)) {
            todayUsers += 1
            todayPoints += row.points
        }
    })
    // 未使用 start/end 时 TS 会警告“变量已声明未使用”，这里静默引用
    void start
    void end
    return { todayUsers, todayPoints, totalCount, totalPoints }
})

const loading = ref(false)
const exporting = ref(false)
const exportRecord = () => {
    exporting.value = true
    try {
        const rows = filteredRecordList.value
        const headers = ['用户ID', '用户昵称', '签到获得积分', '连续签到天数', '签到时间']
        const csv = [
            headers.join(','),
            ...rows.map((row) =>
                [
                    row.user_id,
                    `"${row.nickname}"`,
                    row.points,
                    row.streak_days,
                    `"${row.create_time}"`
                ].join(',')
            )
        ].join('\n')
        // 加 BOM 防止 Excel 打开中文乱码
        const blob = new Blob(['\ufeff' + csv], {
            type: 'text/csv;charset=utf-8'
        })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `签到记录_${fmt(today)}.csv`
        a.click()
        URL.revokeObjectURL(url)
        ElMessage.success(`已导出 ${rows.length} 条签到记录`)
    } finally {
        exporting.value = false
    }
}

onMounted(() => {
    // mock：实际接入接口时在此拉取数据
})
</script>

<style scoped lang="scss">
.signin-record {
    @apply p-4;
}
.card-title {
    @apply text-base font-medium;
}
.stat-card {
    @apply bg-white rounded-lg p-5 shadow-sm;
    &__label {
        @apply text-gray-500 text-sm;
    }
    &__value {
        @apply text-2xl font-semibold text-gray-800 mt-2;
    }
}
</style>
