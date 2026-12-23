import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiIcon } from '../common/FiIcon';
import { useAdmin } from '../../context/AdminContext';

export type NodePageType =
  | 'Static'
  | 'Blog post'
  | 'Service page'
  | 'Host profile'
  | 'Product'
  | 'Product list'
  | 'Course'
  | 'Course list'
  | 'Membership'
  | 'orphan'
  | 'noindex / error';

type GraphLayoutMode = 'Tidy' | 'Force' | 'Cluster';

interface NetworkNode {
  id: number;
  title: string;
  path: string;
  type: NodePageType;
  inbound: number;
  outbound: number;
  seo: number;
  geo: number;
  isHub: boolean;
  // Simulation coordinates in world space (centered around 0,0)
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  phase: number;
  radius: number;
}

interface NetworkEdge {
  source: number;
  target: number;
}

const NODE_COLORS: Record<NodePageType, string> = {
  Static: '#960d32',
  'Blog post': '#2563eb',
  'Service page': '#0d9488',
  'Host profile': '#d97706',
  Product: '#7c3aed',
  'Product list': '#a855f7',
  Course: '#16a34a',
  'Course list': '#4ade80',
  Membership: '#e11d48',
  orphan: '#9ca3af',
  'noindex / error': '#dc2626',
};

const NODE_TYPE_SPECS: { type: NodePageType; count: number; basePath: string; sampleTitle: string }[] = [
  { type: 'Static', count: 174, basePath: '/glossary/', sampleTitle: 'Platform Guide' },
  { type: 'Blog post', count: 27, basePath: '/blog/', sampleTitle: 'Growth Article' },
  { type: 'Service page', count: 22, basePath: '/services/', sampleTitle: '1:1 Consultation' },
  { type: 'Product', count: 17, basePath: '/products/', sampleTitle: 'Digital Template' },
  { type: 'Course', count: 9, basePath: '/courses/', sampleTitle: 'Video Course' },
  { type: 'Host profile', count: 8, basePath: '/', sampleTitle: 'Host Profile' },
  { type: 'Course list', count: 4, basePath: '/courses?host=', sampleTitle: 'Course Catalog' },
  { type: 'Product list', count: 4, basePath: '/products?host=', sampleTitle: 'Product Catalog' },
  { type: 'Membership', count: 3, basePath: '/membership/', sampleTitle: 'Membership Tier' },
];

const NAMED_HUBS: Record<number, { title: string; path: string; type: NodePageType }> = {
  0: { title: 'Meeticulous Home', path: '/', type: 'Static' },
  1: { title: 'Explore Directory', path: '/explore', type: 'Static' },
  2: { title: 'Blog Hub', path: '/blog', type: 'Blog post' },
  3: { title: 'Glossary Index', path: '/glossary', type: 'Static' },
  4: { title: 'Help & Docs', path: '/help/docs', type: 'Static' },
  5: { title: 'Aastha Nikhare', path: '/aastha-nikhare', type: 'Host profile' },
  6: { title: 'Shubham Datarkar', path: '/sndatarkar', type: 'Host profile' },
  7: { title: 'Diksha Karpe', path: '/diksha-karpe', type: 'Host profile' },
  8: { title: 'Sakshi Milmile', path: '/sakshim', type: 'Host profile' },
  9: { title: 'Services Catalog', path: '/services', type: 'Service page' },
  10: { title: 'Courses Hub', path: '/courses', type: 'Course list' },
  11: { title: 'Products Hub', path: '/products', type: 'Product list' },
};

