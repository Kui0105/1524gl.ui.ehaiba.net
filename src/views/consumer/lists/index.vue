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
                <el-table-column label="用户ID" prop="id" width="80" />
                <el-table-column label="用户头像" width="100" align="center">
                    <template #default="{ row }">
                        <el-avatar :src="row.avatar" :size="40" />
                    </template>
                </el-table-column>
                <el-table-column
                    label="用户昵称"
                    prop="nickname"
                    min-width="120"
                />
                <el-table-column label="手机号" prop="mobile" min-width="120" />
                <el-table-column
                    label="积分余额"
                    prop="integral"
                    width="100"
                    align="right"
                />
                <el-table-column
                    label="累计打赏"
                    prop="total_reward"
                    width="100"
                    align="right"
                />
                <el-table-column
                    label="累计充值"
                    prop="total_recharge"
                    width="110"
                    align="right"
                />
                <el-table-column label="认证状态" width="100" align="center">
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
                <el-table-column label="用户状态" width="100" align="center">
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
                    min-width="160"
                />
                <el-table-column label="操作" width="180" fixed="right">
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

        <!-- ================== 实名认证 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <template #header>
                <span class="card-title">实名认证</span>
            </template>
            <el-form class="mb-[-16px]" :model="verifyQuery" :inline="true">
                <el-form-item class="w-[280px]" label="用户昵称">
                    <el-input
                        v-model="verifyQuery.keyword"
                        placeholder="用户昵称/真实姓名"
                        clearable
                        @keyup.enter="resetVerifyPage"
                    />
                </el-form-item>
                <el-form-item label="审核状态">
                    <el-select
                        v-model="verifyQuery.status"
                        clearable
                        placeholder="全部"
                    >
                        <el-option label="待审核" :value="0" />
                        <el-option label="审核通过" :value="1" />
                        <el-option label="审核驳回" :value="2" />
                    </el-select>
                </el-form-item>
                <el-form-item label="提交时间">
                    <daterange-picker
                        v-model:startTime="verifyQuery.create_time_start"
                        v-model:endTime="verifyQuery.create_time_end"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="resetVerifyPage">
                        查询
                    </el-button>
                    <el-button @click="resetVerifyParams">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <el-card class="!border-none mt-4" shadow="never">
            <el-tabs v-model="verifyTab" @tab-change="onVerifyTabChange">
                <el-tab-pane label="全部" name="all" />
                <el-tab-pane label="待审核" name="0" />
                <el-tab-pane label="审核通过" name="1" />
                <el-tab-pane label="审核驳回" name="2" />
            </el-tabs>
            <el-table
                size="large"
                v-loading="verifyPager.loading"
                :data="verifyPager.lists"
            >
                <el-table-column
                    label="用户昵称"
                    prop="nickname"
                    min-width="120"
                />
                <el-table-column label="手机号码" prop="mobile" min-width="120" />
                <el-table-column
                    label="真实性名"
                    prop="real_name"
                    min-width="120"
                />
                <el-table-column
                    label="身份证号码"
                    prop="id_card"
                    min-width="180"
                />
                <el-table-column label="微信号" prop="wechat" min-width="120" />
                <el-table-column label="状态" width="100" align="center">
                    <template #default="{ row }">
                        <el-tag :type="verifyStatusType(row.status)">
                            {{ verifyStatusText(row.status) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column
                    label="提交时间"
                    prop="create_time"
                    min-width="160"
                />
                <el-table-column label="操作" width="200" fixed="right">
                    <template #default="{ row }">
                        <el-button
                            v-if="row.status === 0"
                            type="success"
                            link
                            @click="approveVerify(row)"
                        >
                            审核通过
                        </el-button>
                        <el-button
                            v-if="row.status === 0"
                            type="danger"
                            link
                            @click="openRejectDialog(row)"
                        >
                            审核驳回
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="flex justify-end mt-4">
                <pagination v-model="verifyPager" @change="getVerifyLists" />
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
                        <el-input-number
                            v-model="currentUser.integral"
                            :min="0"
                            controls-position="right"
                            class="!w-[140px]"
                        />
                        <el-button
                            class="ml-2"
                            type="primary"
                            size="small"
                            @click="adjustIntegral(currentUser)"
                        >
                            调整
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
                    <el-descriptions-item label="真实性名">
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

                <div class="mt-4 mb-2 text-base font-semibold">充值记录</div>
                <el-table :data="rechargeRecords" size="default" border>
                    <el-table-column
                        type="index"
                        label="排序"
                        width="80"
                        align="center"
                    />
                    <el-table-column
                        label="充值金额"
                        prop="amount"
                        align="right"
                    />
                    <el-table-column
                        label="获得积分"
                        prop="integral"
                        align="right"
                    />
                    <el-table-column
                        label="充值时间"
                        prop="time"
                        min-width="160"
                    />
                </el-table>

                <div class="mt-4 mb-2 text-base font-semibold">打赏记录</div>
                <el-table :data="rewardRecords" size="default" border>
                    <el-table-column
                        type="index"
                        label="排序"
                        width="80"
                        align="center"
                    />
                    <el-table-column
                        label="DM 名称"
                        prop="dm_name"
                        min-width="160"
                    />
                    <el-table-column
                        label="打赏积分"
                        prop="points"
                        align="right"
                    />
                    <el-table-column
                        label="剩余积分"
                        prop="remain"
                        align="right"
                    />
                    <el-table-column
                        label="打赏时间"
                        prop="time"
                        min-width="160"
                    />
                </el-table>
            </template>
        </el-dialog>

        <!-- ================== 审核驳回弹窗 ================== -->
        <el-dialog
            v-model="rejectVisible"
            title="审核驳回"
            width="500px"
            destroy-on-close
        >
            <el-form>
                <el-form-item label="驳回原因" required>
                    <el-input
                        v-model="rejectReason"
                        type="textarea"
                        :rows="4"
                        placeholder="请填写驳回原因（必填）"
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="rejectVisible = false">取消</el-button>
                <el-button type="primary" @click="submitReject">
                    确认驳回
                </el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup name="consumerLists">
import { reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import { usePaging } from '@/hooks/usePaging'

// ========== Mock 数据（对接后端时直接替换 fetchUserListMock / fetchVerifyListMock 即可） ==========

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

const mockVerifyList = [
    {
        id: 20001,
        user_id: 10003,
        nickname: '王大力',
        mobile: '13700137003',
        real_name: '王大力',
        id_card: '320101199208151234',
        wechat: 'wangdl_99',
        status: 0,
        create_time: '2026-07-25 10:15:30'
    },
    {
        id: 20002,
        user_id: 10007,
        nickname: '黄子轩',
        mobile: '13300133007',
        real_name: '黄子轩',
        id_card: '320101199412031234',
        wechat: 'huangzx_x',
        status: 0,
        create_time: '2026-07-26 11:42:18'
    },
    {
        id: 20003,
        user_id: 10005,
        nickname: '陈阿伟',
        mobile: '13500135005',
        real_name: '陈阿伟',
        id_card: '320101199601181234',
        wechat: 'chenaw_88',
        status: 2,
        create_time: '2026-07-18 09:30:42'
    },
    {
        id: 20004,
        user_id: 10009,
        nickname: '周大壮',
        mobile: '13100131009',
        real_name: '周大壮',
        id_card: '320101199707251234',
        wechat: 'zhoudz_z',
        status: 1,
        create_time: '2026-07-12 15:08:55'
    },
    {
        id: 20005,
        user_id: 10011,
        nickname: '钱多多',
        mobile: '13900139011',
        real_name: '钱多多',
        id_card: '320101199803091234',
        wechat: 'qiandd_ok',
        status: 0,
        create_time: '2026-07-27 09:55:14'
    },
    {
        id: 20006,
        user_id: 10012,
        nickname: '孙小美',
        mobile: '13800138012',
        real_name: '孙小美',
        id_card: '320101199905121234',
        wechat: 'sunxm_520',
        status: 1,
        create_time: '2026-07-20 13:24:08'
    },
    {
        id: 20007,
        user_id: 10013,
        nickname: '李子轩',
        mobile: '13700137013',
        real_name: '李子轩',
        id_card: '320101200001181234',
        wechat: 'lizx_x',
        status: 2,
        create_time: '2026-07-15 16:42:30'
    },
    {
        id: 20008,
        user_id: 10014,
        nickname: '徐若兰',
        mobile: '13600136014',
        real_name: '徐若兰',
        id_card: '320101200105061234',
        wechat: 'xurl_lan',
        status: 0,
        create_time: '2026-07-27 08:36:21'
    },
    {
        id: 20009,
        user_id: 10015,
        nickname: '何小军',
        mobile: '13500135015',
        real_name: '何小军',
        id_card: '320101200207091234',
        wechat: 'hexj_jun',
        status: 1,
        create_time: '2026-07-22 10:50:45'
    },
    {
        id: 20010,
        user_id: 10016,
        nickname: '范静静',
        mobile: '13400134016',
        real_name: '范静静',
        id_card: '320101200309111234',
        wechat: 'fanjj_jing',
        status: 0,
        create_time: '2026-07-26 17:18:36'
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

const fetchVerifyListMock = (params: any) =>
    new Promise((resolve) =>
        setTimeout(
            () => resolve(filterAndPaginate(mockVerifyList, params)),
            150
        )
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

// ========== 实名认证 ==========
const verifyQuery = reactive({
    keyword: '',
    status: '' as number | '',
    create_time_start: '',
    create_time_end: ''
})

const verifyTab = ref<string>('all')

const {
    pager: verifyPager,
    getLists: getVerifyLists,
    resetPage: resetVerifyPage,
    resetParams: resetVerifyParams
} = usePaging({
    fetchFun: fetchVerifyListMock,
    params: verifyQuery
})

const onVerifyTabChange = (name: string | number) => {
    if (name === 'all') {
        verifyQuery.status = ''
    } else {
        verifyQuery.status = Number(name)
    }
    getVerifyLists()
}

// ========== 用户详情弹窗 ==========
const detailVisible = ref(false)
const currentUser = ref<any>(null)
const rechargeRecords = ref<any[]>([])
const rewardRecords = ref<any[]>([])

const openUserDetail = (row: any) => {
    currentUser.value = { ...row }
    rechargeRecords.value = [...mockRecharge]
    rewardRecords.value = [...mockReward]
    detailVisible.value = true
}

const adjustIntegral = (row: any) => {
    ElMessage.success(`已将 ${row.nickname} 的积分余额调整为 ${row.integral}`)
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

// ========== 审核驳回弹窗 ==========
const rejectVisible = ref(false)
const rejectReason = ref('')
const rejectTarget = ref<any>(null)

const openRejectDialog = (row: any) => {
    rejectTarget.value = row
    rejectReason.value = ''
    rejectVisible.value = true
}

const submitReject = () => {
    if (!rejectReason.value.trim()) {
        ElMessage.warning('请填写驳回原因')
        return
    }
    const idx = mockVerifyList.findIndex(
        (v) => v.id === rejectTarget.value.id
    )
    if (idx >= 0) mockVerifyList[idx].status = 2
    ElMessage.success('已驳回该认证申请')
    rejectVisible.value = false
    getVerifyLists()
}

const approveVerify = (row: any) => {
    ElMessageBox.confirm('确认通过该实名认证申请吗？', '提示', {
        type: 'success'
    })
        .then(() => {
            const idx = mockVerifyList.findIndex((v) => v.id === row.id)
            if (idx >= 0) mockVerifyList[idx].status = 1
            const uIdx = mockUserList.findIndex((u) => u.id === row.user_id)
            if (uIdx >= 0) {
                mockUserList[uIdx].verify_status = 1
                mockUserList[uIdx].real_name = row.real_name
                mockUserList[uIdx].id_card = row.id_card
                mockUserList[uIdx].wechat = row.wechat
            }
            ElMessage.success('审核已通过')
            getVerifyLists()
        })
        .catch(() => {})
}

// ========== 辅助函数 ==========
const verifyStatusText = (status: number) =>
    ['待审核', '审核通过', '审核驳回'][status] || '未知'

const verifyStatusType = (status: number) =>
    ['warning', 'success', 'danger'][status] || 'info'

getUserLists()
getVerifyLists()
</script>

<style lang="scss" scoped></style>