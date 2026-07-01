<template>
  <div class="cmdb-node" :class="{ active: data.selected, connecting: data.connecting }">
    <div class="cmdb-node__head">
      <span class="cmdb-node__icon">{{ icon }}</span>
      <span class="cmdb-node__type">{{ data.type }}</span>
    </div>
    <div class="cmdb-node__body">{{ data.label }}</div>
    <span class="cmdb-node__port cmdb-node__port--top"></span>
    <span class="cmdb-node__port cmdb-node__port--bottom"></span>
  </div>
</template>

<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { getTypeIcon } from '../mock/cmdbGraphData'

const getNode = inject('getNode', null)
const data = ref({})
let x6Node = null

const refresh = () => {
  data.value = x6Node?.getData() || {}
}

onMounted(() => {
  x6Node = getNode?.()
  refresh()
  x6Node?.on('change:data', refresh)
})

onBeforeUnmount(() => {
  x6Node?.off('change:data', refresh)
})

const icon = computed(() => getTypeIcon(data.value.type))
</script>
