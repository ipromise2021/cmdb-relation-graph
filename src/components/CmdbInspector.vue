<template>
  <aside class="panel">
    <h3>属性 / 关系配置</h3>
    <div class="right-body">
      <template v-if="!selectedItem">
        <div class="empty">
          未选择对象。<br />
          点击节点可编辑配置项类型和名称；点击连线可编辑关系类型、标注、影响等级和描述。
        </div>
        <div class="mini-title">当前关系 JSON</div>
        <pre>{{ graphJson }}</pre>
      </template>

      <template v-else-if="selected?.kind === 'node'">
        <div class="field">
          <label>配置项类型</label>
          <select :value="selectedItem.type" @change="updateNode('type', $event.target.value)">
            <option v-for="item in types" :key="item.type" :value="item.type">{{ item.type }}</option>
          </select>
        </div>
        <div class="field">
          <label>显示名称</label>
          <input :value="selectedItem.label" @input="updateNode('label', $event.target.value)" />
        </div>
        <div class="field">
          <label>节点 ID</label>
          <input :value="selectedItem.id" disabled />
        </div>
        <div class="mini-title">说明</div>
        <div class="empty">这里可以继续扩展为资产属性、IP、环境、负责人、标签等 CMDB 字段。</div>
      </template>

      <template v-else>
        <div class="field">
          <label>关系类型</label>
          <select :value="selectedItem.relationCode" @change="changeRelation($event.target.value)">
            <option v-for="item in relations" :key="item.code" :value="item.code">{{ item.name }}</option>
          </select>
        </div>
        <div class="field">
          <label>线条标注</label>
          <input :value="selectedItem.label" @input="updateEdge('label', $event.target.value)" />
        </div>
        <div class="field">
          <label>源节点</label>
          <input :value="sourceLabel" disabled />
        </div>
        <div class="field">
          <label>目标节点</label>
          <input :value="targetLabel" disabled />
        </div>
        <div class="field">
          <label>影响等级</label>
          <select :value="selectedItem.level" @change="updateEdge('level', $event.target.value)">
            <option v-for="level in levels" :key="level" :value="level">{{ level }}</option>
          </select>
        </div>
        <div class="field">
          <label>关系描述</label>
          <textarea :value="selectedItem.desc" @input="updateEdge('desc', $event.target.value)"></textarea>
        </div>
      </template>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { getRelation } from '../mock/cmdbGraphData'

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
  types: {
    type: Array,
    required: true,
  },
  relations: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['update-node', 'update-edge'])
const levels = ['低', '中', '高', '严重']

const selectedItem = computed(() => {
  if (!props.selected) return null
  const list = props.selected.kind === 'node' ? props.nodes : props.edges
  return list.find((item) => item.id === props.selected.id) || null
})

const graphJson = computed(() => JSON.stringify({ nodes: props.nodes, edges: props.edges }, null, 2))

const sourceLabel = computed(() => {
  const edge = selectedItem.value
  return props.nodes.find((item) => item.id === edge?.source)?.label || edge?.source || ''
})

const targetLabel = computed(() => {
  const edge = selectedItem.value
  return props.nodes.find((item) => item.id === edge?.target)?.label || edge?.target || ''
})

function updateNode(field, value) {
  emit('update-node', { id: selectedItem.value.id, patch: { [field]: value } })
}

function updateEdge(field, value) {
  emit('update-edge', { id: selectedItem.value.id, patch: { [field]: value } })
}

function changeRelation(code) {
  updateEdge('relationCode', code)
  updateEdge('label', getRelation(code).name)
}
</script>
