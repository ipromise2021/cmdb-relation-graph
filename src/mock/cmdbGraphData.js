export const ciTypes = [
  { type: '服务器', icon: 'S', desc: '核心资源' },
  { type: '应用程序', icon: 'A', desc: '运行在服务器' },
  { type: '数据库', icon: 'D', desc: '被依赖资源' },
  { type: '服务', icon: 'F', desc: '服务依赖' },
  { type: '集群', icon: 'C', desc: '成员关系' },
  { type: '存储设备', icon: 'M', desc: '包含/接收数据' },
  { type: 'Windows服务器', icon: 'W', desc: '运行环境' },
]

export const relationTypes = [
  { code: 'depends_on', name: '依赖于', color: '#64748b', line: 'solid' },
  { code: 'runs_on', name: '运行在', color: '#409eff', line: 'solid' },
  { code: 'contains', name: '包含', color: '#22c55e', line: 'solid' },
  { code: 'member_of', name: '成员', color: '#a855f7', line: 'solid' },
  { code: 'hosted_on', name: '托管在', color: '#f59e0b', line: 'dash' },
  { code: 'receives_data', name: '接收的数据', color: '#06b6d4', line: 'dash' },
  { code: 'virtualized_by', name: '虚拟化的', color: '#ef4444', line: 'dash' },
]

export function defaultGraphState() {
  return {
    nodes: [
      { id: 'app_1', type: '应用程序', label: '订单系统', x: 520, y: 100 },
      { id: 'server_1', type: '服务器', label: '生产服务器-01', x: 540, y: 285 },
      { id: 'db_1', type: '数据库', label: 'MySQL订单库', x: 275, y: 455 },
      { id: 'storage_1', type: '存储设备', label: '大容量存储器', x: 795, y: 455 },
      { id: 'cluster_1', type: '集群', label: 'K8S集群', x: 820, y: 155 },
      { id: 'win_1', type: 'Windows服务器', label: 'Windows节点', x: 280, y: 155 },
    ],
    edges: [
      {
        id: 'e1',
        source: 'app_1',
        target: 'server_1',
        relationCode: 'runs_on',
        label: '运行在',
        level: '高',
        desc: '应用部署在生产服务器上',
      },
      {
        id: 'e2',
        source: 'server_1',
        target: 'db_1',
        relationCode: 'depends_on',
        label: '依赖于',
        level: '高',
        desc: '服务器依赖订单库',
      },
      {
        id: 'e3',
        source: 'server_1',
        target: 'storage_1',
        relationCode: 'receives_data',
        label: '接收的数据',
        level: '中',
        desc: '服务器接收存储数据',
      },
      {
        id: 'e4',
        source: 'server_1',
        target: 'cluster_1',
        relationCode: 'member_of',
        label: '成员',
        level: '中',
        desc: '服务器属于集群资源',
      },
      {
        id: 'e5',
        source: 'server_1',
        target: 'win_1',
        relationCode: 'virtualized_by',
        label: '虚拟化的',
        level: '低',
        desc: '虚拟化资源示意',
      },
    ],
  }
}

export function cloneGraphState(state = defaultGraphState()) {
  return JSON.parse(JSON.stringify(state))
}

export function getTypeIcon(type) {
  return ciTypes.find((item) => item.type === type)?.icon || '?'
}

export function getRelation(code) {
  return relationTypes.find((item) => item.code === code) || relationTypes[0]
}
