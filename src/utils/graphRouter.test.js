import { describe, expect, it } from 'vitest'
import { buildEdgeConfig, getEdgeAnchors, getEdgeVertices, getRelationStyle } from './graphRouter'

describe('graphRouter', () => {
  it('builds an orthogonal rounded X6 edge config', () => {
    const edge = buildEdgeConfig({
      id: 'e1',
      source: 'app_1',
      target: 'server_1',
      relationCode: 'runs_on',
      label: '运行在',
    })

    expect(edge.router).toEqual({ name: 'orth' })
    expect(edge.connector).toEqual({ name: 'rounded', args: { radius: 14 } })
    expect(edge.source).toEqual({ cell: 'app_1', anchor: 'bottom' })
    expect(edge.target).toEqual({ cell: 'server_1', anchor: 'top' })
    expect(edge.labels[0].attrs.label.text).toBe('运行在')
  })

  it('adds an outside exit segment before routing away from a lower node border', () => {
    const vertices = getEdgeVertices(
      { id: 'server_1', x: 540, y: 285 },
      { id: 'db_1', x: 275, y: 455 },
    )

    expect(vertices[0]).toEqual({ x: 620, y: 414 })
    expect(vertices[1]).toEqual({ x: 355, y: 414 })
  })

  it('routes nearby rows through a shared outside channel instead of crossing the target node', () => {
    const source = { id: 'server_1', x: 540, y: 285 }
    const target = { id: 'db_1', x: 164, y: 392 }

    expect(getEdgeAnchors(source, target)).toEqual({ source: 'bottom', target: 'bottom' })
    expect(getEdgeVertices(source, target)).toEqual([
      { x: 620, y: 516 },
      { x: 244, y: 516 },
    ])
  })

  it('uses dashed relation styles for dashed relation definitions', () => {
    expect(getRelationStyle('receives_data').strokeDasharray).toBe('7 5')
    expect(getRelationStyle('runs_on').strokeDasharray).toBeUndefined()
  })
})
