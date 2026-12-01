import { useId, type PointerEvent } from 'react';
import { garmentColor, type Garment, type ShopProduct } from '../../data/shop';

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

export default function FittingModel({ profile,name,worn,outfit,crest,crestOn,angle,onPointerDown,onPointerMove,onLostPointerCapture }:{
  profile:keyof typeof scenes; name:string; worn:ShopProduct[]; outfit:Record<string,string>;
  crest:string; crestOn:boolean; angle:number;
  onPointerDown:(event:PointerEvent<SVGSVGElement>)=>void;
  onPointerMove:(event:PointerEvent<SVGSVGElement>)=>void;
  onLostPointerCapture:()=>void;
}) {
  const uid=useId().replace(/[^\w-]/g,'');
  const pose=photoFor(profile,worn);
  const photo=photoUrl(pose);
  const overlays=worn.filter(item=>pose.masks[item.garment] && outfit[item.id]!==garmentColor(item));
  return <svg className="fitting-model" viewBox="12 0 76 100" preserveAspectRatio="none" role="img" aria-label={name+' outfit preview'}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onLostPointerCapture={onLostPointerCapture}
    style={{transform:`perspective(900px) rotateY(${angle}deg)`}}>
    <defs>{overlays.map(item=>{
      const id=uid+'-'+item.garment;
      const channels=rgb(outfit[item.id]);
      const base=rgb(garmentColor(item));
      const source=.2126*base[0]+.7152*base[1]+.0722*base[2];
      const values=channels.map(channel=>{
        const intercept=channel - Math.min(.9,.45/(source+.1))*source;
        const contrast=Math.min(.9,.45/(source+.1));
        return `${.2126*contrast} ${.7152*contrast} ${.0722*contrast} 0 ${intercept}`;
      });
      return <g key={id}>
        <clipPath id={id+'-clip'}><path d={pose.masks[item.garment]}/></clipPath>
        <filter id={id+'-color'} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={values.join(' ')+' 0 0 0 1 0'} /></filter>
      </g>;
    })}</defs>
    <image key={photo} className="model-photo" href={photo} width="100" height="100" preserveAspectRatio="none" />
    {overlays.map(item=><image key={item.id} href={photo} width="100" height="100" preserveAspectRatio="none"
      clipPath={`url(#${uid}-${item.garment}-clip)`} filter={`url(#${uid}-${item.garment}-color)`} />)}
    {crest && crestOn && <image href={crest} x={pose.crest[0]} y={pose.crest[1]} width="6" height="6" />}
  </svg>;
}
