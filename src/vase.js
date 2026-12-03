// The still poster and interactive view share this camera, lighting and geometry.
import {
  AmbientLight, BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry,
  DirectionalLight, HemisphereLight, LatheGeometry, Mesh,
  MeshStandardMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry,
  RepeatWrapping, Scene, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector2, Vector3, WebGLRenderer
} from 'three';

export function createVase(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new Scene();
  scene.background = new Color('#ddbc95');
  const camera = new OrthographicCamera(-1.8, 1.8, 1.8, -1.8, .1, 25);
  const material = (color, roughness = .9) => new MeshStandardMaterial({ color, roughness });
  function object(geometry, surface, x = 0, y = 0, z = 0) {
    const mesh = new Mesh(geometry, surface);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  const plaster = material('#dfc4a3');
  const floor = object(new PlaneGeometry(35, 35), plaster, 0, -.48);
  floor.rotation.x = -Math.PI / 2;
  const wall = object(new BoxGeometry(20, 10, .2), plaster, 0, 4, -1.85);
  wall.castShadow = false;
  // The round reveal breaks the studio wall into sunlit and shaded planes.
  const relief = object(new CylinderGeometry(2.55, 2.55, .22, 80), material('#efdbb9'), -.96, 2.75, -1.62);
  relief.rotation.x = Math.PI / 2;
  object(new CylinderGeometry(1.19, 1.19, .47, 80), material('#edcfac'), 0, -.235);

  // A small, repeatable slip texture gives the clay fine mineral speckles.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const context = tile.getContext('2d');
  const grains = context.createImageData(128, 128);
  let seed = 73;
  for (let i = 0; i < grains.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const grain = seed / 4294967296;
    const shade = grain < .025 ? 165 : 225 + grain * 30;
    grains.data.set([shade, shade, shade, 255], i);
  }
  context.putImageData(grains, 0, 0);
  const texture = new CanvasTexture(tile);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(3, 1.5);
  texture.colorSpace = SRGBColorSpace;
  const clay = material('#bc7557', .78);
  clay.map = texture;
  // Follow both sides of the lip so the mouth stays hollow as the camera moves.
  const profile = [[.03,0],[.39,0],[.49,.07],[.56,.26],[.65,.60],[.65,.79],
    [.57,1.00],[.38,1.20],[.27,1.32],[.27,1.52],[.30,1.59],[.29,1.62],
    [.235,1.62],[.219,1.56],[.21,1.36],[.015,1.28]];
  const curve = new CatmullRomCurve3(profile.map(([r, y]) => new Vector3(r, y, 0)));
  const shape = new LatheGeometry(curve.getPoints(90).map(p => new Vector2(p.x, p.y)), 192);
  const vertex = shape.attributes.position;
  for (let i = 0; i < vertex.count; i++) {
    const x = vertex.getX(i), y = vertex.getY(i), z = vertex.getZ(i);
    const depth = Math.min(1, Math.max(0, y * 9), Math.max(0, (1.36 - y) * 5));
    const flute = 1 + .036 * depth * Math.cos(32 * Math.atan2(x, z) - 1.65 * y);
    vertex.setXYZ(i, x * flute, y, z * flute);
  }
  shape.computeVertexNormals();
  object(shape, clay);
  function tube(points, radius, surface) {
    const path = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
    object(new TubeGeometry(path, 24, radius, 8, false), surface);
  }
  for (const side of [-1, 1]) {
    tube([[.26*side,1.43,0],[.56*side,1.45,0],[.75*side,1.26,0],
      [.73*side,1.01,0],[.59*side,.83,0]], .061, clay);
  }

  const wood = material('#635a36');
  const greens = ['#596340','#6f794e','#89915e'].map(tone => material(tone));
  const leafShape = new SphereGeometry(1, 10, 8);
  const blade = leafShape.attributes.position;
  for (let i = 0; i < blade.count; i++) {
    const t = blade.getY(i);
    blade.setX(i, blade.getX(i) * (1 - .75 * Math.abs(t)));
    blade.setZ(i, blade.getZ(i) + t * t * .7);
  }
  leafShape.computeVertexNormals();
  function sprig(points, count, lean) {
    tube(points, .011, wood);
    const stem = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
    for (let i = 0; i < count; i++) {
      const p = stem.getPoint(.24 + i * .72 / (count - 1));
      const side = i % 2 ? 1 : -1;
      const direction = new Vector3(side * .22 + lean, .20, Math.sin(i * 2) * .12);
      const length = direction.length();
      const center = p.clone().addScaledVector(direction, .5);
      const leaf = object(leafShape, greens[i % greens.length], center.x, center.y, center.z);
      leaf.scale.set(.055, length * .54, .022);
      leaf.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize());
    }
  }
  sprig([[.03,1.35,0],[.10,1.74,0],[.32,2.11,.04],[.66,2.59,.05]], 9, .04);
  sprig([[0,1.38,.04],[-.07,1.78,.06],[-.27,2.03,.09],[-.58,2.27,.05]], 7, -.05);
  scene.add(new HemisphereLight('#fff4dd', '#d0ad92', 1.55), new AmbientLight('#fff2dd', .3));
  const sun = new DirectionalLight('#fff5e8', 2.4);
  sun.position.set(-3.8, 5.5, 4);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left:-4, right:4, top:4, bottom:-4, near:.1, far:16 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = .008;
  scene.add(sun);

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(Math.round(width), Math.round(height), false);
    camera.left = -1.68 * width / height;
    camera.right = -camera.left;
    camera.top = 1.68;
    camera.bottom = -1.68;
    camera.updateProjectionMatrix();
  }
  function draw(x = 0, y = 0) {
    const angle = .21 + x * .19;
    camera.position.set(7 * Math.sin(angle), 2.55 + y * .33, 7 * Math.cos(angle));
    camera.lookAt(0, 1.19, 0);
    renderer.render(scene, camera);
  }
  resize();
  return { resize, draw };
}
