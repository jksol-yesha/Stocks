'use client';

import React, { useRef, useState, useEffect, useMemo } from 'react';
import * as d3 from 'd3-hierarchy';
import { scaleLinear } from 'd3-scale';
import { TreemapNode } from './TreemapNode';
import { Loader2 } from 'lucide-react';
import { HeatmapControls } from './HeatmapControls';
import {
  HeatmapFlatRootData,
  HeatmapHierarchyData,
  HeatmapLeafData,
  HeatmapRootData,
  HeatmapSectorData,
} from './types';

export function Treemap({ initialData }: { initialData: HeatmapRootData }) {
  const sectorLabelHeight = 12;
  const sectorGap = 16;
  const topLabelBandHeight = 14;
  const sectorLabelOffset = Math.max(Math.floor((sectorGap - sectorLabelHeight) / 2), 0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [hoveredNode, setHoveredNode] = useState<HeatmapLeafData | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState<'sector' | 'market'>('sector');

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setDimensions({ width, height });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const processedData = useMemo(() => {
    if (!initialData) return null;
    if (viewMode === 'sector') return initialData;

    const flattenedChildren: HeatmapLeafData[] = [];
    if (initialData.children) {
      initialData.children.forEach((sector: HeatmapSectorData) => {
        if (sector.children) flattenedChildren.push(...sector.children);
      });
    }
    return { name: initialData.name, children: flattenedChildren } satisfies HeatmapFlatRootData;
  }, [initialData, viewMode]);

  const treeLayout = useMemo(() => {
    if (!processedData || dimensions.width === 0 || dimensions.height === 0) return null;
    
    const hierarchy = d3.hierarchy<HeatmapHierarchyData | HeatmapSectorData | HeatmapLeafData>(processedData)
      .sum((d) => ('value' in d ? d.value : 0))
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    const treemap = d3.treemap()
      .size([dimensions.width, dimensions.height])
      .paddingTop(0)
      .paddingRight(2)
      .paddingBottom(2)
      .paddingLeft(2)
      .paddingInner((node) => (viewMode === 'sector' && node.depth === 0 ? sectorGap : 1))
      .paddingOuter(4)
      .round(true);

    return treemap(hierarchy);
  }, [processedData, dimensions, viewMode, sectorGap]);

  const colorScale = scaleLinear<string>()
    .domain([-3.5, -1.5, 0, 1.5, 3.5])
    .range(['#ff334d', '#922533', '#4c4f58', '#0d6d60', '#15a381'])
    .clamp(true);

  if (!treeLayout) {
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-[18px] border border-white/[0.06] bg-[#090b0d] shadow-[0_24px_50px_rgba(0,0,0,0.38)]">
        <div
          ref={containerRef}
          className="relative flex-1 min-h-[320px] overflow-hidden rounded-t-[18px] border-b border-white/[0.06] bg-[#050608]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.03),transparent_40%)]" />
          <div className="relative flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
          </div>
        </div>
        <HeatmapControls viewMode={viewMode} setViewMode={setViewMode} />
      </div>
    );
  }

  const parents = treeLayout.descendants().filter(d => d.depth === 1 && viewMode === 'sector' && d.children);
  const leaves = treeLayout.leaves();

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>, nodeData: HeatmapLeafData) => {
    setHoveredNode(nodeData);
    setMousePos({ x: e.clientX, y: e.clientY });
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (hoveredNode) setMousePos({ x: e.clientX, y: e.clientY });
  };
  const handleMouseLeave = () => setHoveredNode(null);

  const formatNum = (num: number, dec=2) => num.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const formatPct = (num: number) => `${num > 0 ? '+' : ''}${num.toFixed(2)}%`;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[18px] border border-white/[0.06] bg-[#090b0d] shadow-[0_24px_50px_rgba(0,0,0,0.38)]">
      <div
        ref={containerRef}
        className="relative flex-1 min-h-[320px] select-none overflow-hidden rounded-t-[18px] bg-[#050608]"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.04),transparent_40%)]" />
        {viewMode === 'sector' ? (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-[#050608]"
            style={{ height: topLabelBandHeight }}
          />
        ) : null}

        {parents.map((parent, i) => (
          <div
            key={`parent-${i}`}
            className="absolute z-20 pointer-events-none overflow-hidden"
            style={{
              left: parent.x0 + 2,
              top: parent.y0 <= sectorGap ? 1 : Math.max(parent.y0 - sectorGap + sectorLabelOffset, 1),
              width: Math.max(parent.x1 - parent.x0 - 4, 0),
              height: sectorLabelHeight,
            }}
          >
            <div className="flex h-full items-center px-1.5">
              <span className="block max-w-full truncate whitespace-nowrap text-[9px] font-medium leading-none tracking-[0.02em] text-zinc-500">
                {parent.data.name} &gt;
              </span>
            </div>
          </div>
        ))}

        {leaves.map((leaf, i) => (
          <TreemapNode
            key={`${leaf.data.symbol}-${leaf.x0}-${leaf.y0}-${i}`}
            x={leaf.x0}
            y={leaf.y0}
            width={leaf.x1 - leaf.x0}
            height={leaf.y1 - leaf.y0}
            data={leaf.data}
            colorScale={colorScale}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          />
        ))}
      </div>

      <HeatmapControls viewMode={viewMode} setViewMode={setViewMode} colorScale={colorScale} />

      {hoveredNode && (
        <div
          className="pointer-events-none fixed z-50 min-w-[176px] -translate-x-1/2 -translate-y-full rounded-lg border border-white/10 bg-[#14171c] p-3 shadow-2xl"
          style={{ left: mousePos.x, top: mousePos.y - 10 }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-white">{hoveredNode.name}</div>
              {hoveredNode.sector ? (
                <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                  {hoveredNode.sector}
                </div>
              ) : null}
            </div>
            <span className="rounded bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white/70">
              {hoveredNode.symbol?.split('.')[0] || hoveredNode.name}
            </span>
          </div>

          <div className="mt-3 border-t border-white/5 pt-2">
            <div className="flex items-end justify-between gap-4">
              <span className="text-xs text-zinc-500">Price</span>
              <span className="text-sm font-semibold text-white">₹{formatNum(hoveredNode.price)}</span>
            </div>
            <div className="mt-1 flex items-end justify-between gap-4">
              <span className="text-xs text-zinc-500">Change</span>
              <span className={hoveredNode.changePercent >= 0 ? 'text-[11px] font-semibold text-[#15a381]' : 'text-[11px] font-semibold text-[#ff5266]'}>
                {formatPct(hoveredNode.changePercent)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
