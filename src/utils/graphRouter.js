import { getRelation } from '../mock/cmdbGraphData'

const NODE_WIDTH = 160
const NODE_HEIGHT = 88
const EXIT_GAP = 36

export function getRelationStyle(relationCode, selected = false) {
  const relation = getRelation(relationCode)
  const style = {
    stroke: selected ? '#409eff' : relation.color,
    strokeWidth: selected ? 3 : 2.2,
    targetMarker: {
      name: 'block',
      size: 7,
      fill: selected ? '#409eff' : relation.color,
    },
  }

  if (relation.line === 'dash') {
    style.strokeDasharray = '7 5'
  }

  return style
}

export function getEdgeVertices(sourceNode, targetNode) {
  if (!sourceNode || !targetNode) return []

  const route = getRouteGeometry(sourceNode, targetNode)

  return route.vertices
}

export function getEdgeAnchors(sourceNode, targetNode) {
  if (!sourceNode || !targetNode) {
    return {
      source: 'bottom',
      target: 'top',
    }
  }

  const route = getRouteGeometry(sourceNode, targetNode)

  return route.anchors
}

function getRouteGeometry(sourceNode, targetNode) {
  const sourceCenter = {
    x: sourceNode.x + NODE_WIDTH / 2,
    y: sourceNode.y + NODE_HEIGHT / 2,
  }
  const targetCenter = {
    x: targetNode.x + NODE_WIDTH / 2,
    y: targetNode.y + NODE_HEIGHT / 2,
  }
  const sourceTop = sourceNode.y
  const sourceBottom = sourceNode.y + NODE_HEIGHT
  const targetTop = targetNode.y
  const targetBottom = targetNode.y + NODE_HEIGHT
  const rowOverlap = Math.abs(targetCenter.y - sourceCenter.y) < NODE_HEIGHT + EXIT_GAP

  if (rowOverlap) {
    const routeBelow = sourceCenter.y <= targetCenter.y
    const channelY = routeBelow
      ? Math.max(sourceBottom, targetBottom) + EXIT_GAP
      : Math.min(sourceTop, targetTop) - EXIT_GAP

    return {
      anchors: routeBelow ? { source: 'bottom', target: 'bottom' } : { source: 'top', target: 'top' },
      vertices: [
        { x: sourceCenter.x, y: channelY },
        { x: targetCenter.x, y: channelY },
      ],
    }
  }

  if (targetCenter.y > sourceCenter.y) {
    const channelY = Math.round((sourceBottom + targetTop) / 2)

    return {
      anchors: { source: 'bottom', target: 'top' },
      vertices: [
        { x: sourceCenter.x, y: channelY },
        { x: targetCenter.x, y: channelY },
      ],
    }
  }

  const channelY = Math.round((sourceTop + targetBottom) / 2)

  return {
    anchors: { source: 'top', target: 'bottom' },
    vertices: [
      { x: sourceCenter.x, y: channelY },
      { x: targetCenter.x, y: channelY },
    ],
  }
}

export function buildEdgeConfig(edge, selected = false, nodes = []) {
  const relation = getRelation(edge.relationCode)
  const sourceNode = nodes.find((node) => node.id === edge.source)
  const targetNode = nodes.find((node) => node.id === edge.target)
  const anchors = getEdgeAnchors(sourceNode, targetNode)
  const vertices = getEdgeVertices(sourceNode, targetNode)

  return {
    id: edge.id,
    shape: 'edge',
    source: { cell: edge.source, anchor: anchors.source },
    target: { cell: edge.target, anchor: anchors.target },
    vertices,
    router: { name: 'orth' },
    connector: { name: 'rounded', args: { radius: 14 } },
    attrs: {
      line: getRelationStyle(edge.relationCode, selected),
    },
    labels: [
      {
        position: 0.5,
        attrs: {
          label: {
            text: edge.label || relation.name,
            fill: '#334155',
            fontSize: 13,
            textAnchor: 'middle',
            textVerticalAnchor: 'middle',
            paintOrder: 'stroke',
            stroke: '#fff',
            strokeWidth: 5,
            strokeLinejoin: 'round',
            cursor: 'pointer',
          },
        },
      },
    ],
    data: {
      ...edge,
      selected,
    },
  }
}
