// Animated pixel-art night valley (cave waterfall, lake, river, flowers), drawn at 8fps
// Laid out on a 200x120 grid and painted at 2x (a 400x240 canvas). Water, sky and flowers use the finer grid;
// the mountain, its trees and the dithering stay on the 200x120 grid so the look matches the main page.
// The login page background. Designed in chat as a sketch; it is an art asset, not app logic.
/* eslint-disable */
// @ts-nocheck

/** Starts drawing the valley on the canvas and returns a function that stops it.
 *  onReady (optional) is called once, right after the first frame is fully drawn. */
export function startValley(canvas: HTMLCanvasElement, onReady?: () => void): () => void {
    let raf = 0;

    // -------------------
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),W=200,H=120,R=2,W2=W*R,H2=H*R,O='#060806';const IX=(x,y)=>Math.round(y*R)*W2+Math.round(x*R);
    const hs=(x,y)=>(((Math.round(x)*73856093)^(Math.round(y)*19349663))>>>0)%1000/1000;
    const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16),bay=(x,y)=>BY[(Math.round(y)&3)*4+(Math.round(x)&3)];
    const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
    const PAL={meadow:['#050805','#0A110A','#10190F','#162214','#1D2B1A','#263622'],alp:['#080907','#0E100C','#151811','#1C2017','#24281E','#2E3226'],pine:['#020403','#050A06','#09120B','#0E1A10','#142416','#1C301E'],gravel:['#0C0C0E','#18171A','#242226','#302E32','#3E3B3E','#4E4A4C'],water:['#04090F','#071422','#0B2238','#113652','#1A5274','#2C7A9A','#5AAAC4'],stone:['#0C0B0E','#18161A','#252229','#332F36','#443F46','#58525A'],rock:['#0A0A0D','#141318','#1D1B22','#27242C','#322E37','#3E3A44'],moss:['#081006','#0E1A0B','#142410','#1A2E14','#223A1A','#2C4822'],range:['#0A0D16','#10141F','#161B29','#1C2233','#232A3D','#2B3348']};
    const PR={};for(const k in PAL)PR[k]=PAL[k].map(rgb);
    const WF={edge:rgb('#3A6478'),body:rgb('#5890A8'),mid:rgb('#78B4C8'),hi:rgb('#A8DAE2'),foam:rgb('#C4E4EA')};
    const HZ=rgb('#232B40'),FOG=rgb('#2C3550');
    const sh=(pal,l,x,y)=>pal[cl(Math.floor(l*(pal.length-1)+bay(x,y)-.3),0,pal.length-1)];
    const moon=(x,y)=>{const d=Math.hypot(x-130,(y-25)*1.3);return .25*Math.max(0,1-d/120)};
    const f1=(x,s)=>Math.sin(x*.11+s)+.5*Math.sin(x*.23+s*2)+.25*Math.sin(x*.47+s*3)+.12*Math.sin(x*.97+s*5);
    const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hs(xi,yi),b=hs(xi+1,yi),c=hs(xi,yi+1),d=hs(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
    const fb=(x,y)=>vn(x,y)*.5+vn(x*2.1+5,y*2.1+3)*.3+vn(x*4.3+9,y*4.3+1)*.2;
    const n2=(x,y,s)=>(Math.sin(x*.21+y*.13+s)+Math.sin(x*.07-y*.31+s*2)+Math.sin(x*.43+y*.37+s*3)*.5)/2.5;
    const PX=40,PY=8;
    const PKS=[[36,8,.45,.34],[18,15,.5,.5],[57,18,.7,.45],[83,23,.6,.42]];
    const smin=(a,b,k)=>-k*Math.log(Math.exp(-a/k)+Math.exp(-b/k));
    const mtn=x=>{let y=99;for(const[px,py,ls,rs] of PKS)y=smin(y,py+(x<px?(px-x)*ls:(x-px)*rs),2.5);y+=(vn(x*.15,0)-.5)*3+(vn(x*.5,7)-.5)*1.1;return Math.min(y,64)};
    const gul=(x,y)=>fb(x*.2+1.6*vn(y*.09,3),y*.05);
    const rockL=x=>30+2.5*f1(x,7);const mfoot=x=>67+1.5*Math.sin(x*.13);
    const ridge=(x,y)=>(gul(x+1,y)-gul(x-1,y))*6;
    const FR=x=>46-10*Math.exp(-(((x-150)/14)**2))-13*Math.exp(-(((x-186)/12)**2))-7*Math.exp(-(((x-122)/14)**2))+f1(x,3)*.6;
    const MR=x=>53-5*Math.exp(-(((x-108)/13)**2))-7*Math.exp(-(((x-168)/15)**2))+f1(x,13)*.7;
    const hill=x=>57+2*Math.sin(x*.05+1)+f1(x,11)*.8;
    const FX=40,CY=28,FT=30,FB=57.5,LG=44,fw=y=>1.8+.3*Math.sin(y*.45)+(y-FT)*.03;
    const LC=[44,61.5],LR=[42,5.5];const topS=x=>57.3+.45*Math.sin(x*.4)+(hs(x,4)-.5)*.5;
    const lakeR=(x,y)=>{const dx=(x-LC[0])/LR[0],dy=(y-LC[1])/LR[1],th=Math.atan2(dy,dx);const rr=1+.07*Math.sin(3*th+1)+.05*Math.sin(5*th+2)+.03*Math.sin(9*th);return Math.hypot(dx,dy)/rr};
    const RP=[[66,65],[63,71],[59,79],[58,88],[66,96],[88,102],[114,100],[142,105],[172,108],[204,110]];
    const S=[];for(let k=0;k<RP.length-1;k++){const p0=RP[Math.max(0,k-1)],p1=RP[k],p2=RP[k+1],p3=RP[Math.min(RP.length-1,k+2)];for(let q=0;q<1;q+=.04){const t2=q*q,t3=t2*q;const f=(a,b,c,d)=>.5*(2*b+(-a+c)*q+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);S.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
    S.forEach((p,i)=>p.push(1.4+i/S.length*3.6));
    const N=W2*H2,E1=new Float32Array(N),E2=new Float32Array(N),E3=new Float32Array(N),E4=new Float32Array(N);const T=new Uint8Array(N),Lb=new Float32Array(N),J=new Float32Array(N),U=new Float32Array(N),Hz=new Float32Array(N),Fg=new Float32Array(N),RD=new Float32Array(N).fill(99);
    for(let Y=Math.floor(55*R);Y<H2;Y++)for(let X=Math.floor(40*R);X<W2;X++){const x=(X+.5)/R-.5,y=(Y+.5)/R-.5;let b=99;for(const p of S){const d=Math.hypot(x-p[0],y-p[1])-p[2];if(d<b)b=d}RD[Y*W2+X]=b}
    function pineTex(x,y,dens,sc){const cw=3*sc,ch=4*sc,hgt=5*sc;const cx0=Math.floor(x/cw),cy0=Math.floor(y/ch);let res=0;for(let cy=cy0-2;cy<=cy0;cy++)for(let cx=cx0-1;cx<=cx0+1;cx++){if(hs(cx*3+7,cy*5+3)>=dens)continue;const ax=cx*cw+cw/2+(hs(cx,cy)-.5)*cw*.6,ay=cy*ch+(hs(cy,cx)-.5)*ch*.5;const dy=y-ay;if(dy<0||dy>hgt)continue;const half=dy*.42+.2;if(Math.abs(x-ax)<=half)res=(x-ax)>half*.1?2:1}return res}
    const caveIn=(x,y)=>{const dy=y-(CY-5);if(dy<0||y>CY+1.5)return false;const half=dy<3.5?Math.sqrt(Math.max(0,12.25-(3.5-dy)**2))*1.5:5.25;return Math.abs(x-FX)<half+(hs(Math.round(y),3)-.5)*.6};
    for(let Y=0;Y<H2;Y++)for(let X=0;X<W2;X++){const x=(X+.5)/R-.5,y=(Y+.5)/R-.5,i=Y*W2+X;
    const ed=Math.min(x,W-1-x,y*1.6,(H-1-y)*2.2),vg=ed<10?ed/10:1;if(vg<1&&bay(x,y)>vg+.05*Math.sin(x*.3+y*.2)){T[i]=0;continue}
    const fogX=cl((x-62)/26,0,1);E1[i]=fogX*Math.exp(-(((y-53.5)/4)**2))*.75;E3[i]=x<100?Math.exp(-(((y-46.5)/2.2)**2))*.4*cl((100-x)/20,0,1):0;E4[i]=y>66?Math.exp(-(((y-75)/3)**2))*.3:0;
    if(y>=FT&&y<FB&&Math.abs(x-FX)<fw(y)){T[i]=8;U[i]=(x-FX)/fw(y);Hz[i]=.2;continue}
    if(y>=CY+1&&y<FT+.5&&Math.abs(x-FX)<2.6){T[i]=8;U[i]=9;Hz[i]=.2;continue}
    if(caveIn(x,y)){T[i]=24;U[i]=y;continue}
    const lr=lakeR(x,y),ts=topS(x),inL=lr<1&&y>=ts;
    if(!inL&&lr<1.35&&y>=ts-6&&y<73)E2[i]=(y<ts?Math.exp(-(((y-ts+2.5)/2)**2))*.5:cl((1.35-lr)/.3,0,1)*.4);
    if(inL||RD[i]<0){T[i]=10;U[i]=inL?0:cl((y-70)/38,0,1)*.6+cl((x-60)/140,0,1)*.4;let l=.22+moon(x,y)*.8;if(inL){const mi=Math.round((2*ts-y-1+.5)*R-.5)*W2+X,tm=T[mi];const k=cl(1-(y-ts)/9,0,1);if(tm===8)l+=.06*k;else if(tm===12)l-=.12*k;else if(tm===6||tm===19||tm===7)l+=(Lb[mi]-.3)*.5*k;else if(tm===24)l-=.12}Lb[i]=l;Hz[i]=inL?cl(.32-(y-ts)*.015,.2,.32):0;continue}
    if(lr<1&&y>=ts-1.2&&y<ts){T[i]=11;Lb[i]=.08;continue}
    if((lr<1.07&&y>=ts)||(RD[i]<1.3&&y>58)){T[i]=11;Lb[i]=.28+moon(x,y)*.5+(hs(x,y)<.25?-.12:0);continue}
    {const x=Math.floor(X/R),y=Math.floor(Y/R),ts=topS(x);
    if(!inL&&lr>=1.2&&lr<1.75&&y>ts-2&&y<LC[1]+LR[1]+4&&RD[i]>2.2){const sf=cl((Math.abs(x-LC[0])/LR[0]-.42)/.25,0,1)*(y<LC[1]+2?1:cl(1-(y-LC[1]-2)/8,0,1)*.9+.1*(x<LC[0]?1:0));const dens=cl(((lr-1.2)/.55)*.7+n2(x,y,12)*.2,0,.7)*sf*.5;if(dens>.05){const p=pineTex(Math.round(x),Math.round(y),dens,1);Hz[i]=.06;if(p){T[i]=12;Lb[i]=(p===2?.42:.18)+moon(x,y)*.5;continue}if(dens>.7){T[i]=12;Lb[i]=.05;continue}}}
    if(x>84&&y>=hill(x)&&y<72){const h=hill(x);const dens=cl(.85-(y-h)*.06+n2(x,y,5)*.3,0,.95)*(.2+.8*cl((x-84)/60,0,1));const p=pineTex(Math.round(x),Math.round(y),dens,.85);Hz[i]=.18;if(p){T[i]=12;Lb[i]=(p===2?.4:.18)+moon(x,y)*.5;continue}
    if(dens>.55){T[i]=12;Lb[i]=.05;continue}}
    if(y>=mtn(x)&&y<mfoot(x)){const m=mtn(x);Hz[i]=.1;if(y<m+1){T[i]=9;continue}
    const g=ridge(x,y),side=x>PX?.06:-.06;
    const nearC=caveIn(x-1.3,y)||caveIn(x+1.3,y)||caveIn(x,y+1.3);if(nearC&&!caveIn(x,y)&&y<CY+2.5){T[i]=6;Lb[i]=x>FX?.66:.46;continue}
    if(y>=CY+1.5&&y<CY+3&&Math.abs(x-FX)<7.5-(hs(x,9)*1.5)){T[i]=6;Lb[i]=y<CY+2.3?.62:.3;continue}
    if(Math.hypot((x-FX)/12,(y-CY)/9)<1){T[i]=6;Lb[i]=.36+cl(g,-.3,.3)*.15+moon(x,y)*.5;continue}
    const dw=Math.abs(x-FX),colL=Math.abs(x-LC[0])<LR[0]*.97,dS=colL?ts-y:99;
    const cw2=4.5+(y-FT)*.16+(vn(y*.4,5)-.5)*2;
    if(y>FT-2&&y<ts&&dw<cw2){const edge=dw>cw2-1.6;if(edge&&hs(x,y*3)<.45){T[i]=7;Lb[i]=.22+moon(x,y);continue}T[i]=6;Lb[i]=.34+moon(x,y)*.5;continue}
    if(dS<5){if(dS>2.2){const p=pineTex(Math.round(x),Math.round(y),.14,1);if(p){T[i]=12;Lb[i]=(p===2?.42:.18)+moon(x,y)*.5;continue}}T[i]=dS<1.6?11:19;Lb[i]=.34+moon(x,y)*.6+(hs(x,y)<.15?-.08:0);continue}
    const rk=rockL(x);
    if(y<rk+(bay(x,y)-.5)*4+n2(x,y,2)*3){T[i]=6;Lb[i]=.36+cl(g,-.3,.3)*.15+moon(x,y)*.5;continue}
    const dens=cl((y-rk-3)/12+n2(x,y,8)*.3,0,.92)*(colL?cl((dS-5)/8,.15,1):1)*cl((dw-cw2-3)/26,0,1)*.7*(1-.55*Math.exp(-(((x-94)/16)**2)));
    const p=pineTex(Math.round(x),Math.round(y),dens,1);if(p){T[i]=12;Lb[i]=(p===2?.42:.18)+moon(x,y)*.5;continue}
    if(dens>.75){T[i]=12;Lb[i]=.05;continue}
    T[i]=19;Lb[i]=.28+moon(x,y)*.5;continue}
    if(y<63&&y>=MR(x)&&x>60){Hz[i]=.38;T[i]=23;const p=pineTex(Math.round(x),Math.round(y),.55,.7);Lb[i]=.22+(p===2?.16:0)+(y-MR(x))*.004;continue}
    if(y<63&&y>=FR(x)){Hz[i]=.62;T[i]=22;const g=Math.sin((x-160)*.3+Math.sin(y*.3)*2);Lb[i]=.4+g*.06;continue}}
    if(y<63){T[i]=1;J[i]=hs(X*3+1,Y*5+2);U[i]=y;continue}
    Hz[i]=cl((90-y)/24,0,1)*.2;
    const e=(73-y)/7+n2(x,y,6)*.6+(bay(x,y)-.5)*.5;const lg=.28+(y-63)/57*.12+n2(x*.4,y*.8,1)*.06+moon(x,y)*.6;
    if(e>.3){T[i]=19;Lb[i]=lg}else{T[i]=5;Lb[i]=lg}}
    const img=ctx.createImageData(W2,H2);
    function base(t){for(let i=0;i<N;i++){const tp=T[i],o=i*4,X=i%W2,Y=(i/W2)|0,x=(X+.5)/R-.5,y=(Y+.5)/R-.5;img.data[o+3]=255;let c;
    if(!tp)c=[0,0,0];
    else if(tp===1){{const g=cl((U[i]-24)/36,0,1);c=bay(x,y)<(U[i]-14)/52?[24+g*16,24+g*2,58+g*8]:[12,13,36]}if(J[i]<.0045&&U[i]<46)c=hs(X*3+Y,Math.floor(t*1.5))<.2?[80,80,120]:J[i]<.0015?[200,196,240]:[140,140,190];const mx=x-172,my=y-11;if(mx*mx+my*my<=9&&(mx+1.5)**2+(my+.5)**2>5)c=[216,206,176]}
    else if(tp===9)c=rgb(O);
    else if(tp===24){c=U[i]>CY-1?[12,14,20]:[3,4,6]}
    else if(tp===8){const e=Math.abs(U[i]);if(U[i]===9){c=Math.abs(x-FX)>1.8?WF.edge:WF.mid}else if(e>.72){c=hs(x+7,Math.floor(y*.7-t*9))<.55?WF.edge:rgb('#2A3E4C')}else{const sp=.8+hs(x,1)*.5,s=((y*.11-t*sp+hs(x,0)*.9)%1+1)%1;c=s<.45?WF.mid:WF.body;if(y>FB-3&&bay(x,y)<.6)c=WF.foam}}
    else if(tp===10){const inLk=lakeR(x,y)<1,pg=U[i];let l=Lb[i]+(inLk?.012:.008+.06*pg)*Math.sin(t*(inLk?.5:.6+pg*.9)-x*.5+y*.9);if(!inLk&&pg>.35&&hs(x,Math.floor(y-t*(1+pg*2)))<(pg-.35)*.25)l+=.14;const r=Math.hypot(x-FX,(y-FB)*4);if(inLk&&r<14&&((r-t*2.5)%7+7)%7<1&&bay(x,y)<.35)l+=.07;c=sh(PR.water,l,x,y)}
    else{const pal=tp===22||tp===23?PR.range:tp===12?PR.pine:tp===5?PR.meadow:tp===19?PR.alp:tp===11?PR.gravel:tp===6?PR.rock:tp===7?PR.moss:PR.stone;const l=Lb[i];const d=tp===6?.55:(tp===5||tp===19||tp===11)?(bay(x,y)-.5)*.6+.5:bay(x,y);c=pal[cl(Math.floor(l*(pal.length-1)+d-.3),0,pal.length-1)]}
    let h=Hz[i];if(h>0)c=[c[0]+(HZ[0]-c[0])*h,c[1]+(HZ[1]-c[1])*h,c[2]+(HZ[2]-c[2])*h];
    let f=0;if(tp!==8&&tp!==1&&tp!==10&&tp){if(E1[i]>.01)f+=E1[i]*(.7+.3*vn(x*.07-t*.07,y*.35));if(E2[i]>.01)f+=E2[i]*(.4+.6*vn(x*.12+t*.08,y*.6+4));if(E3[i]>.01)f+=E3[i]*cl(vn(x*.09-t*.06,9)*1.4-.3,0,1);if(E4[i]>.01)f+=E4[i]*(.5+.5*vn(x*.06+t*.05,y*.3+2));f=Math.floor(cl(f,0,.75)*8+bay(x,y))/8}if(f>0)c=[c[0]+(FOG[0]-c[0])*f,c[1]+(FOG[1]-c[1])*f,c[2]+(FOG[2]-c[2])*f];
    img.data[o]=c[0];img.data[o+1]=c[1];img.data[o+2]=c[2]}ctx.putImageData(img,0,0)}
    const PF=(x,y,c)=>{const X=Math.round(x*R),Y=Math.round(y*R);if(X<0||Y<0||X>=W2||Y>=H2)return;if(!T[Y*W2+X])return;ctx.fillStyle=c;ctx.fillRect(X,Y,1,1)};const P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;if(!T[IX(x,y)])return;ctx.fillStyle=c;ctx.fillRect(x*R,y*R,R,R)};const st=1/R;
    function ell(cx,cy,rx,ry2,pal,bo=0){const r=Math.ceil(Math.max(rx,ry2))+1;for(let y=-r;y<=r;y+=st)for(let x=-r;x<=r;x+=st)if((x/(rx+.6))**2+(y/(ry2+.6))**2<=1)PF(cx+x,cy+y,O);
    for(let y=-r;y<=r;y+=st)for(let x=-r;x<=r;x+=st){const lx=x/rx,ly=y/ry2,d=lx*lx+ly*ly;if(d>1)continue;PF(cx+x,cy+y,sh(pal,.32+bo+lx*.2-ly*.26+moon(cx,cy)*1.2+(hs(cx+x,cy+y)<.1?-.12:0),cx+x,cy+y))}}
    function rock(x,y,rx,ry2,wet,t){ell(x,y,rx,ry2,PAL.stone,.06);if(wet){const f=Math.floor(t*2)%2,c=PAL.water[5];P(x+rx+1+f,y+ry2*.4,c);P(x-rx-1-f,y+ry2*.3,c)}}
    function pine(x,by,h,dark){const w=h*.34;for(let k=0;k<=h;k+=st){const y=by-h+k,tier=(k%Math.max(2,Math.round(h/4))),half=Math.max(.5,(k/h)*w*(1-.18*tier/(h/4)));for(let dx=-Math.ceil(half)-1;dx<=Math.ceil(half)+1;dx+=st){const ax=Math.abs(dx);if(ax<=half)PF(x+dx,y,sh(PAL.pine,(dx>0?.34:.14)-dark+moon(x,y)*.4,x+dx,y));else if(ax<=half+.6)PF(x+dx,y,O)}}for(let k=st;k<=3;k+=st){PF(x,by+k,'#0E0A08');PF(x+st,by+k,'#0E0A08')}}
    const SH=[];for(let k=0;k<26;k++){const th=.55+k/25*2.0+(hs(k,1)-.5)*.1;const dx=Math.cos(th),dy=Math.sin(th);const rr=1+.07*Math.sin(3*Math.atan2(dy,dx)+1)+.05*Math.sin(5*Math.atan2(dy,dx)+2);const x=LC[0]+LR[0]*dx*rr*1.03,y=LC[1]+LR[1]*dy*rr*1.03+.6;if(x>56||SH.length>=4)continue;const gb=T[IX(x,Math.round(y+r0(k)*.62+1.5))];if(gb!==11&&gb!==5&&gb!==19)continue;const z=hs(k,9);const r=r0(k);if(hs(k,13)<.45||z>.6)continue;SH.push([x,y,r])}
    SH.sort((a,b)=>a[1]-b[1]);function r0(k){const z=hs(k,9);return z<.2?2.4+hs(k,4)*1.2:1.5+hs(k,5)*.8}
    
    const PN=[[12,112,36,-.04],[26,119,25,-.02],[3,121,28,0],[191,105,34,-.04],[179,114,23,-.02]];const inPine=(x,y)=>PN.some(([px,pb,ph])=>y>=pb-ph-6&&y<=pb+3&&Math.abs(x-px)<=Math.max(0,y-(pb-ph))*.34+7);const FLW=[];for(const[cx,cy,n] of [[30,96,14],[150,90,12],[116,114,16],[170,94,10],[46,80,8],[72,86,8],[94,95,10],[186,100,8],[14,106,10],[140,111,12],[64,108,10],[128,82,6],[102,77,5],[84,114,12],[160,82,6]]){for(let k=0;k<n;k++){const a=hs(cx+k,cy)*6.28,r=Math.sqrt(hs(k,cx))*1;const x=cx+Math.cos(a)*r*(5+(cy-74)*.12),y=cy+Math.sin(a)*r*(1.8+(cy-74)*.05);const ii=IX(Math.round(x),Math.round(y));if(T[ii]!==5&&T[ii]!==19)continue;if(RD[ii]<2||inPine(x,y))continue;FLW.push([x,y,hs(k,cy+3)])}}FLW.sort((a,b)=>a[1]-b[1]);
    function flowers(t){for(const[x,y,v] of FLW){const sc=(y-74)/44,h=1+Math.round(sc*3),sw=Math.sin(t*.7+x*.3)*.3*sc;for(let k=st;k<=h;k+=st)PF(x+sw*k/h,y-k+1,sh(PAL.meadow,.45,x,y));const hx=x+sw,hy=y-h,col=sc<.35?(v<.5?'#38508A':'#4460A0'):v<.5?'#4864B8':'#6A8CDA',dk='#26345A';if(sc>.55){P(hx,hy,col);P(hx-1,hy,dk);P(hx+1,hy,dk);P(hx,hy-1,col);P(hx,hy+1,dk)}else P(hx,hy,col)}}
    function grass(x,y,n,t,ph,s){for(let i=0;i<n;i++){const bx=x+i*1.3*s-n*.6*s,h=Math.round((3+((i*7)%3))*s),sw=Math.sin(t*.8+ph+i*.4)*.7*s;for(let k=0;k<h;k+=st){const q=k/h;PF(bx+sw*q*q*1.6,y-k,sh(PAL.meadow,.5+moon(bx,y)-q*.1,bx,y-k));PF(bx+sw*q*q*1.6+st,y-k,sh(PAL.meadow,.42+moon(bx,y)-q*.1,bx,y-k));if(s>1.5&&q<.5)PF(bx+sw*q*q*1.6+1,y-k,sh(PAL.meadow,.35,bx,y-k))}}}
    const at=s=>S[cl(Math.round(s*(S.length-1)),0,S.length-1)];
    function flow(t){for(let k=0;k<24;k++){const s=(t*.03+k/24)%1;if(s<.18||hs(k,7)>s*1.3)continue;const p=at(s),q=at(s+.02),dx=q[0]-p[0],dy=q[1]-p[1],m=Math.hypot(dx,dy)||1,off=((k*7)%5-2)*p[2]*.3,x=p[0]-dy/m*off,y=p[1]+dx/m*off,len=1+Math.round(s*2);for(let j=0;j<len;j+=st){const xx=x+dx/m*j,yy=y+dy/m*j;const ii=IX(xx,yy);if(ii>=0&&ii<N&&RD[ii]<-.5)PF(xx,yy,sh(PAL.water,.4+s*.3+moon(xx,yy),xx,yy))}}}
    function mist(t){for(let k=0;k<22;k++){const p=(t*.07+hs(k,3))%1,x=FX+(hs(k,9)-.5)*16+Math.sin(t*.4+k)*2,y=FB-p*7,fade=(1-p)*.4;if(bay(x,y)>fade)continue;PF(x,y,p<.4?'#5E7888':'#42586A')}}
    function fallExtras(t){for(let y=FT+1;y<FB-2;y+=st){if(((y-t*10)%5+5)%5<3)PF(FX+4.5+Math.sin(y*.5)*.4,y,'#4E7080')}
    for(let k=0;k<8;k++){const p=(t*.5+hs(k,2))%1,x=FX+(hs(k,4)-.5)*10*(.4+p),y=FB-1-Math.sin(p*Math.PI)*4;if(p<.9)PF(x,y,p<.5?'#B8CED4':'#7E98A8')}}
    function splash(t){const f=Math.floor(t*4)%3;for(let i=-3;i<=3;i++){if((i+f)%2)continue;P(FX+i,FB-(Math.abs(i)<2?1:0),'#B8CED4')}}
    function firefly(t,cx,cy,a,b,c){const x=cx+a*Math.sin(t*.11+b)+10*Math.sin(t*.23+c)+3*Math.sin(t*.7+b),y=cy+7*Math.sin(t*.13+c)+4*Math.sin(t*.37+b)+1.5*Math.sin(t*.9+c),pul=.4+.6*Math.max(0,Math.sin(t*1.1+b))**2;if(pul>.5)for(const[dx,dy] of[[-1,0],[1,0],[0,-1],[0,1]])if(bay(x+dx,y+dy)<pul*.5)P(x+dx,y+dy,'#6A5E1A');P(x,y,pul>.6?'#E8DC70':pul>.45?'#C8B440':'#8A7A28')}
    function grade(t){const d=ctx.getImageData(0,0,W2,H2),a=d.data,pu=.85+.15*Math.sin(t*.8);for(let i=0;i<N;i++){if(!T[i])continue;const o=i*4,X=i%W2,Y=(i/W2)|0,x=(X+.5)/R-.5,y=(Y+.5)/R-.5;let r=a[o],g=a[o+1],b=a[o+2];const L=.3*r+.59*g+.11*b;r=L+(r-L)*1.4;g=L+(g-L)*1.4;b=L+(b-L)*1.4;const wa=Math.exp(-(((x-FX)/8)**2)-(((y-45)/15)**2))*.5*pu;const mh=Math.max(0,1-Math.hypot(x-172,(y-11)*1.2)/24)**2;a[o]=r+wa*2+mh*12;a[o+1]=g+wa*12+mh*10;a[o+2]=b+wa*16+mh*18}ctx.putImageData(d,0,0)}
    let lf=-1;
    function frame(ms){const fi=Math.floor(ms/1000*8);if(fi!==lf){lf=fi;const t=fi/8;base(t);
    splash(t);mist(t);
    for(const[x,y,r] of SH)rock(x,y,r*.6,r*.6*.62);
    
    flow(t);
    rock(30,110,5.5,3.2);rock(40,114,3,1.8);rock(22,116,2.2,1.4);
    for(const[px,pb,ph,pd] of PN)pine(px,pb,ph,pd);
    grass(48,92,3,t,2.4,1);grass(108,84,3,t,.5,.8);grass(132,90,3,t,2,.9);grass(76,108,4,t,1,1.4);grass(126,116,5,t,3.1,2);grass(160,116,5,t,1.6,2);grass(52,118,5,t,.9,2.2);flowers(t);
    firefly(t,100,90,26,0,1);firefly(t+40,150,100,24,2.1,3.7);firefly(t+90,80,108,18,4.2,.6);grade(t);
    // The first frame is on the canvas: tell the page once, then forget the callback so it never runs again
    if(onReady){onReady();onReady=undefined}}
    raf = requestAnimationFrame(frame)}
    // -------------------

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
}
