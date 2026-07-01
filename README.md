# CMDB Relation Graph

一个基于 **Vue 3 + AntV X6** 的 CMDB 配置项关系图编辑器，用于可视化服务器、应用、数据库、集群、存储设备等配置项之间的依赖、运行、包含、成员、虚拟化和数据流关系。

This is a lightweight **CMDB relation graph editor** built with **Vue 3** and **AntV X6**. It helps visualize configuration items, IT assets, dependency topology, service relationships, and infrastructure links.

## Preview

![CMDB Relation Graph editor preview](docs/images/cmdb-relation-graph.jpg)

## Keywords

CMDB, relation graph, dependency graph, topology, network topology, asset management, configuration management, configuration item, AntV X6, Vue 3, graph editor, relationship editor, 运维配置管理, 配置项关系图, 资产关系拓扑.

## Features

- Visual CMDB relationship graph editor
- Vue 3 component architecture
- AntV X6 graph canvas with draggable nodes
- Custom Vue node rendering
- Orthogonal rounded relation lines
- Relation labels, colors, dashed lines, and arrow markers
- Left-side configuration item type panel
- Right-side node and relation inspector
- Add, delete, reset, auto-layout, and export JSON actions
- Local storage persistence for demo editing
- Unit tests for route generation logic

## Demo Model

The sample graph includes these configuration item types:

- 服务器
- 应用程序
- 数据库
- 服务
- 集群
- 存储设备
- Windows服务器

Supported relation types:

- 依赖于
- 运行在
- 包含
- 成员
- 托管在
- 接收的数据
- 虚拟化的

## Project Structure

```text
src/
├─ views/
│  └─ CmdbRelationEditor.vue
├─ components/
│  ├─ CmdbGraphCanvas.vue
│  ├─ CmdbNode.vue
│  ├─ CmdbInspector.vue
│  └─ CmdbTypePanel.vue
├─ utils/
│  └─ graphRouter.js
└─ mock/
   └─ cmdbGraphData.js
```

## Getting Started

```bash
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:5173/
```

## Scripts

```bash
npm run dev      # Start local development server
npm run build    # Build production assets
npm test         # Run unit tests
```

## Tech Stack

- Vue 3
- AntV X6
- @antv/x6-vue-shape
- Vite
- Vitest

## Use Cases

- CMDB configuration item relationship visualization
- IT asset dependency topology
- Server and application dependency graph
- Service dependency mapping
- Infrastructure topology editor
- Operations and maintenance asset relationship management

## License

MIT
