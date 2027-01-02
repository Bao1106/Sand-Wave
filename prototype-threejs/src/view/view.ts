// Vẽ mọi thứ mà sim tính ra. View chỉ đọc sim, không bao giờ sửa sim.
import * as THREE from 'three';
import { BUCKET, ISLE, X0, X1, Z0, Z1, MAP, SEAWEED_Z } from '../rules/terrain.ts';
import { WC, WX, WZ, WZ1 } from '../rules/water.ts';
import { CrabModel, COLORS } from './crab-model.ts';
import { T } from '../tuning.ts';
import { rng, World } from '../rules/world.ts';
import type { Baby, Body, Crab, GameEvent, Hole } from '../rules/body.ts';

const MAXB = 80, MAXP = 260;
const V = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), C = new THREE.Color();
interface Bit { l: number; L: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; s: number; c: number }
// Viền sáng quanh món sắp nhặt: vẽ mặt sau của chính món đó, nở ra một chút, dày đều trên màn hình.
const rimMat = (c: number) => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { c: { value: new THREE.Color(c) } },
  vertexShader: 'void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz-=normalize(normalMatrix*normal)*p.z*.006;gl_Position=projectionMatrix*p;}',
  fragmentShader: `uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` });
const phong = (c: number, o: THREE.MeshPhongMaterialParameters = {}) => new THREE.MeshPhongMaterial({ color: c, shininess: 20, specular: 0x222222, ...o });

export class View {
  r: THREE.WebGLRenderer; w: World; scene: THREE.Scene; cam: THREE.PerspectiveCamera; sun: THREE.DirectionalLight; focus: THREE.Vector3;
  low = false; time = 0; shake = 0; yaw = 0; pitch = 0; zoom = 1; dist = 9; private lx = 0; private lz = 0; private lift = 0; private low2 = 0; private decor: [THREE.Object3D, number][] = []; private duck = 0; private pail: THREE.Material[] = []; private clear = 1; private high = 0; private jets = new Map<Hole, THREE.Mesh>(); private spare: THREE.Mesh[] = []; private spot!: THREE.Mesh;
  crabs: CrabModel[]; babies: CrabModel[]; skyMesh!: THREE.Mesh; clouds!: THREE.Group; marksTex!: THREE.DataTexture; private seaGeo!: THREE.BufferGeometry; private ver = 0; private dug: { x: number; z: number }[] = []; private toys = new Map<Body, THREE.Object3D>(); private raftMesh!: THREE.Object3D; private ghost!: THREE.Mesh; private rims: THREE.Mesh[] = []; groundMesh!: THREE.Mesh; seaU!: Record<string, THREE.IUniform>; bm!: THREE.InstancedMesh; pm!: THREE.InstancedMesh; ps: Bit[] = []; pi = 0;
  constructor(renderer: THREE.WebGLRenderer, world: World, low = false) {
    this.r = renderer; this.w = world; this.low = low;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    const sc = this.scene = new THREE.Scene(); sc.fog = new THREE.Fog(0xbfe6ee, 45, 150);
    this.cam = new THREE.PerspectiveCamera(42, 1.6, 0.1, 400);
    this.focus = new THREE.Vector3(-7, 5, 11);
    sc.add(new THREE.HemisphereLight(0xd9f3ff, 0xf0c98c, 1.75));
    const sun = this.sun = new THREE.DirectionalLight(0xffedc8, 2.3); sun.castShadow = true;
    sun.shadow.mapSize.setScalar(low ? 1024 : 2048); const s = sun.shadow.camera; s.left = s.bottom = -15; s.right = s.top = 15; s.near = 1; s.far = 60; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    sc.add(sun, sun.target);
    this.sky(); this.ground(); this.sea(); this.props(); this.ballMesh(); this.dust();
    this.crabs = []; this.babies = world.babies.map((b, i) => { const m = new CrabModel(COLORS[2 + i % 3]); m.root.scale.setScalar(b.size); sc.add(m.root); return m; });
  }
  height(x: number, z: number) { return this.w.terrain.height(x, z); }
  resize(w: number, h: number, dpr = 1) { this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 58 : 42; this.cam.updateProjectionMatrix(); }

