<template>
    <div>
        <!-- ================== 充值设置 ================== -->
        <el-card shadow="never" class="!border-none">
            <template #header>
                <span class="card-title">充值配置</span>
            </template>

            <!-- 充值开关 -->
            <el-form :model="formData" label-width="120px">
                <el-form-item label="充值开关">
                    <div>
                        <el-radio-group v-model="formData.status" class="ml-4">
                            <el-radio :value="1">开启</el-radio>
                            <el-radio :value="0">关闭</el-radio>
                        </el-radio-group>
                        <div class="form-tips">
                            配置充值功能开启/关闭按钮，关闭后将隐藏前端充值入口
                        </div>
                    </div>
                </el-form-item>

                <!-- 兑换比例 -->
                <el-form-item label="兑换比例">
                    <div class="flex items-center gap-2">
                        <span class="text-tx-regular">1元 :</span>
                        <el-input
                            v-model.number="formData.rate"
                            type="number"
                            :min="1"
                            placeholder="请输入积分数量"
                            class="!w-[200px]"
                        />
                        <span class="text-tx-regular">积分</span>
                    </div>
                    <div class="form-tips">自定义充值比例填写，如 1元:100积分</div>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- ================== 充值档位 ================== -->
        <el-card shadow="never" class="!border-none mt-4">
            <template #header>
                <div class="flex items-center justify-between">
                    <span class="card-title">充值档位</span>
                    <el-button type="primary" @click="openCreateDialog">
                        <el-icon class="mr-1"><Plus /></el-icon>
                        新增档位
                    </el-button>
                </div>
            </template>

            <el-alert
                type="info"
                :closable="false"
                show-icon
                title="列表展示档位名称、充值金额、获得积分、操作；新增/编辑需输入档位名称、充值金额、获得积分。"
                class="mb-4"
            />

            <el-table
                size="large"
                :data="pagedTierList"
                v-loading="loading"
                border
                stripe
            >
                <el-table-column
                    type="index"
                    label="序号"
                    width="80"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="档位名称"
                    prop="name"
                    min-width="200"
                    align="left"
                    header-align="left"
                />
                <el-table-column
                    label="充值金额（元）"
                    prop="amount"
                    min-width="140"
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
                    min-width="140"
                    align="right"
                    header-align="right"
                >
                    <template #default="{ row }">
                        {{ row.points.toLocaleString() }}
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
                        <el-button type="primary" link @click="openEditDialog(row)">
                            编辑
                        </el-button>
                        <el-button type="danger" link @click="confirmDelete(row)">
                            删除
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="flex justify-end mt-4">
                <el-pagination
                    v-model:current-page="tierPager.page"
                    :page-size="tierPager.size"
                    :total="tierList.length"
                    layout="total, prev, pager, next"
                    background
                    small
                />
            </div>
        </el-card>

        <!-- ================== 规则说明 ================== -->
        <el-card shadow="never" class="!border-none mt-4">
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

        <!-- ================== 新增/编辑档位弹窗 ================== -->
        <el-dialog
            v-model="tierDialogVisible"
            :title="tierDialogMode === 'create' ? '新增充值档位' : '编辑充值档位'"
            width="500px"
            destroy-on-close
            append-to-body
        >
            <el-form
                ref="tierFormRef"
                :model="tierForm"
                :rules="tierFormRules"
                label-width="100px"
            >
                <el-form-item label="档位名称" prop="name">
                    <el-input
                        v-model="tierForm.name"
                        placeholder="如：入门档、推荐档、豪华档"
                        maxlength="20"
                        show-word-limit
                    />
                </el-form-item>
                <el-form-item label="充值金额（元）" prop="amount">
                    <el-input-number
                        v-model="tierForm.amount"
                        :min="1"
                        :precision="2"
                        :step="1"
                        class="!w-full"
                        placeholder="请输入充值金额"
                    />
                </el-form-item>
                <el-form-item label="获得积分" prop="points">
                    <el-input-number
                        v-model="tierForm.points"
                        :min="1"
                        :step="100"
                        class="!w-full"
                        placeholder="请输入可获得积分"
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="tierDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="submitTierForm">确认</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup name="financeRechargeConfig">
import { computed, reactive, ref } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

// ========== Mock 档位数据 ==========
interface RechargeTier {
    id: number
    name: string
    amount: number
    points: number
}