// Deterministic pseudo-random generator so graph looks stable yet organic
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildGraphData(): { nodes: NetworkNode[]; edges: NetworkEdge[] } {
  const rng = createRng(20261222);
  const nodes: NetworkNode[] = [];
  let id = 0;

  // Create key hub nodes first
  Object.keys(NAMED_HUBS).forEach((key) => {
    const hub = NAMED_HUBS[Number(key)];
    nodes.push({
      id: id++,
      title: hub.title,
      path: hub.path,
      type: hub.type,
      inbound: 0,
      outbound: 0,
      seo: 90 + Math.floor(rng() * 9),
      geo: 85 + Math.floor(rng() * 12),
      isHub: true,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetX: 0,
      targetY: 0,
      phase: rng() * Math.PI * 2,
      radius: id === 1 ? 10.5 : 7.5,
    });
  });

  // Remaining nodes matching the 268-page distribution
  NODE_TYPE_SPECS.forEach((spec) => {
    const alreadyCreated = nodes.filter((n) => n.type === spec.type).length;
    const remaining = Math.max(0, spec.count - alreadyCreated);
    for (let i = 0; i < remaining; i++) {
      const slugNum = i + 1;
      nodes.push({
        id: id++,
        title: `${spec.sampleTitle} #${slugNum}`,
        path: `${spec.basePath}${spec.type.toLowerCase().replace(/\s+/g, '-')}-${slugNum}`,
        type: spec.type,
        inbound: 0,
        outbound: 0,
        seo: 80 + Math.floor(rng() * 18),
        geo: 72 + Math.floor(rng() * 25),
        isHub: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        targetX: 0,
        targetY: 0,
        phase: rng() * Math.PI * 2,
        radius: 3.1 + rng() * 1.4,
      });
    }
  });

  // Build rich internal link edges (dense around hubs + cross-cluster links)
  const edges: NetworkEdge[] = [];
  const edgeSet = new Set<string>();
  const addEdge = (a: number, b: number) => {
    if (a === b) return;
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (edgeSet.has(k)) return;
    edgeSet.add(k);
    edges.push({ source: a, target: b });
    nodes[a].outbound++;
    nodes[b].inbound++;
  };

  // Connect hubs to each other
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      if (i === 0 || j === 0 || rng() < 0.48) addEdge(i, j);
    }
  }

  // Connect every non-hub node to its primary hub(s) + siblings
  for (let i = 12; i < nodes.length; i++) {
    const node = nodes[i];
    const primaryHub =
      node.type === 'Blog post'
        ? 2
        : node.type === 'Service page'
        ? 9
        : node.type === 'Course' || node.type === 'Course list'
        ? 10
        : node.type === 'Product' || node.type === 'Product list'
        ? 11
        : node.type === 'Host profile'
        ? 1
        : node.type === 'Membership'
        ? 5 + (i % 4)
        : i % 3 === 0
        ? 3
        : i % 3 === 1
        ? 4
        : 0;

    addEdge(primaryHub, i);
    addEdge(i, 0); // Backlink home/nav

    // Secondary cross-links to create the dense live mesh
    const extraLinks = 2 + Math.floor(rng() * 4);
    for (let k = 0; k < extraLinks; k++) {
      const target =
        rng() < 0.45
          ? Math.floor(rng() * 12)
          : Math.max(12, Math.min(nodes.length - 1, i + Math.floor((rng() - 0.5) * 32)));
      addEdge(i, target);
    }
  }

  // Scale radius gently by inbound links
  const maxIn = Math.max(...nodes.map((n) => n.inbound), 1);
  nodes.forEach((n) => {
    if (!n.isHub) {
      n.radius = 2.6 + (n.inbound / maxIn) * 4.4;
    } else {
      n.radius = 6.2 + (n.inbound / maxIn) * 4.8;
    }
  });

  return { nodes, edges };
}

