import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { garmentColor, getProduct, type Garment, type ShopProduct } from '../../data/shop';

type Scene = { file:string; masks:Partial<Record<Garment,string>>; crest:[number,number] };
const boyPants='M35 51 65 51 64 90 54 91 50 64 46 91 36 91Z';
const girlSkirt='M36 48 64 48 68 69 32 69Z';
const shoes='M35 89 46 89 47 97 32 97 32 93ZM54 89 65 89 68 97 53 97Z';
const shirt='M42 16 58 16 66 21 71 32 65 35 62 32 62 45 38 45 38 32 35 35 29 32 34 21Z';
const tie='M48 20 52 20 52 24 53 37 50 42 47 37 48 24Z';
const collar='M42 16 58 16 58 21 50 31 42 21Z';
const blazer='M41 16 33 20 28 36 28 51 32 51 37 36 37 51 63 51 63 36 68 51 72 51 72 36 67 20 59 16 55 21 50 34 45 21Z';
const sweater='M42 17 34 21 28 35 29 51 34 51 38 34 38 49 62 49 62 34 66 51 71 51 72 35 66 21 58 17 50 26Z';
const coat='M42 17 31 21 27 51 33 54 37 35 30 67 48 67 50 53 52 67 70 67 63 35 67 54 73 51 69 21 58 17 50 32Z';
const scrubTop='M43 16 34 20 29 29 35 34 38 32 38 49 62 49 62 32 65 34 71 29 66 20 57 16 50 23Z';
const scrubPants='M38 49 62 49 63 65 62 91 52 91 50 62 48 91 38 91 37 65Z';
const school = { shirt,tie,pants:boyPants,shoes };
function scene(file:string,masks:Scene['masks'],crest:Scene['crest']=[57,31]):Scene { return {file,masks,crest}; }
const scenes = {
  boy: [scene('boy-1',{...school,shirt:collar,blazer}),scene('boy-2',school),scene('boy-sweater',{...school,shirt:collar,sweater})],
  girl: [scene('girl-1',{...school,shirt:collar,skirt:girlSkirt,blazer}),scene('girl-2',{...school,skirt:girlSkirt}),scene('girl-sweater',{...school,shirt:collar,skirt:girlSkirt,sweater})],
  doctor: [scene('doctor-1',{coat,shirt:collar,scrubs:'M44 17 56 17 52 51 48 51Z',pants:'M36 65 64 65 64 90 54 91 50 67 46 91 36 91Z',shoes}),
    scene('doctor-2',{shirt:'M42 16 58 16 67 20 72 52 67 55 62 40 62 48 38 48 38 40 33 55 28 52 33 20Z',pants:boyPants,shoes}),scene('doctor-scrubs',{scrubs:scrubTop,pants:scrubPants,shoes})],
  nurse: [scene('nurse-1',{shirt:scrubTop,scrubs:scrubTop,pants:scrubPants,shoes}),scene('nurse-coat',{coat,scrubs:'M44 17 56 17 53 66 47 66Z',pants:scrubPants,shoes})],
  'college-men': [scene('college-men',{jacket:blazer,shirt:collar,pants:boyPants,shoes})],
  'college-women': [scene('college-women',{jacket:blazer,shirt:collar,pants:boyPants,shoes})],
} as const;

function photoFor(profile:keyof typeof scenes,worn:ShopProduct[]) {
  const has=(kind:Garment)=>worn.some(piece=>piece.garment===kind);
  switch(profile) {
    case 'boy': case 'girl': return scenes[profile][has('blazer') ? 0 : has('sweater') ? 2 : 1];
    case 'doctor': return scenes.doctor[has('coat') ? 0 : has('scrubs') ? 2 : 1];
    case 'nurse': return scenes.nurse[has('coat') ? 1 : 0];
    default: return scenes[profile][0];
  }
}

function rgb(hex:string) {
  return [1,3,5].map(index=>parseInt(hex.slice(index,index+2),16)/255);
}

const thumbnailFrames:Record<Garment,string>={
  blazer:'24 14 52 40',coat:'22 14 56 56',shirt:'23 13 54 38',sweater:'24 14 52 40',
  tie:'43 18 14 26',pants:'31 44 38 49',skirt:'28 43 44 33',shoes:'29 86 42 15',
  scrubs:'23 13 54 39',jacket:'24 14 52 40',
};
const photoUrl=(pose:Scene)=>'/uniform-studio/models/'+pose.file+'.webp';

