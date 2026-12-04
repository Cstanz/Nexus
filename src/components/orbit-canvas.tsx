"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createBlackHole } from "@/lib/second-brain-black-hole/blackhole.js";
import type { BlackHole, MapGraph, MapNode } from "@/lib/second-brain-black-hole/blackhole.js";

export type OrbitMaterialPoint = {
  id: string;
  title: string;
  course?: string;
  kind: "pdf" | "image" | "markdown" | "text";
  excerpt?: string;
  textContent?: string;
};

function materialGraph(materials: OrbitMaterialPoint[]): MapGraph {
  const regionOf = (material: OrbitMaterialPoint) => material.course?.trim() || "Arsip umum";
  const edges: [number, number][] = [];
  const degree = new Array(materials.length).fill(0);
  const previousInCourse = new Map<string, number>();
  materials.forEach((material, index) => {
    const course = regionOf(material).toLowerCase();
    const previous = previousInCourse.get(course);
    if (previous !== undefined && course !== "arsip umum") {
      edges.push([previous, index]);
      degree[previous]++;
      degree[index]++;
    }
    previousInCourse.set(course, index);
  });
  const words = materials.map(material => new Set(`${material.title} ${material.excerpt || ""}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(word => word.length > 3)));
  for (let a = 0; a < materials.length; a++) {
    for (let b = a + 1; b < materials.length; b++) {
      const courseA = regionOf(materials[a]).toLowerCase();
      const courseB = regionOf(materials[b]).toLowerCase();
      if (courseA === courseB) continue;
      const bodyA = `${materials[a].textContent || ""} ${materials[a].excerpt || ""}`.toLowerCase();
      const bodyB = `${materials[b].textContent || ""} ${materials[b].excerpt || ""}`.toLowerCase();
      const referencesEachOther = bodyA.includes(materials[b].title.toLowerCase()) || bodyB.includes(materials[a].title.toLowerCase());
      let sharedWords = 0;
      for (const word of words[a]) if (words[b].has(word)) sharedWords++;
      if ((referencesEachOther || sharedWords > 1) && degree[a] < 6 && degree[b] < 6) {
        edges.push([a, b]);
        degree[a]++;
        degree[b]++;
      }
    }
  }

  const headings = (material: OrbitMaterialPoint) => {
    const found = [...(material.textContent || "").matchAll(/^\s{0,3}#{1,3}\s+(.+)$/gm)].map(match => match[1].trim());
    const excerptParts = (material.excerpt || "").split(/[·•|.!?]+/).map(part => part.trim()).filter(part => part.length > 3);
    return [...new Set([...found, ...excerptParts])].filter(value => value.toLowerCase() !== material.title.toLowerCase()).slice(0, 5);
  };

  const nodes: (MapNode & { id: string })[] = materials.map((material, index) => ({
    id: material.id,
    title: material.title,
    region: regionOf(material),
    path: material.id,
    category: material.kind,
    degree: degree[index],
    ideas: headings(material),
  }));

  const regions = Object.fromEntries([...new Set(nodes.map(node => node.region))].map(name => [name, {
    center: [0, 0, 0],
    spread: [0.2, 0.18, 0.16],
    density: Math.max(300, Math.min(700, nodes.filter(node => node.region === name).length * 360)),
  }]));

  return { nodes, edges, regions };
}

export function OrbitCanvas({
  materials = [], onSelect, onHover, selectedId, hoveredId,
}: {
  materials?: OrbitMaterialPoint[];
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  selectedId?: string | null;
  hoveredId?: string | null;
}) {
  const graph = useMemo(() => materialGraph(materials), [materials]);
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<BlackHole | null>(null);
  const graphRef = useRef(graph);
  const [rendererReady, setRendererReady] = useState(false);
  const selectRef = useRef(onSelect);
  const hoverRef = useRef(onHover);
  const materialsRef = useRef(materials);
  const selectedIdRef = useRef(selectedId);
  const hoveredIdRef = useRef(hoveredId);
  selectRef.current = onSelect;
  hoverRef.current = onHover;
  graphRef.current = graph;
  materialsRef.current = materials;
  selectedIdRef.current = selectedId;
  hoveredIdRef.current = hoveredId;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !materials.length || mapRef.current) return;

    let disposed = false;
    let firstFrame = 0;
    let secondFrame = 0;
    setRendererReady(false);
    const control = (event: Event) => {
      const action = (event as CustomEvent<string>).detail;
      const map = mapRef.current;
      if (!map) return;
      if (action === "zoom-in") map.zoomBy(1.18);
      else if (action === "zoom-out") map.zoomBy(0.85);
      else if (action === "reset") map.resetCamera();
    };
    window.addEventListener("singularity-orbit-control", control);

    const initialize = () => {
      if (disposed) return;
      try {
        const map = createBlackHole(host, graphRef.current, {
          readingPanel: false,
          label: "Peta materi interaktif. Seret untuk memutar, scroll untuk zoom, klik bintang untuk membuka materi.",
          onSelect: node => { if (node) selectRef.current?.(node.path); },
          onHover: path => hoverRef.current?.(path),
        });
        if (disposed) { map.destroy(); return; }
        mapRef.current = map;
        const initialSelected = materialsRef.current.findIndex(material => material.id === selectedIdRef.current);
        if (initialSelected >= 0) map.select(initialSelected);
        const initialHovered = materialsRef.current.findIndex(material => material.id === hoveredIdRef.current);
        if (initialHovered >= 0) map.hover(initialHovered);
        // The map draws its first frame synchronously during creation. Do not
        // keep a loading label over a visible black hole while the sky texture
        // finishes its background upload.
        setRendererReady(true);
      } catch {
        host.dataset.fallback = "true";
        setRendererReady(true);
      }
    };
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(initialize);
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.removeEventListener("singularity-orbit-control", control);
      mapRef.current?.destroy();
      mapRef.current = null;
      delete host.dataset.fallback;
    };
  }, [materials.length > 0]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.update(graph);
  }, [graph]);

  useEffect(() => {
    const index = materials.findIndex(material => material.id === selectedId);
    const targetSelected = index < 0 ? null : index;
    const map = mapRef.current;
    if (map && map.selected !== targetSelected) map.select(targetSelected);
  }, [materials, selectedId]);

  useEffect(() => {
    const index = materials.findIndex(material => material.id === hoveredId);
    mapRef.current?.hover(index < 0 ? null : index);
  }, [materials, hoveredId]);

  return <div aria-label="Peta 3D materi kuliah: seret untuk memutar, gulir untuk zoom, klik bintang untuk membuka." ref={hostRef} className="absolute inset-0 z-0 overflow-hidden pointer-events-auto">{!!materials.length && !rendererReady && <div className="orbit-loading" role="status"><i/>Menyiapkan orbit…</div>}</div>;
}
