"use client";
import dynamic from "next/dynamic";
import { useState } from "react";

const WebGLUniform = dynamic(
  () => import("./WebGLUniform").then((mod) => mod.WebGLUniform),
  {
    ssr: false,
    loading: () => <div className="webgl-uniform" aria-busy="true" />,
  },
);

const garments = ["Blazer", "Shirt", "Trousers", "Skirt", "Sweater", "Sports top"] as const;
const colours = ["#102c51", "#ffffff", "#7b2639", "#416e4b", "#c49535"];
export function GarmentStudio() { const [kind,setKind]=useState<(typeof garments)[number]>("Blazer"); const [colour,setColour]=useState(colours[0]); const [logo,setLogo]=useState("#e5ae41"); return <section className="studio"><div className="studio-canvas"><WebGLUniform kind={kind} colour={colour} logo={logo}/><p className="drag-hint">Drag the garment to rotate</p></div><div className="studio-controls"><span className="eyebrow" style={{color:"#53738f"}}>Interactive 3D garment model</span><h1>Design every layer.</h1><p>Rotate the garment, choose a base colour, and preview a school-logo placement. This model is assembled from real WebGL meshes; an approved sample remains the manufacturing standard.</p><label>Garment<select value={kind} onChange={(e)=>setKind(e.target.value as typeof kind)}>{garments.map((item)=><option key={item}>{item}</option>)}</select></label><label>Uniform colour <div className="studio-swatches">{colours.map((item)=><button key={item} onClick={()=>setColour(item)} style={{background:item}} className={colour===item?"active":""}/>)}</div></label><label>Logo accent <input type="color" value={logo} onChange={(e)=>setLogo(e.target.value)}/></label></div></section>; }
