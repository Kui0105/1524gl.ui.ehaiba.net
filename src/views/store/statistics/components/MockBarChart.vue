<template>
    <div class="bar-chart">
        <svg
            v-if="data.length"
            :viewBox="`0 0 ${chartW} ${chartH}`"
            preserveAspectRatio="none"
            class="bar-chart__svg"
        >
            <g v-for="(item, idx) in data" :key="idx">
                <rect
                    :x="xOf(idx)"
                    :y="chartH - paddingBottom - barH(item.value)"
                    :width="barWidth"
                    :height="barH(item.value)"
                    :fill="color"
                    rx="3"
                />
                <text
                    :x="xOf(idx) + barWidth / 2"
                    :y="chartH - paddingBottom - barH(item.value) - 4"
                    text-anchor="middle"
                    font-size="11"
                    fill="#64748b"
                >
                    {{ item.value }}
                </text>
            </g>
            <g>
                <line
                    :x1="0"
                    :y1="chartH - paddingBottom"
                    :x2="chartW"
                    :y2="chartH - paddingBottom"
                    stroke="#e2e8f0"
                />
            </g>
        </svg>
        <div v-else class="bar-chart__empty">暂无数据</div>
        <div class="bar-chart__labels">
            <span v-for="(item, idx) in data" :key="idx" :style="{ width: 100 / data.length + '%' }">
                {{ item.label }}
            </span>
        </div>
    </div>
</template>

<script lang="ts" setup name="storeMockBarChart">
import { computed } from 'vue'

interface BarItem {
    label: string
    value: number
}

const props = defineProps<{
    data: BarItem[]
    color?: string
}>()

const color = computed(() => props.color || '#5b8def')

const chartW = 600
const chartH = 220
const paddingBottom = 28
const paddingTop = 24

const maxValue = computed(() =>
    Math.max(1, ...props.data.map((d) => d.value))
)

const usableH = chartH - paddingBottom - paddingTop
const barWidth = computed(() =>
    Math.max(8, (chartW / Math.max(1, props.data.length)) * 0.6)
)

const barH = (v: number) => (v / maxValue.value) * usableH

const xOf = (idx: number) => {
    const slot = chartW / Math.max(1, props.data.length)
    return idx * slot + (slot - barWidth.value) / 2
}
</script>

<style lang="scss" scoped>
.bar-chart {
    @apply w-full;
    &__svg {
        @apply w-full h-[200px];
    }
    &__empty {
        @apply h-[200px] flex items-center justify-center text-gray-400 text-sm;
    }
    &__labels {
        @apply flex mt-1 text-xs text-gray-500;
        span {
            @apply text-center;
        }
    }
}
</style>