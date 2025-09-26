import { useEffect, useRef, useState } from "react";
import * as THREE from 'three';
import { useIsMobile } from "@/hooks/use-mobile";

interface AIHologramFaceProps {
  isStreaming?: boolean;
  isListening?: boolean;
  chatType?: "general" | "private" | "design" | "wholesale";
}

export default function AIHologramFace({ 
  isStreaming = false, 
  isListening = false,
  chatType = "wholesale" 
}: AIHologramFaceProps) {
  const isMobile = useIsMobile();
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const headGroupRef = useRef<THREE.Group>();
  const animationFrameRef = useRef<number>();
  const materialRef = useRef<THREE.ShaderMaterial>();
  const wireframeMaterialRef = useRef<THREE.LineBasicMaterial>();
  const hologramMaterialsRef = useRef<THREE.ShaderMaterial[]>([]);
  const wireframeMaterialsRef = useRef<THREE.LineBasicMaterial[]>([]);
  
  // Facial feature references for animation
  const leftEyeRef = useRef<THREE.Mesh>();
  const rightEyeRef = useRef<THREE.Mesh>();
  const mouthGroupRef = useRef<THREE.Group>();
  const leftBrowRef = useRef<THREE.Mesh>();
  const rightBrowRef = useRef<THREE.Mesh>();
  
  // State refs to avoid stale closure in animate loop
  const isStreamingRef = useRef(isStreaming);
  const isListeningRef = useRef(isListening);
  
  // Blink timing state
  const nextBlinkTimeRef = useRef(2 + Math.random() * 3); // Random 2-5 seconds
  
  const clockRef = useRef(new THREE.Clock());
  const [isInitialized, setIsInitialized] = useState(false);
  const resourcesRef = useRef<(THREE.BufferGeometry | THREE.Material | THREE.Texture)[]>([]);

  // Create simple human head shape - NO COMPLEX DEFORMATIONS
  const createSimpleHolographicHead = () => {
    // Simple sphere for head - clean and recognizable
    const headGeometry = new THREE.SphereGeometry(1.0, 32, 16);
    
    // Make it slightly more oval (taller than wide)
    headGeometry.scale(0.9, 1.1, 0.8); // Narrower width, taller height, flatter depth
    
    return headGeometry;
  };

  // Update state refs when props change to fix stale closure in animate loop
  useEffect(() => {
    isStreamingRef.current = isStreaming;
    isListeningRef.current = isListening;
  }, [isStreaming, isListening]);

  // Create simple, LARGE and VISIBLE facial features
  const createFacialFeatures = () => {
    const features = new THREE.Group();

    // INTERESTING Eyes with pupils and glow
    const createEyes = () => {
      const eyeGroup = new THREE.Group();
      
      // Left eye - outer sphere (white/glow)
      const leftEyeGeometry = new THREE.SphereGeometry(0.12, 16, 12);
      const leftEyeMaterial = createHolographicScanlineMaterial();
      const leftEye = new THREE.Mesh(leftEyeGeometry, leftEyeMaterial);
      leftEye.position.set(-0.3, 0.15, 0.6);
      leftEyeRef.current = leftEye;
      eyeGroup.add(leftEye);
      resourcesRef.current.push(leftEyeGeometry);
      hologramMaterialsRef.current.push(leftEyeMaterial);
      
      // Left pupil - dark center
      const leftPupilGeometry = new THREE.SphereGeometry(0.05, 12, 8);
      const leftPupilMaterial = createHolographicScanlineMaterial();
      leftPupilMaterial.uniforms.color.value = new THREE.Color(0x001144); // Dark blue
      leftPupilMaterial.uniforms.opacity.value = 0.8;
      const leftPupil = new THREE.Mesh(leftPupilGeometry, leftPupilMaterial);
      leftPupil.position.set(-0.3, 0.15, 0.65); // Slightly forward
      eyeGroup.add(leftPupil);
      resourcesRef.current.push(leftPupilGeometry);
      hologramMaterialsRef.current.push(leftPupilMaterial);
      
      // Right eye - outer sphere (white/glow)
      const rightEyeGeometry = new THREE.SphereGeometry(0.12, 16, 12);
      const rightEyeMaterial = createHolographicScanlineMaterial();
      const rightEye = new THREE.Mesh(rightEyeGeometry, rightEyeMaterial);
      rightEye.position.set(0.3, 0.15, 0.6);
      rightEyeRef.current = rightEye;
      eyeGroup.add(rightEye);
      resourcesRef.current.push(rightEyeGeometry);
      hologramMaterialsRef.current.push(rightEyeMaterial);
      
      // Right pupil - dark center
      const rightPupilGeometry = new THREE.SphereGeometry(0.05, 12, 8);
      const rightPupilMaterial = createHolographicScanlineMaterial();
      rightPupilMaterial.uniforms.color.value = new THREE.Color(0x001144); // Dark blue
      rightPupilMaterial.uniforms.opacity.value = 0.8;
      const rightPupil = new THREE.Mesh(rightPupilGeometry, rightPupilMaterial);
      rightPupil.position.set(0.3, 0.15, 0.65); // Slightly forward
      eyeGroup.add(rightPupil);
      resourcesRef.current.push(rightPupilGeometry);
      hologramMaterialsRef.current.push(rightPupilMaterial);
      
      return eyeGroup;
    };

    // PROMINENT Nose - much more visible
    const createNose = () => {
      const noseGroup = new THREE.Group();
      
      // Main nose - BIGGER
      const noseGeometry = new THREE.CylinderGeometry(0.08, 0.12, 0.4, 8); // Was 0.04-0.06, now 0.08-0.12
      const noseMaterial = createHolographicScanlineMaterial();
      const nose = new THREE.Mesh(noseGeometry, noseMaterial);
      nose.position.set(0, -0.05, 0.65); // Moved closer and down
      nose.rotation.x = Math.PI * 0.15; // More forward tilt
      noseGroup.add(nose);
      resourcesRef.current.push(noseGeometry);
      hologramMaterialsRef.current.push(noseMaterial);
      
      return noseGroup;
    };

    // INTERESTING Mouth with lips
    const createMouth = () => {
      const mouthGroup = new THREE.Group();
      
      // Upper lip
      const upperLipGeometry = new THREE.CylinderGeometry(0.02, 0.04, 0.25, 8);
      const upperLipMaterial = createHolographicScanlineMaterial();
      upperLipMaterial.uniforms.color.value = new THREE.Color(0xff4444); // Red lips
      const upperLip = new THREE.Mesh(upperLipGeometry, upperLipMaterial);
      upperLip.position.set(0, -0.32, 0.62);
      upperLip.rotation.z = Math.PI / 2;
      mouthGroup.add(upperLip);
      resourcesRef.current.push(upperLipGeometry);
      hologramMaterialsRef.current.push(upperLipMaterial);
      
      // Lower lip
      const lowerLipGeometry = new THREE.CylinderGeometry(0.025, 0.035, 0.22, 8);
      const lowerLipMaterial = createHolographicScanlineMaterial();
      lowerLipMaterial.uniforms.color.value = new THREE.Color(0xff4444); // Red lips
      const lowerLip = new THREE.Mesh(lowerLipGeometry, lowerLipMaterial);
      lowerLip.position.set(0, -0.38, 0.61);
      lowerLip.rotation.z = Math.PI / 2;
      mouthGroup.add(lowerLip);
      mouthGroupRef.current = mouthGroup;
      resourcesRef.current.push(lowerLipGeometry);
      hologramMaterialsRef.current.push(lowerLipMaterial);
      
      // Teeth - small white rectangles
      for (let i = -2; i <= 2; i++) {
        const toothGeometry = new THREE.BoxGeometry(0.02, 0.03, 0.01);
        const toothMaterial = createHolographicScanlineMaterial();
        toothMaterial.uniforms.color.value = new THREE.Color(0xffffff); // White teeth
        toothMaterial.uniforms.opacity.value = 0.6;
        const tooth = new THREE.Mesh(toothGeometry, toothMaterial);
        tooth.position.set(i * 0.04, -0.35, 0.63);
        mouthGroup.add(tooth);
        resourcesRef.current.push(toothGeometry);
        hologramMaterialsRef.current.push(toothMaterial);
      }
      
      return mouthGroup;
    };

    // THICK Eyebrows - much more visible
    const createEyebrows = () => {
      const browGroup = new THREE.Group();
      
      // Left eyebrow - as thick tube
      const leftBrowGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.25, 8);
      const leftBrowMaterial = createHolographicScanlineMaterial();
      const leftBrow = new THREE.Mesh(leftBrowGeometry, leftBrowMaterial);
      leftBrow.position.set(-0.3, 0.35, 0.55);
      leftBrow.rotation.z = Math.PI / 2; // Horizontal
      leftBrowRef.current = leftBrow;
      browGroup.add(leftBrow);
      resourcesRef.current.push(leftBrowGeometry);
      hologramMaterialsRef.current.push(leftBrowMaterial);
      
      // Right eyebrow - as thick tube
      const rightBrowGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.25, 8);
      const rightBrowMaterial = createHolographicScanlineMaterial();
      const rightBrow = new THREE.Mesh(rightBrowGeometry, rightBrowMaterial);
      rightBrow.position.set(0.3, 0.35, 0.55);
      rightBrow.rotation.z = Math.PI / 2; // Horizontal
      rightBrowRef.current = rightBrow;
      browGroup.add(rightBrow);
      resourcesRef.current.push(rightBrowGeometry);
      hologramMaterialsRef.current.push(rightBrowMaterial);
      
      return browGroup;
    };

    // Add all facial features
    features.add(createEyes());
    features.add(createNose());
    features.add(createMouth());
    features.add(createEyebrows());

    return features;
  };

  // Optimized holographic material with clear horizontal scanning lines
  const createHolographicScanlineMaterial = () => {
    const vertexShader = `
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying vec2 vUv;
      
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    
    const fragmentShader = `
      uniform float time;
      uniform vec3 color;
      uniform float opacity;
      uniform float scanlineIntensity;
      uniform float scanlineFrequency;
      
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying vec2 vUv;
      
      void main() {
        // Clean horizontal scanning lines like in reference image
        float scanY = vWorldPosition.y + time * 0.5;
        float scanline = step(0.5, sin(scanY * scanlineFrequency));
        
        // Create bright scanning bands that move down
        float movingScan = step(0.8, sin((vWorldPosition.y - time * 2.0) * 8.0));
        
        // Fresnel effect for holographic glow
        vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
        float fresnel = pow(1.0 - dot(vNormal, viewDirection), 3.0);
        
        // Base color with fresnel glow
        vec3 baseColor = color * (0.4 + fresnel * 0.6);
        
        // Apply scanning effects
        vec3 finalColor = baseColor * (1.0 + scanline * scanlineIntensity);
        finalColor += color * movingScan * 1.5; // Bright moving scan lines
        
        // Clean output without excessive flicker
        float alpha = opacity * (0.8 + scanline * 0.2 + movingScan * 0.3);
        
        gl_FragColor = vec4(finalColor, alpha);
      }
    `;
    
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        time: { value: 0.0 },
        color: { value: new THREE.Color(0x00ccff) }, // Bright cyan like reference
        opacity: { value: 0.3 },
        scanlineIntensity: { value: 0.3 }, // Reduced intensity for cleaner look
        scanlineFrequency: { value: 8.0 } // Less frequent lines
      },
      transparent: true,
      blending: THREE.AdditiveBlending, // Better glow effect
      side: THREE.DoubleSide
    });
    
    resourcesRef.current.push(material);
    return material;
  };

  // Enhanced wireframe material for holographic effect
  const createEnhancedWireframeMaterial = () => {
    const material = new THREE.LineBasicMaterial({
      color: 0x00ccff, // Bright cyan like the reference image
      transparent: true,
      opacity: 0.9, // More visible
      linewidth: 2.0 // Thicker lines
    });
    
    resourcesRef.current.push(material);
    return material;
  };

  // Initialize the scene
  useEffect(() => {
    if (!mountRef.current || isInitialized) return;

    try {
      // Scene setup
      const scene = new THREE.Scene();
      sceneRef.current = scene;

      // Camera with better positioning
      const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
      camera.position.set(0, 0.1, 2.5);
      camera.lookAt(0, 0, 0);
      cameraRef.current = camera;

      // Renderer with enhanced settings
      const renderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true,
        powerPreference: "high-performance"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      rendererRef.current = renderer;

      // Create simple holographic head geometry
      const headGeometry = createSimpleHolographicHead();
      resourcesRef.current.push(headGeometry);
      const holographicMaterial = createHolographicScanlineMaterial();
      const wireframeMaterial = createEnhancedWireframeMaterial();
      
      materialRef.current = holographicMaterial;
      wireframeMaterialRef.current = wireframeMaterial;

      // Basic material doesn't need camera position

      // Create head group
      const headGroup = new THREE.Group();
      
      // Solid holographic mesh with reduced opacity to emphasize wireframe
      const solidHead = new THREE.Mesh(headGeometry, holographicMaterial);
      headGroup.add(solidHead);
      
      // Minimal wireframe - only major edges
      const wireframeGeometry = new THREE.EdgesGeometry(headGeometry, 45); // Show only major edges
      const wireframeHead = new THREE.LineSegments(wireframeGeometry, wireframeMaterial);
      headGroup.add(wireframeHead);
      
      resourcesRef.current.push(wireframeGeometry);
      
      // Add facial features to the head
      const facialFeatures = createFacialFeatures();
      headGroup.add(facialFeatures);
      
      // Position and scale
      headGroup.scale.set(1.0, 1.0, 1.0); // Full size for better visibility
      headGroup.position.set(0, -0.05, 0);
      
      headGroupRef.current = headGroup;
      scene.add(headGroup);

      // Simplified holographic lighting - minimal setup for better wireframe visibility
      const ambientLight = new THREE.AmbientLight(0x001133, 0.2);
      scene.add(ambientLight);
      
      // Single main light for wireframe illumination
      const mainLight = new THREE.DirectionalLight(0x00ccff, 0.4);
      mainLight.position.set(0, 1, 2);
      mainLight.target.position.set(0, 0, 0);
      mainLight.castShadow = false;
      scene.add(mainLight);
      scene.add(mainLight.target);

      mountRef.current.appendChild(renderer.domElement);
      setIsInitialized(true);

      // Enhanced animation loop
      const animate = () => {
        if (!renderer || !scene || !camera) return;

        animationFrameRef.current = requestAnimationFrame(animate);

        const time = clockRef.current.getElapsedTime();
        
        // Update shader uniforms for holographic effects - all materials
        const allHologramMaterials = [holographicMaterial, ...hologramMaterialsRef.current];
        allHologramMaterials.forEach(material => {
          if (material) {
            material.uniforms.time.value = time;
            
            // Update based on state - reduced opacity to emphasize wireframe
            if (isStreamingRef.current) {
              material.uniforms.opacity.value = 0.3;
              material.uniforms.scanlineIntensity.value = 1.2;
            } else if (isListeningRef.current) {
              material.uniforms.opacity.value = 0.2;
              material.uniforms.scanlineIntensity.value = 1.0;
            } else {
              material.uniforms.opacity.value = 0.15;
              material.uniforms.scanlineIntensity.value = 0.8;
            }
          }
        });

        // Update wireframe materials (mouth, eyebrows, head wireframe) with animated opacity
        const allWireframeMaterials = [wireframeMaterialRef.current, ...wireframeMaterialsRef.current];
        allWireframeMaterials.forEach(material => {
          if (material) {
            let baseOpacity = 0.4;
            let pulseIntensity = 0.1;
            
            // State-based opacity changes
            if (isStreamingRef.current) {
              baseOpacity = 0.8;
              pulseIntensity = 0.2;
            } else if (isListeningRef.current) {
              baseOpacity = 0.6;
              pulseIntensity = 0.15;
            }
            
            // Gentle pulse animation
            const pulse = Math.sin(time * 2.0) * pulseIntensity;
            material.opacity = Math.max(0.1, baseOpacity + pulse);
            material.needsUpdate = true;
          }
        });
        
        // Sophisticated life-like animations with enhanced personality
        if (headGroup) {
          // State-based animation multipliers for more expressive movement
          let headTiltMultiplier = 1.0;
          let headBobMultiplier = 1.0;
          
          if (isStreamingRef.current) {
            // More animated when talking
            headTiltMultiplier = 1.5;
            headBobMultiplier = 1.3;
          } else if (isListeningRef.current) {
            // Attentive nodding
            headTiltMultiplier = 0.8;
            headBobMultiplier = 1.1;
          }
          
          // Natural idle head movement - enhanced based on state
          const idleMovement = {
            rotationY: (Math.sin(time * 0.2) * 0.05 + Math.sin(time * 0.7) * 0.02) * headTiltMultiplier,
            rotationX: (Math.sin(time * 0.15) * 0.025 + Math.cos(time * 0.6) * 0.015) * headBobMultiplier,
            rotationZ: Math.sin(time * 0.3) * 0.008
          };
          
          // Enhanced breathing cycle - more realistic
          const breathCycle = time * 0.8;
          const inhale = (Math.sin(breathCycle) + 1) / 2; // 0 to 1
          const breathScale = 1 + (inhale * 0.015 + Math.sin(breathCycle * 2) * 0.003);
          
          // Micro movements for realism
          const microMovements = {
            posY: Math.sin(time * 1.2) * 0.008 + Math.sin(time * 0.9) * 0.005,
            posX: Math.sin(time * 0.4) * 0.003,
            posZ: Math.sin(time * 0.35) * 0.002
          };
          
          // Apply all movements
          headGroup.rotation.y = idleMovement.rotationY;
          headGroup.rotation.x = idleMovement.rotationX;
          headGroup.rotation.z = idleMovement.rotationZ;
          
          headGroup.position.set(
            microMovements.posX,
            -0.05 + microMovements.posY,
            microMovements.posZ
          );
          
          headGroup.scale.set(
            0.6 * breathScale,
            0.6 * breathScale,
            0.6 * breathScale
          );
        }

        // Facial feature animations
        if (leftEyeRef.current && rightEyeRef.current) {
          // Natural blinking animation with random intervals
          let eyeScaleY = 1.0;
          
          if (time >= nextBlinkTimeRef.current) {
            // Time for a blink
            const blinkDuration = 0.15; // 150ms blink
            const blinkElapsed = time - nextBlinkTimeRef.current;
            
            if (blinkElapsed < blinkDuration) {
              // Blinking - quick close and open
              const blinkProgress = blinkElapsed / blinkDuration;
              if (blinkProgress < 0.5) {
                // Closing
                eyeScaleY = 1.0 - (blinkProgress * 2) * 0.9; // Close to 0.1
              } else {
                // Opening
                eyeScaleY = 0.1 + ((blinkProgress - 0.5) * 2) * 0.9; // Open back to 1.0
              }
            } else {
              // Blink finished, set next blink time
              nextBlinkTimeRef.current = time + 2 + Math.random() * 4; // Random 2-6 seconds
            }
          }
          
          // Apply blinking to both eyes
          leftEyeRef.current.scale.y = eyeScaleY;
          rightEyeRef.current.scale.y = eyeScaleY;
        }

        // Enhanced mouth animation during streaming (talking)
        if (mouthGroupRef.current) {
          let mouthOffsetY = 0;
          let mouthScaleX = 1.0;
          let mouthScaleY = 1.0;
          
          if (isStreamingRef.current) {
            // More realistic talking animation - mouth opening/closing
            const talkCycle1 = time * 6.0; // Primary talking frequency
            const talkCycle2 = time * 4.3; // Secondary frequency for variation
            const talkCycle3 = time * 8.7; // Tertiary for micro-movements
            
            // Vertical mouth opening (simulating speech)
            mouthScaleY = 1.0 + Math.sin(talkCycle1) * 0.3 + Math.sin(talkCycle2) * 0.15;
            // Horizontal mouth movement (articulation)
            mouthScaleX = 1.0 + Math.sin(talkCycle2 * 1.3) * 0.08;
            // Slight vertical position change
            mouthOffsetY = Math.sin(talkCycle1 * 0.7) * 0.015 + Math.sin(talkCycle3) * 0.008;
          } else if (isListeningRef.current) {
            // Subtle mouth movement during listening
            mouthOffsetY = Math.sin(time * 1.5) * 0.005;
            mouthScaleY = 1.0 + Math.sin(time * 2.0) * 0.02;
          }
          
          mouthGroupRef.current.position.y = -0.3 + mouthOffsetY;
          mouthGroupRef.current.scale.set(mouthScaleX, mouthScaleY, 1.0);
        }

        // Eyebrow animation - subtle expressions
        if (leftBrowRef.current && rightBrowRef.current) {
          let browLift = 0;
          
          if (isStreamingRef.current) {
            // Slight brow movement during talking
            browLift = Math.sin(time * 3.0) * 0.01 + 0.005;
          } else if (isListeningRef.current) {
            // Attentive brow position
            browLift = Math.sin(time * 0.8) * 0.008 + 0.008;
          } else {
            // Neutral subtle movement
            browLift = Math.sin(time * 0.4) * 0.003;
          }
          
          leftBrowRef.current.position.y = browLift;
          rightBrowRef.current.position.y = browLift;
        }

        
        // Simplified lighting animation - no flicker for clean hologram effect
        // Holographic lighting should be stable for better wireframe visibility

        renderer.render(scene, camera);
      };

      animate();

    } catch (error) {
      console.error('Error initializing hologram:', error);
    }

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      
      resourcesRef.current.forEach(resource => {
        if ('dispose' in resource) {
          resource.dispose();
        }
      });
      
      if (rendererRef.current && mountRef.current?.contains(rendererRef.current.domElement)) {
        mountRef.current.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (!rendererRef.current || !cameraRef.current || !mountRef.current) return;
      
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    if (mountRef.current) {
      resizeObserver.observe(mountRef.current);
      handleResize();
    }

    return () => resizeObserver.disconnect();
  }, [isInitialized]);

  // Update material based on props and chat type
  useEffect(() => {
    if (materialRef.current && wireframeMaterialRef.current) {
      // Set colors based on chat type
      let color = new THREE.Color(0x00ffff);
      switch (chatType) {
        case "wholesale":
          color = new THREE.Color(0x00ffff); // Cyan for wholesale
          break;
        case "design":
          color = new THREE.Color(0xff00ff); // Magenta for design
          break;
        case "private":
          color = new THREE.Color(0x00ff00); // Green for private
          break;
        default:
          color = new THREE.Color(0x0099ff); // Blue for general
      }
      
      // Update main head material
      materialRef.current.uniforms.color.value = color;
      
      // Update all hologram materials (eyes, nose, nostrils)
      hologramMaterialsRef.current.forEach(material => {
        if (material && material.uniforms && material.uniforms.color) {
          material.uniforms.color.value = color;
        }
      });
      
      // Update all wireframe materials (head wireframe, mouth, eyebrows)
      const allWireframeMaterials = [wireframeMaterialRef.current, ...wireframeMaterialsRef.current];
      allWireframeMaterials.forEach(material => {
        if (material) {
          material.color.set(color);
          material.needsUpdate = true;
        }
      });
    }
  }, [isStreaming, isListening, chatType]);

  return (
    <div className="w-full h-full relative">
      <div 
        ref={mountRef} 
        className="w-full h-full overflow-hidden"
        style={{ 
          minHeight: isMobile ? '200px' : '300px',
          maxHeight: isMobile ? '250px' : '500px',
          background: 'radial-gradient(circle at center, rgba(0,50,100,0.2) 0%, rgba(0,0,0,0.95) 100%)'
        }}
      />
      
      {/* Enhanced status indicator */}
      <div className={`absolute bottom-2 left-2 ${isMobile ? 'text-xs' : 'text-xs'} text-red-400 opacity-70 font-mono`}>
        {isStreaming ? "● ПЕРЕДАЧА ДАННЫХ" : isListening ? "● АНАЛИЗ СИГНАЛА" : "● ТЕСТ ОБНОВЛЕНИЯ"}
      </div>
      
      {/* Hologram quality indicator */}
      <div className={`absolute top-2 right-2 ${isMobile ? 'text-xs' : 'text-xs'} text-red-400 opacity-50 font-mono`}>
        🚨 ФАЙЛ ОБНОВЛЕН 🚨
      </div>
    </div>
  );
}