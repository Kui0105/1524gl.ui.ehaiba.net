<template>
    <div>
        <!-- ================== 顶部筛选 ================== -->
        <el-card class="!border-none" shadow="never">
            <el-form class="mb-[-16px]" :model="storeQuery" :inline="true">
                <el-form-item class="w-[200px]" label="门店名称">
                    <el-input
                        v-model="storeQuery.keyword"
                        placeholder="请输入门店名称"
                        clearable
                        @keyup.enter="refresh"
                    />
                </el-form-item>
                <el-form-item label="省市区">
                    <el-cascader
                        v-model="storeQuery.region"
                        :options="regionOptions"
                        placeholder="省/市/区"
                        clearable
                        class="!w-[240px]"
                    />
                </el-form-item>
                <el-form-item label="联系人">
                    <el-input
                        v-model="storeQuery.contact"
                        placeholder="联系人"
                        clearable
                        class="!w-[140px]"
                    />
                </el-form-item>
                <el-form-item label="创建时间">
                    <daterange-picker
                        v-model:startTime="storeQuery.start_time"
                        v-model:endTime="storeQuery.end_time"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="refresh">查询</el-button>
                    <el-button @click="resetQuery">重置</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- ================== 列表 ================== -->
        <el-card class="!border-none mt-4" shadow="never">
            <template #header>
                <div class="flex items-center justify-between">
                    <span class="card-title">门店列表</span>
                    <el-button type="primary" @click="openAdd">新增门店</el-button>
                </div>
            </template>
            <el-table size="large" :data="pagedStores" v-loading="loading">
                <el-table-column
                    label="门店名称"
                    prop="name"
                    min-width="180"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="联系人"
                    prop="contact"
                    min-width="100"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="联系电话"
                    prop="mobile"
                    min-width="130"
                    align="left"
                    header-align="left"
                />
                <el-table-column label="所在地区" min-width="160" align="left" header-align="left">
                    <template #default="{ row }">
                        {{ regionLabel(row.region) || '-' }}
                    </template>
                </el-table-column>
                <el-table-column
                    label="联系地址"
                    prop="address"
                    min-width="220"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="累计充值"
                    prop="total_recharge"
                    min-width="120"
                    align="right"
                    header-align="right"
                />
                <el-table-column
                    label="累计打赏"
                    prop="total_reward"
                    min-width="120"
                    align="right"
                    header-align="right"
                />
                <el-table-column label="状态" min-width="90" align="left" header-align="left">
                    <template #default="{ row }">
                        <el-tag :type="row.status === 1 ? 'success' : 'danger'">
                            {{ row.status === 1 ? '启用' : '禁用' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column
                    label="创建时间"
                    prop="create_time"
                    min-width="160"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="操作"
                    min-width="180"
                    align="left"
                    header-align="left"
                    fixed="right"
                >
                    <template #default="{ row }">
                        <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
                        <el-button
                            :type="row.status === 1 ? 'danger' : 'success'"
                            link
                            @click="toggleStatus(row)"
                        >
                            {{ row.status === 1 ? '禁用' : '启用' }}
                        </el-button>
                        <el-button type="warning" link @click="openManager(row)">管理员</el-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="flex justify-end mt-4">
                <el-pagination
                    v-model:current-page="pager.page"
                    :page-size="pager.size"
                    :total="filteredStores.length"
                    layout="total, prev, pager, next"
                    background
                    small
                />
            </div>
        </el-card>

        <!-- ================== 新增/编辑门店弹窗 ================== -->
        <el-dialog
            v-model="formVisible"
            :title="isEdit ? '编辑门店' : '新增门店'"
            width="640px"
            destroy-on-close
        >
            <el-form ref="formRef" :model="form" :rules="formRules" label-width="90px">
                <el-form-item label="门店名称" prop="name">
                    <el-input v-model="form.name" placeholder="请输入门店名称" />
                </el-form-item>
                <el-form-item label="联系人" prop="contact">
                    <el-input v-model="form.contact" placeholder="请输入联系人" />
                </el-form-item>
                <el-form-item label="联系电话" prop="mobile">
                    <el-input v-model="form.mobile" placeholder="请输入联系电话" />
                </el-form-item>
                <el-form-item label="省市区" prop="region">
                    <el-cascader
                        v-model="form.region"
                        :options="regionOptions"
                        placeholder="请选择 省 / 市 / 区"
                        clearable
                        class="!w-full"
                    />
                </el-form-item>
                <el-form-item label="详细地址" prop="address">
                    <el-input
                        v-model="form.address"
                        type="textarea"
                        :rows="2"
                        placeholder="请输入详细地址"
                    />
                </el-form-item>
                <el-form-item label="地图定位">
                    <div class="flex w-full">
                        <el-input
                            v-model="form.keyword_map"
                            placeholder="搜索地址获取经纬度"
                            class="flex-1"
                        />
                        <el-button class="ml-2" @click="searchMap">搜索</el-button>
                    </div>
                    <div class="mt-2 w-full">
                        <el-input v-model="form.coord" readonly placeholder="经纬度坐标">
                            <template #prepend>经度</template>
                            <template #append>
                                {{ form.coord_lat || '-' }}
                            </template>
                        </el-input>
                        <div class="mt-2 text-xs text-gray-400">
                            {{
                                form.coord_lng
                                    ? `经度 ${form.coord_lng}，纬度 ${form.coord_lat}`
                                    : '暂未定位'
                            }}
                        </div>
                    </div>
                </el-form-item>
                <el-form-item label="状态">
                    <el-switch
                        v-model="form.status"
                        :active-value="1"
                        :inactive-value="0"
                        active-text="启用"
                        inactive-text="禁用"
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="formVisible = false">取消</el-button>
                <el-button type="primary" @click="submitForm">确认</el-button>
            </template>
        </el-dialog>

        <!-- ================== 管理员弹窗 ================== -->
        <el-dialog
            v-model="managerVisible"
            :title="`管理员 — ${currentStore?.name || ''}`"
            width="640px"
            destroy-on-close
        >
            <template #header>
                <div class="flex items-center justify-between pr-4">
                    <span class="font-medium">管理员 — {{ currentStore?.name }}</span>
                    <el-button type="primary" size="small" @click="openAddManager"
                        >新增管理员</el-button
                    >
                </div>
            </template>
            <el-table :data="currentStore?.managers || []" border>
                <el-table-column
                    label="名称"
                    prop="name"
                    min-width="140"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="账号"
                    prop="account"
                    min-width="140"
                    align="left"
                    header-align="left"
                />
                <el-table-column label="状态" min-width="100" align="left" header-align="left">
                    <template #default="{ row }">
                        <el-tag :type="row.status === 1 ? 'success' : 'danger'">
                            {{ row.status === 1 ? '启用' : '禁用' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column
                    label="操作"
                    min-width="180"
                    align="left"
                    header-align="left"
                    fixed="right"
                >
                    <template #default="{ row }">
                        <el-button type="primary" link @click="openEditManager(row)"
                            >编辑</el-button
                        >
                        <el-button
                            :type="row.status === 1 ? 'danger' : 'success'"
                            link
                            @click="toggleManagerStatus(row)"
                        >
                            {{ row.status === 1 ? '禁用' : '启用' }}
                        </el-button>
                        <el-button type="danger" link @click="deleteManager(row)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </el-dialog>

        <!-- ================== 新增/编辑管理员弹窗 ================== -->
        <el-dialog
            v-model="managerFormVisible"
            :title="managerIsEdit ? '编辑管理员' : '新增管理员'"
            width="420px"
            destroy-on-close
            append-to-body
        >
            <el-form :model="managerForm" label-width="80px">
                <el-form-item label="名称" required>
                    <el-input v-model="managerForm.name" placeholder="管理员姓名" />
                </el-form-item>
                <el-form-item label="账号" required>
                    <el-input v-model="managerForm.account" placeholder="登录账号" />
                </el-form-item>
                <el-form-item v-if="!managerIsEdit" label="密码" required>
                    <el-input
                        v-model="managerForm.password"
                        type="password"
                        placeholder="登录密码"
                    />
                </el-form-item>
                <el-form-item label="状态">
                    <el-switch
                        v-model="managerForm.status"
                        :active-value="1"
                        :inactive-value="0"
                        active-text="启用"
                        inactive-text="禁用"
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="managerFormVisible = false">取消</el-button>
                <el-button type="primary" @click="submitManager">确认</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup name="storeLists">
import { computed, reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { regionData, codeToText } from 'element-china-area-data'

// 全国省/市/区三级联动数据源（element-china-area-data）
const regionOptions = regionData
// 级联选择器返回的是编码数组，这里转成可读文本；
// 直辖市多一层「市辖区」、部分省份有「县」占位节点，过滤掉更干净。
const regionLabel = (codes?: string[]): string => {
    if (!Array.isArray(codes) || !codes.length) return ''
    return codes
        .map((c) => codeToText[c])
        .filter((t) => t && t !== '市辖区' && t !== '县')
        .join(' / ')
}

// ========== Mock 门店数据 ==========
const mockStoreList = reactive<any[]>([
    {
        id: 5001,
        name: '星辰咖啡 · 五道口店',
        contact: '张经理',
        mobile: '13800138001',
        region: ['11', '1101', '110108'],
        address: '北京市海淀区五道口华清嘉园 23 号底商',
        coord_lng: '116.336740',
        coord_lat: '39.992840',
        total_recharge: '¥ 86,420.00',
        total_reward: '¥ 32,840.00',
        status: 1,
        create_time: '2026-04-12 10:32:18',
        managers: [
            { id: 7001, name: '张经理', account: 'zhangjl', status: 1 },
            { id: 7002, name: '李助理', account: 'lizl', status: 0 }
        ]
    },
    {
        id: 5002,
        name: '云端音乐 · 国贸店',
        contact: '李店长',
        mobile: '13900139002',
        region: ['11', '1101', '110105'],
        address: '北京市朝阳区国贸 CBD 万达广场 4 层',
        coord_lng: '116.461200',
        coord_lat: '39.914820',
        total_recharge: '¥ 72,380.00',
        total_reward: '¥ 28,640.00',
        status: 1,
        create_time: '2026-05-08 14:21:50',
        managers: [{ id: 7003, name: '李店长', account: 'lidianz', status: 1 }]
    },
    {
        id: 5003,
        name: '次元空间 · 中关村店',
        contact: '王主管',
        mobile: '13700137003',
        region: ['11', '1101', '110108'],
        address: '北京市海淀区中关村大街 5 号 E 世界 2 层',
        coord_lng: '116.310820',
        coord_lat: '39.984720',
        total_recharge: '¥ 64,250.00',
        total_reward: '¥ 24,820.00',
        status: 0,
        create_time: '2026-05-22 09:08:32',
        managers: []
    },
    {
        id: 5004,
        name: '微醺酒馆 · 三里屯店',
        contact: '赵老板',
        mobile: '13600136004',
        region: ['11', '1101', '110105'],
        address: '北京市朝阳区三里屯太古里南区 N3-32',
        coord_lng: '116.453720',
        coord_lat: '39.936820',
        total_recharge: '¥ 58,940.00',
        total_reward: '¥ 21,420.00',
        status: 1,
        create_time: '2026-06-05 18:42:09',
        managers: [{ id: 7004, name: '赵老板', account: 'zhaolb', status: 1 }]
    },
    {
        id: 5005,
        name: '星空 KTV · 西直门店',
        contact: '陈店长',
        mobile: '13500135005',
        region: ['11', '1101', '110102'],
        address: '北京市西城区西直门外大街凯德 MALL 6 层',
        coord_lng: '116.355820',
        coord_lat: '39.943620',
        total_recharge: '¥ 47,820.00',
        total_reward: '¥ 18,260.00',
        status: 1,
        create_time: '2026-06-18 11:30:14',
        managers: [{ id: 7005, name: '陈店长', account: 'chendz', status: 1 }]
    }
])

// ========== 顶部筛选 ==========
const storeQuery = reactive({
    keyword: '',
    region: [] as string[],
    contact: '',
    start_time: '',
    end_time: ''
})

const resetQuery = () => {
    storeQuery.keyword = ''
    storeQuery.region = []
    storeQuery.contact = ''
    storeQuery.start_time = ''
    storeQuery.end_time = ''
}

const refresh = () => {
    pager.page = 1
}

// 按筛选条件过滤（mock 前端过滤，真实接入时改为接口参数）
const filteredStores = computed(() => {
    const kw = storeQuery.keyword.trim()
    const region = storeQuery.region
    const contact = storeQuery.contact.trim()
    return mockStoreList
        .filter((s) => {
            if (kw && !s.name.includes(kw)) return false
            if (contact && !s.contact.includes(contact)) return false
            if (Array.isArray(region) && region.length) {
                const storeRegion = (s.region || []).join('/')
                if (!storeRegion.startsWith(region.join('/'))) return false
            }
            return true
        })
        .sort((a, b) => b.create_time.localeCompare(a.create_time))
})

// ========== 分页 ==========
const pager = reactive({ page: 1, size: 20 })
const loading = ref(false)

const pagedStores = computed(() => {
    const start = (pager.page - 1) * pager.size
    return filteredStores.value.slice(start, start + pager.size)
})

// ========== 新增/编辑门店 ==========
const formVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const form = reactive<any>({
    id: 0,
    name: '',
    contact: '',
    mobile: '',
    region: [] as string[],
    address: '',
    keyword_map: '',
    coord_lng: '',
    coord_lat: '',
    coord: '',
    status: 1,
    managers: []
})

const formRules: FormRules = {
    name: [{ required: true, message: '请输入门店名称', trigger: 'blur' }],
    contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
    mobile: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
    region: [{ required: true, message: '请选择省市区', trigger: 'change' }],
    address: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
}

const resetForm = () => {
    Object.assign(form, {
        id: 0,
        name: '',
        contact: '',
        mobile: '',
        region: [] as string[],
        address: '',
        keyword_map: '',
        coord_lng: '',
        coord_lat: '',
        coord: '',
        status: 1,
        managers: []
    })
}

const openAdd = () => {
    resetForm()
    isEdit.value = false
    formVisible.value = true
}

const openEdit = (row: any) => {
    resetForm()
    Object.assign(form, row)
    isEdit.value = true
    formVisible.value = true
}

const searchMap = () => {
    // mock：实际接第三方地图 API（高德/腾讯）取经纬度
    ElMessage.info('已模拟调用地图 API（待接入第三方地图服务）')
    form.coord_lng = (116.3 + Math.random() * 0.3).toFixed(6)
    form.coord_lat = (39.9 + Math.random() * 0.1).toFixed(6)
    form.coord = `${form.coord_lng}, ${form.coord_lat}`
}

const submitForm = async () => {
    if (!formRef.value) return
    await formRef.value.validate((valid) => {
        if (!valid) return
        if (isEdit.value) {
            const idx = mockStoreList.findIndex((s) => s.id === form.id)
            if (idx >= 0) mockStoreList[idx] = { ...form }
            ElMessage.success('编辑成功')
        } else {
            const newId = Math.max(0, ...mockStoreList.map((s) => s.id)) + 1
            mockStoreList.push({
                ...form,
                id: newId,
                total_recharge: '¥ 0.00',
                total_reward: '¥ 0.00',
                create_time: new Date().toISOString().slice(0, 19).replace('T', ' '),
                managers: []
            })
            ElMessage.success('新增成功')
        }
        formVisible.value = false
    })
}

const toggleStatus = (row: any) => {
    const next = row.status === 1 ? 0 : 1
    const text = next === 1 ? '启用' : '禁用'
    ElMessageBox.confirm(`确认${text}该门店吗？`, '提示', { type: 'warning' })
        .then(() => {
            const idx = mockStoreList.findIndex((s) => s.id === row.id)
            if (idx >= 0) mockStoreList[idx].status = next
            ElMessage.success(`${text}成功`)
        })
        .catch(() => {})
}

// ========== 管理员弹窗 ==========
const managerVisible = ref(false)
const currentStore = ref<any>(null)

const openManager = (row: any) => {
    currentStore.value = row
    managerVisible.value = true
}

const managerFormVisible = ref(false)
const managerIsEdit = ref(false)
const managerForm = reactive<any>({
    id: 0,
    name: '',
    account: '',
    password: '',
    status: 1
})

const resetManagerForm = () => {
    Object.assign(managerForm, {
        id: 0,
        name: '',
        account: '',
        password: '',
        status: 1
    })
}

const openAddManager = () => {
    resetManagerForm()
    managerIsEdit.value = false
    managerFormVisible.value = true
}

const openEditManager = (row: any) => {
    resetManagerForm()
    Object.assign(managerForm, row)
    managerIsEdit.value = true
    managerFormVisible.value = true
}

const submitManager = () => {
    if (!managerForm.name || !managerForm.account) {
        ElMessage.warning('请填写名称与账号')
        return
    }
    if (!managerIsEdit.value && !managerForm.password) {
        ElMessage.warning('请填写密码')
        return
    }
    if (!currentStore.value) return
    const target = currentStore.value
    if (!Array.isArray(target.managers)) target.managers = []
    if (managerIsEdit.value) {
        const idx = target.managers.findIndex((m: any) => m.id === managerForm.id)
        if (idx >= 0) target.managers[idx] = { ...managerForm }
        ElMessage.success('编辑成功')
    } else {
        const newId = Math.max(0, ...target.managers.map((m: any) => m.id)) + 1
        target.managers.push({ ...managerForm, id: newId })
        ElMessage.success('新增成功')
    }
    managerFormVisible.value = false
}

const toggleManagerStatus = (row: any) => {
    const next = row.status === 1 ? 0 : 1
    const text = next === 1 ? '启用' : '禁用'
    ElMessageBox.confirm(`确认${text}该管理员吗？`, '提示', { type: 'warning' })
        .then(() => {
            row.status = next
            ElMessage.success(`${text}成功`)
        })
        .catch(() => {})
}

const deleteManager = (row: any) => {
    ElMessageBox.confirm('删除后不可恢复，确认删除该管理员吗？', '警告', {
        type: 'error'
    })
        .then(() => {
            if (currentStore.value && Array.isArray(currentStore.value.managers)) {
                const idx = currentStore.value.managers.findIndex((m: any) => m.id === row.id)
                if (idx >= 0) currentStore.value.managers.splice(idx, 1)
                ElMessage.success('已删除')
            }
        })
        .catch(() => {})
}
</script>

<style lang="scss" scoped></style>
