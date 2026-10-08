"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { withBasePath } from "../lib/basePath";

const INTERACT_DIST = 4.5;
const PLAYER_RADIUS = 0.3;
const PLAYER_HEIGHT = 1.7;
const EYE_HEIGHT = 1.62;
const SPEED = 4.5;
const GRAVITY = 22;
const JUMP_SPEED = 7.5;

function makeTexture(draw) {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d");
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function speckle(g, base, variants, count = 130) {
  g.fillStyle = base;
  g.fillRect(0, 0, 16, 16);
  for (let i = 0; i < count; i++) {
    g.fillStyle = variants[(Math.random() * variants.length) | 0];
    g.fillRect((Math.random() * 16) | 0, (Math.random() * 16) | 0, 1, 1);
  }
}

export default function MinecraftWorld({ night, paused, onInteract, onToggleNight, worldApiRef }) {
  const mountRef = useRef(null);
  const overlayRef = useRef(null);
  const crosshairRef = useRef(null);
  const labelRef = useRef(null);
  const apiRef = useRef({});
  const pausedRef = useRef(paused);
  const callbacksRef = useRef({ onInteract, onToggleNight });

  useEffect(() => {
    callbacksRef.current = { onInteract, onToggleNight };
  }, [onInteract, onToggleNight]);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused && document.pointerLockElement) document.exitPointerLock();
  }, [paused]);

  useEffect(() => {
    apiRef.current.setNight?.(night);
  }, [night]);

  useEffect(() => {
    const mount = mountRef.current;
    const overlay = overlayRef.current;
    const crosshair = crosshairRef.current;
    const label = labelRef.current;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 300);
    camera.rotation.order = "YXZ";

    const renderer = new THREE.WebGLRenderer({ antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    function resize() {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    /* ---------- textures & materials ---------- */

    const grassTop = makeTexture((g) => speckle(g, "#6fbf3f", ["#63b036", "#7ecb4c", "#58a52f"]));
    const dirtTex = makeTexture((g) => speckle(g, "#8a5a34", ["#7c5030", "#96653c", "#6e4628"]));
    const grassSide = makeTexture((g) => {
      speckle(g, "#8a5a34", ["#7c5030", "#96653c"]);
      g.fillStyle = "#6fbf3f";
      g.fillRect(0, 0, 16, 4);
      for (let x = 0; x < 16; x++) {
        if (Math.random() > 0.5) {
          g.fillRect(x, 4, 1, 1 + ((Math.random() * 2) | 0));
        }
      }
    });
    const plankTex = makeTexture((g) => {
      speckle(g, "#b98a52", ["#a97940", "#c69a62", "#a2743d"], 60);
      g.fillStyle = "#8a5f30";
      g.fillRect(0, 3, 16, 1);
      g.fillRect(0, 7, 16, 1);
      g.fillRect(0, 11, 16, 1);
      g.fillRect(0, 15, 16, 1);
    });
    const roofTex = makeTexture((g) => {
      speckle(g, "#5a3a22", ["#4e321d", "#684528", "#553620"], 60);
      g.fillStyle = "#3d2712";
      g.fillRect(0, 7, 16, 1);
      g.fillRect(0, 15, 16, 1);
    });
    const logSide = makeTexture((g) => {
      speckle(g, "#6b4423", ["#5f3b1f", "#77502a"], 60);
      g.fillStyle = "#4a2f16";
      for (let x = 1; x < 16; x += 4) g.fillRect(x, 0, 1, 16);
    });
    const logTop = makeTexture((g) => {
      g.fillStyle = "#6b4423";
      g.fillRect(0, 0, 16, 16);
      g.fillStyle = "#c8a165";
      g.fillRect(2, 2, 12, 12);
      g.strokeStyle = "#8a5f30";
      g.strokeRect(4.5, 4.5, 7, 7);
      g.strokeRect(6.5, 6.5, 3, 3);
    });
    const glassTex = makeTexture((g) => {
      g.fillStyle = "#bfe3f0";
      g.fillRect(0, 0, 16, 16);
      g.fillStyle = "#ffffff";
      g.fillRect(2, 2, 2, 6);
      g.fillStyle = "#9cc8d8";
      g.fillRect(0, 0, 16, 1);
      g.fillRect(0, 15, 16, 1);
      g.fillRect(0, 0, 1, 16);
      g.fillRect(15, 0, 1, 16);
    });
    const leafTex = makeTexture((g) => speckle(g, "#3f8f2a", ["#357a22", "#4aa334", "#2f6e1e"]));
    const bookshelfTex = makeTexture((g) => {
      speckle(g, "#b98a52", ["#a97940", "#c69a62"], 40);
      const colors = ["#c94a3a", "#3a7ec9", "#4aa34a", "#d8a13a", "#8a4ac9"];
      for (const y of [2, 9]) {
        for (let x = 1; x < 15; x += 2) {
          g.fillStyle = colors[(Math.random() * colors.length) | 0];
          g.fillRect(x, y, 2, 5);
        }
      }
      g.fillStyle = "#8a5f30";
      g.fillRect(0, 0, 16, 1);
      g.fillRect(0, 7, 16, 2);
      g.fillRect(0, 15, 16, 1);
    });
    const craftTop = makeTexture((g) => {
      speckle(g, "#a97c4f", ["#9a6e42", "#b98a5c"], 40);
      g.fillStyle = "#6b4423";
      g.fillRect(7, 0, 2, 16);
      g.fillRect(0, 7, 16, 2);
      g.strokeStyle = "#6b4423";
      g.strokeRect(0.5, 0.5, 15, 15);
    });
    const craftSide = makeTexture((g) => {
      speckle(g, "#b98a52", ["#a97940", "#c69a62"], 40);
      g.fillStyle = "#dedede";
      g.fillRect(3, 3, 4, 2);
      g.fillStyle = "#8a5f30";
      g.fillRect(4, 5, 2, 6);
      g.fillStyle = "#dedede";
      g.fillRect(10, 3, 2, 5);
      g.fillStyle = "#6b4423";
      g.fillRect(0, 15, 16, 1);
    });
    const chestFront = makeTexture((g) => {
      speckle(g, "#a97c4f", ["#9a6e42", "#b98a5c"], 40);
      g.fillStyle = "#5f3b1f";
      g.fillRect(0, 0, 16, 1);
      g.fillRect(0, 15, 16, 1);
      g.fillRect(0, 0, 1, 16);
      g.fillRect(15, 0, 1, 16);
      g.fillRect(0, 6, 16, 1);
      g.fillStyle = "#3a2c14";
      g.fillRect(7, 4, 2, 4);
    });
    const chestSide = makeTexture((g) => {
      speckle(g, "#a97c4f", ["#9a6e42", "#b98a5c"], 40);
      g.fillStyle = "#5f3b1f";
      g.fillRect(0, 0, 16, 1);
      g.fillRect(0, 15, 16, 1);
      g.fillRect(0, 0, 1, 16);
      g.fillRect(15, 0, 1, 16);
      g.fillRect(0, 6, 16, 1);
    });
    const doorTex = makeTexture((g) => {
      speckle(g, "#7c4a24", ["#6e401e", "#8a542a"], 50);
      g.fillStyle = "#3d2712";
      g.fillRect(0, 0, 16, 1);
      g.fillRect(0, 15, 16, 1);
      g.fillRect(0, 0, 1, 16);
      g.fillRect(15, 0, 1, 16);
      g.fillRect(3, 3, 10, 1);
      g.fillRect(3, 8, 10, 1);
      g.fillStyle = "#ffe58a";
      g.fillRect(12, 9, 2, 2);
    });

    const mat = (t) => new THREE.MeshLambertMaterial({ map: t });
    const grassMats = [mat(grassSide), mat(grassSide), mat(grassTop), mat(dirtTex), mat(grassSide), mat(grassSide)];
    const dirtMat = mat(dirtTex);
    const plankMat = mat(plankTex);
    const roofMat = mat(roofTex);
    const logMats = [mat(logSide), mat(logSide), mat(logTop), mat(logTop), mat(logSide), mat(logSide)];
    const glassMat = new THREE.MeshLambertMaterial({ map: glassTex, transparent: true, opacity: 0.55 });
    const leafMat = mat(leafTex);
    const bookshelfMats = [mat(bookshelfTex), mat(bookshelfTex), plankMat, plankMat, mat(bookshelfTex), mat(bookshelfTex)];
    const craftMats = [mat(craftSide), mat(craftSide), mat(craftTop), plankMat, mat(craftSide), mat(craftSide)];
    const chestMats = [mat(chestSide), mat(chestSide), mat(chestSide), mat(chestSide), mat(chestFront), mat(chestSide)];
    const doorMat = mat(doorTex);

    /* ---------- world ---------- */

    const solids = new Set();
    const interactives = [];
    const blockGeo = new THREE.BoxGeometry(1, 1, 1);

    function addBlock(x, y, z, materials, opts = {}) {
      const mesh = new THREE.Mesh(blockGeo, materials);
      mesh.position.set(x + 0.5, y + 0.5, z + 0.5);
      scene.add(mesh);
      if (opts.solid !== false) solids.add(`${x},${y},${z}`);
      if (opts.key) interactives.push({ mesh, key: opts.key, label: opts.label });
      return mesh;
    }

    // ground: big slab, top surface at y=0
    const groundSize = 80;
    const gTop = grassTop.clone();
    gTop.wrapS = gTop.wrapT = THREE.RepeatWrapping;
    gTop.repeat.set(groundSize, groundSize);
    gTop.needsUpdate = true;
    const gSide = dirtTex.clone();
    gSide.wrapS = gSide.wrapT = THREE.RepeatWrapping;
    gSide.repeat.set(groundSize, 4);
    gSide.needsUpdate = true;
    const groundMats = [mat(gSide), mat(gSide), mat(gTop), mat(gSide), mat(gSide), mat(gSide)];
    const ground = new THREE.Mesh(new THREE.BoxGeometry(groundSize, 4, groundSize), groundMats);
    ground.position.set(0, -2, 0);
    scene.add(ground);

    // house walls: footprint x -4..4, z -3..3, walls 3 high
    for (let x = -4; x <= 4; x++) {
      for (let z = -3; z <= 3; z++) {
        const isEdge = x === -4 || x === 4 || z === -3 || z === 3;
        if (!isEdge) continue;
        const isCorner = (x === -4 || x === 4) && (z === -3 || z === 3);
        for (let y = 0; y <= 2; y++) {
          if (x === 0 && z === 3 && y <= 1) continue; // door gap
          const isWindow =
            y === 1 &&
            ((z === 3 && (x === -2 || x === 2)) ||
              (z === -3 && (x === -2 || x === 2)) ||
              ((x === -4 || x === 4) && z === 0));
          if (isCorner) addBlock(x, y, z, logMats);
          else if (isWindow) addBlock(x, y, z, glassMat);
          else addBlock(x, y, z, plankMat);
        }
      }
    }

    // stepped gable roof
    for (let s = 0; s <= 5; s++) {
      const y = 3 + s;
      for (let x = -5 + s; x <= 5 - s; x++) {
        for (let z = -4; z <= 4; z++) {
          addBlock(x, y, z, roofMat);
        }
      }
    }

    // plank floor inside the house
    const floorTex = plankTex.clone();
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(7, 5);
    floorTex.needsUpdate = true;
    const floorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(7, 0.06, 5),
      new THREE.MeshLambertMaterial({ map: floorTex })
    );
    floorMesh.position.set(0.5, 0.03, 0.5);
    scene.add(floorMesh);

    // interior furniture
    addBlock(-3, 0, -2, bookshelfMats, { key: "research", label: "Bookshelf — Research & Projects" });
    addBlock(-3, 1, -2, bookshelfMats, { key: "research", label: "Bookshelf — Research & Projects" });
    addBlock(-2, 0, -2, bookshelfMats, { key: "research", label: "Bookshelf — Research & Projects" });
    addBlock(-2, 1, -2, bookshelfMats, { key: "research", label: "Bookshelf — Research & Projects" });
    addBlock(1, 0, -2, craftMats, { key: "interests", label: "Crafting Table — Research Interests" });

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.85, 0.9), chestMats);
    chest.position.set(3.5, 0.425, -1.55);
    scene.add(chest);
    solids.add("3,0,-2");
    interactives.push({ mesh: chest, key: "contact", label: "Chest — Contact & Links" });

    // painting with headshot on the back interior wall
    const headshot = new THREE.TextureLoader().load("/images/headshot.jpg");
    headshot.colorSpace = THREE.SRGBColorSpace;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.08), mat(logSide));
    frame.position.set(0, 1.55, -1.95);
    scene.add(frame);
    const painting = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 1.3),
      new THREE.MeshLambertMaterial({ map: headshot })
    );
    painting.position.set(0, 1.55, -1.9);
    scene.add(painting);
    interactives.push({ mesh: painting, key: "about", label: "Painting — About Me" });
    interactives.push({ mesh: frame, key: "about", label: "Painting — About Me" });

    // hinged door
    const doorGroup = new THREE.Group();
    doorGroup.position.set(0, 0, 3.5);
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.13), doorMat);
    doorPanel.position.set(0.5, 1, 0);
    doorGroup.add(doorPanel);
    scene.add(doorGroup);
    let doorOpen = false;
    let doorTarget = 0;
    const doorCells = ["0,0,3", "0,1,3"];
    for (const c of doorCells) solids.add(c); // closed door blocks the gap
    interactives.push({
      mesh: doorPanel,
      key: "__door",
      get label() {
        return doorOpen ? "Close door" : "Open door";
      }
    });

    // trees
    const treeSpots = [
      [-12, 6], [13, -7], [9, 12], [-16, -9], [18, 8], [-9, -16], [6, -14], [-20, 14]
    ];
    for (const [tx, tz] of treeSpots) {
      for (let y = 0; y < 4; y++) addBlock(tx, y, tz, logMats);
      for (let x = tx - 1; x <= tx + 1; x++)
        for (let z = tz - 1; z <= tz + 1; z++)
          for (let y = 3; y <= 5; y++) {
            if (x === tx && z === tz && y === 3) continue;
            if (y === 5 && (x !== tx && z !== tz)) continue;
            addBlock(x, y, z, leafMat, { solid: false });
          }
    }

    // welcome sign next to the path
    const signCanvas = document.createElement("canvas");
    signCanvas.width = 128;
    signCanvas.height = 64;
    const sg = signCanvas.getContext("2d");
    sg.fillStyle = "#a97c4f";
    sg.fillRect(0, 0, 128, 64);
    sg.strokeStyle = "#5f3b1f";
    sg.lineWidth = 6;
    sg.strokeRect(3, 3, 122, 58);
    sg.fillStyle = "#2c1c0e";
    sg.font = "bold 22px monospace";
    sg.textAlign = "center";
    sg.fillText("Welcome!", 64, 30);
    sg.font = "bold 13px monospace";
    sg.fillText("click the blocks", 64, 50);
    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const signPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), mat(logSide));
    signPost.position.set(2.5, 0.45, 6);
    scene.add(signPost);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.7, 0.08),
      new THREE.MeshLambertMaterial({ map: signTex })
    );
    signBoard.position.set(2.5, 1.15, 6);
    signBoard.rotation.y = -0.3;
    scene.add(signBoard);

    // simple Steve NPC
    const steve = new THREE.Group();
    const skin = new THREE.MeshLambertMaterial({ color: 0xe0a679 });
    const shirt = new THREE.MeshLambertMaterial({ color: 0x4a90c9 });
    const pants = new THREE.MeshLambertMaterial({ color: 0x37506f });
    const hair = new THREE.MeshLambertMaterial({ color: 0x4a2f16 });
    const sHead = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), skin);
    sHead.position.y = 1.55;
    const sHair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.52), hair);
    sHair.position.y = 1.75;
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.28), shirt);
    sBody.position.y = 0.95;
    const sArmL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), shirt);
    sArmL.position.set(-0.36, 0.95, 0);
    const sArmR = sArmL.clone();
    sArmR.position.x = 0.36;
    const sLegL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6, 0.24), pants);
    sLegL.position.set(-0.13, 0.3, 0);
    const sLegR = sLegL.clone();
    sLegR.position.x = 0.13;
    steve.add(sHead, sHair, sBody, sArmL, sArmR, sLegL, sLegR);
    steve.position.set(6, 0, 5);
    steve.rotation.y = -2.4;
    scene.add(steve);

    // clouds
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    const clouds = [];
    for (let i = 0; i < 6; i++) {
      const cloud = new THREE.Mesh(
        new THREE.BoxGeometry(6 + Math.random() * 6, 0.8, 3 + Math.random() * 3),
        cloudMat
      );
      cloud.position.set(Math.random() * 120 - 60, 24 + Math.random() * 6, Math.random() * 80 - 40);
      scene.add(cloud);
      clouds.push(cloud);
    }

    // sun / moon billboard
    const sunMesh = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 0.5), new THREE.MeshBasicMaterial({ color: 0xfff6a8 }));
    sunMesh.position.set(45, 40, -60);
    sunMesh.lookAt(0, 0, 0);
    scene.add(sunMesh);

    // stars
    const starGeo = new THREE.BufferGeometry();
    const starPos = [];
    for (let i = 0; i < 350; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 120;
      starPos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) + 5,
        r * Math.sin(phi) * Math.sin(theta)
      );
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, sizeAttenuation: false }));
    stars.visible = false;
    scene.add(stars);

    /* ---------- lights & sky ---------- */

    const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x6b4a2f, 0.7);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff2cc, 1.4);
    sun.position.set(30, 60, 45);
    scene.add(sun);
    const interiorLight = new THREE.PointLight(0xffd9a0, 4, 12, 1.4);
    interiorLight.position.set(0, 2.6, 0);
    scene.add(interiorLight);

    function setNight(n) {
      const sky = n ? 0x0a0e2a : 0x87ceeb;
      scene.background = new THREE.Color(sky);
      scene.fog = new THREE.Fog(sky, 30, 90);
      hemi.intensity = n ? 0.12 : 0.7;
      sun.intensity = n ? 0.08 : 1.4;
      interiorLight.intensity = n ? 6 : 4;
      stars.visible = !!n;
      cloudMat.opacity = n ? 0.15 : 0.85;
      sunMesh.material.color.set(n ? 0xeef0ff : 0xfff6a8);
    }
    apiRef.current.setNight = setNight;
    setNight(night);

    /* ---------- selection outline ---------- */

    const selection = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({ color: 0x000000 })
    );
    selection.visible = false;
    scene.add(selection);

    /* ---------- player ---------- */

    const feet = new THREE.Vector3(0.5, 0, 9);
    let vy = 0;
    let yaw = 0; // camera looks toward -z, i.e. at the house front
    let pitch = 0;
    const keys = {};

    function collides(px, py, pz) {
      const r = PLAYER_RADIUS;
      const x0 = Math.floor(px - r);
      const x1 = Math.floor(px + r);
      const z0 = Math.floor(pz - r);
      const z1 = Math.floor(pz + r);
      const y0 = Math.floor(py);
      const y1 = Math.floor(py + PLAYER_HEIGHT);
      for (let x = x0; x <= x1; x++)
        for (let z = z0; z <= z1; z++)
          for (let y = y0; y <= y1; y++)
            if (solids.has(`${x},${y},${z}`)) return true;
      return false;
    }

    /* ---------- input ---------- */

    const canvas = renderer.domElement;
    let locked = false;

    function requestLock() {
      // may return a promise that rejects if the browser enforces its
      // exit-lock cooldown — fall back to the click-to-play overlay then
      try {
        const p = canvas.requestPointerLock?.();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } catch {
        /* overlay stays up; user clicks to re-enter */
      }
    }
    if (worldApiRef) worldApiRef.current = { lock: requestLock };

    function onLockChange() {
      locked = document.pointerLockElement === canvas;
      overlay.style.display = locked ? "none" : "flex";
      crosshair.style.display = locked ? "block" : "none";
      if (!locked) label.style.display = "none";
    }

    function onMouseMove(e) {
      if (!locked) return;
      yaw -= e.movementX * 0.0022;
      pitch -= e.movementY * 0.0022;
      pitch = Math.max(-1.5, Math.min(1.5, pitch));
    }

    function onKeyDown(e) {
      keys[e.code] = true;
      if (pausedRef.current || !locked) return;
      if (e.code === "KeyN") callbacksRef.current.onToggleNight?.();
      const hotkeys = { Digit2: "about", Digit3: "interests", Digit4: "research", Digit5: "contact" };
      if (hotkeys[e.code]) callbacksRef.current.onInteract?.(hotkeys[e.code]);
    }

    function onKeyUp(e) {
      keys[e.code] = false;
    }

    const raycaster = new THREE.Raycaster();
    let hovered = null;

    function onMouseDown() {
      if (!locked || pausedRef.current || !hovered) return;
      if (hovered.key === "__door") {
        doorOpen = !doorOpen;
        doorTarget = doorOpen ? -1.9 : 0;
        for (const c of doorCells) (doorOpen ? solids.delete(c) : solids.add(c));
      } else {
        callbacksRef.current.onInteract?.(hovered.key);
      }
    }

    document.addEventListener("pointerlockchange", onLockChange);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("mousedown", onMouseDown);
    overlay.addEventListener("click", requestLock);

    /* ---------- loop ---------- */

    const clock = new THREE.Clock();
    let raf;

    function animate() {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (locked && !pausedRef.current) {
        let fx = 0;
        let fz = 0;
        if (keys.KeyW || keys.ArrowUp) fz -= 1;
        if (keys.KeyS || keys.ArrowDown) fz += 1;
        if (keys.KeyA || keys.ArrowLeft) fx -= 1;
        if (keys.KeyD || keys.ArrowRight) fx += 1;
        if (fx || fz) {
          const len = Math.hypot(fx, fz);
          fx /= len;
          fz /= len;
          const sin = Math.sin(yaw);
          const cos = Math.cos(yaw);
          // rotate the input vector (camera-local, -z = forward) by yaw into world space
          const dx = (fx * cos + fz * sin) * SPEED * dt;
          const dz = (-fx * sin + fz * cos) * SPEED * dt;
          if (!collides(feet.x + dx, feet.y, feet.z)) feet.x += dx;
          if (!collides(feet.x, feet.y, feet.z + dz)) feet.z += dz;
        }
        if (keys.Space && feet.y <= 0.001) vy = JUMP_SPEED;
        vy -= GRAVITY * dt;
        const ny = feet.y + vy * dt;
        if (ny <= 0) {
          feet.y = 0;
          vy = 0;
        } else if (!collides(feet.x, ny, feet.z)) {
          feet.y = ny;
        } else {
          vy = 0;
        }
        feet.x = Math.max(-38, Math.min(38, feet.x));
        feet.z = Math.max(-38, Math.min(38, feet.z));
      }

      camera.position.set(feet.x, feet.y + EYE_HEIGHT, feet.z);
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;

      // door swing
      doorGroup.rotation.y += (doorTarget - doorGroup.rotation.y) * Math.min(1, dt * 8);

      // ambient motion
      steve.position.y = Math.sin(t * 2) * 0.04;
      steve.rotation.y = -2.4 + Math.sin(t * 0.5) * 0.2;
      for (const cloud of clouds) {
        cloud.position.x += dt * 0.6;
        if (cloud.position.x > 70) cloud.position.x = -70;
      }

      // hover raycast
      if (locked && !pausedRef.current) {
        raycaster.setFromCamera({ x: 0, y: 0 }, camera);
        const hits = raycaster.intersectObjects(interactives.map((i) => i.mesh), false);
        const hit = hits.find((h) => h.distance <= INTERACT_DIST);
        if (hit) {
          hovered = interactives.find((i) => i.mesh === hit.object);
          const box = new THREE.Box3().setFromObject(hovered.mesh);
          box.getCenter(selection.position);
          const size = new THREE.Vector3();
          box.getSize(size);
          selection.scale.copy(size).multiplyScalar(1.01);
          selection.visible = true;
          label.textContent = hovered.key === "__door" ? hovered.label : hovered.label + "  —  click to open";
          label.style.display = "block";
        } else {
          hovered = null;
          selection.visible = false;
          label.style.display = "none";
        }
      } else {
        selection.visible = false;
      }

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      if (worldApiRef) worldApiRef.current = null;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointerlockchange", onLockChange);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("mousedown", onMouseDown);
      overlay.removeEventListener("click", requestLock);
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      renderer.dispose();
      mount.removeChild(canvas);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="world3d" ref={mountRef}>
      <div className="crosshair" ref={crosshairRef}>
        +
      </div>
      <div className="hover-label" ref={labelRef} />
      <div className="lock-overlay" ref={overlayRef}>
        <div className="lock-panel">
          <h1>Isadora White</h1>
          <p className="lock-sub">PhD Student · UC San Diego</p>
          <p className="lock-play">▶ Click to play</p>
          <div className="lock-controls">
            <span><b>WASD</b> move</span>
            <span><b>Mouse</b> look</span>
            <span><b>Space</b> jump</span>
            <span><b>Click</b> interact</span>
            <span><b>N</b> day/night</span>
            <span><b>Esc</b> release mouse</span>
          </div>
          <p className="lock-hint">Walk into the house — the bookshelf, crafting table, chest, and painting hold my research, interests, contact info, and bio. Or use the hotbar below.</p>
          <a className="retro-link" href={withBasePath("/retro/")} onClick={(e) => e.stopPropagation()}>
            📟 Prefer 1996? Visit the retro version →
          </a>
        </div>
      </div>
    </div>
  );
}
