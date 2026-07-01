<template>
  <aside class="panel">
    <h3>配置项类型</h3>
    <div class="left-body">
      <button
        v-for="item in types"
        :key="item.type"
        class="type-item"
        type="button"
        @click="$emit('add-node', item.type)"
      >
        <span>
          <b>{{ item.type }}</b>
          <small>{{ item.desc }}</small>
        </span>
        <span class="badge">添加</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
defineProps({
  types: {
    type: Array,
    required: true,
  },
})

defineEmits(['add-node'])
</script>