export function FittingThumbnail({profile,item}:{profile:keyof typeof scenes;item:ShopProduct}) {
  const id=useId().replace(/[^\w-]/g,'');
  const variants=scenes[profile] as readonly Scene[];
  const pose=(item.garment==='shirt'||item.garment==='tie') && (profile==='boy'||profile==='girl')
    ? variants[1] : item.garment==='shirt'&&profile==='doctor' ? variants[1]
      : variants.find(variant=>variant.masks[item.garment]) ?? variants[0];
  const mask=pose.masks[item.garment] ?? (item.garment==='pants'?boyPants:undefined);
  if (!mask) return null;
  return <svg viewBox={thumbnailFrames[item.garment]} aria-hidden="true">
    <defs><clipPath id={id}><path d={mask}/></clipPath></defs>
    <image href={photoUrl(pose)} width="100" height="100" preserveAspectRatio="none" clipPath={`url(#${id})`} />
  </svg>;
}

const WIDTH=1000;
const HEIGHT=1506;
const imageCache=new Map<string,Promise<HTMLImageElement>>();
function loadImage(url:string) {
  const cached=imageCache.get(url);
  if(cached)return cached;
  const pending=new Promise<HTMLImageElement>((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>reject(new Error('A preview image failed to load.'));
    image.src=url;
  });
  imageCache.set(url,pending);
  void pending.catch(()=>{if(imageCache.get(url)===pending)imageCache.delete(url);});
  return pending;
}
const sweepRegions:Record<Garment,[number,number]>={
  shirt:[.07,.53],scrubs:[.07,.55],coat:[.07,.69],blazer:[.07,.55],sweater:[.07,.55],jacket:[.07,.55],
  tie:[.16,.44],pants:[.44,.95],skirt:[.39,.75],shoes:[.84,1],
};

function composite(ctx:CanvasRenderingContext2D,layer:CanvasRenderingContext2D,source:HTMLImageElement,pose:Scene,worn:ShopProduct[],outfit:Record<string,string>,badge?:HTMLImageElement) {
  ctx.clearRect(0,0,WIDTH,HEIGHT);
  ctx.drawImage(source,0,0,WIDTH,HEIGHT);
  for(const item of worn) {
    const shape=pose.masks[item.garment];
    const color=outfit[item.id];
    const sourceColor=item.slug==='navy-trousers'?'#474851':garmentColor(item);
    if(!shape||!color||color===sourceColor)continue;
    layer.save();
    layer.clearRect(0,0,WIDTH,HEIGHT);
    layer.scale(WIDTH/100,HEIGHT/100);
    layer.clip(new Path2D(shape));
    layer.drawImage(source,0,0,100,100);
    layer.restore();
    const pixels=layer.getImageData(0,0,WIDTH,HEIGHT);
    const values=rgb(color).map(channel=>channel*255);
    const base=rgb(sourceColor);
    const reference=(.2126*base[0]+.7152*base[1]+.0722*base[2])*255;
    const contrast=Math.min(.9,115/(reference+25));
    const data=pixels.data;
    for(let p=0;p<data.length;p+=4) {
      if(!data[p+3])continue;
      const shade=(.2126*data[p]+.7152*data[p+1]+.0722*data[p+2]-reference)*contrast;
      data[p]=values[0]+shade;
      data[p+1]=values[1]+shade;
      data[p+2]=values[2]+shade;
    }
    layer.putImageData(pixels,0,0);
    ctx.drawImage(layer.canvas,0,0);
  }
  if(badge) {
    const width=WIDTH*.06;
    const height=width*(badge.naturalHeight/badge.naturalWidth);
    ctx.drawImage(badge,pose.crest[0]*WIDTH/100,pose.crest[1]*HEIGHT/100,width,height);
  }
}

