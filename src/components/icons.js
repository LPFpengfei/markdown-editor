/**
 * 目标站使用较新版本 lucide 的图标名。当前锁定的 lucide-vue-next 0.344
 * 缺少 CodeXml / Ellipsis / FilePlusCorner，用官方 createLucideIcon 按目标
 * 路径定义，业务层保持目标站命名，升级依赖后可直接替换为具名导入。
 */
import { AlertCircle, CheckCircle, UploadCloud } from 'lucide-vue-next'
import createLucideIcon from 'lucide-vue-next/dist/esm/createLucideIcon.js'

export const CodeXml = createLucideIcon('CodeXml', [
  ['path', { d: 'm18 16 4-4-4-4', key: '1inbqp' }],
  ['path', { d: 'm6 8-4 4 4 4', key: '15zrgr' }],
  ['path', { d: 'm14.5 4-5 16', key: '1o25ix' }]
])

export const Ellipsis = createLucideIcon('Ellipsis', [
  ['circle', { cx: '12', cy: '12', r: '1', key: '41hilf' }],
  ['circle', { cx: '19', cy: '12', r: '1', key: '1wjl8i' }],
  ['circle', { cx: '5', cy: '12', r: '1', key: '1pcz8c' }]
])

export const FilePlusCorner = createLucideIcon('FilePlusCorner', [
  [
    'path',
    {
      d: 'M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35',
      key: '18jvyp'
    }
  ],
  ['path', { d: 'M14 2v5a1 1 0 0 0 1 1h5', key: 'wfsgrz' }],
  ['path', { d: 'M14 19h6', key: '19bsf6' }],
  ['path', { d: 'M17 16v6', key: 'd6q4vf' }]
])

export const CircleAlert = AlertCircle
export const CircleCheck = CheckCircle
export const CloudUpload = UploadCloud