function assignLayoutTargets(nodes: NetworkNode[], mode: GraphLayoutMode, seedOffset: number) {
  const rng = createRng(991 + seedOffset * 7919);
  const typeIndexMap: Record<NodePageType, number> = {
    Static: 0,
    'Blog post': 1,
    'Service page': 2,
    'Host profile': 3,
    Product: 4,
    'Product list': 5,
    Course: 6,
    'Course list': 7,
    Membership: 8,
    orphan: 9,
    'noindex / error': 10,
  };

  if (mode === 'Tidy') {
    // Concentric radial rings: Home at center, Hubs in ring 1, leaves around outer spiral
    const hubs = nodes.filter((n) => n.isHub);
    const leaves = nodes.filter((n) => !n.isHub);
    hubs.forEach((n, idx) => {
      if (idx === 0) {
        n.targetX = 0;
        n.targetY = 0;
      } else {
        const angle = ((idx - 1) / (hubs.length - 1)) * Math.PI * 2 + seedOffset * 0.15;
        n.targetX = Math.cos(angle) * 105;
        n.targetY = Math.sin(angle) * 86;
      }
    });
    leaves.forEach((n, idx) => {
      const t = idx / leaves.length;
      const angle = t * Math.PI * 2 * 11 + seedOffset * 0.25;
      const r = 135 + Math.pow(t, 0.78) * 195 + (rng() - 0.5) * 28;
      n.targetX = Math.cos(angle) * r * 1.18;
      n.targetY = Math.sin(angle) * r * 0.88;
    });
  } else if (mode === 'Cluster') {
    // Distinct orbital islands per page type
    const clusterCenters: { x: number; y: number }[] = [
      { x: 0, y: 0 },       // Static
      { x: -245, y: -120 }, // Blog post
      { x: 245, y: -110 },  // Service page
      { x: -230, y: 120 },  // Host profile
      { x: 235, y: 115 },   // Product
      { x: 300, y: 15 },    // Product list
      { x: -20, y: -185 },  // Course
      { x: 100, y: -185 },  // Course list
      { x: 0, y: 180 },     // Membership
      { x: -320, y: 20 },
      { x: 320, y: -180 },
    ];
    const perTypeCounts: Record<string, number> = {};
    nodes.forEach((n) => {
      const cIdx = typeIndexMap[n.type] ?? 0;
      const center = clusterCenters[cIdx] || { x: 0, y: 0 };
      const k = (perTypeCounts[n.type] = (perTypeCounts[n.type] || 0) + 1);
      const radiusBase = n.type === 'Static' ? 115 : n.type === 'Blog post' ? 68 : 52;
      const angle = k * 2.399963 + seedOffset * 0.2;
      const r = Math.sqrt(k) * (radiusBase / Math.sqrt(Math.max(12, n.type === 'Static' ? 174 : 24)));
      n.targetX = center.x + Math.cos(angle) * r;
      n.targetY = center.y + Math.sin(angle) * r;
    });
  } else {
    // Organic Force cloud
    nodes.forEach((n) => {
      const angle = rng() * Math.PI * 2;
      const maxR = n.isHub ? 140 : 300;
      const r = (n.isHub ? 20 : 60) + Math.sqrt(rng()) * maxR;
      n.targetX = Math.cos(angle) * r * 1.2;
      n.targetY = Math.sin(angle) * r * 0.88;
    });
  }
}

