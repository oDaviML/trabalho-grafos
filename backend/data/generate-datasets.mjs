import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const rawDir = path.join(currentDir, 'raw')

function round2(value) {
  return Math.round(value * 100) / 100
}

function euclidean(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function parseSolomonCsv(filename, limitCustomers) {
  const content = fs.readFileSync(path.join(rawDir, filename), 'utf8')
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  const rows = lines.slice(1).map((line) => {
    const [custNo, x, y, demand, readyTime, dueDate, serviceTime] = line
      .split(',')
      .map(Number)
    return {
      id: custNo - 1,
      x,
      y,
      demandKg: demand * 10,
      readyTime,
      dueDate,
      serviceTime,
    }
  })

  const depotRow = rows[0]
  const depot = {
    id: 0,
    x: depotRow.x,
    y: depotRow.y,
    readyTime: depotRow.readyTime,
    dueDate: depotRow.dueDate,
  }

  const selectedCustomers = rows.slice(1, 1 + limitCustomers).map((row, idx) => {
    const newId = idx + 1
    const windowWidth = row.dueDate - row.readyTime
    let priority = 3
    if (windowWidth <= 65 || newId % 5 === 1) {
      priority = 1
    } else if (windowWidth <= 140 || newId % 3 === 0) {
      priority = 2
    }
    return {
      id: newId,
      x: row.x,
      y: row.y,
      demandKg: row.demandKg,
      readyTime: row.readyTime,
      dueDate: row.dueDate,
      serviceTime: row.serviceTime,
      priority,
    }
  })

  return { depot, customers: selectedCustomers }
}

function createEdgeAttributes(u, v) {
  const dist = round2(euclidean(u, v))
  let timeFactor = 1.0
  let tollCostReais = 0

  if ((u.id + v.id) % 4 === 0 && dist >= 8) {
    timeFactor = 0.85
    tollCostReais = round2(6 + dist * 0.45)
  } else if ((u.id + v.id) % 3 === 0) {
    timeFactor = 1.35
  }

  return {
    from: u.id,
    to: v.id,
    distanceKm: dist,
    travelTimeMinutes: round2(dist * timeFactor),
    tollCostReais,
    isOneWay: false,
  }
}

function bfsReachable(nodeIds, adjacency, startId) {
  const visited = new Set([startId])
  const queue = [startId]
  let head = 0
  while (head < queue.length) {
    const current = queue[head++]
    for (const next of adjacency.get(current) ?? []) {
      if (!visited.has(next)) {
        visited.add(next)
        queue.push(next)
      }
    }
  }
  return visited
}

function buildAdjacency(nodeIds, edges, reversed) {
  const adj = new Map(nodeIds.map((id) => [id, []]))
  for (const edge of edges) {
    if (reversed) {
      adj.get(edge.to).push(edge.from)
    } else {
      adj.get(edge.from).push(edge.to)
    }
  }
  return adj
}

function buildRoadEdges(depot, customers, kNeighbors, blockedCustomerId) {
  const nodes = [depot, ...customers]
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const nodeIds = nodes.map((n) => n.id)
  const edgeMap = new Map()

  const addDirected = (fromNode, toNode) => {
    const key = `${fromNode.id}->${toNode.id}`
    if (!edgeMap.has(key)) {
      edgeMap.set(key, createEdgeAttributes(fromNode, toNode))
    }
  }

  for (const u of nodes) {
    const nearest = nodes
      .filter((v) => v.id !== u.id)
      .sort((a, b) => euclidean(u, a) - euclidean(u, b))
      .slice(0, kNeighbors)

    for (const v of nearest) {
      addDirected(u, v)
      if ((u.id * 7 + v.id * 13) % 4 !== 0) {
        addDirected(v, u)
      }
    }
  }

  if (blockedCustomerId !== null) {
    for (const key of Array.from(edgeMap.keys())) {
      const edge = edgeMap.get(key)
      if (edge.from === blockedCustomerId) {
        edgeMap.delete(key)
      }
    }
  } else {
    let forwardVisited = bfsReachable(
      nodeIds,
      buildAdjacency(nodeIds, edgeMap.values(), false),
      0,
    )
    for (const id of nodeIds) {
      if (!forwardVisited.has(id)) {
        const target = nodeMap.get(id)
        const source = nodes
          .filter((n) => forwardVisited.has(n.id))
          .sort((a, b) => euclidean(a, target) - euclidean(b, target))[0]
        addDirected(source, target)
        forwardVisited = bfsReachable(
          nodeIds,
          buildAdjacency(nodeIds, edgeMap.values(), false),
          0,
        )
      }
    }

    let backwardVisited = bfsReachable(
      nodeIds,
      buildAdjacency(nodeIds, edgeMap.values(), true),
      0,
    )
    for (const id of nodeIds) {
      if (!backwardVisited.has(id)) {
        const source = nodeMap.get(id)
        const target = nodes
          .filter((n) => backwardVisited.has(n.id))
          .sort((a, b) => euclidean(source, a) - euclidean(source, b))[0]
        addDirected(source, target)
        backwardVisited = bfsReachable(
          nodeIds,
          buildAdjacency(nodeIds, edgeMap.values(), true),
          0,
        )
      }
    }
  }

  for (const edge of edgeMap.values()) {
    const reverseKey = `${edge.to}->${edge.from}`
    edge.isOneWay = !edgeMap.has(reverseKey)
  }

  return Array.from(edgeMap.values()).sort((a, b) =>
    a.from !== b.from ? a.from - b.from : a.to - b.to,
  )
}

const scenarios = [
  {
    id: 'solomon-c101-15',
    name: 'Solomon C101 (15 clientes)',
    csv: 'C101.csv',
    limit: 15,
    k: 5,
    blockedCustomerId: null,
  },
  {
    id: 'solomon-c101-15-bloqueado',
    name: 'Solomon C101 (15 clientes com bloqueio de retorno)',
    csv: 'C101.csv',
    limit: 15,
    k: 5,
    blockedCustomerId: 15,
  },
  {
    id: 'solomon-c101-50',
    name: 'Solomon C101 (50 clientes)',
    csv: 'C101.csv',
    limit: 50,
    k: 6,
    blockedCustomerId: null,
  },
  {
    id: 'solomon-c101-100',
    name: 'Solomon C101 (100 clientes)',
    csv: 'C101.csv',
    limit: 100,
    k: 6,
    blockedCustomerId: null,
  },
  {
    id: 'solomon-r101-50',
    name: 'Solomon R101 (50 clientes dispersos)',
    csv: 'R101.csv',
    limit: 50,
    k: 6,
    blockedCustomerId: null,
  },
  {
    id: 'solomon-rc101-50',
    name: 'Solomon RC101 (50 clientes mistos)',
    csv: 'RC101.csv',
    limit: 50,
    k: 6,
    blockedCustomerId: null,
  },
]

for (const scenario of scenarios) {
  const { depot, customers } = parseSolomonCsv(scenario.csv, scenario.limit)
  const edges = buildRoadEdges(
    depot,
    customers,
    scenario.k,
    scenario.blockedCustomerId,
  )

  const nodeIds = [depot.id, ...customers.map((c) => c.id)]
  const forwardReach = bfsReachable(
    nodeIds,
    buildAdjacency(nodeIds, edges, false),
    0,
  ).size
  const backwardReach = bfsReachable(
    nodeIds,
    buildAdjacency(nodeIds, edges, true),
    0,
  ).size

  const dataset = {
    id: scenario.id,
    name: scenario.name,
    source: `Solomon VRPTW Benchmark (${scenario.csv})`,
    vehicleCapacityKg: 2000,
    depot,
    customers,
    edges,
  }

  const outPath = path.join(currentDir, `${scenario.id}.json`)
  fs.writeFileSync(outPath, `${JSON.stringify(dataset, null, 2)}\n`, 'utf8')

  const oneWayCount = edges.filter((e) => e.isOneWay).length
  const tollCount = edges.filter((e) => e.tollCostReais > 0).length
  console.log(
    `${scenario.id}: nodes=${nodeIds.length}, edges=${edges.length}, oneWay=${oneWayCount}, tolls=${tollCount}, reachOut=${forwardReach}/${nodeIds.length}, reachBack=${backwardReach}/${nodeIds.length}`,
  )
}
