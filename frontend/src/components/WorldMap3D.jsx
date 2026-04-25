import React, { useMemo, useEffect, useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { geoMercator } from 'd3-geo';
import * as topojson from 'topojson-client';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function createShapes(geometry, projection) {
  const shapes = [];
  
  if (geometry.type === 'Polygon') {
    geometry.coordinates.forEach((ring, index) => {
      if (index === 0) {
        const shape = new THREE.Shape();
        ring.forEach((coord, i) => {
          const [x, y] = projection(coord);
          if (i === 0) shape.moveTo(x, -y);
          else shape.lineTo(x, -y);
        });
        shapes.push(shape);
      }
    });
  } else if (geometry.type === 'MultiPolygon') {
    geometry.coordinates.forEach(polygon => {
      polygon.forEach((ring, index) => {
        if (index === 0) {
          const shape = new THREE.Shape();
          ring.forEach((coord, i) => {
            const [x, y] = projection(coord);
            if (i === 0) shape.moveTo(x, -y);
            else shape.lineTo(x, -y);
          });
          shapes.push(shape);
        }
      });
    });
  }
  return shapes;
}

const Country = ({ geoFeature, mapData, baseCurrency, projection, onSelect, hovered, setHovered }) => {
  const meshRef = useRef();
  
  const shapes = useMemo(() => {
    if (!geoFeature.geometry) return [];
    return createShapes(geoFeature.geometry, projection);
  }, [geoFeature, projection]);

  const d = mapData.find(s => s.name === geoFeature.properties.name || s.id === geoFeature.id);
  const isBase = d && d.currencyCode === baseCurrency;
  
  let depth = 1;
  let color = new THREE.Color("#334155"); // default
  let emissive = new THREE.Color("#000000");

  if (isBase) {
    depth = 5;
    color = new THREE.Color("#10b981");
    emissive = new THREE.Color("#059669");
  } else if (d && d.exchangeRate) {
    const rate = d.exchangeRate;
    depth = Math.max(0.5, Math.min(20, 5 - Math.log(rate))); 
    
    const intensity = Math.min(1, Math.max(0, (depth - 1) / 10));
    color = new THREE.Color().lerpColors(
      new THREE.Color("#1e3a8a"),
      new THREE.Color("#fef08a"),
      intensity
    );
    emissive = color.clone().multiplyScalar(0.5);
  }

  const isHovered = hovered === geoFeature.properties.name;
  const targetDepth = isHovered ? depth + 2 : depth;

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.scale.z = THREE.MathUtils.lerp(meshRef.current.scale.z, targetDepth, 0.1);
      if (isHovered) {
        meshRef.current.material.emissiveIntensity = THREE.MathUtils.lerp(meshRef.current.material.emissiveIntensity, 2, 0.1);
      } else {
        meshRef.current.material.emissiveIntensity = THREE.MathUtils.lerp(meshRef.current.material.emissiveIntensity, 0.5, 0.1);
      }
    }
  });

  if (shapes.length === 0) return null;

  return (
    <group>
      {shapes.map((shape, i) => (
        <mesh 
          key={i} 
          ref={meshRef}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(geoFeature.properties.name); }}
          onPointerOut={(e) => { e.stopPropagation(); setHovered(null); }}
          onClick={(e) => { e.stopPropagation(); if (d) onSelect(d); }}
        >
          <extrudeGeometry args={[shape, { depth: 1, bevelEnabled: false }]} />
          <meshStandardMaterial 
            color={color} 
            emissive={emissive}
            roughness={0.4}
            metalness={0.6}
          />
        </mesh>
      ))}
      {isHovered && d && (
        <Html position={[0, 0, depth + 3]} center zIndexRange={[100, 0]} className="pointer-events-none">
          <div className="glass-panel p-3 shadow-2xl bg-slate-900/90 text-white min-w-[200px] border border-cyan-500/50 rounded-lg backdrop-blur-md">
            <h3 className="font-bold text-lg text-cyan-400">{d.name}</h3>
            <p className="text-sm text-slate-300">{d.currencyName} ({d.currencySymbol || d.currencyCode})</p>
            <p className="mt-2 font-mono text-emerald-400">
              1 {baseCurrency} = {d.exchangeRate?.toFixed(4)} {d.currencyCode}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
};

const MapContainer = ({ mapData, baseCurrency, onSelect }) => {
  const [geographies, setGeographies] = useState([]);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    fetch(GEO_URL)
      .then(res => res.json())
      .then(worldData => {
        const geojson = topojson.feature(worldData, worldData.objects.countries);
        setGeographies(geojson.features);
      });
  }, []);

  const projection = useMemo(() => geoMercator().scale(40).translate([0, 0]), []);

  return (
    <group position={[-180, 50, 0]}>
      {geographies.map((geo, i) => (
        <Country 
          key={geo.properties.name || i}
          geoFeature={geo} 
          mapData={mapData} 
          baseCurrency={baseCurrency} 
          projection={projection}
          onSelect={onSelect}
          hovered={hovered}
          setHovered={setHovered}
        />
      ))}
    </group>
  );
};

export default function WorldMap3D({ data, baseCurrency, onCountrySelect }) {
  return (
    <div className="w-full h-full bg-[#0a0f1c] absolute inset-0 z-0">
      <Canvas camera={{ position: [0, -100, 200], fov: 45 }}>
        <color attach="background" args={['#0a0f1c']} />
        
        <ambientLight intensity={0.4} />
        <directionalLight position={[50, 50, 100]} intensity={1} castShadow />
        <pointLight position={[-50, -50, 50]} intensity={0.5} color="#00f3ff" />
        <pointLight position={[50, -50, 50]} intensity={0.5} color="#ff00ff" />

        <group rotation={[Math.PI / 6, 0, 0]}>
          <MapContainer mapData={data} baseCurrency={baseCurrency} onSelect={onCountrySelect} />
        </group>

        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={50}
          maxDistance={400}
        />

        <EffectComposer>
          <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} opacity={1.5} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
