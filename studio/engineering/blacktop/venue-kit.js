import * as T from 'three';

export const tau = Math.PI * 2;
export const vec = (x,y,z) => new T.Vector3(x,y,z);
export function seeded(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

export function paint(w,h,draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function mesh(parent,geometry,material,x=0,y=0,z=0) {
  const item = new T.Mesh(geometry,material);
  parent.add(item);
  item.position.set(x,y,z);
  return item;
}

// Bake each independently culled piece of the neighborhood into one indexed mesh.
// Local coordinates let us reuse the same bench, crowd and fence builders on all four sides.
const cube = new T.BoxGeometry();
const cylinders = new Map();
const axis = vec(0,1,0);
const rotation = new T.Quaternion();
const mat = new T.Matrix4(), normalMat = new T.Matrix3(), vertex = vec(), tint = new T.Color();
export function batch() {
  const positions=[], colors=[], normals=[], indices=[];
  let local;
  function place(x,z,angle,scale){
    local=new T.Matrix4().makeRotationY(angle).scale(vec(scale,scale,scale)).setPosition(x,0,z);
  }
  function add(shape,color,x,y,z,w,h,d,q) {
    const start=positions.length/3;
    mat.compose(vec(x,y,z),q,vec(w,h,d));
    if(local)mat.premultiply(local);
    normalMat.getNormalMatrix(mat);
    tint.set(color);
    for(let i=0;i<shape.attributes.position.count;i++){
      vertex.fromBufferAttribute(shape.attributes.position,i).applyMatrix4(mat);
      positions.push(vertex.x,vertex.y,vertex.z);
      vertex.fromBufferAttribute(shape.attributes.normal,i).applyMatrix3(normalMat).normalize();
      normals.push(vertex.x,vertex.y,vertex.z);
      colors.push(tint.r,tint.g,tint.b);
    }
    const list=shape.index.array;
    for(let i=0;i<list.length;i++)indices.push(start+list[i]);
  }
  function box(color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    add(cube,color,x,y,z,w,h,d,rotation.setFromEuler(new T.Euler(rx,ry,rz)));
  }
  function beam(color,a,b,r,R=r,n=8) {
    const ratio=Math.round(R/r*100)/100, key=n+'/'+ratio;
    if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(ratio,1,1,n));
    const v=vec(...b).sub(vec(...a)), length=v.length();
    const center=vec(...a).addScaledVector(v,.5);
    add(cylinders.get(key),color,center.x,center.y,center.z,r,length,r,
        rotation.setFromUnitVectors(axis,v.normalize()));
  }
  function build(parent,material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})) {
    const geometry = new T.BufferGeometry();
    for(const [name,values] of [['position',positions],['normal',normals],['color',colors]]){
      geometry.setAttribute(name,new T.Float32BufferAttribute(values,3));
    }
    geometry.setIndex(indices);
    return mesh(parent,geometry,material);
  }
  return {box,beam,build,place,vertices:()=>positions.length/3};
}
