import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function SpaceBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060812');
    scene.fog = new THREE.FogExp2('#060812', 0.045);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 9);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'default',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight('#1e1b4b', 1.2);
    scene.add(ambientLight);

    const cyanLight = new THREE.PointLight('#38bdf8', 18, 25);
    cyanLight.position.set(3.5, 3.5, 4);
    scene.add(cyanLight);

    const violetLight = new THREE.PointLight('#818cf8', 14, 25);
    violetLight.position.set(-4, -2, 3);
    scene.add(violetLight);

    const starCount = 1100;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);

    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#bae6fd'),
      new THREE.Color('#c7d2fe'),
      new THREE.Color('#fde68a'),
    ];

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const radius = 6 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[i3 + 2] = radius * Math.cos(phi) - 4;

      const color = palette[Math.floor(Math.random() * palette.length)];
      starColors[i3] = color.r;
      starColors[i3 + 1] = color.g;
      starColors[i3 + 2] = color.b;
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMaterial = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    const orbitalGroup = new THREE.Group();
    orbitalGroup.position.set(0, 1.85, -1.5);
    scene.add(orbitalGroup);

    const coreGeometry = new THREE.IcosahedronGeometry(1.15, 2);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.35,
      metalness: 0.85,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    orbitalGroup.add(coreMesh);

    const wireGeometry = new THREE.IcosahedronGeometry(1.17, 2);
    const wireMaterial = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const wireMesh = new THREE.Mesh(wireGeometry, wireMaterial);
    orbitalGroup.add(wireMesh);

    const ring1Geometry = new THREE.TorusGeometry(2.05, 0.014, 16, 120);
    const ring1Material = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.45,
    });
    const ring1 = new THREE.Mesh(ring1Geometry, ring1Material);
    ring1.rotation.x = Math.PI * 0.38;
    ring1.rotation.y = Math.PI * 0.12;
    orbitalGroup.add(ring1);

    const ring2Geometry = new THREE.TorusGeometry(2.55, 0.01, 16, 120);
    const ring2Material = new THREE.MeshBasicMaterial({
      color: '#818cf8',
      transparent: true,
      opacity: 0.28,
    });
    const ring2 = new THREE.Mesh(ring2Geometry, ring2Material);
    ring2.rotation.x = Math.PI * 0.44;
    ring2.rotation.y = -Math.PI * 0.18;
    orbitalGroup.add(ring2);

    const satelliteGeometry = new THREE.SphereGeometry(0.06, 12, 12);
    const satelliteMaterial = new THREE.MeshBasicMaterial({ color: '#7dd3fc' });
    const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
    orbitalGroup.add(satellite);

    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / width - 0.5) * 0.6;
      targetMouseY = (e.clientY / height - 0.5) * 0.6;
    };

    window.addEventListener('mousemove', handleMouseMove);

    let animationFrameId = 0;
    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = (timestamp?: number) => {
      animationFrameId = requestAnimationFrame(animate);
      timer.update(timestamp);
      const elapsed = timer.getElapsed();

      // Rotasi Bintang
      stars.rotation.y = elapsed * 0.025;
      stars.rotation.x = elapsed * 0.01;

      // Rotasi Inti & Cincin
      coreMesh.rotation.y = elapsed * 0.18;
      coreMesh.rotation.x = Math.sin(elapsed * 0.3) * 0.1;
      wireMesh.rotation.copy(coreMesh.rotation);

      ring1.rotation.z = elapsed * 0.22;
      ring2.rotation.z = -elapsed * 0.15;

      // Posisi Satelit di Cincin Utama
      const orbitAngle = elapsed * 0.85;
      satellite.position.set(
        Math.cos(orbitAngle) * 2.05,
        Math.sin(orbitAngle) * 2.05 * Math.cos(Math.PI * 0.38),
        Math.sin(orbitAngle) * 2.05 * Math.sin(Math.PI * 0.38),
      );

      // Smooth Camera Parallax
      camera.position.x += (targetMouseX - camera.position.x) * 0.05;
      camera.position.y += (0.4 - targetMouseY - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      timer.dispose();

      starGeometry.dispose();
      starMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      wireGeometry.dispose();
      wireMaterial.dispose();
      ring1Geometry.dispose();
      ring1Material.dispose();
      ring2Geometry.dispose();
      ring2Material.dispose();
      satelliteGeometry.dispose();
      satelliteMaterial.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-0" />;
}
