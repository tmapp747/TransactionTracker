import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import logo747Path from "@assets/ 747logo.png";

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("Initializing 747Live Casino...");

  useEffect(() => {
    if (!mountRef.current) return;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;

    try {
      // Three.js setup
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);
      mountRef.current.appendChild(renderer.domElement);
    } catch (error) {
      console.error("Three.js initialization failed:", error);
      // Fallback to simple animated preloader
      return;
    }

    // Create casino elements
    const createCasinoElements = () => {
      const elements: THREE.Object3D[] = [];

      // Dice
      for (let i = 0; i < 15; i++) {
        const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        const material = new THREE.MeshPhongMaterial({ 
          color: new THREE.Color().setHSL(Math.random() * 0.1 + 0.1, 0.8, 0.6),
          transparent: true,
          opacity: 0.8
        });
        const dice = new THREE.Mesh(geometry, material);
        
        dice.position.set(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20
        );
        dice.rotation.set(
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2
        );
        
        elements.push(dice);
        scene.add(dice);
      }

      // Poker chips
      for (let i = 0; i < 12; i++) {
        const geometry = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16);
        const hue = (i * 0.1) % 1;
        const material = new THREE.MeshPhongMaterial({ 
          color: new THREE.Color().setHSL(hue, 0.8, 0.6),
          transparent: true,
          opacity: 0.9
        });
        const chip = new THREE.Mesh(geometry, material);
        
        chip.position.set(
          (Math.random() - 0.5) * 25,
          (Math.random() - 0.5) * 25,
          (Math.random() - 0.5) * 25
        );
        chip.rotation.set(
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2
        );
        
        elements.push(chip);
        scene.add(chip);
      }

      // Playing cards
      for (let i = 0; i < 10; i++) {
        const geometry = new THREE.PlaneGeometry(0.6, 0.9);
        const material = new THREE.MeshPhongMaterial({ 
          color: 0xffffff,
          transparent: true,
          opacity: 0.8
        });
        const card = new THREE.Mesh(geometry, material);
        
        card.position.set(
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30
        );
        card.rotation.set(
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2
        );
        
        elements.push(card);
        scene.add(card);
      }

      return elements;
    };

    const casinoElements = createCasinoElements();

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0xff6b35, 0.8, 100);
    pointLight1.position.set(10, 10, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x35a3ff, 0.8, 100);
    pointLight2.position.set(-10, -10, 10);
    scene.add(pointLight2);

    camera.position.z = 15;

    // Animation loop
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Rotate casino elements
      casinoElements.forEach((element, index) => {
        element.rotation.x += 0.01 + index * 0.002;
        element.rotation.y += 0.01 + index * 0.002;
        element.rotation.z += 0.005 + index * 0.001;

        // Floating motion
        element.position.y += Math.sin(Date.now() * 0.001 + index) * 0.005;
        element.position.x += Math.cos(Date.now() * 0.0015 + index) * 0.003;
      });

      // Camera orbit
      const time = Date.now() * 0.0005;
      camera.position.x = Math.cos(time) * 15;
      camera.position.z = Math.sin(time) * 15;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };

    animate();

    // Progress simulation
    const startTime = Date.now();
    const duration = 7000; // 7 seconds
    
    const updateProgress = () => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);

      // Update loading text
      if (newProgress < 25) {
        setLoadingText("Loading casino environment...");
      } else if (newProgress < 50) {
        setLoadingText("Preparing gaming tables...");
      } else if (newProgress < 75) {
        setLoadingText("Initializing secure connection...");
      } else if (newProgress < 95) {
        setLoadingText("Almost ready...");
      } else {
        setLoadingText("Welcome to 747Live!");
      }

      if (newProgress >= 100) {
        setTimeout(() => {
          onComplete();
        }, 500);
      } else {
        requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      if (mountRef.current && renderer && renderer.domElement) {
        try {
          mountRef.current.removeChild(renderer.domElement);
          renderer.dispose();
        } catch (error) {
          console.warn("Cleanup warning:", error);
        }
      }
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-br from-slate-800 via-purple-900 to-slate-900">
      {/* Three.js Canvas */}
      <div ref={mountRef} className="absolute inset-0" />
      
      {/* Overlay Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {/* Logo */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full blur-xl opacity-50 animate-breathing"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-2xl opacity-30 animate-breathing-reverse"></div>
          <img 
            src={logo747Path} 
            alt="747Live Logo" 
            className="relative w-32 h-32 md:w-48 md:h-48 object-contain filter drop-shadow-2xl logo-glow animate-float"
          />
        </div>

        {/* Loading Text */}
        <div className="text-center mb-8 fade-in-up">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 neon-text">
            747Live
          </h1>
          <p className="text-lg md:text-xl text-yellow-300 animate-pulse">
            {loadingText}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-80 md:w-96 bg-white/20 rounded-full h-2 overflow-hidden backdrop-blur-sm">
          <div 
            className="h-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-yellow-300 mt-2 text-sm">{Math.round(progress)}%</p>

        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full opacity-70 animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>
      </div>


    </div>
  );
}