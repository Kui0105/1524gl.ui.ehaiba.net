<template>
    <div class="xl:flex">
        <el-card class="!border-none flex-1 xl:mr-4 mb-4" shadow="never">
            <template #header>
                <span class="font-medium">服务协议</span>
            </template>
            <el-form :model="formData" label-width="80px">
                <el-form-item label="协议名称">
                    <el-input v-model="formData.service_title" />
                </el-form-item>
            </el-form>

            <editor class="mb-10" v-model="formData.service_content" height="500"></editor>
        </el-card>
        <el-card class="!border-none flex-1 mb-4" shadow="never">
            <template #header>
                <span class="font-medium">隐私协议</span>
            </template>
            <el-form :model="formData" label-width="80px">
                <el-form-item label="协议名称">
                    <el-input v-model="formData.privacy_title" />
                </el-form-item>
            </el-form>

            <editor class="mb-10" v-model="formData.privacy_content" height="500"></editor>
        </el-card>
    </div>

    <!-- ================== 规则说明 ================== -->
    <div class="xl:flex mt-4">
        <el-card class="!border-none flex-1 xl:mr-4 mb-4" shadow="never">
            <template #header>
                <span class="font-medium">DM榜规则</span>
            </template>
            <el-form :model="formData" label-width="80px">
                <el-form-item label="规则名称">
                    <el-input v-model="formData.dm_rank_title" />
                </el-form-item>
            </el-form>

            <editor class="mb-10" v-model="formData.dm_rank_content" height="500"></editor>
        </el-card>
        <el-card class="!border-none flex-1 xl:mr-4 mb-4" shadow="never">
            <template #header>
                <span class="font-medium">玩家榜规则</span>
            </template>
            <el-form :model="formData" label-width="80px">
                <el-form-item label="规则名称">
                    <el-input v-model="formData.user_rank_title" />
                </el-form-item>
            </el-form>

            <editor class="mb-10" v-model="formData.user_rank_content" height="500"></editor>
        </el-card>
        <el-card class="!border-none flex-1 mb-4" shadow="never">
            <template #header>
                <span class="font-medium">充值规则</span>
            </template>
            <el-form :model="formData" label-width="80px">
                <el-form-item label="规则名称">
                    <el-input v-model="formData.recharge_title" />
                </el-form-item>
            </el-form>

            <editor class="mb-10" v-model="formData.recharge_content" height="500"></editor>
        </el-card>
    </div>
    <footer-btns v-perms="['setting.web.web_setting/setAgreement']">
        <el-button type="primary" @click="handleProtocolEdit">保存</el-button>
    </footer-btns>
</template>

<script setup lang="ts" naem="webProtocol">
import { getProtocol, setProtocol } from '@/api/setting/website'

interface formDataObj {
    service_title: string
    service_content: string
    privacy_title: string
    privacy_content: string
    dm_rank_title: string
    dm_rank_content: string
    user_rank_title: string
    user_rank_content: string
    recharge_title: string
    recharge_content: string
}
const formData = ref<formDataObj>({
    service_title: '',
    service_content: '',
    privacy_title: '',
    privacy_content: '',
    dm_rank_title: '',
    dm_rank_content: '',
    user_rank_title: '',
    user_rank_content: '',
    recharge_title: '',
    recharge_content: ''
})
const protocolGet = async () => {
    const data = await getProtocol()
    formData.value = { ...formData.value, ...data }
}

const handleProtocolEdit = async (): Promise<void> => {
    await setProtocol({ ...formData.value })
    protocolGet()
}
protocolGet()
</script>
