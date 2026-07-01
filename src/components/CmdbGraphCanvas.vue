<template>
  <main class="canvas-wrap">
    <div class="hint">{{ hintText }}</div>
    <div ref="containerRef" class="x6-canvas"></div>
    <div class="toast" :class="{ show: toast }">{{ toast }}</div>
  </main>
</template>

<script setup>
import { Graph } from '@antv/x6'
import { register } from '@antv/x6-vue-shape'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { buildEdgeConfig } from '../utils/graphRouter'
import CmdbNode from './CmdbNode.vue'

const props = defineProps({
  nodes: {
    type: Array,
    required: true,
  },
  edges: {
    type: Array,
    required: true,
  },
  selected: {
    type: Object,
    default: null,
  },
  connectMode: {
    type: Boolean,
    default: false,
  },
  connectSource: {
    type: String,
    default: null,
  },
  toast: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['select', 'clear-select', 'node-position', 'node-click'])
const containerRef = ref(null)
let graph = null
let syncing = false

register({
  shape: 'cmdb-node',
  width: 160,
  height: 88,
  component: CmdbNode,
})

const hintText = computed(() => {
  if (!props.connectMode) {
    return '操作：拖动节点调整位置；点击节点/连线编辑属性。开启连线模式后，依次点击源节点和目标节点创建关系。'
  }
  return props.connectSource ? '请选择目标节点，创建关系线' : '请选择源节点'
})

onMounted(() => {
  graph = new Graph({
    container: containerRef.value,
    grid: {
      size: 24,
      visible: true,
      type: 'mesh',
      args: [{ color: '#eef3fa', thickness: 1 }],
    },
    panning: true,
    mousewheel: {
      enabled: true,
      modifiers: ['ctrl', 'meta'],
      minScale: 0.5,
      maxScale: 1.8,
    },
    interacting: {
      edgeLabelMovable: false,
    },
    connecting: {
      allowBlank: false,
      allowLoop: false,
      allowNode: false,
      allowEdge: false,
      highlight: true,
    },
    background: {
      color: '#fff',
    },
  })

  graph.on('node:click', ({ node }) => {
    emit('node-click', node.id)
  })
  graph.on('edge:click', ({ edge }) => {
    emit('select', { kind: 'edge', id: edge.id })
  })
  graph.on('blank:click', () => {
    if (!props.connectMode) emit('clear-select')
  })
  graph.on('node:moved', ({ node }) => {
    const position = node.position()
    emit('node-position', { id: node.id, x: Math.round(position.x), y: Math.round(position.y) })
  })

  syncGraph()
})

onBeforeUnmount(() => {
  graph?.dispose()
  graph = null
})

watch(
  () => [props.nodes, props.edges, props.selected, props.connectSource],
  () => nextTick(syncGraph),
  { deep: true },
)

function syncGraph() {
  if (!graph || syncing) return
  syncing = true
  const nodeCells = props.nodes.map((node) =>
    graph.createNode({
      id: node.id,
      shape: 'cmdb-node',
      x: node.x,
      y: node.y,
      width: 160,
      height: 88,
      data: {
        ...node,
        selected: props.selected?.kind === 'node' && props.selected.id === node.id,
        connecting: props.connectSource === node.id,
      },
    }),
  )
  const edgeCells = props.edges.map((edge) =>
    graph.createEdge(buildEdgeConfig(edge, props.selected?.kind === 'edge' && props.selected.id === edge.id, props.nodes)),
  )
  graph.resetCells([...nodeCells, ...edgeCells])
  syncing = false
}
</script>