  sky() {
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;void main(){float h=normalize(p).y;vec3 a=vec3(.76,.93,.94),b=vec3(.40,.76,.93);vec3 c=mix(a,b,smoothstep(0.,.42,h));
        vec3 s=normalize(vec3(.42,.34,-.84));float d=dot(normalize(p),s);c=mix(c,vec3(1.,.93,.66),smoothstep(.985,.9875,d));c+=vec3(.22,.16,.05)*smoothstep(.86,1.,d);gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }` });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), m); this.scene.add(this.skyMesh);
    const g = new THREE.SphereGeometry(1, 14, 10), cm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.93 });
    this.clouds = new THREE.Group(); const R = rng(3);
    for (let i = 0; i < 9; i++) { const c = new THREE.Group(); for (let j = 0; j < 4; j++) { const o = new THREE.Mesh(g, cm); o.position.set(j * 6 - 9 + R() * 2, R() * 3, 0); o.scale.set(6 + R() * 3, 3 + R() * 3, 3); c.add(o); } c.position.set(-170 + i * 42, 32 + R() * 36, -170 - R() * 40); this.clouds.add(c); }
    this.scene.add(this.clouds);
  }

  ground() {
    const tex = this.marksTex = new THREE.DataTexture(this.w.marks.data, MAP, MAP, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    mat.onBeforeCompile = (s) => {
      s.uniforms.marks = { value: tex }; 
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 wp; uniform sampler2D marks;
        float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
        float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
        vec2 muv(vec2 p){return (p-vec2(${X0}.,${Z0}.))/vec2(${X1 - X0}.,${Z1 - Z0}.);}`)
        .replace('#include <color_fragment>', `
        vec2 q=muv(wp.xz); vec4 mk=texture2D(marks,clamp(q,.002,.998)); if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) mk.r=0.;
        float wet=smoothstep(.15,.75,mk.g);
        vec3 dry=mix(vec3(.93,.76,.50),vec3(.98,.86,.63),ns(wp.xz*.35)*.7+ns(wp.xz*2.1)*.3);
        dry+=.04*sin(wp.z*2.6+wp.x*.7+3.*ns(wp.xz*.4));
        vec2 cg=floor(wp.xz*5.),cf=fract(wp.xz*5.)-.5; vec2 jo=vec2(hs(cg),hs(cg+7.3))-.5; float sp=smoothstep(.13,.09,length(cf-jo*.6))*step(.72,hs(cg+3.1)); dry*=1.-.15*sp; dry*=.985+.03*hs(floor(wp.xz*60.));
        vec3 wc=mix(vec3(.72,.54,.35),vec3(.78,.61,.41),ns(wp.xz*.7));
        diffuseColor.rgb=mix(dry,wc,wet); diffuseColor.rgb*=1.-.26*mk.r; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.20,.13),mk.b*.88);`)
        .replace('#include <normal_fragment_maps>', `
        { vec2 e=vec2(1./${MAP}.,0.); float a=texture2D(marks,q+e.xy).r-texture2D(marks,q-e.xy).r, b=texture2D(marks,q+e.yx).r-texture2D(marks,q-e.yx).r;
          vec3 bump=vec3(a,0.,b)*1.15; normal=normalize(normal+(viewMatrix*vec4(bump,0.)).xyz); }`);
    };
    // Lưới dày ở giữa, thưa dần ra xa.
    const n = 240, g = new THREE.PlaneGeometry(1, 1, n, 324), p = g.attributes.position;
    const sp = (u: number, lo: number, hi: number) => { const a = Math.abs(u) * 2, s = Math.sign(u); return a < 0.86 ? (lo + hi) / 2 + s * a / 0.86 * (hi - lo) / 2 : (lo + hi) / 2 + s * ((hi - lo) / 2 + ((a - 0.86) / 0.14) ** 2 * 60); };
    for (let i = 0; i < p.count; i++) { const x = sp(p.getX(i), X0, X1), z = sp(-p.getY(i), Z0, Z1); p.setXYZ(i, x, this.far(x, z), z); }
    g.computeVertexNormals(); const m = this.groundMesh = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m);
  }
  far(x: number, z: number) { // ngoài khu chơi thì thoải dần, không dựng đứng như bên trong
    const cx = Math.min(X1, Math.max(X0, x)), cz = Math.min(Z1, Math.max(Z0, z)), o = Math.hypot(x - cx, z - cz), h = this.height(cx, cz);
    if (o <= 0) return h; const ix = cx - (x - cx) / o * 0.8, iz = cz - (z - cz) / o * 0.8, s = (h - this.height(ix, iz)) / 0.8;   // nối tiếp độ dốc ở mép rồi thoải dần, không gãy góc
    return h + s * 2.6 * (1 - Math.exp(-o / 2.6)) + (z < -6 ? -o * 0.12 : Math.sin(o * 0.12) * 0.8);
  }

  // Đào hố xong thì chỉ sửa các đỉnh quanh hố.
  private reshape() {
    const t = this.w.terrain; this.ver = t.version; const near = [...this.dug, ...this.w.holes]; this.dug = this.w.holes.map((o) => ({ x: o.x, z: o.z }));
    const p = this.groundMesh.geometry.attributes.position, n = this.groundMesh.geometry.attributes.normal;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (x < X0 || x > X1 || z < Z0 || z > Z1) continue; if (!near.some((o) => Math.abs(o.x - x) < 1.7 && Math.abs(o.z - z) < 1.7)) continue; p.setY(i, t.height(x, z)); t.normal(x, z, V); n.setXYZ(i, V.x, V.y, V.z); }
    p.needsUpdate = n.needsUpdate = true;
    for (const [o, y] of this.decor) { o.position.y = t.height(o.position.x, o.position.z) + y; o.visible = !this.w.holes.some((q) => Math.hypot(q.x - o.position.x, q.z - o.position.z) < 0.9); }   // vỏ sò, sao biển không lơ lửng trên miệng hang
  }

  sea() {
    const U = this.seaU = { t: { value: 0 }, lv: { value: 0 } };
    const mk = (far: boolean) => new THREE.ShaderMaterial({ transparent: true, uniforms: U, depthWrite: !far,
      vertexShader: `attribute float bed,foam; attribute vec2 grad; uniform float t,lv; varying float d,fo,vz; varying vec3 p; varying vec2 gr;
        void main(){vec3 q=position; ${far ? 'q.y=lv;' : ''} float rp=.05*sin(t*1.1+.25*q.x+.5*q.z)+.03*sin(t*1.9-.4*q.x); d=q.y-bed; q.y+=rp*clamp(d,0.,1.); d=q.y-bed; p=q; fo=foam; gr=grad; vec4 v=viewMatrix*vec4(q,1.); vz=-v.z; gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform float t,lv; varying float d,fo,vz; varying vec3 p; varying vec2 gr;
        float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
        float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
        void main(){ if(d<0.) discard; ${far ? `if(abs(p.x)<${X1 - WC / 2}&&p.z>${Z0 + WC}&&p.z<${WZ1}.) discard;` : ''}
          vec3 c=mix(vec3(.55,.90,.86),vec3(.16,.68,.74),smoothstep(0.,1.6,d)); c=mix(c,vec3(.10,.55,.68),smoothstep(1.6,4.5,d));
          float sl=clamp(dot(gr,vec2(.35,.9)),-1.,1.); c*=1.-.45*max(0.,sl);
          float n=ns(p.xz*.55+vec2(t*.25,-t*.35)); float l=smoothstep(.02,.0,abs(n-.5)-.012)*smoothstep(80.,20.,vz); c+=l*.16;
          // Sóng ngoài nước sâu: mặt trước sẫm, mép trên trong và sáng, bọt chỉ ở ngọn. Bọt phủ kín thì nhìn từ bờ con sóng thành một mảng phẳng.
          float deep=smoothstep(.6,1.3,d), up=p.y-lv, face=deep*smoothstep(.06,.3,-sl-.12*n), lip=smoothstep(.45,.85,up);
          c+=.35*max(0.,-sl)*(1.-deep); c=mix(c,mix(vec3(.05,.44,.58),vec3(.35,.86,.80),lip),face);
          float w=.06+.04*sin(t*1.3+p.x*.8)+.07*ns(p.xz*2.+t*.4); float gd=max(length(vec2(dFdx(d),dFdy(d)))/max(length(fwidth(p.xz))*.7,1e-4),.02); float f=smoothstep(w*2.6+.1,w*2.6-.05,d/gd)*smoothstep(.30,.12,d); f=max(f,smoothstep(w+.03,w-.01,d)*smoothstep(.05,.14,gd)); float f2=smoothstep(.03,0.,abs(d-.30-.08*sin(t*.9+p.x*.5)-.12*n))*.5*step(p.z,-5.);
          float bub=ns(p.xz*3.+vec2(0.,-t*1.2))*.6+ns(p.xz*7.-t)*.4; float f3=smoothstep(.75-fo*.75,.95-fo*.6,bub)*smoothstep(.05,.3,fo)*(1.-face);
          float ff=max(max(f,f2),f3); c=mix(c,vec3(1.),ff); float a=mix(.60,.94,smoothstep(0.,1.4,d)); a=max(a,ff*.96); a*=mix(smoothstep(0.,.09,d),smoothstep(0.,.015,d),f);
          c=mix(c,vec3(.75,.90,.93),smoothstep(45.,150.,vz)*.85); gl_FragColor=vec4(c,a);
          #include <colorspace_fragment>
        }` });
    const f1 = (n: number) => new THREE.BufferAttribute(new Float32Array(n), 1);
    const g = new THREE.PlaneGeometry(1, 1, 110, 60), p = g.attributes.position, bed = f1(p.count);
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5; const x = Math.sign(u) * (Math.abs(u) < 0.6 ? Math.abs(u) / 0.6 * 21.75 : 21.75 + ((Math.abs(u) - 0.6) / 0.4) ** 2 * 200), z = v < 0.4 ? v / 0.4 * (Z0 + 0.25) : Z0 + 0.25 - ((v - 0.4) / 0.6) ** 2 * 220; p.setXYZ(i, x, 0, z); bed.setX(i, this.far(x, z)); }
    g.setAttribute('bed', bed); g.setAttribute('foam', f1(p.count)); g.setAttribute('grad', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)); const o = new THREE.Mesh(g, mk(true)); o.frustumCulled = false; this.scene.add(o);
    const w = this.seaGeo = new THREE.BufferGeometry(), pos = new Float32Array(WX * WZ * 3), idx: number[] = [];
    for (let j = 0; j < WZ; j++) for (let i = 0; i < WX; i++) { const k = j * WX + i; pos[k * 3] = X0 + (i + 0.5) * WC; pos[k * 3 + 2] = Z0 + (j + 0.5) * WC; if (i < WX - 1 && j < WZ - 1) idx.push(k, k + WX, k + 1, k + 1, k + WX, k + WX + 1); }
    w.setIndex(idx); w.setAttribute('position', new THREE.BufferAttribute(pos, 3)); w.setAttribute('bed', f1(WX * WZ)); w.setAttribute('foam', f1(WX * WZ)); w.setAttribute('grad', new THREE.BufferAttribute(new Float32Array(WX * WZ * 2), 2));
    const m = new THREE.Mesh(w, mk(false)); m.frustumCulled = false; m.renderOrder = 1; this.scene.add(m);
  }
  private flowMesh() {
    const { floor, surf, depth, foam } = this.w.water, A = this.seaGeo.attributes, P = A.position.array as Float32Array, B = A.bed.array as Float32Array, Fo = A.foam.array as Float32Array, G = A.grad.array as Float32Array;
    for (let k = 0; k < WX * WZ; k++) { P[k * 3 + 1] = surf[k]; B[k] = floor[k]; Fo[k] = foam[k]; }
    for (let j = 1; j < WZ - 1; j++) for (let i = 1; i < WX - 1; i++) { const k = j * WX + i; const wet = depth[k] > 0.05 && depth[k - 1] > 0.05 && depth[k + 1] > 0.05 && depth[k - WX] > 0.05 && depth[k + WX] > 0.05; G[k * 2] = wet ? P[k * 3 + 4] - P[k * 3 - 2] : 0; G[k * 2 + 1] = wet ? P[(k + WX) * 3 + 1] - P[(k - WX) * 3 + 1] : 0; }
    A.position.needsUpdate = A.bed.needsUpdate = A.foam.needsUpdate = A.grad.needsUpdate = true;
  }

  props() {
    const sc = this.scene, add = (o: THREE.Object3D, x: number, z: number, y = 0, ry = 0) => { o.position.set(x, this.height(x, z) + y, z); o.rotation.y = ry; o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = c.receiveShadow = true; } }); this.decor.push([o, y]); sc.add(o); return o; };
    // Cái xô
    const bucket = new THREE.Group(); const by = phong(0xf7b437, { side: THREE.DoubleSide });
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(2.14, 2.0, 3.4, 32, 1, true), by); bk.position.y = 1.7; bucket.add(bk);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.13, 10, 36), phong(0xd8902a)); rim.rotation.x = Math.PI / 2; rim.position.y = 3.4; bucket.add(rim);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(2.05, 28), phong(0xf0d49a)); fl.rotation.x = -Math.PI / 2; fl.position.y = BUCKET.top; bucket.add(fl);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.11, 8, 30, Math.PI), phong(0xffffff)); hd.position.y = 3.5; hd.rotation.x = -1.15; bucket.add(hd);
    add(bucket, BUCKET.x, BUCKET.z, -0.4, 0.4); bucket.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material; if (m) { m.transparent = true; this.pail.push(m); } });
    // Sao biển, vỏ sò, sỏi, rong
    const star = (c: number) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r = i % 2 ? 0.42 : 1; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.1, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); return new THREE.Mesh(g, phong(c)); };
    for (const [x, z, c, k] of [[10.5, 13.5, 0xf5794a, 0.7], [-14, 4.8, 0xe8604a, 0.55], [14.6, -4.6, 0xf59a4a, 0.5]]) { const s = star(c); s.scale.setScalar(k); add(s, x, z, 0.02, x); }
    const sh = new THREE.SphereGeometry(1, 14, 8, 0, 6.3, 0, 1.5); { const p = sh.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) * 0.55 * (1 + 0.16 * r * Math.sin(a * 13))); } sh.computeVertexNormals(); }
    const R = rng(11), cols = [0xffc9bf, 0xcfe0ff, 0xfff0d0, 0xf7b8c8];
    for (let i = 0; i < 22; i++) { const x = -15 + R() * 30, z = -5 + R() * 24, o = new THREE.Mesh(sh, phong(cols[i % 4])); o.scale.setScalar(0.12 + R() * 0.16); add(o, x, z, 0, R() * 6); }
    // Que kem ai bỏ quên, cắm nghiêng trong sân. Chiếc ô giấy mắc ở đầu que, luật chơi giữ chỗ đó trong world.pole.
    { const L = 6, W = 0.17, pink = new THREE.Color(0xe98a86), g = new THREE.BoxGeometry(W * 2, L, 0.09, 6, 60, 1), p = g.attributes.position, c = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) - L / 2, e = Math.max(0, (y + W) / W); p.setX(i, x * Math.sqrt(1 - e * e)); C.set(0xeccb98).lerp(pink, 0.85 * Math.min(1, Math.max(0, (y + 1.1 + 0.12 * Math.sin(x * 22 + 1)) / 0.3))); c.set([C.r, C.g, C.b], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, phong(0xffffff, { vertexColors: true, shininess: 8 })), q = this.w.pole; o.position.set(q.x - 0.42, q.y - L / 2 - 0.05, q.z - 0.3); o.rotation.set(-0.03, 0.3, -0.05); o.castShadow = o.receiveShadow = true; sc.add(o); }
    // Vạch rong biển: ranh giới sóng không vượt qua
    const wg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.6, 0, 0], [-0.2, 0.05, 0.15], [0.2, 0.02, -0.12], [0.65, 0, 0.05]].map((a) => new THREE.Vector3(a[0], a[1], a[2]))), 8, 0.05, 5);
    const wi = new THREE.InstancedMesh(wg, phong(0x5f8f4e), 70);
    for (let i = 0; i < 70; i++) { const x = -19 + i * 0.55 + R() * 0.3, z = SEAWEED_Z + Math.sin(x * 0.5) * 0.35 + R() * 0.5; Q.setFromAxisAngle(V.set(0, 1, 0), R() * 6); M.compose(V.set(x, this.height(x, z) + 0.03, z), Q, S.setScalar(0.6 + R() * 0.6)); wi.setMatrixAt(i, M); }
    wi.receiveShadow = true; sc.add(wi);
    // Cành cây khô ai đó gác trên chồng đá ngoài đảo, con diều mắc ở đầu cành
    { const k = ISLE.kite, a = new THREE.Vector3(ISLE.x + 0.5, k.y - 2.1, ISLE.z + ISLE.cairn - 0.4), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, new THREE.Vector3(k.x + 0.25, k.y - 0.5, k.z - 1.5), new THREE.Vector3(k.x, k.y + 0.55, k.z - 0.1)]), 12, 0.09, 6), o = new THREE.Mesh(g, phong(0x9c7b58, { shininess: 4 })); o.castShadow = true; sc.add(o); }
    // Cỏ và đá quanh rìa cho bãi thành một vịnh nhỏ
    const rg = new THREE.DodecahedronGeometry(1, 1), ri = new THREE.InstancedMesh(rg, phong(0xb9a58e, { flatShading: true }), 26);
    for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, x = sd * (22.6 + R() * 3.5), z = -20 + i * 1.5 + R() * 2; Q.setFromAxisAngle(V.set(R(), 1, R()).normalize(), R() * 6); M.compose(V.set(x, this.far(x, z) + 0.1, z), Q, S.set(0.6 + R() * 1.4, 0.5 + R() * 1.1, 0.6 + R())); ri.setMatrixAt(i, M); C.setHSL(0.08, 0.2 + R() * 0.12, 0.62 + R() * 0.12); ri.setColorAt(i, C); }
    ri.castShadow = ri.receiveShadow = true; sc.add(ri);
    // Hai mỏm đá ở cửa vịnh, khớp với khối va chạm trong terrain.rocks
    const big = new THREE.IcosahedronGeometry(1, 2), bp = big.attributes.position; for (let i = 0; i < bp.count; i++) { V.fromBufferAttribute(bp, i); const k = 1 + 0.07 * Math.sin(V.x * 5 + 1) * Math.sin(V.y * 4) + 0.05 * Math.sin(V.z * 7 + V.x * 3); bp.setXYZ(i, V.x * k, V.y * k, V.z * k); } big.computeVertexNormals();
    const rock = phong(0xc3ad95, { flatShading: true }); for (const k of this.w.terrain.rocks) { const o = new THREE.Mesh(big, rock); o.position.set(k.x, k.y, k.z); o.scale.setScalar(k.r * 1.04); o.rotation.set(k.x, k.z, 0); o.castShadow = o.receiveShadow = true; sc.add(o); }
    const gg = new THREE.ConeGeometry(0.07, 1, 4); gg.translate(0, 0.5, 0); const gi = new THREE.InstancedMesh(gg, phong(0x7fae5a), 260);
    for (let i = 0; i < 260; i++) { const c = i / 7 | 0, a = c * 2.4, x = c % 3 === 0 ? -20 + (c * 1.37 % 40) : (c % 2 ? 1 : -1) * (19.5 + (c * 0.7 % 4)), z = c % 3 === 0 ? 23.5 + (c % 5) * 0.6 : 2 + (c * 3.1 % 22); const px = x + R() * 0.8, pz = z + R() * 0.8; Q.setFromEuler(new THREE.Euler((R() - 0.5) * 0.9, 0, (R() - 0.5) * 0.9)); M.compose(V.set(px, this.far(px, pz) - 0.05, pz), Q, S.set(1, 0.7 + R() * 1.1, 1)); gi.setMatrixAt(i, M); C.setHSL(0.24 + R() * 0.05, 0.38, 0.45 + R() * 0.12); gi.setColorAt(i, C); }
    gi.castShadow = true; sc.add(gi);
  }

  // ---------- Đồ trôi dạt ----------
  private makeRaft() {
    const g = new THREE.Group(), sole = (sc: number, d: number) => { const s = new THREE.Shape(); s.moveTo(-1.5 * sc, 0); s.bezierCurveTo(-1.55 * sc, 0.62 * sc, -0.8 * sc, 0.62 * sc, -0.2 * sc, 0.46 * sc); s.bezierCurveTo(0.4 * sc, 0.4 * sc, 0.8 * sc, 0.78 * sc, 1.25 * sc, 0.62 * sc); s.bezierCurveTo(1.75 * sc, 0.4 * sc, 1.65 * sc, -0.42 * sc, 1.2 * sc, -0.58 * sc); s.bezierCurveTo(0.7 * sc, -0.74 * sc, 0.2 * sc, -0.46 * sc, -0.3 * sc, -0.5 * sc); s.bezierCurveTo(-0.9 * sc, -0.62 * sc, -1.5 * sc, -0.55 * sc, -1.5 * sc, 0); const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 18 }); e.rotateX(-Math.PI / 2); return e; };
    const a = new THREE.Mesh(sole(1, 0.16), phong(0x2f8fbd)), b = new THREE.Mesh(sole(0.93, 0.05), phong(0x86d6f0)); a.position.y = -0.16; b.position.y = 0.06; g.add(a, b);
    const pink = phong(0xf4607c, { shininess: 50 }), tube = (p: number[][]) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(q[0], q[1], q[2]))), 18, 0.09, 8), pink);
    g.add(tube([[0.95, 0.1, 0.03], [0.75, 0.42, 0.1], [0.2, 0.44, 0.34], [-0.35, 0.1, 0.42]]), tube([[0.95, 0.1, 0.03], [0.75, 0.42, -0.04], [0.2, 0.44, -0.3], [-0.35, 0.1, -0.42]]));
    g.traverse((c) => { c.castShadow = c.receiveShadow = true; }); this.scene.add(g); return g;
  }
  private makeToy(kind: string) {
    const g = new THREE.Group(); let top: THREE.Group | undefined;
    if (kind === 'bong') { const s = new THREE.SphereGeometry(1, 36, 18), p = s.attributes.position, c = new Float32Array(p.count * 3); const cs = [0xff6b6b, 0xffffff, 0xffd34d, 0xffffff, 0x4db8e8, 0xffffff]; const ix = s.toNonIndexed(), q = ix.attributes.position, cc = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i += 3) { const mx = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, mz = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3, my = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3; C.set(Math.abs(my) > 0.95 ? 0xffffff : cs[Math.floor((Math.atan2(mz, mx) / 6.2832 + 0.5) * 6 + 1e-4) % 6]); for (let k = 0; k < 3; k++) cc.set([C.r, C.g, C.b], (i + k) * 3); } void c; ix.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.add(new THREE.Mesh(ix, phong(0xffffff, { vertexColors: true, shininess: 70, specular: 0x666666 }))); }
    else if (kind === 'o') {   // đơn vị là bán kính vật lý 0.34, tán rộng 0.8
      top = new THREE.Group(); const n = 16, R = 2.4, v: number[] = [], c: number[] = [], pt = (i: number, k: number) => { const a = i / n * 6.2832, r = R * k * (i % 2 ? 0.95 : 1); return [Math.cos(a) * r, 1.05 - 0.95 * k ** 1.25 - (i % 2 ? 0.16 * k : 0), Math.sin(a) * r]; };
      for (let i = 0; i < n; i++) for (const [a, b, col] of [[0, 0.62, 0xe8336d], [0.62, 0.8, 0xffd45c], [0.8, 1, 0xe8336d]]) { v.push(...pt(i, a), ...pt(i + 1, b), ...pt(i, b)); if (a) v.push(...pt(i, a), ...pt(i + 1, a), ...pt(i + 1, b)); C.set(col).multiplyScalar(i % 2 ? 0.86 : 1); for (let k = a ? 6 : 3; k--;) c.push(C.r, C.g, C.b); }
      const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); cg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); cg.computeVertexNormals();
      top.add(new THREE.Mesh(cg, phong(0xffffff, { vertexColors: true, side: THREE.DoubleSide, shininess: 4, emissive: 0x33101a }))); const wood = phong(0xe2b878), pin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 3.3, 7), wood), cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), wood); pin.position.y = -0.35; cap.position.y = 1.2; g.add(top, pin, cap);
    } else if (kind === 'dieu') {   // con diều giấy hình thoi, đơn vị là bán kính vật lý 0.34. Đuôi vẽ riêng cho nó phất được
      const v = [[0, 2.9, 0], [2.3, 0.7, 0], [0, 0.7, 0.45], [-2.3, 0.7, 0], [0, -2.9, 0]], p: number[] = [], c: number[] = []; for (const [i, j, k, col] of [[0, 3, 2, 0xe0452f], [0, 2, 1, 0xfff1d6], [2, 3, 4, 0xfff1d6], [2, 4, 1, 0xe0452f]]) { p.push(...v[i], ...v[j], ...v[k]); C.set(col); for (let q = 3; q--;) c.push(C.r, C.g, C.b); }
      const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); kg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); kg.computeVertexNormals(); const wood = phong(0xc79a62), bar = (l: number, y: number, r: number) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, l, 5), wood); o.position.set(0, y, -0.06); o.rotation.z = r; g.add(o); };
      g.add(new THREE.Mesh(kg, phong(0xffffff, { vertexColors: true, side: THREE.DoubleSide, shininess: 4, emissive: 0x2a1410 }))); bar(5.8, 0, 0); bar(4.6, 0.7, Math.PI / 2);
    } else { const y = phong(0xffd633, { shininess: 60 }), s = new THREE.SphereGeometry(1, 20, 14), add = (m: THREE.Material, sx: number, sy: number, sz: number, x: number, h: number, z: number) => { const o = new THREE.Mesh(s, m); o.scale.set(sx, sy, sz); o.position.set(x, h, z); g.add(o); return o; };
      add(y, 0.85, 0.62, 1.05, 0, -0.3, 0); add(y, 0.55, 0.55, 0.55, 0, 0.55, 0.45); add(y, 0.3, 0.3, 0.4, 0, 0.0, -0.95); add(phong(0xff8a2a), 0.27, 0.1, 0.28, 0, 0.45, 0.98); add(y, 0.18, 0.3, 0.5, 0.8, -0.15, -0.05); add(y, 0.18, 0.3, 0.5, -0.8, -0.15, -0.05); const k = phong(0x33262e, { shininess: 100 }); add(k, 0.08, 0.1, 0.05, 0.22, 0.68, 0.92); add(k, 0.08, 0.1, 0.05, -0.22, 0.68, 0.92); }
    g.traverse((c) => { c.castShadow = c.receiveShadow = true; }); const rim = g.userData.rim = g.clone(); g.userData.tops = top ? [top, rim.children[0]] : []; rim.traverse((c) => { c.castShadow = c.receiveShadow = false; }); g.add(rim); this.scene.add(g); return g;
  }
  // Tán ô khép lại khi cua cầm đi bộ, bung ra khi rơi: nhìn là biết lúc nào đang lượn.
  private umbrella(b: Body, o: THREE.Object3D) {
    const c = this.w.crabs.find((q) => q.carry === b), lie = !b.held && b.grounded, u = o.userData, k = 0.16;
    u.open = (u.open ?? 1) + ((c && c.grounded ? 0.42 : 1) - (u.open ?? 1)) * 0.25; for (const t of u.tops as THREE.Object3D[]) t.scale.set(u.open, 1.9 - 0.9 * u.open, u.open);
    const m = c ?? b, x = lie ? 0 : m.vz * 0.05, z = lie ? 1.15 : b === this.w.prize ? 0.09 * Math.sin(this.time * 1.7) - 0.24 : -m.vx * 0.05;
    o.rotation.x = u.rx = (u.rx ?? 0) + (x - (u.rx ?? 0)) * k; o.rotation.z = u.rz = (u.rz ?? 0) + (z - (u.rz ?? 0)) * k; o.position.y += c ? 0.34 : 0.3 * Math.max(0, u.rz - 0.4) / 0.75;   // cầm cao lên cho thấy mắt cua; nằm đất thì tán không lún
  }
  // Diều nghiêng theo hướng bay, đuôi phất phía sau. Dây nối diều với tay cua và với viên cát dằn.
  private lines: THREE.Mesh[] = []; private bows: THREE.Mesh[] = [];
  private kite(b: Body, o: THREE.Object3D) {
    const w = this.w, c = w.crabs.find((q) => q.carry === b), hung = b === w.snag, lie = !b.held && b.grounded, m = c ?? b, u = o.userData, t = this.time, k = 0.14;
    const x = lie ? -1.45 : hung ? -0.3 + 0.1 * Math.sin(t * 1.9) : -0.55 - 0.03 * m.vz + 0.05 * Math.sin(t * 5), z = lie ? 0.4 : hung ? 0.35 + 0.12 * Math.sin(t * 1.3) : -m.vx * 0.1 + 0.05 * Math.sin(t * 3.1);
    o.rotation.x = u.rx = (u.rx ?? x) + (x - (u.rx ?? x)) * k; o.rotation.z = u.rz = (u.rz ?? z) + (z - (u.rz ?? z)) * k; o.updateMatrixWorld();
    if (!this.lines.length) { const s = phong(0xfff8e8, { shininess: 2, emissive: 0x4a463c }), g = new THREE.CylinderGeometry(0.022, 0.022, 1, 5); g.translate(0, 0.5, 0); g.rotateX(Math.PI / 2); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(g, s); l.frustumCulled = false; this.lines.push(l); this.scene.add(l); } const bg = new THREE.OctahedronGeometry(0.17); bg.scale(1.25, 0.6, 0.35); for (let i = 0; i < 5; i++) { const q = new THREE.Mesh(bg, phong(i % 2 ? 0xe0452f : 0xffcf45, { shininess: 4 })); q.castShadow = true; this.bows.push(q); this.scene.add(q); } }
    const on = !w.stuck.some((q) => q.it === b); this.bows.forEach((q) => { q.visible = on; }); if (!on) { this.lines.forEach((l) => { l.visible = false; }); return; }   // dính trên viên cát thì không vẽ dây và đuôi
    const line = (i: number, a: THREE.Vector3, d: THREE.Vector3) => { const l = this.lines[i]; l.visible = true; l.position.copy(a); l.lookAt(d); l.scale.set(1, 1, a.distanceTo(d)); };
    const mid = o.localToWorld(new THREE.Vector3(0, 0.7, 0.4)), low = o.localToWorld(new THREE.Vector3(0, -2.9, 0)), s = c ? c.ballast : hung ? w.tail : null, al = w.alpha; this.lines.forEach((l) => { l.visible = false; });
    const hand = c ? new THREE.Vector3(c.px + (c.x - c.px) * al, c.py + (c.y - c.py) * al + 0.5, c.pz + (c.z - c.pz) * al) : null; if (hand) line(0, hand, mid);
    if (s) line(1, new THREE.Vector3(s.px + (s.x - s.px) * al, s.py + (s.y - s.py) * al + s.r, s.pz + (s.z - s.pz) * al), hand ? hand.clone().setY(hand.y - 0.8) : low);
    let a = low; this.bows.forEach((q, i) => { const f = i + 1, d = a.clone(), wave = Math.sin(t * 5 - f * 1.1) * 0.1 * (lie ? 0 : 1), fly = c && !c.grounded; d.x += wave - (fly ? m.vx * 0.03 : 0); d.y -= lie ? 0 : fly ? 0.2 : 0.3; d.z += lie ? 0.3 : -(fly ? 0.12 + m.vz * 0.04 : 0.04); d.y = Math.max(d.y, this.height(d.x, d.z) + 0.06); line(2 + i, a, d); q.position.copy(d); q.rotation.z = wave * 3; a = d; });
  }
  // ---------- Vòi phun ----------
  // Một tấm cuộn tròn: phần dưới là cột nước chạy lên, phần trên lật ra ngoài thành cái mũ, đúng chỗ cua ngồi được.
  private jetMesh() {
    const g = new THREE.PlaneGeometry(1, 1, 28, 26), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: this.seaU.t, H: { value: 0 }, sand: { value: 0 } },
      vertexShader: `uniform float t,H; varying vec2 q; varying float k;
        void main(){ float a=uv.x*6.28318, s=uv.y; k=max(0.,(s-.74)/.26); float up=min(1.,s/.74), y, r;
          float wob=.05*sin(a*3.+t*7.-up*H*2.6)+.03*sin(a*5.-t*11.+up*H*4.);
          if(k<=0.){ y=mix(-.75,H,up); r=mix(.5,.3,smoothstep(0.,.8,up))+wob; }
          else { r=.3+.62*sin(k*1.45)+wob*(1.+k); y=H+.2*sin(k*2.6)-min(H+.2,1.15)*k*k*(.85+.15*sin(a*4.+t*3.)); }
          q=vec2(a,k<=0.?y:H+k*1.1); gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r,y,sin(a)*r,1.); }`,
      fragmentShader: `uniform float t,H,sand; varying vec2 q; varying float k;
        float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
        float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=6.;return mix(mix(hs(vec2(mod(i.x,n),i.y)),hs(vec2(mod(i.x+1.,n),i.y)),f.x),mix(hs(vec2(mod(i.x,n),i.y+1.)),hs(vec2(mod(i.x+1.,n),i.y+1.)),f.x),f.y);}
        void main(){ float a=q.x/6.28318*6.; float n=ns(vec2(a,q.y*1.5-t*6.)), f=ns(vec2(a+n,q.y*4.-t*9.));
          vec3 c=mix(vec3(.16,.68,.74),vec3(.55,.90,.86),n); c=mix(c,vec3(.80,.62,.40),sand*.75);
          float w=smoothstep(.62,.72,f*.55+n*.45+k*.3+smoothstep(.55,0.,q.y)*.2); c=mix(c,mix(vec3(1.),vec3(.93,.80,.58),sand),w);
          float al=max(.62,w*.95); if(k>0.&&n*.6+f*.4<k*k*.95-.08) discard; gl_FragColor=vec4(c,al);
          #include <colorspace_fragment>
        }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; this.scene.add(o); return o;
  }
  private syncJets(dt: number) {
    for (const [o, m] of this.jets) if (o.jet <= T.m_JetMin || !this.w.holes.includes(o)) { m.visible = false; this.jets.delete(o); this.spare.push(m); }
    for (const o of this.w.holes) {
      if (o.jet <= T.m_JetMin) continue; let m = this.jets.get(o); if (!m) { m = this.spare.pop() ?? this.jetMesh(); this.jets.set(o, m); m.visible = true; m.userData.t = (m.material as THREE.ShaderMaterial).uniforms.H.value = 0; } const u = (m.material as THREE.ShaderMaterial).uniforms; let H = T.m_JetLift * o.jet;
      m.userData.t += dt;
      for (const b of this.w.balls) if (!b.held && !b.hidden && b.r > 0.4 && Math.hypot(b.x - o.x, b.z - o.z) < 0.6) H = Math.min(H, Math.max(0.1, b.y - b.r - o.y + 0.15));   // viên nằm trên thì cột nước dừng ở bụng viên
      u.H.value += (H - u.H.value) * Math.min(1, 9 * dt); u.sand.value = Math.max(0, 1 - m.userData.t / 0.9); m.position.set(o.x, o.y, o.z);
      if (Math.random() < dt * 26) this.puff(o.x, o.y + u.H.value, o.z, 1, 2, 0.07, m.userData.t < 0.8 ? 0xd9b07a : 0xf2fdff, 1); if (Math.random() < dt * 12) { const a = Math.random() * 6.28; this.puff(o.x + Math.cos(a) * 0.8, o.y + 0.15, o.z + Math.sin(a) * 0.8, 1, 0.9, 0.06, 0xf2fdff, 1.2); }
    }
  }
  // Chấm tối ngay dưới chân khi ở trên cao, để biết sẽ rơi xuống đâu.
  private landing() {
    const c = this.w.crabs[0], q = c.ride ?? c, g = Math.max(this.height(q.x, q.z), this.w.water.level(q.x, q.z)), up = c.hidden || q.grounded || c.state !== 'di' ? 0 : q.y - q.r - g; this.spot.visible = up > 1.2; if (!this.spot.visible) return;
    this.w.terrain.normal(c.x, c.z, V); this.spot.position.set(c.x, g + 0.06, c.z); this.spot.quaternion.setFromUnitVectors(S.set(0, 1, 0), V); this.spot.scale.setScalar(0.34 + 0.05 * Math.min(4, up)); (this.spot.material as THREE.MeshBasicMaterial).opacity = Math.min(0.34, (up - 1.2) * 0.5);
  }
  private syncToys(al: number) {
    const w = this.w; if (!this.raftMesh) { this.raftMesh = this.makeRaft(); this.ghost = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false })); this.scene.add(this.ghost); const g = new THREE.CircleGeometry(1, 24); g.rotateX(-Math.PI / 2); this.spot = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x4a2c1d, transparent: true, depthWrite: false })); this.spot.renderOrder = 2; this.scene.add(this.spot); }
    for (const [b, o] of this.toys) if (!w.balls.includes(b)) { this.scene.remove(o); this.toys.delete(b); }
    for (const b of w.balls) { if (!b.toy) continue; let o = this.toys.get(b); if (!o) this.toys.set(b, o = this.makeToy(b.toy)); o.visible = !b.hidden; o.position.set(b.px + (b.x - b.px) * al, b.py + (b.y - b.py) * al, b.pz + (b.z - b.pz) * al); const q = 1 - b.squash; o.scale.set(b.r / Math.sqrt(q), b.r * q, b.r / Math.sqrt(q)); o.rotation.x = 0; if (b.toy === 'o') this.umbrella(b, o); else if (b.toy === 'dieu') this.kite(b, o); else if (b.toy === 'bong') o.quaternion.set(b.qx, b.qy, b.qz, b.qw); else { if (Math.hypot(b.vx, b.vz) > 0.6) { let d = Math.atan2(b.vx, b.vz) - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * 0.08; } o.rotation.z = Math.sin(this.time * 2.2) * 0.12 * b.sub; } }
    const r = w.raft; this.raftMesh.visible = !!r; if (r) { this.raftMesh.position.set(r.px + (r.x - r.px) * al, r.py + (r.y - r.py) * al, r.pz + (r.z - r.pz) * al); Q.set(r.qx, r.qy, r.qz, r.qw); this.raftMesh.quaternion.slerp(Q, 0.5); }
    // Bóng mờ cho biết viên đang bê sẽ hít vào đâu nếu đứng lại và thả.
    const c = w.crabs[0], b = c.carry, s = b && !b.toy && b.wet > 0.55 ? w.slot(c.x + c.dirX * (c.r + b.r + 0.08), c.z + c.dirZ * (c.r + b.r + 0.08), b.r, 1.1) : null; this.ghost.visible = !!s; if (s && b) { this.ghost.position.set(s.x, s.y, s.z); this.ghost.scale.setScalar(b.r * (0.95 + 0.05 * Math.sin(this.time * 6))); }
  }

  ballMesh() {
    const g = new THREE.IcosahedronGeometry(1, this.low ? 6 : 10), p = g.attributes.position, nn = g.attributes.normal, col = new Float32Array(p.count * 3), R = rng(5);
    const dots = Array.from({ length: 30 }, () => { const u = R() * 2 - 1, a = R() * 6.283, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a), 0.1 + R() * 0.14, R()]; });
    const lump = (v: THREE.Vector3) => { const n = Math.sin(v.x * 5 + 1) * Math.sin(v.y * 4.6 + 2) * Math.sin(v.z * 5 + 4); let k = 1 + n * 0.04, c = 1 + n * 0.08, tint = 0; for (const [x, y, z, r, q] of dots) { const d = Math.hypot(v.x - x, v.y - y, v.z - z); if (d < r) { const e = Math.min(1, (1 - d / r) * 2.2); if (q > 0.74) { tint = q > 0.87 ? e : -e; k += 0.025 * e; } else { k -= 0.03 * e; c *= 1 - 0.17 * e; } } } return [k, c, tint]; };
    const D = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      D.fromBufferAttribute(p, i).normalize(); const [k, c, tint] = lump(D); P0.copy(D).multiplyScalar(k);
      A.set(D.y, D.z, -D.x).cross(D).normalize(); B.crossVectors(D, A);
      P1.copy(D).addScaledVector(A, 0.04).normalize(); P1.multiplyScalar(lump(P1)[0]).sub(P0); P2.copy(D).addScaledVector(B, 0.04).normalize(); P2.multiplyScalar(lump(P2)[0]).sub(P0);
      P1.cross(P2).normalize(); if (P1.dot(D) < 0) P1.negate(); p.setXYZ(i, P0.x, P0.y, P0.z); nn.setXYZ(i, P1.x, P1.y, P1.z);
      col.set([c * (1 + 0.1 * Math.max(0, tint) - 0.1 * Math.max(0, -tint)), c * (1 - 0.14 * Math.max(0, tint)), c * (1 - 0.1 * Math.max(0, tint) + 0.35 * Math.max(0, -tint))], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.bm = new THREE.InstancedMesh(g, phong(0xffffff, { vertexColors: true, shininess: 12 }), MAXB); this.bm.castShadow = this.bm.receiveShadow = true; this.bm.frustumCulled = false; this.scene.add(this.bm);
    this.bm.setColorAt(0, C.set(0xffffff));
  }

  dust() {
    this.pm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3c3c3c }), MAXP); this.pm.frustumCulled = false; this.scene.add(this.pm); this.pm.setColorAt(0, C.set(0xffffff));
    for (let i = 0; i < MAXP; i++) this.ps.push({ l: 0, L: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, c: 0 });
  }
  puff(x: number, y: number, z: number, n: number, sp: number, size: number, color = 0xf3d79f, up = 1) {
    for (let i = 0; i < n; i++) { const p = this.ps[this.pi = (this.pi + 1) % MAXP], a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.8); p.x = x + Math.cos(a) * 0.1; p.y = y; p.z = z + Math.sin(a) * 0.1; p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; p.vy = (0.5 + Math.random()) * sp * up; p.l = p.L = 0.4 + Math.random() * 0.5; p.s = size * (0.6 + Math.random() * 0.8); p.c = color; }
  }
  onEvents(ev: GameEvent[]) {
    for (const e of ev) {
      const gy = e.y - e.r;
      if (e.type === 'land' || e.type === 'knockball') { this.puff(e.x, gy + 0.1, e.z, Math.min(16, 3 + e.power * 1.5 | 0), 1 + e.power * 0.18, 0.06 + e.r * 0.06); if (e.r > 0.6) this.shake = Math.max(this.shake, Math.min(0.3, e.power * 0.02) * T.m_CamShake); }
      else if (e.type === 'hole') { this.puff(e.x, e.y + 0.1, e.z, 22, 2.6, 0.09, 0xf3d79f, 1.6); this.puff(e.x, e.y + 0.1, e.z, 10, 1.6, 0.07, 0xc99b62, 1.8); }
      else if (e.type === 'spit') this.puff(e.x, e.y + 0.1, e.z, 14, 2.2, 0.08, 0xf3d79f, 1.8);
      else if (e.type === 'jet') { this.puff(e.x, e.y + 0.1, e.z, 20, 3, 0.1, 0xc99b62, 1.9); this.puff(e.x, e.y + 0.1, e.z, 12, 2.4, 0.08, 0xf2fdff, 1.9); }
      else if (e.type === 'prize') this.puff(e.x, e.y + 1, e.z, 14, 2, 0.06, 0xfff3b0, 1.2);
      else if (e.type === 'gulp' || e.type === 'thump' || e.type === 'set' || e.type === 'put') this.puff(e.x, e.y - (e.type === 'set' ? e.r : 0) + 0.1, e.z, 7, 1.2, 0.06, e.type === 'set' ? 0xb58a58 : 0xf3d79f);
      else if (e.type === 'burst') { this.puff(e.x, e.y, e.z, 26, 3.6, 0.11, 0xf2fdff, 1.3); this.puff(e.x, e.y, e.z, 10, 2.6, 0.09, 0xb58a58); this.shake = Math.max(this.shake, 0.25 * T.m_CamShake); }
      else if (e.type === 'melt') this.puff(e.x, e.y - e.r * 0.2, e.z, 2, 1.1, 0.07, 0xe8c78f, 0.9);
      else if (e.type === 'hop') { this.puff(e.x, e.y, e.z, 14 + e.power * 3 | 0, 2 + e.power * 0.25, 0.15, 0xf2fdff, 1.5); this.shake = Math.max(this.shake, Math.min(0.3, e.power * 0.02) * T.m_CamShake); }
      else if (e.type === 'boing') this.puff(e.x, gy + 0.2, e.z, 16, 3.4, 0.1, 0xffffff, 0.5);   // vòng nước tỏa ngang chỗ nảy
      else if (e.type === 'crumble') { this.puff(e.x, e.y, e.z, 26, 2.4, 0.12, 0xe2b877, 1.3); this.puff(e.x, e.y, e.z, 10, 2, 0.08, 0xf2fdff, 1.4); }
      else if (e.type === 'swoop') this.puff(e.x, e.y - 1, e.z, 14, 1.8, 0.07, 0xf3d79f, 0.4);
      else if (e.type === 'splash') this.puff(e.x, gy + 0.2, e.z, Math.min(44, 6 + e.power * 3.5) | 0, 1.4 + e.power * 0.22, 0.07 + Math.min(0.1, e.power * 0.008), 0xf2fdff, 1.6);
      else if (e.type === 'stick') { this.puff(e.x, e.y, e.z, 12, 2, 0.08, 0xf3d79f, 1.4); this.puff(e.x, e.y, e.z, 5, 1.6, 0.06, 0xffffff, 1.6); }
      else if (e.type === 'ready') this.puff(e.x, e.y + e.r, e.z, 9, 1.5, 0.05, 0xfff3b0, 1.8);
      else if (e.type === 'loose') this.puff(e.x, e.y, e.z, 7, 1.6, 0.07);
      else if (e.type === 'blast') { for (const [n, sp, s, c] of [[46, 5.2, 0.17, 0xf3d79f], [24, 3.4, 0.24, 0xe2b877], [16, 6.2, 0.08, 0xffffff]]) this.puff(e.x, e.y, e.z, n, sp, s, c, 1.3); this.shake = Math.max(this.shake, 0.55 * T.m_CamShake); }
      else if (e.type === 'heavy') this.puff(e.x, gy + 0.05, e.z, 8, 1.1, 0.06);
      else if (e.type === 'jump') this.puff(e.x, gy, e.z, 6, 1.3, 0.07);
      else if (e.type === 'fall') this.puff(e.x, e.y, e.z, 12, 2.4, 0.09);
      else if (e.type === 'flat') { this.puff(e.x, gy, e.z, 16, 3, 0.1); this.shake = Math.max(this.shake, 0.25 * T.m_CamShake); }
      else if (e.type === 'pop') this.puff(e.x, gy, e.z, 14, 2.6, 0.09, 0xffffff);
    }
  }

  // Bụi nước chỗ sóng đập vào đá, vào tường, và khi cua đang đào.
  private spray(dt: number) {
    const w = this.w, wt = w.water;
    for (const b of w.balls) if (b.slick && (b.sub || b.grounded) && b.speed > 4 && Math.random() < dt * b.speed * 5) this.puff(b.x - b.vx * 0.1, b.y - b.r * (b.sub ? 0.2 : 0.9), b.z - b.vz * 0.1, 2, 1.6, 0.09, b.sub ? 0xf2fdff : 0xf3d79f, 1.5);   // dính dép thì kéo theo vệt nước, vệt cát
    for (const c of w.crabs) if (c.digT > 0 && Math.random() < dt * 40) this.puff(c.x + c.dirX * 0.7, c.y - 0.2, c.z + c.dirZ * 0.7, 1, 2.2, 0.08, 0xf3d79f, 1.3);
    if (w.clock.phase !== 'song') return;
    const hit = (x: number, z: number, r: number, top: number) => { const d = wt.depthAt(x, z - r - 0.6), f = d; if (f > 0.35 && wt.level(x, z - r - 0.6) > top - r * 1.6 && Math.random() < dt * 9) this.puff(x + (Math.random() - 0.5) * r, top + 0.1, z - r * 0.7, 3, 1.9, 0.08, 0xf2fdff, 2.1); };
    if (w.clock.t < 14) { for (const k of w.terrain.rocks) hit(k.x, k.z, k.r, k.y + k.r * 0.7); for (const b of w.balls) if (b.brick) hit(b.x, b.z, b.r, b.y + b.r * 0.6); }
  }

  // Cả hai người chơi cùng một máy quay: nhìn vào giữa, lùi ra khi đi xa nhau.
  camera(dt: number, snap = false) {
    const cs = this.w.crabs, al = this.w.alpha; let x = 0, y = 0, z = 0, vx = 0, vz = 0, big = 0, spread = 0;
    for (const c of cs) { x += c.px + (c.x - c.px) * al; y += c.py + (c.y - c.py) * al; z += c.pz + (c.z - c.pz) * al; vx += c.vx; vz += c.vz; const b = c.ride || c.pushing; if (b) big = Math.max(big, b.r + (c.ride ? 0.6 : 0)); }
    const n = cs.length; x /= n; y /= n; z /= n; vx /= n; vz /= n; if (n > 1) spread = Math.hypot(cs[0].x - cs[1].x, cs[0].z - cs[1].z);
    const k = snap ? 1 : 1 - Math.exp(-5 * dt), kd = snap ? 1 : 1 - Math.exp(-1.8 * dt);
    this.lx += (vx * 0.28 - this.lx) * kd; this.lz += (vz * 0.28 - this.lz) * kd;
    this.focus.x += (x + this.lx - this.focus.x) * k; this.focus.y += (y + 0.5 - this.focus.y) * k * 0.7; this.focus.z += (z + this.lz - this.focus.z) * k;
    let air = 0; for (const c of cs) { const q = c.ride ?? c; if (!q.grounded && !c.hidden && !(c.ride && q.sub)) air = Math.max(air, q.y - this.height(q.x, q.z) - 2.4); } this.high += (Math.min(3.5, Math.max(0, air)) - this.high) * kd;   // bay cao hơn một cú nhảy thì lùi ra và nhìn xuống nhiều hơn
    const want = (T.m_CamDistance + this.high * 1.1 + big * 2.6 + spread * 0.75 + Math.hypot(vx, vz) * 0.12) * this.zoom; this.dist += (want - this.dist) * kd;
    const ph = this.w.clock.phase; this.low2 += ((ph === 'rut' || ph === 'song' ? -0.1 : cs.some((c) => c.ride && c.z < -9) ? -0.12 : 0) - this.low2) * (snap ? 1 : 1 - Math.exp(-0.7 * dt)); const d = this.dist, p0 = Math.min(1.35, Math.max(0.12, T.m_CamPitch + this.pitch + this.low2 + this.high * 0.05)); let up = 0;
    // Có đá hay viên cát to che mất cua thì máy quay nhấc cao lên cho tới khi thấy cua.
    const by = this.height(BUCKET.x, BUCKET.z) - 0.4, block = (q: number, pail: boolean) => { const ex = Math.sin(this.yaw) * Math.cos(q), ey = Math.sin(q), ez = Math.cos(this.yaw) * Math.cos(q); const hit = (X: number, Y: number, Z: number, R: number) => { const ox = X - x, oy = Y - y - 0.3, oz = Z - z, t = Math.min(d, ox * ex + oy * ey + oz * ez); return t > R * 0.6 && (ox - ex * t) ** 2 + (oy - ey * t) ** 2 + (oz - ez * t) ** 2 < R * R; }; if (pail) return [0.8, 2.4, 3.6].some((h) => hit(BUCKET.x, by + h, BUCKET.z, 2.3)); return this.w.terrain.rocks.some((k) => hit(k.x, k.y, k.z, k.r)) || this.w.balls.some((b) => b.r > 0.75 && !b.held && !cs.some((c) => c.ride === b || c.pushing === b) && hit(b.x, b.y, b.z, b.r)); };
    while (up < 0.95 && p0 + up < 1.35 && block(p0 + up, false)) up += 0.12; this.duck += (up - this.duck) * (snap ? 1 : 1 - Math.exp(-3.5 * dt)); const p = Math.min(1.35, p0 + this.duck);
    // Cái xô thì mờ đi khi đứng giữa máy quay và cua.
    this.clear += ((block(p, true) ? 0.22 : 1) - this.clear) * (snap ? 1 : 1 - Math.exp(-6 * dt)); for (const m of this.pail) { m.opacity = this.clear; m.depthWrite = this.clear > 0.9; }
    const cx = this.focus.x + Math.sin(this.yaw) * Math.cos(p) * d, cz = this.focus.z + Math.cos(this.yaw) * Math.cos(p) * d; let cy = this.focus.y + Math.sin(p) * d;
    let need = -99; for (let i = 1; i <= 6; i++) { const f = i / 6, gx = this.focus.x + (cx - this.focus.x) * f, gz = this.focus.z + (cz - this.focus.z) * f; need = Math.max(need, this.focus.y + (this.far(gx, gz) + 0.9 - this.focus.y) / f); }
    this.lift = snap ? Math.max(0, need - cy) : this.lift + (Math.max(0, need - cy) - this.lift) * k; cy += this.lift;
    this.shake *= Math.exp(-7 * dt); const s = this.shake;
    this.cam.position.set(cx + (Math.random() - 0.5) * s, cy + (Math.random() - 0.5) * s, cz + (Math.random() - 0.5) * s); this.cam.lookAt(this.focus.x, this.focus.y + 0.3, this.focus.z);
    this.sun.target.position.copy(this.focus); this.sun.position.set(this.focus.x + 14, this.focus.y + 24, this.focus.z - 10);
    this.skyMesh.position.set(this.cam.position.x, 0, this.cam.position.z);
  }

  sync(dt: number) {
    const w = this.w; this.time += dt; const t = this.time; this.seaU.t.value = w.water.t; this.seaU.lv.value = w.water.sea;
    const im = this.marksTex.image as { data: Uint8Array }; if (im.data !== w.marks.data) im.data = w.marks.data;
    this.marksTex.needsUpdate = true; if (this.ver !== w.terrain.version) this.reshape(); this.flowMesh(); this.syncToys(w.alpha); this.syncJets(dt); this.landing(); this.spray(dt);
    while (this.crabs.length < w.crabs.length) { const m = new CrabModel(COLORS[this.crabs.length]); this.scene.add(m.root); this.crabs.push(m); }
    this.crabs.forEach((m, i) => { const c = w.crabs[i]; m.root.visible = !!c && !c.hidden; m.root.rotation.x = m.root.rotation.z = 0; if (c) this.crabPose(m, c, dt, t); });
    this.babies.forEach((m, i) => { const b = w.babies[i]; m.root.rotation.x = m.root.rotation.z = 0; m.root.position.set(b.x, b.y + 0.42 * b.size, b.z); const sp = Math.hypot(b.vx, b.vz); m.update(dt, { mode: 'di', speed: sp / b.size * 0.6, yaw: b.look, t: t + i * 3, lookX: 0, lookY: -0.15, air: b.on || b.vy !== 0, happy: b.cheer > 0 }); });
    // Món đang dính thì đi theo viên cát, vẽ đè lên tư thế thường ngày.
    for (const s of w.stuck) {
      const b = s.ball, it = s.it, al = w.alpha, o = w.babies.includes(it as Baby) ? this.babies[w.babies.indexOf(it as Baby)].root : w.crabs.includes(it as Crab) ? this.crabs[w.crabs.indexOf(it as Crab)].root : it === w.raft ? this.raftMesh : this.toys.get(it as Body);
      if (!o) continue; o.position.set(it.x + (b.px - b.x) * (1 - al), it.y + (b.py - b.y) * (1 - al), it.z + (b.pz - b.z) * (1 - al)); o.quaternion.set(s.q.x, s.q.y, s.q.z, s.q.w);
    }
    for (const o of this.toys.values()) o.userData.rim.visible = false;
    const aim = w.crabs.map((c) => { const h = w.reach(c); return h?.ok ? h.b : null; }); this.rims.forEach((o) => { o.visible = false; });
    aim.forEach((b, i) => {
      if (!b || aim.indexOf(b) < i) return;
      if (!this.rims[i]) { const o = this.rims[i] = new THREE.Mesh(this.bm.geometry, rimMat(COLORS[i].main)); o.matrixAutoUpdate = false; o.frustumCulled = false; this.scene.add(o); }
      const g = this.toys.get(b)?.userData.rim as THREE.Object3D | undefined; if (!g) return; g.visible = true; g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = this.rims[i].material; });
    });
    let n = 0;
    for (const b of w.balls) {
      if (n >= MAXB) break; if (b.toy || b.hidden) continue; const al = w.alpha, bx = b.px + (b.x - b.px) * al, bz = b.pz + (b.z - b.pz) * al, by = b.py + (b.y - b.py) * al; Q.set(b.qx, b.qy, b.qz, b.qw); const q = b.squash || 0; V.set(bx, by - q * b.r * 0.6, bz); if (b.strain > 0 || b.pull > 0) { const j = 0.012 + 0.025 * Math.max(b.strain, b.pull); V.x += Math.sin(t * 61 + b.id) * j; V.z += Math.sin(t * 47 + b.id * 3) * j; if (Math.random() < dt * 14) this.puff(b.x, b.y, b.z + b.r * 0.8, 1, 1.1, 0.05, 0xe8fbff, 0.6); }
      if (w.crabs.some((c) => c.heave === b)) V.x += Math.sin(t * 60) * 0.02;
      M.compose(V, Q, S.setScalar(b.r));
      if (q > 0.01) { const e = M.elements, sy = 1 - q, sx = 1 + q * 0.5; for (let j = 0; j < 3; j++) { e[j * 4] *= sx; e[j * 4 + 1] *= sy; e[j * 4 + 2] *= sx; } }
      const rim = this.rims[aim.indexOf(b)]; if (rim) { rim.matrix.copy(M); rim.matrixWorldNeedsUpdate = rim.visible = true; }
      this.bm.setMatrixAt(n, M); C.setRGB(0.97 - 0.17 * b.wet, 0.82 - 0.20 * b.wet, 0.57 - 0.16 * b.wet, THREE.SRGBColorSpace); this.bm.setColorAt(n, C); n++;
      if (!b.held && b.grounded && b.speed > 2.4 && Math.random() < dt * b.speed * 2.2) this.puff(b.x, b.y - b.r + 0.05, b.z, 1, 0.8, 0.04 + b.r * 0.05, b.wet > 0.5 ? 0xb58a58 : 0xf3d79f);
    }
    this.bm.count = n; this.bm.instanceMatrix.needsUpdate = true; this.bm.instanceColor!.needsUpdate = true;
    n = 0; Q.identity();
    for (const p of this.ps) { if (p.l <= 0) continue; p.l -= dt; p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const g = this.height(p.x, p.z); if (p.y < g) { p.y = g; p.vy *= -0.2; p.vx *= 0.7; p.vz *= 0.7; } M.compose(V.set(p.x, p.y, p.z), Q, S.setScalar(Math.max(0.001, p.s * Math.min(1, p.l / p.L * 2)))); this.pm.setMatrixAt(n, M); this.pm.setColorAt(n, C.set(p.c)); n++; }
    this.pm.count = n; this.pm.instanceMatrix.needsUpdate = true; this.pm.instanceColor!.needsUpdate = true;
    this.clouds.position.x = (t * 0.35) % 60;
  }
  crabPose(m: CrabModel, c: Crab, dt: number, t: number) {
    const al = this.w.alpha; m.root.position.set(c.px + (c.x - c.px) * al, c.py + (c.y - c.py) * al, c.pz + (c.z - c.pz) * al);
    const sp = c.ride ? Math.hypot(c.vx, c.vz) * 1.3 : Math.hypot(c.vx, c.vz); let yaw = m.want;
    // Cua đi ngang: khi chạy tự do thì xoay sườn về hướng đi và chọn bên nhìn được mặt.
    if (c.heave) yaw = Math.atan2(c.heave.x - c.x, c.heave.z - c.z);
    else if (c.snapT > 0) yaw = Math.atan2(c.dirX, c.dirZ);
    else if (c.pushing) yaw = Math.atan2(c.pnx, c.pnz);
    else if (sp > 0.6) { const a = Math.atan2(c.dirX, c.dirZ), l = a + Math.PI / 2, r = a - Math.PI / 2; yaw = Math.cos(l - this.yaw) > Math.cos(r - this.yaw) + (m.side === 1 ? -0.3 : 0.3) ? (m.side = 1, l) : (m.side = 0, r); }
    else if (c.idle > 0.8) yaw = this.yaw + Math.sin(t * 0.3) * 0.35;
    m.want = yaw;
    const stuck = c.state === 'dinh', mode = c.state === 'di' || stuck ? (c.rest ? 'nam' : 'di') : c.state;
    m.update(dt, { mode, speed: sp, yaw, pushing: !!c.pushing, carry: !!c.carry, umbrella: c.carry?.toy === 'o' || c.carry?.toy === 'dieu', wave: c.waveT > 0, dig: c.digT > 0, heave: !!c.heave, snap: c.snapT > 0 ? 1 - c.snapT / T.m_SnapSeconds + 0.001 : 0, happy: stuck, air: stuck || !!c.ride && !c.ride.sub && !c.ride.grounded && c.ride.air > 0.15 || !c.grounded && !c.ride && c.coyote < 0 && c.state === 'di' && !(c.sub > 0.2), balance: c.ride ? (Math.sin(t * 9) * 0.4 + 0.01) * Math.min(1, 0.3 + sp / 5) : 0, tilt: c.ride ? -c.ox * 0.5 : 0, t, lookX: Math.sin(t * 0.7) * 0.25, lookY: c.ride ? 0.35 : 0 });
  }
  render() { this.r.render(this.scene, this.cam); }
}
