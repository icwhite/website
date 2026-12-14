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

export default function MinecraftWorld({
  night,
  paused,
  onInteract,
  onToggleNight,
  onOpenChat,
  onBotEvent,
  worldApiRef
}) {
  const mountRef = useRef(null);
  const overlayRef = useRef(null);
  const crosshairRef = useRef(null);
  const labelRef = useRef(null);
  const apiRef = useRef({});
  const pausedRef = useRef(paused);
  const callbacksRef = useRef({ onInteract, onToggleNight, onOpenChat, onBotEvent });

  useEffect(() => {
    callbacksRef.current = { onInteract, onToggleNight, onOpenChat, onBotEvent };
  }, [onInteract, onToggleNight, onOpenChat, onBotEvent]);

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
    const headshot = new THREE.TextureLoader().load(withBasePath("/images/headshot.jpg"));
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
    const trees = treeSpots.map(([tx, tz]) => {
      const tree = { x: tx, z: tz, logs: [], leaves: [] };
      for (let y = 0; y < 4; y++) {
        tree.logs.push({ mesh: addBlock(tx, y, tz, logMats), cell: `${tx},${y},${tz}` });
      }
      for (let x = tx - 1; x <= tx + 1; x++)
        for (let z = tz - 1; z <= tz + 1; z++)
          for (let y = 3; y <= 5; y++) {
            if (x === tx && z === tz && y === 3) continue;
            if (y === 5 && (x !== tx && z !== tz)) continue;
            tree.leaves.push(addBlock(x, y, z, leafMat, { solid: false }));
          }
      return tree;
    });

    // flowers: two crossed sprites, like a real block-game flower
    function makeFlowerTex(petal, center) {
      return makeTexture((g) => {
        g.fillStyle = "#3f8f2a";
        g.fillRect(7, 8, 2, 8);
        g.fillRect(5, 11, 2, 1);
        g.fillRect(9, 12, 2, 1);
        g.fillStyle = petal;
        g.fillRect(6, 2, 4, 6);
        g.fillRect(5, 3, 6, 4);
        g.fillStyle = center;
        g.fillRect(7, 4, 2, 2);
      });
    }
    const flowerMats = [
      ["#d8322b", "#2c1c0e"],
      ["#f5d83a", "#e08a1e"],
      ["#4a7be0", "#f5f5f5"],
      ["#b05ad8", "#f0c8ff"],
      ["#f5f5f5", "#f5d83a"]
    ].map(
      ([petal, center]) =>
        new THREE.MeshLambertMaterial({
          map: makeFlowerTex(petal, center),
          transparent: true,
          alphaTest: 0.5,
          side: THREE.DoubleSide
        })
    );
    const flowerGeo = new THREE.PlaneGeometry(0.7, 0.7);
    const flowers = [];
    function makeFlowerMesh(type) {
      const g = new THREE.Group();
      const m = flowerMats[type];
      const a = new THREE.Mesh(flowerGeo, m);
      a.rotation.y = Math.PI / 4;
      const b = new THREE.Mesh(flowerGeo, m);
      b.rotation.y = -Math.PI / 4;
      g.add(a, b);
      return g;
    }
    function addFlower(x, z, grow = false) {
      const group = makeFlowerMesh((Math.random() * flowerMats.length) | 0);
      group.position.set(x, 0.35, z);
      group.scale.setScalar(grow ? 0.01 : 1);
      scene.add(group);
      const f = { group, x, z, growing: grow };
      flowers.push(f);
      return f;
    }
    function removeFlower(f) {
      scene.remove(f.group);
      flowers.splice(flowers.indexOf(f), 1);
    }
    for (const [cx, cz] of [[-6, 11], [11, 2], [4, 14], [-13, -2], [8, -9], [-3, -9]]) {
      for (let i = 0; i < 4; i++) {
        addFlower(cx + (Math.random() * 2.4 - 1.2), cz + (Math.random() * 2.4 - 1.2));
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

    // Cassie, the helper bot
    const steve = new THREE.Group();
    const skin = new THREE.MeshLambertMaterial({ color: 0xe0a679 });
    const shirt = new THREE.MeshLambertMaterial({ color: 0x4a90c9 });
    const pants = new THREE.MeshLambertMaterial({ color: 0x37506f });
    const hair = new THREE.MeshLambertMaterial({ color: 0x4a2f16 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x2a3d8f });
    const sHead = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), skin);
    sHead.position.y = 1.55;
    const sHair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.52), hair);
    sHair.position.y = 1.75;
    const eyeGeo = new THREE.BoxGeometry(0.1, 0.07, 0.02);
    const sEyeL = new THREE.Mesh(eyeGeo, eyeMat);
    sEyeL.position.set(-0.11, 1.56, 0.255);
    const sEyeR = sEyeL.clone();
    sEyeR.position.x = 0.11;
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.28), shirt);
    sBody.position.y = 0.95;
    // limbs hang from pivot groups at the shoulder / hip so they swing naturally
    function limb(w, h, d, material, x, y) {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 0);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      m.position.y = -h / 2;
      pivot.add(m);
      return pivot;
    }
    const sArmL = limb(0.2, 0.7, 0.2, shirt, -0.36, 1.3);
    const sArmR = limb(0.2, 0.7, 0.2, shirt, 0.36, 1.3);
    const sLegL = limb(0.22, 0.6, 0.24, pants, -0.13, 0.6);
    const sLegR = limb(0.22, 0.6, 0.24, pants, 0.13, 0.6);
    // axe, held in the right hand while chopping
    const axe = new THREE.Group();
    const axeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.6), mat(logSide));
    axeHandle.position.z = 0.2;
    const axeHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.22, 0.16),
      new THREE.MeshLambertMaterial({ color: 0xcfcfcf })
    );
    axeHead.position.set(0, 0.1, 0.44);
    axe.add(axeHandle, axeHead);
    axe.position.y = -0.65;
    axe.visible = false;
    sArmR.add(axe);
    // what the bot is carrying back to you
    const carryLog = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), logMats);
    carryLog.position.set(0, 0.95, 0.45);
    carryLog.visible = false;
    const carryFlower = makeFlowerMesh(0);
    carryFlower.scale.setScalar(0.8);
    carryFlower.position.set(0, 1.0, 0.45);
    carryFlower.visible = false;
    // invisible hitbox so the whole bot can be clicked
    const botHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 1.9, 0.6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    botHitbox.position.y = 0.95;
    steve.add(sHead, sHair, sEyeL, sEyeR, sBody, sArmL, sArmR, sLegL, sLegR, carryLog, carryFlower, botHitbox);
    steve.position.set(6, 0, 5);
    steve.rotation.y = -2.4;
    scene.add(steve);
    interactives.push({ mesh: botHitbox, key: "__bot", label: "Cassie  —  click to chat" });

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

    /* ---------- bot brain ---------- */

    const BOT_SPEED = 3.6;
    // keep-out box around the house walls (blocks x -4..4, z -3..3), padded by the bot's width
    const HOUSE = { x0: -4.6, x1: 5.6, z0: -3.6, z1: 4.6 };
    const HOUSE_CORNERS = [
      { x: HOUSE.x0 - 0.4, z: HOUSE.z0 - 0.4 },
      { x: HOUSE.x1 + 0.4, z: HOUSE.z0 - 0.4 },
      { x: HOUSE.x1 + 0.4, z: HOUSE.z1 + 0.4 },
      { x: HOUSE.x0 - 0.4, z: HOUSE.z1 + 0.4 }
    ];
    const DOORSTEP = { x: 0.5, z: HOUSE.z1 + 0.4 };
    const inHouse = (p) => p.x > HOUSE.x0 && p.x < HOUSE.x1 && p.z > HOUSE.z0 && p.z < HOUSE.z1;
    const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

    function segmentClear(a, b) {
      const n = Math.ceil(dist2(a, b) * 3);
      for (let i = 1; i < n; i++) {
        const k = i / n;
        if (inHouse({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k })) return false;
      }
      return true;
    }

    // straight line if possible, otherwise around one or two corners of the house
    function planPath(from, to) {
      if (segmentClear(from, to)) return [to];
      let best = null;
      let bestLen = Infinity;
      const consider = (pts) => {
        let prev = from;
        let len = 0;
        for (const p of [...pts, to]) {
          if (!segmentClear(prev, p)) return;
          len += dist2(prev, p);
          prev = p;
        }
        if (len < bestLen) {
          bestLen = len;
          best = [...pts, to];
        }
      };
      HOUSE_CORNERS.forEach((c, i) => {
        consider([c]);
        consider([c, HOUSE_CORNERS[(i + 1) % 4]]);
        consider([c, HOUSE_CORNERS[(i + 3) % 4]]);
      });
      return best || [to];
    }

    const botPos = () => ({ x: steve.position.x, z: steve.position.z });
    const playerPos = () => ({ x: feet.x, z: feet.z });
    function nearPlayer() {
      const p = playerPos();
      if (inHouse(p)) return DOORSTEP;
      const b = botPos();
      // stand 1.4 blocks from you, on the bot's side if possible, never inside the walls
      const base = Math.atan2(b.z - p.z, b.x - p.x);
      for (let i = 0; i < 12; i++) {
        const a = base + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 6);
        const spot = { x: p.x + Math.cos(a) * 1.4, z: p.z + Math.sin(a) * 1.4 };
        if (!inHouse(spot)) return spot;
      }
      return DOORSTEP;
    }

    const bot = { steps: [], follow: false, walking: false, action: null, phase: 0, carrying: null };
    const timed = []; // scheduled block changes: { at, run }

    function say(text) {
      callbacksRef.current.onBotEvent?.({ type: "say", text });
    }
    function give(item, count) {
      callbacksRef.current.onBotEvent?.({ type: "give", item, count });
    }
    function faceToward(p, dt, rate = 8) {
      const target = Math.atan2(p.x - steve.position.x, p.z - steve.position.z);
      let diff = target - steve.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      steve.rotation.y += diff * Math.min(1, dt * rate);
    }

    // a step is { update(dt) -> true when finished }
    function walkTo(getTarget, stopDist = 0.25) {
      let path = null;
      let replan = 0;
      return {
        update(dt) {
          replan -= dt;
          if (!path || replan <= 0) {
            path = planPath(botPos(), getTarget());
            replan = 0.6;
          }
          const wp = path[0];
          const dx = wp.x - steve.position.x;
          const dz = wp.z - steve.position.z;
          const d = Math.hypot(dx, dz);
          const last = path.length === 1;
          if (d < (last ? stopDist : 0.3)) {
            path.shift();
            if (!path.length) return true;
            return false;
          }
          const stepLen = Math.min(d, BOT_SPEED * dt);
          steve.position.x += (dx / d) * stepLen;
          steve.position.z += (dz / d) * stepLen;
          faceToward(wp, dt, 12);
          bot.walking = true;
          return false;
        }
      };
    }
    function wait(seconds, action = null, faceTarget = null) {
      let t = 0;
      return {
        update(dt) {
          t += dt;
          bot.action = action;
          if (faceTarget) faceToward(faceTarget, dt);
          return t >= seconds;
        }
      };
    }
    function run(fn) {
      return { update: () => (fn(), true) };
    }

    const treeStanding = (tree) => tree.logs.some((l) => l.mesh.visible);
    const treeCenter = (tree) => ({ x: tree.x + 0.5, z: tree.z + 0.5 });
    function besideTree(tree) {
      const c = treeCenter(tree);
      const b = botPos();
      const d = dist2(c, b) || 1;
      return { x: c.x + ((b.x - c.x) / d) * 1.15, z: c.z + ((b.z - c.z) / d) * 1.15 };
    }
    function nearest(items, posOf) {
      const b = botPos();
      let best = null;
      let bestD = Infinity;
      for (const it of items) {
        const d = dist2(b, posOf(it));
        if (d < bestD) {
          bestD = d;
          best = it;
        }
      }
      return best;
    }

    function chopStep(tree, got) {
      let t = 0;
      return {
        update(dt) {
          bot.action = "chop";
          faceToward(treeCenter(tree), dt);
          t += dt;
          if (t < 0.6) return false;
          t = 0;
          const log = [...tree.logs].reverse().find((l) => l.mesh.visible);
          if (!log) return true;
          log.mesh.visible = false;
          solids.delete(log.cell);
          got.count++;
          if (!treeStanding(tree)) {
            // leaves decay a moment after the trunk is gone
            const now = clock.elapsedTime;
            for (const leaf of tree.leaves) {
              if (leaf.visible) timed.push({ at: now + 0.2 + Math.random() * 1.6, run: () => (leaf.visible = false) });
            }
            return true;
          }
          return false;
        }
      };
    }

    function deliver(item, getCount, line) {
      return [
        run(() => {
          bot.carrying = getCount() > 0 ? item : null;
        }),
        walkTo(nearPlayer, 0.3),
        wait(0.35, null, playerPos()),
        run(() => {
          const n = getCount();
          bot.carrying = null;
          if (n > 0) {
            give(item, n);
            say(line(n));
          }
        })
      ];
    }

    const botActions = {
      chop() {
        const tree = nearest(trees.filter(treeStanding), treeCenter);
        if (!tree) {
          say("I've chopped every tree! Ask me to plant one.");
          return;
        }
        const got = { count: 0 };
        say("On it! Heading to the nearest tree. 🪓");
        bot.steps = [
          walkTo(() => besideTree(tree), 0.1),
          chopStep(tree, got),
          ...deliver("log", () => got.count, (n) => `Here you go: ${n} log${n === 1 ? "" : "s"}!`)
        ];
      },
      plantTree() {
        const stump = nearest(trees.filter((t) => !t.logs.every((l) => l.mesh.visible)), treeCenter);
        if (!stump) {
          say("All the trees are already standing. 🌳");
          return;
        }
        say("Planting a sapling… watch it grow!");
        bot.steps = [
          walkTo(() => besideTree(stump), 0.1),
          wait(0.8, "plant", treeCenter(stump)),
          run(() => {
            const now = clock.elapsedTime;
            const c = treeCenter(stump);
            // nudge you out of the trunk if you're standing in it
            if (Math.abs(feet.x - c.x) < 0.9 && Math.abs(feet.z - c.z) < 0.9) feet.x = c.x + 1.3;
            stump.logs.forEach((log, i) => {
              timed.push({
                at: now + i * 0.25,
                run: () => {
                  log.mesh.visible = true;
                  solids.add(log.cell);
                }
              });
            });
            stump.leaves.forEach((leaf) => {
              timed.push({ at: now + 1 + Math.random() * 0.6, run: () => (leaf.visible = true) });
            });
          }),
          wait(1.2),
          run(() => say("Ta-da! A brand-new tree."))
        ];
      },
      flowers() {
        const first = nearest(flowers, (f) => f);
        if (!first) {
          say("There are no flowers left to pick. Ask me to plant some!");
          return;
        }
        // pick up to three flowers from the same patch
        const bunch = flowers
          .filter((f) => dist2(f, first) < 3)
          .sort((a, b) => dist2(a, first) - dist2(b, first))
          .slice(0, 3);
        const got = { count: 0 };
        say("Let me pick you a bouquet! 🌷");
        const steps = [];
        for (const f of bunch) {
          steps.push(
            walkTo(() => f, 0.6),
            wait(0.45, "plant", f),
            run(() => {
              if (flowers.includes(f)) {
                removeFlower(f);
                got.count++;
              }
            })
          );
        }
        bot.steps = [
          ...steps,
          ...deliver("flower", () => got.count, (n) => `For you! ${n} flower${n === 1 ? "" : "s"}. 💐`)
        ];
      },
      plantFlowers() {
        say("Let's make this place prettier. 🌼");
        bot.steps = [
          walkTo(nearPlayer, 0.3),
          wait(0.6, "plant", playerPos()),
          run(() => {
            const p = playerPos();
            const now = clock.elapsedTime;
            let planted = 0;
            for (let i = 0; i < 24 && planted < 7; i++) {
              const a = Math.random() * Math.PI * 2;
              const r = 1.2 + Math.random() * 1.8;
              const spot = { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r };
              if (inHouse(spot) || Math.abs(spot.x) > 38 || Math.abs(spot.z) > 38) continue;
              if (solids.has(`${Math.floor(spot.x)},0,${Math.floor(spot.z)}`)) continue;
              planted++;
              timed.push({ at: now + planted * 0.12, run: () => addFlower(spot.x, spot.z, true) });
            }
            say(planted ? "Planted some flowers around you!" : "Hmm, no room for flowers here. Try outside!");
          })
        ];
      },
      come() {
        say("Coming!");
        bot.steps = [walkTo(nearPlayer, 0.3), wait(0.3, null, playerPos())];
      },
      follow() {
        bot.follow = true;
        bot.steps = [];
        say("I'll follow you. Say \"stay\" when you want me to stop.");
      },
      stay() {
        bot.follow = false;
        bot.steps = [];
        bot.carrying = null;
        say("Okay, I'll wait right here.");
      },
      dance() {
        say("💃 Dance party!");
        bot.steps = [wait(2.6, "dance")];
      }
    };

    function botDo(name) {
      const fn = botActions[name];
      if (!fn) return;
      bot.steps = [];
      bot.carrying = null;
      if (name !== "follow" && name !== "stay") bot.follow = false;
      fn();
    }

    function updateBot(dt, t) {
      bot.walking = false;
      bot.action = null;

      for (let i = timed.length - 1; i >= 0; i--) {
        if (clock.elapsedTime >= timed[i].at) {
          timed[i].run();
          timed.splice(i, 1);
        }
      }
      for (const f of flowers) {
        if (!f.growing) continue;
        const sc = Math.min(1, f.group.scale.x + dt * 2.5);
        f.group.scale.setScalar(sc);
        if (sc >= 1) f.growing = false;
      }

      if (bot.steps.length) {
        if (bot.steps[0].update(dt)) bot.steps.shift();
      } else if (bot.follow) {
        const target = nearPlayer();
        if (dist2(botPos(), playerPos()) > 2.6) {
          bot.steps = [walkTo(() => nearPlayer(), 0.4)];
        } else {
          faceToward(target === DOORSTEP ? DOORSTEP : playerPos(), dt, 4);
        }
      } else if (dist2(botPos(), playerPos()) < 8) {
        faceToward(playerPos(), dt, 3); // idle: watch the player
      }

      // pose
      const swing = bot.walking ? Math.sin((bot.phase += dt * 11)) * 0.7 : 0;
      sLegL.rotation.x = swing;
      sLegR.rotation.x = -swing;
      sArmL.rotation.x = -swing;
      sArmR.rotation.x = swing;
      sArmL.rotation.z = 0;
      sArmR.rotation.z = 0;
      axe.visible = bot.action === "chop";
      steve.position.y = bot.walking ? Math.abs(Math.sin(bot.phase)) * 0.06 : Math.sin(t * 2) * 0.03;

      if (bot.action === "chop") {
        sArmR.rotation.x = -1.3 - Math.sin(t * 14) * 0.7;
      } else if (bot.action === "plant") {
        sArmR.rotation.x = -0.9 - Math.sin(t * 10) * 0.25;
        sArmL.rotation.x = -0.9 + Math.sin(t * 10) * 0.25;
      } else if (bot.action === "dance") {
        steve.rotation.y += dt * 7;
        steve.position.y = Math.abs(Math.sin(t * 8)) * 0.45;
        sArmL.rotation.z = -2.6 + Math.sin(t * 8) * 0.3;
        sArmR.rotation.z = 2.6 - Math.sin(t * 8) * 0.3;
      }

      carryLog.visible = bot.carrying === "log";
      carryFlower.visible = bot.carrying === "flower";
      if (bot.carrying) {
        sArmL.rotation.x = -1.2;
        sArmR.rotation.x = -1.2;
      }
    }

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
    if (worldApiRef) worldApiRef.current = { lock: requestLock, botDo };

    function onLockChange() {
      locked = document.pointerLockElement === canvas;
      // releasing the mouse (Esc) always brings back the home screen, chat open or not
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

    const isTyping = (e) => {
      const el = e.target;
      return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
    };

    function onKeyDown(e) {
      // keys typed into the chat box never move the player or trigger hotkeys
      if (isTyping(e) || pausedRef.current) return;
      keys[e.code] = true;
      if (e.code === "KeyT" || e.code === "Enter") {
        e.preventDefault();
        keys[e.code] = false;
        // stop walking when you start typing
        for (const k of Object.keys(keys)) keys[k] = false;
        callbacksRef.current.onOpenChat?.();
        return;
      }
      if (!locked) return;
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
      if (!locked || pausedRef.current) return;
      // clicking in the world while typing goes back to playing
      const active = document.activeElement;
      if (active && active.tagName === "INPUT") active.blur();
      if (!hovered) return;
      if (hovered.key === "__bot") {
        callbacksRef.current.onOpenChat?.();
      } else if (hovered.key === "__door") {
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
      updateBot(dt, t);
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
          label.textContent = hovered.key.startsWith("__") ? hovered.label : hovered.label + "  —  click to open";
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
            <span><b>T</b> talk to Cassie</span>
            <span><b>Esc</b> release mouse</span>
          </div>
          <p className="lock-hint">Walk into the house — the bookshelf, crafting table, chest, and painting hold my research, interests, contact info, and bio. Or use the hotbar below.</p>
          <a className="retro-link" href={withBasePath("/")} onClick={(e) => e.stopPropagation()}>
            <span className="retro-link-icon" aria-hidden="true">📄</span>
            Plain-text version →
          </a>
        </div>
      </div>
    </div>
  );
}
