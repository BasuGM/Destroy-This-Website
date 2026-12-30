type Point = {x:number,y:number}
// Add delta to body.velocity, then cap. Use once for Bomb or per 60 Hz step for held fields.
export function field(tool:'Bomb'|'Magnet'|'Black Hole', center:Point, body:Point, radius=260){
  const dx=body.x-center.x, dy=body.y-center.y, d=Math.hypot(dx,dy)
  if(radius<=0 || d>=radius) return {x:0,y:0,consume:false}
  if(tool==='Black Hole' && d<Math.min(24,radius*.2)) return {x:0,y:0,consume:true}
  const x=d?dx/d:1, y=d?dy/d:0, falloff=1-d/radius
  const radial=tool==='Bomb'?19:tool==='Magnet'?(d<10?0:-.85):-1.9
  const swirl=tool==='Black Hole'?.55:0
  return {x:(x*radial-y*swirl)*falloff,y:(y*radial+x*swirl)*falloff,consume:false}
}
export function cap(v:Point,max=24){
  const scale=Math.min(1,Math.max(0,max)/(Math.hypot(v.x,v.y)||1))
  return {x:v.x*scale,y:v.y*scale}
}
