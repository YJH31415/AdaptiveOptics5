export type Sim={n:number;phase:Float32Array;corrected:Float32Array;psf:Float32Array;strehl:number;rms:number};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function simulate(n:number,r0:number,actuators:number,gain:number,enabled:boolean,altitudeDeg=60):Sim{
 const phase=new Float32Array(n*n),corrected=new Float32Array(n*n),psf=new Float32Array(n*n);let seed=314159;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296-.5;};
 const sinAlt=Math.max(0.12,Math.sin(clamp(altitudeDeg,5,90)*Math.PI/180));const effectiveR0=r0*Math.pow(sinAlt,0.6);const coarse=Math.max(3,Math.round(n/Math.max(2,effectiveR0))),grid=Array.from({length:coarse*coarse},()=>rand()*2.8);
 const at=(x:number,y:number)=>{const gx=x/(n-1)*(coarse-1),gy=y/(n-1)*(coarse-1),x0=Math.floor(gx),y0=Math.floor(gy),tx=gx-x0,ty=gy-y0,g=(a:number,b:number)=>grid[clamp(b,0,coarse-1)*coarse+clamp(a,0,coarse-1)];return(g(x0,y0)*(1-tx)+g(x0+1,y0)*tx)*(1-ty)+(g(x0,y0+1)*(1-tx)+g(x0+1,y0+1)*tx)*ty;};
 let sum=0,count=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,xx=(x-(n-1)/2)/(n/2),yy=(y-(n-1)/2)/(n/2);if(xx*xx+yy*yy>1)continue;const p=at(x,y);phase[i]=p;sum+=p*p;count++;}
 const rms=Math.sqrt(sum/count),spacing=Math.max(2,Math.floor(n/actuators));let coherent=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,xx=(x-(n-1)/2)/(n/2),yy=(y-(n-1)/2)/(n/2);if(xx*xx+yy*yy>1)continue;let local=0,ws=0;for(let ay=0;ay<=n;ay+=spacing)for(let ax=0;ax<=n;ax+=spacing){const w=Math.exp(-((x-ax)**2+(y-ay)**2)/(2*spacing*spacing));local+=at(clamp(ax,0,n-1),clamp(ay,0,n-1))*w;ws+=w;}const estimate=local/ws;corrected[i]=enabled?phase[i]-clamp(gain,0,1)*estimate:phase[i];coherent+=Math.cos(corrected[i]);psf[i]=Math.cos(corrected[i])**2;}
 return{n,phase,corrected,psf,strehl:clamp((coherent/count)**2,0,1),rms};
}