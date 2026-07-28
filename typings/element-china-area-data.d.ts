// element-china-area-data 不自带类型声明，这里补充模块声明供 vue-tsc 使用。
declare module 'element-china-area-data' {
    export const regionData: Array<{
        value: string
        label: string
        children?: any[]
    }>
    export const proviceAndCityData: any[]
    export const codeToText: Record<string, string>
    export const pcTextArr: any[]
    export const pcaTextArr: any[]
}