const tierList = ref<RechargeTier[]>([
    { id: 1, name: '入门档', amount: 30, points: 3000 },
    { id: 2, name: '基础档', amount: 50, points: 5000 },
    { id: 3, name: '推荐档', amount: 100, points: 11000 },
    { id: 4, name: '豪华档', amount: 200, points: 23000 },
    { id: 5, name: '尊享档', amount: 500, points: 60000 },
    { id: 6, name: '至尊档', amount: 1000, points: 130000 }
])

const loading = ref(false)
const tierPager = reactive({ page: 1, size: 10 })
const pagedTierList = computed(() => {
    const start = (tierPager.page - 1) * tierPager.size
    return tierList.value.slice(start, start + tierPager.size)
})

// ========== 顶部配置表单（开关 + 兑换比例） ==========
const formData = reactive({
    status: 1, // 充值开关：1 开启 / 0 关闭
    rate: 100 // 1元 : N 积分
})

// ========== 档位弹窗（新增/编辑） ==========
const tierDialogVisible = ref(false)
const tierDialogMode = ref<'create' | 'edit'>('create')
const tierFormRef = ref<FormInstance>()
const tierForm = reactive({
    id: 0,
    name: '',
    amount: 0,
    points: 0
})
const tierFormRules: FormRules = {
    name: [
        { required: true, message: '请输入档位名称', trigger: 'blur' },
        { min: 1, max: 20, message: '档位名称 1~20 字符', trigger: 'blur' }
    ],
    amount: [
        {
            validator: (_r: any, v: number, cb: any) =>
                v > 0 ? cb() : cb(new Error('请输入大于 0 的充值金额')),
            trigger: 'change'
        }
    ],
    points: [
        {
            validator: (_r: any, v: number, cb: any) =>
                v > 0 ? cb() : cb(new Error('请输入大于 0 的获得积分')),
            trigger: 'change'
        }
    ]
}

const resetTierForm = () => {
    tierForm.id = 0
    tierForm.name = ''
    tierForm.amount = 0
    tierForm.points = 0
}

const openCreateDialog = () => {
    resetTierForm()
    tierDialogMode.value = 'create'
    tierDialogVisible.value = true
}

const openEditDialog = (row: RechargeTier) => {
    tierForm.id = row.id
    tierForm.name = row.name
    tierForm.amount = row.amount
    tierForm.points = row.points
    tierDialogMode.value = 'edit'
    tierDialogVisible.value = true
}

const submitTierForm = async () => {
    if (!tierFormRef.value) return
    await tierFormRef.value.validate(async (valid) => {
        if (!valid) return
        if (tierDialogMode.value === 'create') {
            const maxId = tierList.value.reduce(
                (m, x) => (x.id > m ? x.id : m),
                0
            )
            tierList.value.push({
                id: maxId + 1,
                name: tierForm.name.trim(),
                amount: Number(tierForm.amount),
                points: Number(tierForm.points)
            })
            ElMessage.success('新增档位成功')
        } else {
            const idx = tierList.value.findIndex((x) => x.id === tierForm.id)
            if (idx >= 0) {
                tierList.value[idx] = {
                    id: tierForm.id,
                    name: tierForm.name.trim(),
                    amount: Number(tierForm.amount),
                    points: Number(tierForm.points)
                }
                ElMessage.success('编辑档位成功')
            }
        }
        tierDialogVisible.value = false
    })
}

// ========== 删除档位（带二次确认） ==========
const confirmDelete = (row: RechargeTier) => {
    ElMessageBox.confirm(
        `确认删除档位「${row.name}」？删除后不可恢复，请谨慎操作。`,
        '删除提示',
        { type: 'warning' }
    )
        .then(() => {
            const idx = tierList.value.findIndex((x) => x.id === row.id)
            if (idx >= 0) {
                tierList.value.splice(idx, 1)
                ElMessage.success('删除成功')
            }
        })
        .catch(() => {})
}

// ========== 规则说明 ==========
const ruleList = [
    {
        rule: '充值开关',
        desc: '开启则用户可正常使用充值功能充值积分，关闭则无法进行充值，隐藏前端充值按钮'
    },
    {
        rule: '兑换比例',
        desc: '自定义充值比例填写，如 1元:100积分，填写框填写积分数量'
    },
    {
        rule: '充值档位',
        desc: '列表展示档位名称、充值金额、获得积分、操作；新增/编辑输入档位名称、充值金额、获得积分'
    },
    {
        rule: '删除',
        desc: '弹窗提示防止误操作，删除所选数据，删除后不可恢复'
    }
]
</script>

<style lang="scss" scoped>
.form-tips {
    @apply text-xs text-gray-400 mt-1;
}
</style>