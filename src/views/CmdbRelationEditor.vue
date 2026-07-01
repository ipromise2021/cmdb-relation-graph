<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="title">CMDB 服务器关系图配置</div>
      <button class="primary" type="button" @click="addNode('服务器')">新增服务器</button>
      <button class="ghost" type="button" @click="toggleConnectMode">连线模式：{{ connectMode ? '开' : '关' }}</button>
      <button class="ghost" type="button" @click="autoLayout">自动布局</button>
      <button class="ghost" type="button" @click="exportJson">导出 JSON</button>
      <button class="danger" type="button" :disabled="!selected" @click="deleteSelected">删除选中</button>
      <div class="toolbar-sep"></div>
      <button class="ghost" type="button" @click="resetGraph">重置示例</button>
      <div class="mode">{{ modeText }}</div>
    </header>

    <section class="layout">
      <CmdbTypePanel :types="ciTypes" @add-node="addNode" />
      <CmdbGraphCanvas
        :nodes="state.nodes"
        :edges="state.edges"
        :selected="selected"
        :connect-mode="connectMode"
        :connect-source="connectSource"
        :toast="toastText"
        @select="selectItem"
        @clear-select="selected = null"
        @node-click="handleNodeClick"
        @node-position="updateNodePosition"
      />
      <CmdbInspector
        :nodes="state.nodes"
        :edges="state.edges"
        :selected="selected"
        :types="ciTypes"
        :relations="relationTypes"
        @update-node="updateNode"
        @update-edge="updateEdge"
      />
    </section>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import CmdbGraphCanvas from '../components/CmdbGraphCanvas.vue'
import CmdbInspector from '../components/CmdbInspector.vue'
import CmdbTypePanel from '../components/CmdbTypePanel.vue'
import { ciTypes, cloneGraphState, defaultGraphState, getRelation, relationTypes } from '../mock/cmdbGraphData'

const STORAGE_KEY = 'cmdb-x6-graph'

const savedState = loadSavedState()
const state = reactive(savedState)
const selected = ref(null)
const connectMode = ref(false)
const connectSource = ref(null)
const toastText = ref('')
let toastTimer = null

const modeText = computed(() => {
  if (!connectMode.value) return '拖拽节点移动；点击节点/连线编辑属性'
  return connectSource.value ? '请选择目标节点，创建关系线' : '请选择源节点'
})

watch(
  state,
  () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  },
  { deep: true },
)

function loadSavedState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return cloneGraphState(defaultGraphState())

  try {
    const parsed = JSON.parse(saved)
    if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
      return parsed
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }

  return cloneGraphState(defaultGraphState())
}

function selectItem(item) {
  selected.value = item
}

function handleNodeClick(id) {
  if (!connectMode.value) {
    selected.value = { kind: 'node', id }
    return
  }

  if (!connectSource.value) {
    connectSource.value = id
    selected.value = { kind: 'node', id }
    return
  }

  if (connectSource.value === id) {
    connectSource.value = null
    return
  }

  const relation = relationTypes[0]
  const edge = {
    id: `e_${Date.now().toString(36)}`,
    source: connectSource.value,
    target: id,
    relationCode: relation.code,
    label: relation.name,
    level: '中',
    desc: '',
  }
  state.edges.push(edge)
  selected.value = { kind: 'edge', id: edge.id }
  connectSource.value = null
  connectMode.value = false
  showToast('已创建关系线，可在右侧修改标注')
}

function addNode(type = '服务器') {
  const id = `${type}_${Date.now().toString(36)}`
  const node = {
    id,
    type,
    label: `${type}-${state.nodes.length + 1}`,
    x: 120 + Math.round(Math.random() * 520),
    y: 120 + Math.round(Math.random() * 360),
  }
  state.nodes.push(node)
  selected.value = { kind: 'node', id }
  showToast('已添加节点')
}

function updateNode({ id, patch }) {
  const node = state.nodes.find((item) => item.id === id)
  if (node) Object.assign(node, patch)
}

function updateNodePosition({ id, x, y }) {
  updateNode({ id, patch: { x, y } })
}

function updateEdge({ id, patch }) {
  const edge = state.edges.find((item) => item.id === id)
  if (!edge) return

  const nextPatch = { ...patch }
  if (nextPatch.relationCode && !patch.label) {
    nextPatch.label = getRelation(nextPatch.relationCode).name
  }
  Object.assign(edge, nextPatch)
}

function deleteSelected() {
  if (!selected.value) return

  if (selected.value.kind === 'node') {
    const id = selected.value.id
    state.edges = state.edges.filter((edge) => edge.source !== id && edge.target !== id)
    state.nodes = state.nodes.filter((node) => node.id !== id)
  } else {
    state.edges = state.edges.filter((edge) => edge.id !== selected.value.id)
  }

  selected.value = null
  connectSource.value = null
  showToast('已删除')
}

function toggleConnectMode() {
  connectMode.value = !connectMode.value
  connectSource.value = null
}

function resetGraph() {
  const next = cloneGraphState(defaultGraphState())
  state.nodes = next.nodes
  state.edges = next.edges
  selected.value = null
  connectMode.value = false
  connectSource.value = null
  showToast('已重置')
}

function autoLayout() {
  const positions = [
    [520, 100],
    [540, 285],
    [275, 455],
    [795, 455],
    [820, 155],
    [280, 155],
    [70, 320],
    [1010, 320],
  ]
  state.nodes.forEach((node, index) => {
    const position = positions[index % positions.length]
    const offset = Math.floor(index / positions.length) * 35
    node.x = position[0] + offset
    node.y = position[1] + offset
  })
  showToast('已自动布局')
}

async function exportJson() {
  const text = JSON.stringify(state, null, 2)
  try {
    await navigator.clipboard.writeText(text)
    showToast('JSON 已复制到剪贴板')
  } catch {
    window.alert(text)
  }
}

function showToast(text) {
  toastText.value = text
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastText.value = ''
  }, 1600)
}
</script>
