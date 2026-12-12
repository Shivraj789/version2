"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface ThreeProductShowcaseProps {
  accentHex?: string;
  secondaryHex?: string;
}

export function ThreeProductShowcase({
  accentHex = "#5828f5",
  secondaryHex = "#f97316",
}: ThreeProductShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 6.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(accentHex, 2.6, 18);
    rimLight.position.set(-3, 2.5, 3);
    scene.add(rimLight);

    const warmLight = new THREE.PointLight(secondaryHex, 2.2, 18);
    warmLight.position.set(3.2, -2, 3);
    scene.add(warmLight);

    // Group for interactive 3D elements
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Central 3D faceted crystal/icosahedron core
    const coreGeo = new THREE.IcosahedronGeometry(1.18, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentHex),
      metalness: 0.28,
      roughness: 0.16,
      transmission: 0.32,
      thickness: 0.8,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // Wireframe golden aura cage around core
    const wireGeo = new THREE.IcosahedronGeometry(1.38, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(secondaryHex),
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // 2. Orbital 3D Torus Rings
    const ringGeo1 = new THREE.TorusGeometry(1.95, 0.045, 24, 96);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f59e0b"),
      metalness: 0.85,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.18;
    rootGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.35, 0.03, 20, 96);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex),
      metalness: 0.7,
      roughness: 0.25,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.22;
    rootGroup.add(ring2);

    // 3. Floating 3D Geometric Satellites (representing multi-category products)
    const satellites: { mesh: THREE.Mesh; radius: number; speed: number; offset: number; yAmp: number }[] = [];
    const satConfigs = [
      { geo: new THREE.OctahedronGeometry(0.24, 0), color: "#f97316", r: 2.35, speed: 0.9, offset: 0, yAmp: 0.35 },
      { geo: new THREE.BoxGeometry(0.32, 0.32, 0.32), color: "#10b981", r: 2.55, speed: 0.65, offset: 2.1, yAmp: 0.42 },
      { geo: new THREE.SphereGeometry(0.2, 24, 24), color: "#ec4899", r: 2.1, speed: 1.1, offset: 4.2, yAmp: 0.3 },
      { geo: new THREE.DodecahedronGeometry(0.22, 0), color: "#38bdf8", r: 2.65, speed: 0.75, offset: 5.4, yAmp: 0.38 },
    ];

    satConfigs.forEach((cfg) => {
      const m = new THREE.Mesh(
        cfg.geo,
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          metalness: 0.45,
          roughness: 0.22,
        })
      );
      rootGroup.add(m);
      satellites.push({
        mesh: m,
        radius: cfg.r,
        speed: cfg.speed,
        offset: cfg.offset,
        yAmp: cfg.yAmp,
      });
    });

    // Pointer interactivity
    let targetRotX = 0;
    let targetRotY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRotY = nx * 0.65;
      targetRotX = -ny * 0.45;
    };
    container.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      coreMesh.rotation.y = t * 0.42;
      coreMesh.rotation.x = Math.sin(t * 0.5) * 0.2;
      wireMesh.rotation.y = -t * 0.28;
      wireMesh.rotation.z = t * 0.16;

      ring1.rotation.z = t * 0.35;
      ring2.rotation.z = -t * 0.24;

      satellites.forEach((s) => {
        const angle = t * s.speed + s.offset;
        s.mesh.position.set(
          Math.cos(angle) * s.radius,
          Math.sin(angle * 1.4) * s.yAmp,
          Math.sin(angle) * (s.radius * 0.55)
        );
        s.mesh.rotation.x += 0.015;
        s.mesh.rotation.y += 0.02;
      });

      rootGroup.position.y = Math.sin(t * 1.3) * 0.12;
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.06;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [accentHex, secondaryHex]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[300px] sm:min-h-[380px] cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D showcase"
    />
  );
}
