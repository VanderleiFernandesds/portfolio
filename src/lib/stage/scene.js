import * as THREE from 'three';
import { streakVertexShader, streakFragmentShader, shadowVertexShader, shadowFragmentShader } from './shaders.js';

// Medidas do laptop em unidades da cena (as malhas em macbook-air/model.json usam a mesma escala).
// Vêm do script de conversão do Laptop.glb: tampa fechada, com origem no pivô da dobradiça.
const LAPTOP = {
  width: 3.126,
  depth: 2.166,
  baseHeight: 0.11,
  lidHeight: 0.056,
  cornerRadius: 0.115,
};
const LID_DEPTH = 2.099;
const LID_PIVOT = new THREE.Vector3(0, 0.1155, -1.0998);
const LID_TOP = new THREE.Vector3(0, LAPTOP.lidHeight / 2, LID_DEPTH);
const HINGE = LID_PIVOT;
// A base do MacBook Air é em cunha (mais fina na frente): fechada, a tampa acompanha essa inclinação.
const LID_REST = 0.0217;
const ORBIT_TARGET = new THREE.Vector3(0, LAPTOP.baseHeight, -LAPTOP.depth / 2);

const HALF_FOV = THREE.MathUtils.degToRad(15.5);
const SCREEN_SIZE = { width: 1550, height: 1000 };
const STREAK_COUNT = 140;

const THEME_SETTINGS = {
  dark: { environment: 1.15, streaks: 1, shadow: 0.6 },
  light: { environment: 1.15, streaks: 0.9, shadow: 0.42 },
};

const clamp = (value, min = 0, max = 1) => Math.min(Math.max(value, min), max);
const lerp = (from, to, t) => from + (to - from) * t;
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const deg = THREE.MathUtils.degToRad;

/**
 * Monta a cena do laptop dentro de `container` e passa a dirigi-la pela rolagem de `section`.
 * Devolve null quando o navegador não oferece WebGL2.
 */