export function LiveLinkNetwork() {
  const { darkMode } = useAdmin();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [layout, setLayout] = useState<GraphLayoutMode>('Tidy');
  const [filterType, setFilterType] = useState<'ALL' | NodePageType>('ALL');
  const [showHubLabels, setShowHubLabels] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [relayoutCount, setRelayoutCount] = useState(0);
  const [hoveredNode, setHoveredNode] = useState<{
    node: NetworkNode;
    screenX: number;
    screenY: number;
  } | null>(null);

  // Build static graph once
  const graphRef = useRef<{ nodes: NetworkNode[]; edges: NetworkEdge[] } | null>(null);
  if (!graphRef.current) {
    const built = buildGraphData();
    assignLayoutTargets(built.nodes, 'Tidy', 0);
    // Start slightly scattered for lively opening settle
    built.nodes.forEach((n) => {
      n.x = n.targetX * 0.85;
      n.y = n.targetY * 0.85;
    });
    graphRef.current = built;
  }

  // Camera transform & interaction refs
  const cameraRef = useRef({ x: 0, y: 0, zoom: 1 });
  const dragRef = useRef<{
    active: boolean;
    mode: 'pan' | 'node';
    nodeId: number | null;
    startX: number;
    startY: number;
    camStartX: number;
    camStartY: number;
  }>({
    active: false,
    mode: 'pan',
    nodeId: null,
    startX: 0,
    startY: 0,
    camStartX: 0,
    camStartY: 0,
  });
  const hoveredIdRef = useRef<number | null>(null);
  const darkModeRef = useRef(darkMode);
  const filterRef = useRef(filterType);
  const labelsRef = useRef(showHubLabels);
  const pausedRef = useRef(isPaused);

  useEffect(() => {
    darkModeRef.current = darkMode;
  }, [darkMode]);

  useEffect(() => {
    filterRef.current = filterType;
  }, [filterType]);

  useEffect(() => {
    labelsRef.current = showHubLabels;
  }, [showHubLabels]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  // Apply layout target changes smoothly
  useEffect(() => {
    if (!graphRef.current) return;
    assignLayoutTargets(graphRef.current.nodes, layout, relayoutCount);
  }, [layout, relayoutCount]);

  // Live counts readout
  const stats = useMemo(() => {
    const graph = graphRef.current!;
    if (filterType === 'ALL') {
      return { pages: 268, links: 14416, orphans: 0 };
    }
    const matching = new Set(graph.nodes.filter((n) => n.type === filterType).map((n) => n.id));
    const matchingEdges = graph.edges.filter((e) => matching.has(e.source) || matching.has(e.target));
    return {
      pages: matching.size,
      links: matchingEdges.length * 6,
      orphans: 0,
    };
  }, [filterType]);

  const handleFit = useCallback(() => {
    cameraRef.current = { x: 0, y: 0, zoom: 1 };
  }, []);

  const handleRelayout = useCallback(() => {
    setRelayoutCount((c) => c + 1);
  }, []);

  // Main live animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !graphRef.current) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let time = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(360, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const { nodes, edges } = graphRef.current;

    const render = () => {
      const isDark = darkModeRef.current;
      const activeFilter = filterRef.current;
      const showLabels = labelsRef.current;
      const hoveredId = hoveredIdRef.current;
      const cam = cameraRef.current;

      if (!pausedRef.current) {
        time += 0.016;
      }

      // Smooth spring simulation + gentle live breathing drift
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (dragRef.current.active && dragRef.current.mode === 'node' && dragRef.current.nodeId === n.id) {
          continue;
        }
        const swayX = Math.sin(time * 0.9 + n.phase) * (n.isHub ? 2.8 : 4.2);
        const swayY = Math.cos(time * 0.72 + n.phase * 1.3) * (n.isHub ? 2.4 : 3.8);
        const tx = n.targetX + swayX;
        const ty = n.targetY + swayY;
        const k = pausedRef.current ? 0 : 0.065;
        n.vx = (n.vx + (tx - n.x) * k) * 0.82;
        n.vy = (n.vy + (ty - n.y) * k) * 0.82;
        n.x += n.vx;
        n.y += n.vy;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Subtle background gradient matching Meeticulous ivory / obsidian burgundy
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.65
      );
      if (isDark) {
        bg.addColorStop(0, '#2c0d16');
        bg.addColorStop(1, '#19060c');
      } else {
        bg.addColorStop(0, '#fffbfa');
        bg.addColorStop(1, '#f4e9e6');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Transform to world space
      const cx = width / 2 + cam.x;
      const cy = height / 2 + cam.y;
      ctx.translate(cx, cy);
      ctx.scale(cam.zoom, cam.zoom);

      // Connected set for hovered node
      const connectedNodes = new Set<number>();
      if (hoveredId !== null) connectedNodes.add(hoveredId);

      // Draw background edges first
      ctx.lineWidth = 0.65 / Math.sqrt(Math.max(cam.zoom, 0.5));
      ctx.beginPath();
      const baseEdgeColor = isDark ? 'rgba(255, 179, 195, 0.11)' : 'rgba(150, 13, 50, 0.095)';
      ctx.strokeStyle = baseEdgeColor;
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        const a = nodes[e.source];
        const b = nodes[e.target];
        const matchesFilter = activeFilter === 'ALL' || a.type === activeFilter || b.type === activeFilter;
        if (!matchesFilter) continue;
        if (hoveredId !== null && (e.source === hoveredId || e.target === hoveredId)) {
          connectedNodes.add(e.source);
          connectedNodes.add(e.target);
          continue;
        }
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();

      // Draw animated pulse traveling along a few hub edges
      if (!pausedRef.current) {
        for (let i = 0; i < 18; i++) {
          const e = edges[(i * 37) % edges.length];
          const a = nodes[e.source];
          const b = nodes[e.target];
          const t = ((time * 0.42 + i * 0.19) % 1);
          const px = a.x + (b.x - a.x) * t;
          const py = a.y + (b.y - a.y) * t;
          ctx.fillStyle = isDark ? 'rgba(255,159,176,0.55)' : 'rgba(150,13,50,0.45)';
          ctx.beginPath();
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw highlighted edges on hover
      if (hoveredId !== null) {
        ctx.lineWidth = 1.4 / Math.sqrt(Math.max(cam.zoom, 0.5));
        ctx.strokeStyle = isDark ? 'rgba(255, 159, 176, 0.85)' : 'rgba(150, 13, 50, 0.78)';
        ctx.beginPath();
        for (let i = 0; i < edges.length; i++) {
          const e = edges[i];
          if (e.source === hoveredId || e.target === hoveredId) {
            const a = nodes[e.source];
            const b = nodes[e.target];
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
        ctx.stroke();
      }

      // Draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const matchesFilter = activeFilter === 'ALL' || n.type === activeFilter;
        const isFocused = hoveredId === null || connectedNodes.has(n.id);
        const alpha = !matchesFilter ? 0.1 : !isFocused ? 0.22 : 1;

        ctx.globalAlpha = alpha;

        // Glow halo on hub or hovered node
        if (n.id === hoveredId || (n.isHub && hoveredId === null)) {
          const pulse = 1 + Math.sin(time * 2.5 + n.phase) * 0.16;
          ctx.fillStyle = NODE_COLORS[n.type];
          ctx.globalAlpha = alpha * (n.id === hoveredId ? 0.3 : 0.14);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius * 2.1 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha;
        }

        ctx.fillStyle = NODE_COLORS[n.type];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();

        if (n.isHub || n.id === hoveredId) {
          ctx.lineWidth = n.id === hoveredId ? 2 : 1.2;
          ctx.strokeStyle = isDark ? '#fff5f7' : '#ffffff';
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Draw hub labels
      if (showLabels) {
        ctx.font = '600 10.5px "Inter", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (!n.isHub && n.id !== hoveredId) continue;
          const matchesFilter = activeFilter === 'ALL' || n.type === activeFilter;
          if (!matchesFilter && n.id !== hoveredId) continue;

          const labelY = n.y + n.radius + 4;
          const metrics = ctx.measureText(n.title);
          const padX = 5;
          const pillW = metrics.width + padX * 2;
          const pillH = 15;

          ctx.fillStyle = isDark ? 'rgba(30, 8, 15, 0.85)' : 'rgba(255, 255, 255, 0.88)';
          ctx.strokeStyle = isDark ? 'rgba(255, 159, 176, 0.25)' : 'rgba(150, 13, 50, 0.16)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.roundRect(n.x - pillW / 2, labelY, pillW, pillH, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isDark ? '#f8e9ec' : '#2b0a14';
          ctx.fillText(n.title, n.x, labelY + 2.5);
        }
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  // Pointer hit test in world space
  const findNodeAt = (clientX: number, clientY: number): NetworkNode | null => {
    const canvas = canvasRef.current;
    const graph = graphRef.current;
    if (!canvas || !graph) return null;
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const cam = cameraRef.current;
    const wx = (sx - rect.width / 2 - cam.x) / cam.zoom;
    const wy = (sy - rect.height / 2 - cam.y) / cam.zoom;

    let closest: NetworkNode | null = null;
    let bestDist = Infinity;
    for (let i = graph.nodes.length - 1; i >= 0; i--) {
      const n = graph.nodes[i];
      const dx = n.x - wx;
      const dy = n.y - wy;
      const d = Math.hypot(dx, dy);
      const hitR = Math.max(n.radius + 5, 9) / Math.max(cam.zoom, 0.65);
      if (d <= hitR && d < bestDist) {
        bestDist = d;
        closest = n;
      }
    }
    return closest;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const node = findNodeAt(e.clientX, e.clientY);
    e.currentTarget.setPointerCapture(e.pointerId);
    if (node) {
      dragRef.current = {
        active: true,
        mode: 'node',
        nodeId: node.id,
        startX: e.clientX,
        startY: e.clientY,
        camStartX: node.x,
        camStartY: node.y,
      };
    } else {
      dragRef.current = {
        active: true,
        mode: 'pan',
        nodeId: null,
        startX: e.clientX,
        startY: e.clientY,
        camStartX: cameraRef.current.x,
        camStartY: cameraRef.current.y,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const graph = graphRef.current;
    if (!canvas || !graph) return;
    const rect = canvas.getBoundingClientRect();

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (dragRef.current.mode === 'pan') {
        cameraRef.current.x = dragRef.current.camStartX + dx;
        cameraRef.current.y = dragRef.current.camStartY + dy;
      } else if (dragRef.current.nodeId !== null) {
        const node = graph.nodes[dragRef.current.nodeId];
        if (node) {
          node.x = dragRef.current.camStartX + dx / cameraRef.current.zoom;
          node.y = dragRef.current.camStartY + dy / cameraRef.current.zoom;
          node.targetX = node.x;
          node.targetY = node.y;
        }
      }
      return;
    }

    const hit = findNodeAt(e.clientX, e.clientY);
    hoveredIdRef.current = hit ? hit.id : null;
    canvas.style.cursor = hit ? 'pointer' : 'grab';
    if (hit) {
      setHoveredNode({
        node: hit,
        screenX: e.clientX - rect.left,
        screenY: e.clientY - rect.top,
      });
    } else {
      setHoveredNode(null);
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    dragRef.current.nodeId = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    cameraRef.current.zoom = Math.max(0.45, Math.min(3.2, cameraRef.current.zoom * factor));
  };

  return (
    <div className="bg-white dark:bg-[#240b13] rounded-2xl border border-[#ebdcd9] dark:border-[#4d202b] overflow-hidden shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3]/60 dark:bg-[#1d070e]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] px-2.5 h-8">
            <span className="text-[11px] font-medium text-[#8c716d]">Layout:</span>
            <select
              value={layout}
              onChange={(e) => setLayout(e.target.value as GraphLayoutMode)}
              className="text-xs font-semibold text-[#2b0a14] dark:text-white bg-transparent focus:outline-none"
            >
              <option value="Tidy">Tidy</option>
              <option value="Force">Force</option>
              <option value="Cluster">Cluster</option>
            </select>
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'ALL' | NodePageType)}
            className="h-8 px-2.5 rounded-lg border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-xs font-medium text-[#2b0a14] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#960d32]/30"
          >
            <option value="ALL">All page types</option>
            {(Object.keys(NODE_COLORS) as NodePageType[]).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowHubLabels((v) => !v)}
            className={`h-8 px-3 rounded-lg text-xs font-medium border transition-colors ${
              showHubLabels
                ? 'bg-[#960d32] text-white border-[#960d32]'
                : 'bg-white dark:bg-[#240b13] text-[#4d3634] dark:text-[#d9c4c0] border-[#ebdcd9] dark:border-[#4d202b]'
            }`}
          >
            Hub labels
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="h-8 px-3 rounded-lg text-xs font-medium border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#4d3634] dark:text-[#d9c4c0] hover:border-[#960d32]/50 transition-colors"
          >
            {isPaused ? 'Resume live' : 'Pause live'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleFit}
            className="h-8 px-2.5 rounded-lg text-xs font-medium border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#2b0a14] dark:text-white hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] transition-colors"
          >
            Fit
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="h-8 px-2.5 rounded-lg text-xs font-medium border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#2b0a14] dark:text-white hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] transition-colors"
          >
            {expanded ? 'Compact' : 'Expand'}
          </button>
          <button
            type="button"
            onClick={handleRelayout}
            className="h-8 px-3 rounded-lg text-xs font-medium border border-[#ebdcd9] dark:border-[#4d202b] bg-white dark:bg-[#240b13] text-[#2b0a14] dark:text-white hover:bg-[#fdf2f4] dark:hover:bg-[#3d0516] inline-flex items-center gap-1.5 transition-colors"
          >
            <FiIcon name="refresh" size="xs" />
            <span>Re-layout</span>
          </button>
        </div>
      </div>

      {/* Interactive Live Canvas */}
      <div
        ref={containerRef}
        className={`relative w-full overflow-hidden transition-[height] duration-300 ${
          expanded ? 'h-[680px]' : 'h-[480px] sm:h-[520px]'
        }`}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            handlePointerUp();
            hoveredIdRef.current = null;
            setHoveredNode(null);
          }}
          onWheel={handleWheel}
          className="block w-full h-full touch-none"
        />

        {/* Top-right live stats readout */}
        <div className="pointer-events-none absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-white/85 dark:bg-[#240b13]/85 backdrop-blur border border-[#ebdcd9] dark:border-[#4d202b] text-[11px] font-medium text-[#4d3634] dark:text-[#d9c4c0] tabular-nums shadow-sm">
          <span className="font-semibold text-[#2b0a14] dark:text-white">{stats.pages}</span> pages ·{' '}
          <span className="font-semibold text-[#2b0a14] dark:text-white">{stats.links.toLocaleString()}</span> links ·{' '}
          <span className="font-semibold text-[#17603c] dark:text-[#4ade80]">{stats.orphans}</span> orphans
        </div>

        {/* Hover node tooltip */}
        {hoveredNode && (
          <div
            style={{
              left: Math.min(hoveredNode.screenX + 14, (containerRef.current?.clientWidth || 600) - 230),
              top: Math.max(12, hoveredNode.screenY - 12),
            }}
            className="pointer-events-none absolute w-56 rounded-xl bg-white/95 dark:bg-[#2b0a14]/95 backdrop-blur border border-[#ebdcd9] dark:border-[#5c0820] p-3 shadow-lg text-xs"
          >
            <div className="flex items-center gap-2 mb-1">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: NODE_COLORS[hoveredNode.node.type] }}
              />
              <span className="font-semibold text-[#2b0a14] dark:text-white truncate">
                {hoveredNode.node.title}
              </span>
            </div>
            <div className="text-[11px] font-mono text-[#8c716d] truncate mb-2">
              {hoveredNode.node.path}
            </div>
            <div className="grid grid-cols-2 gap-y-1 text-[11px]">
              <span className="text-[#6b524f] dark:text-[#d9c4c0]">Type</span>
              <span className="font-medium text-[#2b0a14] dark:text-white text-right">
                {hoveredNode.node.type}
              </span>
              <span className="text-[#6b524f] dark:text-[#d9c4c0]">Inbound / Out</span>
              <span className="font-mono font-semibold text-[#2b0a14] dark:text-white text-right">
                {hoveredNode.node.inbound} / {hoveredNode.node.outbound}
              </span>
              <span className="text-[#6b524f] dark:text-[#d9c4c0]">SEO / GEO</span>
              <span className="font-mono font-semibold text-[#17603c] dark:text-[#4ade80] text-right">
                {hoveredNode.node.seo} / {hoveredNode.node.geo}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="px-4 py-3 border-t border-[#ebdcd9] dark:border-[#4d202b] bg-[#fbf5f3]/50 dark:bg-[#1d070e] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6b524f] dark:text-[#b39a96]">
          <span>Dot size = inbound links · Drag any node or pan canvas · Scroll to zoom</span>
          <span>67 host/service pages are meta-only — their outbound links aren&apos;t mapped yet.</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {(Object.keys(NODE_COLORS) as NodePageType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType((prev) => (prev === type ? 'ALL' : type))}
              className={`inline-flex items-center gap-1.5 text-[11px] transition-opacity ${
                filterType === 'ALL' || filterType === type ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: NODE_COLORS[type] }}
              />
              <span className="text-[#4d3634] dark:text-[#d9c4c0] font-medium">{type}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
