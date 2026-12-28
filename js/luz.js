/* LUZ: céu, sol, lua e reflexos, de dia, no fim da tarde e de noite. */
import * as THREE from 'three';
const { PI } = Math, V = (...a) => new THREE.Vector3(...a);
const HORAS = {
  dia: { s: V(.5, .72, -.42), alto: '#2f7cc4', meio: '#7fbbe0', baixo: '#dfeaea', sol: '#fff0d2', forca: 3.2, amb: ['#d6e8f6', '#a59a7c', 1], nevoa: '#d3e2e6', exp: 1.02 },
  tarde: { s: V(.66, .5, -.5), alto: '#2f68a4', meio: '#8db6cc', baixo: '#f6c98e', sol: '#ffd9a6', forca: 3.3, amb: ['#cfe0f2', '#a97c58', .95], nevoa: '#ecc79e', exp: 1.04 },
  noite: { s: V(-.5, .66, .42), alto: '#0a1030', meio: '#1a2658', baixo: '#3a4478', sol: '#a9c0ff', forca: 1.25, amb: ['#7f93d8', '#3c3a58', 1.15], nevoa: '#27305e', exp: 1.18, n: 1 }
};
export class Luz {
  constructor(rend, cena, movel) {
    this.rend = rend; this.cena = cena; this.movel = movel; this.sol = new THREE.DirectionalLight('#fff', 3); this.amb = new THREE.HemisphereLight('#fff', '#888', 1); const s = this.sol; s.castShadow = true; s.shadow.mapSize.setScalar(movel ? 1024 : 2048); s.shadow.bias = -.0006; s.shadow.normalBias = .04; cena.add(s, s.target, this.amb); cena.fog = new THREE.Fog('#fff', 60, 330);
    this.ceu = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { s: { value: V(0, 1, 0) }, t: { value: 0 }, n: { value: 0 }, a: { value: new THREE.Color() }, m: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 d;uniform vec3 s,a,m,b;uniform float t,n;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float F(vec2 p){return N(p)*.5+N(p*2.1)*.27+N(p*4.3)*.15+N(p*9.)*.08;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(b,m,smoothstep(0.,.3,y));c=mix(c,a,smoothstep(.22,.95,y));float k=max(dot(v,s),0.);if(n<.5)c+=vec3(1.,.72,.4)*pow(k,7.)*.2+vec3(1.,.93,.78)*pow(k,420.)*3.;else{c+=vec3(.5,.6,1.)*pow(k,14.)*.18;c=mix(c,vec3(1.1,1.08,.95),smoothstep(.9982,.9986,k));vec2 q=floor(v.xz/(v.y+.35)*150.);float e=h(q);c+=step(.9965,e)*smoothstep(.02,.3,v.y)*(.5+.5*sin(t*2.+e*900.));}
if(v.y>.02){vec2 p=v.xz/(v.y+.16)*1.3+t*.005;float q=smoothstep(.5,.78,F(p)),l=smoothstep(.4,.9,F(p+s.xz*.18));c=mix(c,n<.5?mix(vec3(1.,.98,.94),mix(b,vec3(.7,.72,.8),.55),l):vec3(.13,.16,.33),q*smoothstep(.02,.16,v.y)*(n<.5?.9:.6));}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.ceu.frustumCulled = false; this.ceu.renderOrder = -1; cena.add(this.ceu);
  }
  poe(hora) { const H = this.H = HORAS[hora] || HORAS.dia, u = this.ceu.material.uniforms, d = this.dir = H.s.clone().normalize(); u.s.value.copy(d); u.n.value = H.n || 0; u.a.value.set(H.alto); u.m.value.set(H.meio); u.b.value.set(H.baixo); this.sol.color.set(H.sol); this.sol.intensity = H.forca; this.amb.color.set(H.amb[0]); this.amb.groundColor.set(H.amb[1]); this.amb.intensity = H.amb[2]; this.cena.fog.color.set(H.nevoa); this.rend.toneMappingExposure = H.exp;
    const s = new THREE.Scene(), c = this.ceu.clone(); s.add(c); const ch = new THREE.Mesh(new THREE.CircleGeometry(500, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: H.n ? '#20233c' : '#93856f' })); ch.position.y = -8; s.add(ch); const g = new THREE.PMREMGenerator(this.rend), a = this.alvo; this.alvo = g.fromScene(s, .03, .1, 700); this.cena.environment = this.alvo.texture; a?.dispose(); g.dispose(); }
  /* sombra: segue uma pessoa; com a tela dividida cobre o mapa */
  segue(x, y, z, raio) { const c = this.sol.shadow.camera, q = raio * 2 / this.sol.shadow.mapSize.x * 4; x = Math.round(x / q) * q; z = Math.round(z / q) * q; if (this.r !== raio) { this.r = raio; Object.assign(c, { left: -raio, right: raio, top: raio, bottom: -raio, near: 5, far: 190 }); c.updateProjectionMatrix(); } this.sol.target.position.set(x, y, z); this.sol.position.set(x, y, z).addScaledVector(this.dir, 90); }
}
