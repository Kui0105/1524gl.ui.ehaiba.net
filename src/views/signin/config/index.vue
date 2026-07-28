<template>
    <div class="signin-config">
        <!-- ================== 基础奖励 ================== -->
        <el-card shadow="never" class="!border-none">
            <template #header>
                <span class="card-title">基础奖励</span>
            </template>
            <el-form :model="baseForm" label-width="160px" class="max-w-[640px]">
                <el-form-item label="每日签到获得积分">
                    <div class="flex flex-col">
                        <el-input-number
                            v-model="baseForm.daily_points"
                            :min="0"
                            :step="10"
                            controls-position="right"
                            class="!w-[220px] daily-points"
                        />
                        <span class="text-gray-400 text-xs mt-2 leading-5"
                            >用户每日首次签到即可获得该数量积分</span
                        >
                    </div>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" :loading="baseSaving" @click="saveBase">
                        保存
                    </el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- ================== 连续签到奖励 ================== -->
        <el-card shadow="never" class="!border-none mt-4">
            <template #header>
                <div class="flex items-center justify-between">
                    <span class="card-title">连续签到奖励</span>
                    <el-button type="primary" @click="openCreate">
                        <el-icon><Plus /></el-icon>
                        <span class="ml-1">新增连续奖励</span>
                    </el-button>
                </div>
            </template>
            <el-table :data="tierList" border v-loading="loading">
                <el-table-column
                    label="连续天数（天）"
                    prop="days"
                    min-width="200"
                    align="center"
                    header-align="center"
                />
                <el-table-column
                    label="达成奖励积分"
                    prop="points"
                    min-width="240"
                    align="center"
                    header-align="center"
                >
                    <template #default="{ row }"> {{ row.points.toLocaleString() }} 积分 </template>
                </el-table-column>
                <el-table-column label="操作" min-width="220" align="center" header-align="center">
                    <template #default="{ row }">
                        <el-button type="primary" link @click="openEdit(row)"> 编辑 </el-button>
                        <el-button type="danger" link @click="askDelete(row)"> 删除 </el-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="mt-3 text-xs text-gray-400">
                配置连续签到奖励档位：用户连续签到达到对应天数即可获得额外积分，奖励可重复领取（按周期循环生效），且多个档位奖励可叠加获得。
            </div>
        </el-card>

        <!-- ================== 签到规则 ================== -->
        <el-card shadow="never" class="!border-none mt-4">
            <template #header>
                <span class="card-title">签到规则</span>
            </template>
            <el-form :model="ruleForm" label-width="120px">
                <el-form-item label="规则内容">
                    <el-input
                        v-model="ruleForm.content"
                        type="textarea"
                        :rows="8"
                        placeholder="请输入签到规则说明，支持换行"
                    />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" :loading="ruleSaving" @click="saveRule">
                        保存规则
                    </el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- ================== 新增/编辑 弹窗 ================== -->
        <el-dialog
            v-model="formVisible"
            :title="isEdit ? '编辑连续签到奖励' : '新增连续签到奖励'"
            width="480px"
            append-to-body
            :close-on-click-modal="false"
        >
            <el-form ref="tierFormRef" :model="tierForm" :rules="tierFormRules" label-width="140px">
                <el-form-item label="连续天数（天）" prop="days">
                    <el-input-number
                        v-model="tierForm.days"
                        :min="1"
                        :step="1"
                        controls-position="right"
                        class="!w-[200px]"
                    />
                </el-form-item>
                <el-form-item label="达成奖励积分" prop="points">
                    <el-input-number
                        v-model="tierForm.points"
                        :min="0"
                        :step="10"
                        controls-position="right"
                        class="!w-[200px]"
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="formVisible = false">取消</el-button>
                <el-button type="primary" :loading="formSaving" @click="submitForm">
                    确认
                </el-button>
            </template>
        </el-dialog>

        <!-- ================== 删除二次确认 ================== -->
        <el-dialog
            v-model="deleteVisible"
            title="删除提示"
            width="420px"
            append-to-body
            :close-on-click-modal="false"
        >
            <div class="py-2">
                <el-icon class="text-yellow-500 mr-1" :size="20"><Warning /></el-icon>
                <span>
                    确定要删除
                    <strong class="mx-1">连续 {{ pendingDelete?.days }} 天奖励</strong>吗？
                </span>
                <div class="text-gray-400 text-xs mt-2">删除后不可恢复，请谨慎操作。</div>
            </div>
            <template #footer>
                <el-button @click="deleteVisible = false">取消</el-button>
                <el-button type="danger" :loading="deleteSaving" @click="confirmDelete">
                    确认删除
                </el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance } from 'element-plus'
