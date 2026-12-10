import { useEffect, useRef, useState, type RefObject } from "react";
import { findAstronomicalImage, type AstronomicalImage } from "./astronomy/imageSources";
import { createAOImageFrames, type ProcessedAstronomyFrames } from "./astronomy/imageProcessing";
type Props = { targetName:string; raHours:number|null; decDegrees:number|null; uncorrectedPsf:Float32Array; correctedPsf:Float32Array; idealPsf:Float32Array; psfSize:number; aoEnabled:boolean };
function draw(ref:RefObject<HTMLCanvasElement>, frame:ImageData|undefined) { const canvas=ref.current; if(!canvas||!frame)return; canvas.width=frame.width; canvas.height=frame.height; canvas.getContext("2d")?.putImageData(frame,0,0); }
export default function AstronomyImaging(props:Props) {
 const [image,setImage]=useState<AstronomicalImage|null>(null),[frames,setFrames]=useState<ProcessedAstronomyFrames|null>(null),[loading,setLoading]=useState(false),[processing,setProcessing]=useState(false),[error,setError]=useState("");
 const originalRef=useRef<HTMLCanvasElement>(null),idealRef=useRef<HTMLCanvasElement>(null),beforeRef=useRef<HTMLCanvasElement>(null),afterRef=useRef<HTMLCanvasElement>(null);
 // Network retrieval depends only on the selected target, never on AO slider changes.
 useEffect(()=>{if(!props.targetName.trim()){setImage(null);setFrames(null);setError("");return;}const controller=new AbortController();setLoading(true);setError("");setImage(null);setFrames(null);
 findAstronomicalImage({name:props.targetName,raHours:props.raHours,decDegrees:props.decDegrees,signal:controller.signal}).then(result=>{if(!controller.signal.aborted)setImage(result);}).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:"천체 이미지를 찾지 못했습니다.");}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});return()=>controller.abort();},[props.targetName,props.raHours,props.decDegrees]);
 // Recompute only the optical convolution when AO settings or PSFs change.
 useEffect(()=>{if(!image)return;const controller=new AbortController();setProcessing(true);setFrames(null);
 createAOImageFrames(image.url,props.uncorrectedPsf,props.correctedPsf,props.idealPsf,props.psfSize).then(result=>{if(!controller.signal.aborted)setFrames(result);}).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:"천체 영상 합성곱에 실패했습니다.");}).finally(()=>{if(!controller.signal.aborted)setProcessing(false);});return()=>controller.abort();},[image,props.uncorrectedPsf,props.correctedPsf,props.idealPsf,props.psfSize]);
 useEffect(()=>{if(!frames)return;draw(originalRef,frames.original);draw(idealRef,frames.ideal);draw(beforeRef,frames.beforeAO);draw(afterRef,frames.afterAO);},[frames]);
 return <section className="panel astronomy-imaging" id="astronomy-imaging"><div className="panel-head"><div><span className="eyebrow">04 / REAL ASTRONOMICAL IMAGE</span><h3>실제 천체 영상 · AO 시뮬레이션</h3></div><span className="tag">{props.aoEnabled?"AO CORRECTION ON":"AO CORRECTION OFF"}</span></div>
 {!props.targetName.trim()&&<p className="imaging-message">Stellarium에서 천체를 선택하면 실제 관측·탐사 이미지 검색을 시작합니다.</p>}
 {loading&&<p className="imaging-message">천체 데이터 검색 중…</p>}
 {processing&&<p className="imaging-message">현재 PSF를 적용해 천체 영상 계산 중…</p>}
 {error&&<div className="imaging-error">{error}<br/><small>천체 이름과 좌표를 확인하거나 다른 천체를 선택하세요. 일부 천체는 해당 조사 자료의 관측 범위에 없을 수 있습니다.</small></div>}
 {frames&&image&&<><div className="imaging-source"><b>{image.title}</b><span>{image.source} · {image.credit}</span></div><div className="imaging-grid"><div><h4>ORIGINAL REFERENCE</h4><canvas ref={originalRef}/><p>가져온 원본 자료</p></div><div><h4>IDEAL DIFFRACTION-LIMITED</h4><canvas ref={idealRef}/><p>이상적 PSF 적용 기준</p></div><div><h4>ATMOSPHERE · BEFORE AO</h4><canvas ref={beforeRef}/><p>대기 영향 PSF 적용</p></div><div><h4>AO CORRECTED</h4><canvas ref={afterRef}/><p>{props.aoEnabled?"잔여 위상 PSF 적용":"AO OFF · 보정 전과 동일"}</p></div></div><p className="imaging-note">{image.note} 현재 영상은 원본 이미지에 시뮬레이터 PSF를 합성곱한 교육용 결과입니다. 원본 자료 자체의 기존 PSF·대기 영향이 제거된 것은 아니므로 절대적인 과학 관측 복원 결과로 해석하면 안 됩니다. 이상적 PSF는 비교 기준이며, 원본 관측 자료의 기존 광학·대기 영향은 별도로 남아 있을 수 있습니다.</p><a className="imaging-link" href={image.url} target="_blank" rel="noreferrer">원본 데이터 열기 ↗</a></>}
 </section>;
}