export default function FittingModel({profile,name,worn,outfit,crest,crestOn,angle,onPointerDown,onPointerMove,onLostPointerCapture,onKeyDown}:{
  profile:keyof typeof scenes;name:string;worn:ShopProduct[];outfit:Record<string,string>;crest:string;crestOn:boolean;angle:number;
  onPointerDown:(event:PointerEvent<HTMLDivElement>)=>void;
  onPointerMove:(event:PointerEvent<HTMLDivElement>)=>void;
  onLostPointerCapture:()=>void;
  onKeyDown:(event:KeyboardEvent<HTMLDivElement>)=>void;
}) {
  const oldRef=useRef<HTMLCanvasElement>(null);
  const nextRef=useRef<HTMLCanvasElement>(null);
  const lineRef=useRef<HTMLSpanElement>(null);
  const scratch=useRef<CanvasRenderingContext2D|null>(null);
  const previous=useRef<{pose:Scene;outfit:Record<string,string>;crest:string}|null>(null);
  const live=useRef({worn,outfit});
  live.current={worn,outfit};
  const pose=photoFor(profile,worn);
  const outfitKey=JSON.stringify(outfit);
  const badgeUrl=crestOn?crest:'';
  useEffect(()=>{
    const old=oldRef.current;
    const next=nextRef.current;
    const line=lineRef.current;
    if(!old||!next||!line)return;
    const from=old.getContext('2d');
    const to=next.getContext('2d');
    if(!scratch.current) {
      const hidden=document.createElement('canvas');
      hidden.width=WIDTH;
      hidden.height=HEIGHT;
      scratch.current=hidden.getContext('2d',{willReadFrequently:true});
    }
    const layer=scratch.current;
    if(!from||!to||!layer)return;
    let disposed=false;
    let frame=0;
    let painted=false;
    const selected=live.current;
    const reset=()=>{
      old.style.clipPath='';
      next.style.clipPath='inset(0 0 100% 0)';
      line.hidden=true;
    };
    const commit=()=>{
      from.clearRect(0,0,WIDTH,HEIGHT);
      from.drawImage(next,0,0);
      previous.current={pose,outfit:selected.outfit,crest:badgeUrl};
      reset();
    };
    void Promise.all([loadImage(photoUrl(pose)),badgeUrl?loadImage(badgeUrl).catch(()=>undefined):undefined]).then(([photo,badge])=>{
      if(disposed)return;
      const oldState=previous.current;
      composite(to,layer,photo,pose,selected.worn,selected.outfit,badge);
      painted=true;
      if(!oldState||matchMedia('(prefers-reduced-motion: reduce)').matches) {commit();return;}
      const changed=[...new Set([...Object.keys(oldState.outfit),...Object.keys(selected.outfit)])].filter(id=>oldState.outfit[id]!==selected.outfit[id]);
      const ranges=changed.flatMap(id=>{
        const piece=getProduct(id);
        return piece?[sweepRegions[piece.garment]]:[];
      });
      const wide=oldState.pose!==pose||!ranges.length;
      const min=wide?.02:Math.min(...ranges.map(range=>range[0]));
      const max=wide?.98:Math.max(...ranges.map(range=>range[1]));
      const time=performance.now();
      function step(now:number) {
        if(disposed)return;
        const progress=Math.min(1,(now-time)/720);
        if(progress===1){commit();return;}
        const blend=progress<.5?2*progress**2:1-(-2*progress+2)**2/2;
        const y=(min+(max-min)*blend)*100;
        old!.style.clipPath=`inset(${y}% 0 0 0)`;
        next!.style.clipPath=`inset(0 0 ${100-y}% 0)`;
        line!.style.top=`${y}%`;
        line!.hidden=false;
        frame=requestAnimationFrame(step);
      }
      step(time);
    }).catch(()=>{if(!disposed)reset();});
    return ()=>{
      disposed=true;
      cancelAnimationFrame(frame);
      if(painted)commit();
      else reset();
    };
  },[pose,outfitKey,badgeUrl]);

  return <div className="fitting-model" role="img" tabIndex={0} aria-label={name+' outfit preview. Use left or right arrow to tilt.'}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onLostPointerCapture={onLostPointerCapture} onKeyDown={onKeyDown}>
    <div className="fitting-spin" style={{transform:`rotateY(${angle}deg)`}}>
      <canvas ref={oldRef} width={WIDTH} height={HEIGHT} aria-hidden="true"/>
      <canvas ref={nextRef} width={WIDTH} height={HEIGHT} aria-hidden="true" style={{clipPath:'inset(0 0 100% 0)'}}/>
      <span ref={lineRef} className="fitting-sweep" hidden/>
    </div>
  </div>;
}
