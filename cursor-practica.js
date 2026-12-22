import {Vector3,Raycaster,Plane} from 'three'
export function crearCursor(){
 const ray=new Raycaster(),plane=new Plane(new Vector3(0,1,0)),point=new Vector3()
 const start=new Vector3(),feet=new Vector3(),top=new Vector3()
 const cursor={point,x:0,y:0,hit:false,yaw:0}
 return (mouse,camera,p,r,width,height)=>{
  const x=mouse.x*2/width-1,y=1-mouse.y*2/height
  cursor.x=mouse.x;cursor.y=mouse.y
  feet.copy(r).project(camera)
  top.copy(r);top.y+=1.85;top.project(camera)
  start.copy(p);start.y+=1.18;start.project(camera)
  // Distancia en píxeles desde el centro del rival al rayo de pantalla.
  const dx=(x-start.x)*width/2,dy=(y-start.y)*height/2
  const rx=(feet.x-start.x)*width/2,ry=((feet.y+top.y)*.5-start.y)*height/2
  const len=Math.hypot(dx,dy),radius=.36*camera.zoom*width/(camera.right-camera.left)+2
  const direct=Math.abs((x-feet.x)*width/2)<=radius&&y>=feet.y-4/height&&y<=top.y+4/height
  const extent=Math.max(radius,(top.y-feet.y)*height*.21)
  const crosses=len>5&&dx*rx+dy*ry>0&&Math.abs(dx*ry-dy*rx)<=Math.hypot(dx*extent,dy*radius)
  cursor.hit=direct||crosses
  ray.setFromCamera({x,y},camera)
  plane.constant=-p.y-1.18
  ray.ray.intersectPlane(plane,point)
  if(direct){
   // Mantener la proyección exacta del cursor a la profundidad del rival.
   point.set(x,y,feet.z+(top.z-feet.z)*(y-feet.y)/(top.y-feet.y)).unproject(camera)
  }
  const dest=cursor.hit?r:point
  cursor.yaw=Math.hypot(dest.x-p.x,dest.z-p.z)<.06?null:Math.atan2(dest.x-p.x,dest.z-p.z)
  return cursor
 }
}