import { Plus, Warning } from '@element-plus/icons-vue'

interface SigninTier {
    id: number
    days: number
    points: number
}

const baseForm = reactive({ daily_points: 10 })
const baseSaving = ref(false)
const saveBase = () => {
    baseSaving.value = true
    setTimeout(() => {
        baseSaving.value = false
        ElMessage.success('基础奖励已保存')
    }, 200)
}

const loading = ref(false)
const tierList = ref<SigninTier[]>([
    { id: 1, days: 3, points: 30 },
    { id: 2, days: 7, points: 100 },
    { id: 3, days: 15, points: 300 },
    { id: 4, days: 30, points: 800 }
])

const formVisible = ref(false)
const isEdit = ref(false)
const formSaving = ref(false)
const tierFormRef = ref<FormInstance>()
const tierForm = reactive({ id: 0, days: 7, points: 0 })
const tierFormRules = {
    days: [{ required: true, message: '请输入连续天数', trigger: 'blur' }],
    points: [{ required: true, message: '请输入达成奖励积分', trigger: 'blur' }]
}

const resetTierForm = () => {
    tierForm.id = 0
    tierForm.days = 7
    tierForm.points = 0
}

const openCreate = () => {
    resetTierForm()
    isEdit.value = false
    formVisible.value = true
}

const openEdit = (row: SigninTier) => {
    tierForm.id = row.id
    tierForm.days = row.days
    tierForm.points = row.points
    isEdit.value = true
    formVisible.value = true
}

const submitForm = () => {
    tierFormRef.value?.validate((valid) => {
        if (!valid) return
        formSaving.value = true
        setTimeout(() => {
            if (isEdit.value) {
                const idx = tierList.value.findIndex((t) => t.id === tierForm.id)
                if (idx >= 0) {
                    tierList.value[idx] = {
                        id: tierForm.id,
                        days: tierForm.days,
                        points: tierForm.points
                    }
                }
                ElMessage.success('编辑成功')
            } else {
                tierList.value.push({
                    id: Date.now(),
                    days: tierForm.days,
                    points: tierForm.points
                })
                ElMessage.success('新增成功')
            }
            formSaving.value = false
            formVisible.value = false
        }, 200)
    })
}

const deleteVisible = ref(false)
const deleteSaving = ref(false)
const pendingDelete = ref<SigninTier | null>(null)
const askDelete = (row: SigninTier) => {
    pendingDelete.value = row
    deleteVisible.value = true
}
const confirmDelete = () => {
    if (!pendingDelete.value) return
    deleteSaving.value = true
    setTimeout(() => {
        tierList.value = tierList.value.filter((t) => t.id !== pendingDelete.value!.id)
        deleteSaving.value = false
        deleteVisible.value = false
        pendingDelete.value = null
        ElMessage.success('删除成功')
    }, 200)
}

const ruleForm = reactive({
    content:
        '每日签到即可获得基础积分；连续签到达到对应天数可获得额外积分奖励，奖励可重复领取（每个周期循环生效），多个档位奖励叠加发放。'
})
const ruleSaving = ref(false)
const saveRule = () => {
    ruleSaving.value = true
    setTimeout(() => {
        ruleSaving.value = false
        ElMessage.success('签到规则已保存')
    }, 200)
}

onMounted(() => {
    // mock：实际接入接口时在此拉取配置
})
</script>

<style scoped lang="scss">
.signin-config {
    @apply p-4;
}
.card-title {
    @apply text-base font-medium;
}
:deep(.daily-points .el-input__inner) {
    text-align: left;
}
</style>