export function mountStage(container, { section, reducedMotion, onFrame }) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    depth: true,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  if (!context) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  canvas.setAttribute('aria-hidden', 'true');
  container.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 240);
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  const screen = createScreen(container, maxAnisotropy);
  const laptop = createLaptop(screen.texture, maxAnisotropy, () => (needsRender = true));
  const shadow = createShadow();
  const streaks = createStreaks();
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.7);
  keyLight.position.set(-3, 5, 3);
  const rimLight = new THREE.DirectionalLight(0x5c9dff, 0.9);
  rimLight.position.set(3, 2.5, -5);
  scene.add(laptop.group, shadow.mesh, streaks.mesh, keyLight, rimLight);

  let theme = THEME_SETTINGS.dark;
  let environment = null;

  function applyTheme() {
    const styles = getComputedStyle(container);
    const isLight = styles.getPropertyValue('--stage-day').trim() === '1';
    theme = isLight ? THEME_SETTINGS.light : THEME_SETTINGS.dark;
    shadow.material.uniforms.uOpacity.value = theme.shadow;

    environment?.dispose();
    const glow = readColor(styles, '--stage-glow', THREE.SRGBColorSpace);
    environment = createEnvironment(renderer, {
      ambient: new THREE.Color(0.46, 0.47, 0.47),
      key: new THREE.Color(1, 1, 1),
      fill: new THREE.Color(1, 1, 1).lerp(glow, 0.35),
    });
    scene.environment = environment;
    scene.environmentIntensity = theme.environment;
    laptop.setEnvironment(environment);

    // As cores das partículas entram cruas no shader, sem conversão de espaço de cor.
    const streakColor = readColor(styles, '--stage-streak', THREE.LinearSRGBColorSpace);
    streaks.setColors(
      readColor(styles, '--stage-core', THREE.LinearSRGBColorSpace),
      streakColor,
      isLight ? streakColor : new THREE.Color(1, 0.8, 0.62),
    );
    needsRender = true;
  }

  // Estado da animação
  let width = 1;
  let height = 1;
  let orbitDistance = 8;
  let screenAnchor = 0.765;
  let targetProgress = 0;
  let projectsScale = 1;
  let titleLimit = 0;
  let progress = 0;
  let openAmount = 0;
  let lastOpenAmount = 0;
  let openSpeed = 0;
  let lastTime = 0;
  let frameId = 0;
  let isVisible = false;
  let needsRender = true;
  let isReady = false;

  const projected = new THREE.Vector3();
  const probe = new THREE.Vector3();

  function resize() {
    width = Math.max(container.clientWidth, 1);
    height = Math.max(container.clientHeight, 1);
    // Limita o total de pixels renderizados (~6 MP) em telas grandes com DPR alto.
    const pixelRatio = clamp(Math.sqrt(6e6 / (width * height)), 1, Math.min(window.devicePixelRatio || 1, 2));
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    streaks.resize(width * pixelRatio, height * pixelRatio, pixelRatio);

    // Enquadra o laptop: ocupa até 90% da largura no mobile e ~44% no desktop.
    const widthShare = lerp(0.9, 0.437, clamp((width - 480) / 800));
    const lidRatio = LID_DEPTH / LAPTOP.width;
    const fit = Math.min(widthShare, (0.53 * height) / (lidRatio * width));
    orbitDistance = LAPTOP.width / (2 * fit * Math.tan(HALF_FOV) * camera.aspect);
    screenAnchor = 0.51 + (0.5 * fit * width * lidRatio) / height;

    // Na fase de projetos (desktop) o laptop encolhe o necessário para não passar por baixo do
    // título nem invadir a coluna do texto.
    const title = document.getElementById('projetos-titulo');
    const titleBottom = title ? title.offsetTop + title.offsetHeight : 0;
    const lidHeight = fit * width * lidRatio;
    const room = screenAnchor * height - (titleBottom + 24);
    projectsScale = width > 900 ? clamp(Math.min(room / lidHeight, 0.43 / fit), 0.6, 1) : 1;
    // No celular, o topo da tampa não passa desta linha (logo abaixo do título da seção).
    titleLimit = width <= 640 ? titleBottom + 14 : 0;
    needsRender = true;
  }

  function toScreen(point, target) {
    target.copy(point).project(camera);
    target.x = (0.5 * target.x + 0.5) * width;
    target.y = (0.5 - 0.5 * target.y) * height;
    return target;
  }

  function readScroll() {
    const rect = section.getBoundingClientRect();
    const range = Math.max(section.offsetHeight - height, 1);
    targetProgress = clamp(-rect.top, 0, range) / range;
  }

  // Salto pelo menu (lib/scroll.js): assume o novo ponto na hora, sem suavizar.
  function snap() {
    readScroll();
    progress = targetProgress;
    needsRender = true;
  }

  function frame(time) {
    frameId = requestAnimationFrame(frame);
    const delta = Math.min(time - lastTime, 50);
    lastTime = time;

    readScroll();
    if (reducedMotion) {
      if (progress !== targetProgress) {
        progress = targetProgress;
        needsRender = true;
      }
    } else if (Math.abs(targetProgress - progress) > 1.5e-4) {
      progress += (targetProgress - progress) * (1 - Math.exp(-delta / 80));
      needsRender = true;
    } else if (progress !== targetProgress) {
      progress = targetProgress;
      needsRender = true;
    }

    // Velocidade de abertura da tampa acelera as partículas.
    const speed = clamp((Math.abs(openAmount - lastOpenAmount) / Math.max(delta, 1)) * 900);
    lastOpenAmount = openAmount;
    openSpeed += (speed - openSpeed) * (1 - Math.exp(-delta / 260));

    const uniforms = streaks.material.uniforms;
    const rush = smoothstep(0.24, 0.96, openAmount);
    const streakVisibility = smoothstep(0.16, 0.78, openAmount);
    if (streakVisibility > 0.001 && !reducedMotion) {
      uniforms.uTravel.value += (lerp(0.7, 6, rush * rush) + 9 * openSpeed) * delta * 0.001;
      uniforms.uTime.value += 0.001 * delta;
      uniforms.uLength.value = 2.3 * lerp(0.1, 1, rush) + 1.4 * openSpeed;
      needsRender = true;
    }
    uniforms.uOpacity.value = streakVisibility * theme.streaks;

    if (!needsRender) return;
    needsRender = false;
    render();
  }

  function render() {
    const p = progress;
    // Linha do tempo: abre a tampa (0–27%), gira para mostrar os adesivos (25–34%),
    // volta de frente para os projetos (41–52%) e fecha no contato (76–90%).
    openAmount = smoothstep(0, 0.272, p) * (1 - smoothstep(0.76, 0.9, p));
    const turned = smoothstep(0.24, 0.344, p) * (1 - smoothstep(0.408, 0.516, p));

    laptop.group.rotation.set(0, Math.PI * smoothstep(0.248, 0.344, p) + Math.PI * smoothstep(0.408, 0.516, p), 0);
    laptop.setLidAngle(deg(lerp(0, 93, openAmount)));

    // No mobile, durante os projetos, o laptop sobe para abrir espaço para a descrição abaixo;
    // em telas baixas ele também diminui para caber entre o título e o texto.
    const projectsPhase = width <= 900 ? smoothstep(0.44, 0.52, p) * (1 - smoothstep(0.74, 0.8, p)) : 0;
    const shortScreen = clamp((820 - height) / 180);
    const projectsLift = 0.15 * projectsPhase;
    const elevation = deg(lerp(4.3, 17.5, openAmount));
    const shrink = lerp(1, 1 / projectsScale, smoothstep(0.44, 0.52, p) * (1 - smoothstep(0.74, 0.8, p)));
    const distance =
      orbitDistance * lerp(1.25, 1, openAmount) * (1 + 0.1 * turned) * (1 + (width <= 640 ? 0.95 : 0.6) * shortScreen * projectsPhase) * shrink;
    const anchor = lerp(lerp(0.935, screenAnchor, openAmount), 0.5, turned) - projectsLift;
    camera.position.set(
      0,
      ORBIT_TARGET.y + Math.sin(elevation) * distance,
      ORBIT_TARGET.z + Math.cos(elevation) * distance,
    );
    camera.near = Math.max(0.1, 0.0125 * distance);
    camera.updateProjectionMatrix();
    const tilt = Math.atan((anchor - 0.5) * 2 * Math.tan(HALF_FOV));
    camera.rotation.set(tilt - elevation, 0, 0);
    camera.updateMatrixWorld();

    // Celular: nas seções com título no alto (stack e projetos), desce o laptop o quanto
    // ele estiver invadindo o título.
    const titlePhase = smoothstep(0.24, 0.31, p) * (1 - smoothstep(0.76, 0.82, p));
    if (titleLimit && titlePhase > 0) {
      const top = toScreen(laptop.lid.localToWorld(probe.copy(LID_TOP)), projected).y;
      const push = Math.max(titleLimit - top, 0) * titlePhase;
      if (push > 0) {
        const lowered = Math.atan((anchor + push / height - 0.5) * 2 * Math.tan(HALF_FOV));
        camera.rotation.set(lowered - elevation, 0, 0);
        camera.updateMatrixWorld();
      }
    }

    // Posições projetadas que o CSS usa para alinhar elementos HTML à tampa.
    const lidTop = toScreen(laptop.lid.localToWorld(probe.copy(LID_TOP)), projected).clone();
    const lidEdge = toScreen(laptop.lid.localToWorld(probe.set(LAPTOP.width / 2, LID_TOP.y, LID_TOP.z)), projected).x;
    const lidWidth = 2 * Math.abs(lidEdge - lidTop.x);
    const hingeY = toScreen(laptop.group.localToWorld(probe.copy(HINGE)), projected).y;
    const deckY = (share) =>
      toScreen(laptop.group.localToWorld(probe.set(0, LAPTOP.baseHeight, LAPTOP.depth * (share - 0.5))), projected).y;
    const fadeFrom = deckY(0.3);
    const fadeTo = Math.max(deckY(0.72), fadeFrom + 1);
    const fade = smoothstep(0.18, 0.62, openAmount) * (1 - smoothstep(0.232, 0.28, p) * (1 - smoothstep(0.444, 0.516, p)));

    onFrame({
      progress: p,
      lidX: lidTop.x,
      lidY: lidTop.y,
      lidWidth,
      fadeFrom,
      fadeSpan: fadeTo - fadeFrom,
      fade,
    });

    // As partículas fogem do centro da tela do laptop.
    const originX = lidTop.x;
    const originY = lerp(hingeY, lidTop.y, 0.5);
    const tan = Math.tan(HALF_FOV);
    streaks.material.uniforms.uAxis.value.set(
      ((originX / width) * 2 - 1) * tan * camera.aspect,
      (1 - (originY / height) * 2) * tan,
    );

    renderer.render(scene, camera);
    if (!isReady) {
      isReady = true;
      canvas.classList.add('is-ready');
      section.dataset.scene = 'ready';
    }
  }

  function updateLoop() {
    if (isVisible && !document.hidden) {
      if (!frameId) {
        lastTime = performance.now();
        frameId = requestAnimationFrame(frame);
      }
    } else {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }

  let resizeFrame = 0;
  const resizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resize);
  });
  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry?.isIntersecting ?? false;
      updateLoop();
    },
    { rootMargin: '120px' },
  );
  const themeObserver = new MutationObserver(applyTheme);

  resize();
  applyTheme();
  resizeObserver.observe(container);
  visibilityObserver.observe(section);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', updateLoop);
  window.addEventListener('stage:jump', snap);

  return {
    screen: {
      canvas: screen.canvas,
      refresh() {
        screen.texture.needsUpdate = true;
        needsRender = true;
      },
    },
    getProgress: () => progress,
    // Desmonta a cena (o React chama ao desmontar o componente, inclusive no Strict Mode).
    dispose() {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeFrame);
      window.removeEventListener('stage:jump', snap);
      frameId = 0;
      isVisible = false;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', updateLoop);
      environment?.dispose();
      screen.texture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

/** Canvas 2D usado como textura emissiva da tela do laptop. */
function createScreen(container, maxAnisotropy) {
  const canvas = document.createElement('canvas');
  const scale = container.clientWidth < 640 ? 1 : 1.4;
  canvas.width = Math.round(SCREEN_SIZE.width * scale);
  canvas.height = Math.round(SCREEN_SIZE.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  return { canvas, texture };
}

/** Laptop carregado de macbook-air/model.json: base fixa e tampa articulada no pivô da dobradiça. */
function createLaptop(screenTexture, maxAnisotropy, onLoad) {
  const group = new THREE.Group();
  const lid = new THREE.Group();
  lid.position.copy(LID_PIVOT);
  group.add(lid);

  // Texturas PBR exportadas em glTF: UV sem inversão vertical; ORM = oclusão (R), rugosidade (G), metal (B).
  const loadTexture = (url, colorSpace = THREE.NoColorSpace) => {
    const texture = new THREE.TextureLoader().load(url, onLoad);
    texture.flipY = false;
    texture.colorSpace = colorSpace;
    texture.anisotropy = maxAnisotropy;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    return texture;
  };
  const orm = loadTexture('/assets/3d/macbook-air/orm.png');

  const materials = {
    pbr: new THREE.MeshStandardMaterial({
      map: loadTexture('/assets/3d/macbook-air/base-color.jpg', THREE.SRGBColorSpace),
      normalMap: loadTexture('/assets/3d/macbook-air/normal.jpg'),
      aoMap: orm,
      roughnessMap: orm,
      metalnessMap: orm,
      roughness: 0.9,
      metalness: 1,
      // Alumínio cinza-espacial: reflete o estúdio o bastante para as quinas pegarem luz.
      envMapIntensity: 0.55,
    }),
    screen: new THREE.MeshStandardMaterial({
      color: 0x000000,
      metalness: 0,
      // Vidro polido sobre o painel: reflete de leve o estúdio.
      roughness: 0.08,
      emissive: 0xffffff,
      emissiveMap: screenTexture,
      emissiveIntensity: 1,
      envMapIntensity: 0.22,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -16,
    }),
  };

  // As luzes diretas não deixam um ponto no vidro; só o estúdio e o reflexo diagonal aparecem.
  materials.screen.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      '#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.0);',
    );
  };

  // Reflexo diagonal no vidro da tela.
  const glare = new THREE.MeshBasicMaterial({
    map: createGlareTexture(),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -6,
    polygonOffsetUnits: -24,
  });

  // Luz que a tela joga sobre o teclado; a força acompanha a abertura da tampa.
  const screenLight = new THREE.PointLight(0xaecbff, 0, 3.2, 2);
  // Logo à frente da tela (o lado dela é o -y da tampa).
  screenLight.position.set(0, -0.35, LID_DEPTH * 0.45);
  lid.add(screenLight);

  fetch('/assets/3d/macbook-air/model.json')
    .then((response) => {
      if (!response.ok) throw new Error(`model.json: HTTP ${response.status}`);
      return response.json();
    })
    .then((model) => {
      for (const part of model.groups) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(decodeFloats(part.p), 3));
        geometry.setAttribute('normal', new THREE.BufferAttribute(decodeFloats(part.n), 3));
        geometry.setAttribute('uv', new THREE.BufferAttribute(decodeFloats(part.uv), 2));
        if (part.i) geometry.setIndex(new THREE.BufferAttribute(decodeBytes(part.i, Uint32Array), 1));
        const parent = part.part === 'lid' ? lid : group;
        parent.add(new THREE.Mesh(geometry, materials[part.mat]));
        if (part.mat === 'screen') parent.add(new THREE.Mesh(geometry, glare));
      }
      onLoad();
    })
    .catch((error) => console.error('Falha ao carregar o modelo do laptop.', error));

  lid.add(createLidFinish(maxAnisotropy), createStickers(maxAnisotropy, onLoad));

  return {
    group,
    lid,
    // Mapa próprio no material: assim envMapIntensity vale só para o laptop.
    setEnvironment(texture) {
      materials.pbr.envMap = texture;
      materials.pbr.needsUpdate = true;
      materials.screen.envMap = texture;
      materials.screen.needsUpdate = true;
    },
    setLidAngle(angle) {
      lid.rotation.x = LID_REST - angle;
      screenLight.intensity = 1.6 * smoothstep(0.35, 1.4, angle);
      group.updateMatrixWorld(true);
    },
  };
}

function createGlareTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, 'rgb(255 255 255 / 0.11)');
  gradient.addColorStop(0.36, 'rgb(255 255 255 / 0.04)');
  gradient.addColorStop(0.365, 'rgb(255 255 255 / 0)');
  gradient.addColorStop(1, 'rgb(255 255 255 / 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Adesivos das tecnologias colados na parte de trás da tampa: vinil brilhante com sombra. */
function createStickers(maxAnisotropy, onLoad) {
  const canvas = document.createElement('canvas');
  canvas.width = 2400;
  canvas.height = 1560;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  const image = new Image();
  image.onload = () => {
    // Apaga três riscos soltos que vieram na imagem dos adesivos.
    const clean = document.createElement('canvas');
    clean.width = canvas.width;
    clean.height = canvas.height;
    const cleaner = clean.getContext('2d');
    cleaner.drawImage(image, 0, 0, canvas.width, canvas.height);
    cleaner.clearRect(2046, 205, 24, 105);
    cleaner.clearRect(1158, 1132, 44, 16);
    cleaner.clearRect(1538, 1154, 28, 16);

    const context = canvas.getContext('2d');
    context.shadowColor = 'rgb(0 0 0 / 0.75)';
    context.shadowBlur = 16;
    context.shadowOffsetY = 11;
    context.drawImage(clean, 0, 0);
    texture.needsUpdate = true;
    onLoad();
  };
  image.src = '/assets/img/adesivos.webp';

  const material = new THREE.MeshPhysicalMaterial({
    map: texture,
    transparent: true,
    roughness: 0.75,
    metalness: 0,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    // Pouco reflexo: com a tampa fechada a vista é rasante e o vinil ficaria branco.
    specularIntensity: 0.15,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    depthWrite: false,
  });
  const width = 2.85;
  const height = (width * canvas.height) / canvas.width;
  return onLidBack(new THREE.Mesh(new THREE.PlaneGeometry(width, height), material), 0.0585);
}

/** Acabamento da tampa: riscos finos do alumínio escovado e uma faixa de luz na diagonal. */
function createLidFinish(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 1500;
  canvas.height = 1000;
  const context = canvas.getContext('2d');
  const { width, height } = canvas;

  // Recorte com os cantos arredondados da tampa.
  context.beginPath();
  context.roundRect(6, 6, width - 12, height - 12, (LAPTOP.cornerRadius / LAPTOP.width) * width);
  context.clip();

  const sheen = context.createLinearGradient(0, 0, width, height);
  sheen.addColorStop(0, 'rgb(150 185 255 / 0.2)');
  sheen.addColorStop(0.3, 'rgb(255 255 255 / 0.03)');
  sheen.addColorStop(0.47, 'rgb(255 255 255 / 0.13)');
  sheen.addColorStop(0.62, 'rgb(255 255 255 / 0.01)');
  sheen.addColorStop(1, 'rgb(90 140 255 / 0.1)');
  context.fillStyle = sheen;
  context.fillRect(0, 0, width, height);

  // Sorteio determinístico para os riscos serem sempre os mesmos.
  const noise = (n) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
  for (let y = 0; y < height; y += 2) {
    context.fillStyle = `rgb(255 255 255 / ${noise(y) * 0.035})`;
    context.fillRect(0, y, width, 1);
  }

  // Quina de cima pegando luz.
  context.fillStyle = 'rgb(190 215 255 / 0.45)';
  context.fillRect(0, 6, width, 3);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  return onLidBack(new THREE.Mesh(new THREE.PlaneGeometry(LAPTOP.width, LID_DEPTH), material), 0.0575);
}

/** Deita um plano sobre as costas da tampa, com o topo da textura para cima quando ela está aberta. */
function onLidBack(mesh, y) {
  mesh.rotation.set(-Math.PI / 2, 0, Math.PI);
  mesh.position.set(0, y, LID_DEPTH / 2);
  return mesh;
}

/** Sombra suave sob o laptop, visível só no tema claro. */
function createShadow() {
  const geometry = new THREE.PlaneGeometry(LAPTOP.width + 2.2, LAPTOP.depth + 2.2);
  // O shader lê position.xz, então a rotação precisa estar na geometria.
  geometry.rotateX(-Math.PI / 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: shadowVertexShader,
    fragmentShader: shadowFragmentShader,
    uniforms: {
      uOpacity: { value: 0 },
      uSpread: { value: 0.85 },
      uRadius: { value: LAPTOP.cornerRadius },
      uHalf: { value: new THREE.Vector2(LAPTOP.width / 2, LAPTOP.depth / 2) },
    },
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = 5e-4;
  mesh.renderOrder = -1;
  return { mesh, material };
}

/** Partículas em "dobra espacial" que saem da tela quando a tampa abre. */
function createStreaks() {
  // Gerador determinístico para o campo de partículas ser sempre o mesmo.
  let seed = 71;
  const random = () => {
    seed = (1664525 * seed + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const seeds = new Float32Array(STREAK_COUNT * 4);
  for (let i = 0; i < STREAK_COUNT; i += 1) {
    let x = 0;
    let y = 0;
    // Evita a área central, onde fica o laptop.
    for (let attempt = 0; attempt < 24; attempt += 1) {
      x = (2 * random() - 1) * 9;
      y = (2 * random() - 1) * 5.4;
      if (Math.abs(x) > 1.8 || y > 1.25) break;
    }
    seeds.set([x, y, random(), random()], i * 4);
  }

  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  geometry.instanceCount = STREAK_COUNT;

  const material = new THREE.ShaderMaterial({
    vertexShader: streakVertexShader,
    fragmentShader: streakFragmentShader,
    uniforms: {
      uTravel: { value: 0 },
      uLength: { value: 0 },
      uSize: { value: 4.4 },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uAxis: { value: new THREE.Vector2() },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uCore: { value: new THREE.Color(1, 1, 1) },
      uTint: { value: new THREE.Color(0.4, 0.9, 0.7) },
      uWarm: { value: new THREE.Color(1, 0.8, 0.62) },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    premultipliedAlpha: true,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;

  return {
    mesh,
    material,
    resize(pixelWidth, pixelHeight, pixelRatio) {
      material.uniforms.uResolution.value.set(pixelWidth, pixelHeight);
      const sizeScale = clamp(pixelWidth / pixelRatio / 1500, 0.62, 1.25);
      material.uniforms.uSize.value = 4.4 * pixelRatio * sizeScale;
    },
    setColors(core, tint, warm) {
      material.uniforms.uCore.value.copy(core);
      material.uniforms.uTint.value.copy(tint);
      material.uniforms.uWarm.value.copy(warm);
    },
  };
}

/** Mapa de ambiente gerado a partir de um "estúdio" simples com painéis de luz. */
function createEnvironment(renderer, { ambient, key, fill }) {
  const studio = new THREE.Scene();
  const disposables = [];

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(60, 32, 16),
    new THREE.MeshBasicMaterial({ color: ambient, side: THREE.BackSide }),
  );
  studio.add(dome);
  disposables.push(dome.geometry, dome.material);

  const panels = [
    { position: [0, 34, -8], size: [70, 46], color: key, power: 1.5 },
    { position: [0, 16, -44], size: [90, 30], color: fill, power: 2.4 },
    { position: [-42, 8, 6], size: [26, 34], color: key, power: 0.9 },
    { position: [42, 8, 6], size: [26, 34], color: key, power: 0.9 },
    { position: [0, 10, 46], size: [60, 20], color: key, power: 0.35 },
  ];
  for (const { position, size, color, power } of panels) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(power), toneMapped: false }),
    );
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
    disposables.push(panel.geometry, panel.material);
  }

  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(studio, 0.05).texture;
  generator.dispose();
  disposables.forEach((item) => item.dispose());
  return texture;
}

function readColor(styles, property, colorSpace) {
  const value = styles.getPropertyValue(property).trim() || '#000';
  return new THREE.Color().setStyle(value, colorSpace);
}

function decodeBytes(base64, ArrayType) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new ArrayType(bytes.buffer);
}

const decodeFloats = (base64) => decodeBytes(base64, Float32Array);
