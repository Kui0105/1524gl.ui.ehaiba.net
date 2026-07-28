<template>
    <div>
        <!-- ================== 实名认证 ================== -->
        <el-card class="!border-none" shadow="never">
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
                        class="!w-[140px]"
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
                    <el-button type="primary" @click="resetVerifyPage"> 查询 </el-button>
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
            <el-table size="large" v-loading="verifyPager.loading" :data="verifyPager.lists">
                <el-table-column
                    label="用户昵称"
                    prop="nickname"
                    min-width="120"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="手机号码"
                    prop="mobile"
                    min-width="120"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="真实姓名"
                    prop="real_name"
                    min-width="120"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="身份证号码"
                    prop="id_card"
                    min-width="180"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="微信号"
                    prop="wechat"
                    min-width="120"
                    align="left"
                    header-align="left"
                />
                <el-table-column label="状态" min-width="100" align="left" header-align="left">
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
                    align="left"
                    header-align="left"
                />
                <el-table-column label="操作" min-width="160" align="left" header-align="left">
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

        <!-- ================== 审核驳回弹窗 ================== -->
        <el-dialog v-model="rejectVisible" title="审核驳回" width="500px" destroy-on-close>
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
                <el-button type="primary" @click="submitReject"> 确认驳回 </el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup name="consumerVerify">
import { reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import { usePaging } from '@/hooks/usePaging'

// ========== Mock 数据（对接后端时直接替换 fetchVerifyListMock 即可） ==========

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
    if (params.status !== '' && params.status !== undefined && params.status !== null) {
        result = result.filter((it) => it.status === Number(params.status))
    }
    result.sort((a, b) => b.create_time.localeCompare(a.create_time))
    const total = result.length
    const page = params.page_no || 1
    const size = params.page_size || 15
    const lists = result.slice((page - 1) * size, page * size)
    return { count: total, lists, extend: {} }
}

const fetchVerifyListMock = (params: any) =>
    new Promise((resolve) =>
        setTimeout(() => resolve(filterAndPaginate(mockVerifyList, params)), 150)
    )

// ========== 实名认证列表 ==========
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
    const idx = mockVerifyList.findIndex((v) => v.id === rejectTarget.value.id)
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
            ElMessage.success('审核已通过')
            getVerifyLists()
        })
        .catch(() => {})
}

// ========== 辅助函数 ==========
const verifyStatusText = (status: number) => ['待审核', '审核通过', '审核驳回'][status] || '未知'

const verifyStatusType = (status: number): 'warning' | 'success' | 'danger' | 'info' =>
    (['warning', 'success', 'danger'][status] as 'warning' | 'success' | 'danger') || 'info'

getVerifyLists()
</script>

<style lang="scss" scoped></style>
