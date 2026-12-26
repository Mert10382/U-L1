/* 3D map stage: the model is a pre-rendered picture, smokes, throws and fire are drawn over it live.
   Every picture comes with the camera it was rendered with (SCENES[map].hero / .top .m), so a radar
   coordinate (0-100, the same numbers as in data.js) lands on the exact spot of the model. */
const SCENES={},SPRITES={};
const loadJS=(()=>{const c={};return src=>c[src]||(c[src]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete c[src];no(new Error(src))};document.head.appendChild(s)}))})();
const REDUCED=matchMedia("(prefers-reduced-motion:reduce)");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

const VS=`attribute vec4 p;attribute vec4 a;varying vec4 v;void main(){gl_Position=vec4(p.xy,0.,1.);v=a;gl_PointSize=1.;}`;
const HEAD=`precision highp float;varying vec4 v;uniform sampler2D uZ,uT;uniform vec2 uR,uD;uniform vec4 uA,uB;uniform float uTime;
/* uZ holds the height of the model at every pixel; the camera depth follows from it (uC) */
uniform vec4 uC;
float sceneZ(){vec2 q=gl_FragCoord.xy/uR;float z=uD.x+(uD.y-uD.x)*texture2D(uZ,vec2(q.x,1.-q.y)).r;q=q*2.-1.;return (z-uC.x)/(uC.y+uC.z*q.x+uC.w*q.y);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
const FS={
  /* smoke: v.xy = -1..1 in the sprite, v.z = depth of its centre. uA: frame, columns, rows, radius. uB: bloom, alpha */
  smoke:HEAD+`vec4 fr(float n,vec2 uv){float c=mod(n,uA.y),r=floor(n/uA.y);return texture2D(uT,(vec2(c,r)+clamp(uv,.004,.996))/uA.yz);}
  void main(){vec2 uv=v.xy*.5+.5;float f=floor(uA.x),n=uA.y*uA.z;vec4 c=mix(fr(mod(f,n),uv),fr(mod(f+1.,n),uv),fract(uA.x));
  float q=length(v.xy)/.80,front=v.z-uA.w*sqrt(max(0.,1.-q*q));
  float vis=smoothstep(-.05,.22,sceneZ()-front+.10);
  float grow=smoothstep(q*.9-.25,q*.9+.05,uB.x*1.35);
  gl_FragColor=c*vis*grow*uB.y;}`,
  /* soft shadow under a smoke */
  shadow:HEAD+`void main(){float d=length(v.xy);float k=smoothstep(1.,.35,d)*uB.y;gl_FragColor=vec4(0.,0.,0.,k*smoothstep(.12,.0,abs(sceneZ()-v.z)));}`,
  /* throw line: v.x = across (-1..1), v.y = along (0..1), v.z = depth. uA: head, tail fade, landing radius, glow pass */
  arc:HEAD+`void main(){float d=abs(v.x);float on=step(v.y,uA.x)*smoothstep(0.,.02,v.y)*(1.-smoothstep(1.-uA.z,1.-uA.z*.35,v.y)*uA.y);
  float vis=smoothstep(-.10,.02,sceneZ()-v.z+.04);
  if(uA.w>.5){float g=pow(1.-d,2.4)*uB.w;gl_FragColor=vec4(uB.rgb*g*on*vis,0.);return;}
  float e=1.-smoothstep(.72,1.,d);vec3 c=mix(uB.rgb,vec3(1.,.93,.86),(1.-d*d)*.62);float a=e*on*vis*uB.w;gl_FragColor=vec4(c*a,a);}`,
  /* light of the throw line on the floor */
  floor:HEAD+`void main(){float g=pow(1.-abs(v.x),2.)*step(v.y,uA.x)*smoothstep(0.,.1,v.y);gl_FragColor=vec4(uB.rgb*g*uB.w*smoothstep(.10,.02,abs(sceneZ()-v.z)),0.);}`,
  /* molotov: v.xy sprite, uB.x size 0..1 */
  fire:HEAD+`void main(){vec2 u=v.xy;float y=(1.-u.y)*.5;vec2 b=vec2(u.x,(u.y-.30)*1.75);
  float n=fbm(vec2(u.x*4.2,u.y*3.2+uTime*1.5)),m=fbm(vec2(u.x*9.+3.,u.y*6.+uTime*2.6));
  float w=1.-length(vec2(u.x,max(u.y-.30,0.)*1.75))/max(.05,uB.x);
  float base=1.-length(b)/max(.05,uB.x);
  float tip=smoothstep(.30,-.85,u.y);
  float f=smoothstep(.0,.55,w+(n*.95+m*.45-.72)*1.25-tip*1.25)*step(0.,w);
  float ground=smoothstep(0.,.5,base)*(.4+.6*m);
  float vis=smoothstep(-.05,.2,sceneZ()-v.z+.5);
  vec3 c=mix(vec3(.75,.06,.0),vec3(1.,.38,.04),smoothstep(.1,.55,f));c=mix(c,vec3(1.,.82,.38),smoothstep(.55,1.,f*(.55+n)));
  float g=max(0.,1.-length(vec2(u.x,(u.y-.22)*1.4)));
  gl_FragColor=vec4((c*f+vec3(.9,.18,.02)*ground*.5+vec3(1.,.3,.05)*g*g*.28*uB.x)*vis*uB.y,f*.72*vis*uB.y);}`,
  /* flash and HE: uA.x = age in seconds, uA.y = 0 flash, 1 HE */
  burst:HEAD+`void main(){float d=length(v.xy),t=uA.x;float n=fbm(v.xy*3.+uTime*.25);
  float a=atan(v.y,v.x);float core,ring;vec3 c;
  if(uA.y<.5){float k=exp(-t*2.2);core=exp(-d*d*(9.-6.*k))*(.42+1.9*k);float ry=pow(abs(cos(a*3.+.4)),24.)*exp(-d*3.6)*(.25+k);c=vec3(1.,.97,.9)*(core+ry);}
  else{float k=exp(-t*3.);float r=min(.82,.82*(1.-exp(-t*5.)));ring=smoothstep(.10,.0,abs(d-r+(n-.5)*.10))*(.30+1.3*k);core=exp(-d*d*(7.))*(.30+2.*k)*(.55+n);
    c=vec3(1.,.42,.10)*ring+mix(vec3(1.,.35,.06),vec3(1.,.9,.6),clamp(k+.2,0.,1.))*core;}
  gl_FragColor=vec4(c*smoothstep(1.,.75,d)*uB.y,0.);}`
};

class Stage{
  /* wrap: element that clips. view: "hero" | "top" */
  constructor(wrap,view){
    this.wrap=wrap;this.view=view;this.arcs=[];this.puffs=[];this.zoom=1;this.px=0;this.py=0;
    this.el=document.createElement("div");this.el.className="stage off";
    this.img=new Image();this.img.alt="";this.img.draggable=false;
    this.cv=document.createElement("canvas");this.pins=document.createElement("div");this.pins.className="pins";
    this.el.append(this.img,this.cv,this.pins);wrap.appendChild(this.el);
    this.on=false;this.setup();
  }
  /* WebGL draws the throws and smokes. Where the browser has none (graphics acceleration off, driver trouble) a plain canvas does it. */
  setup(){
    const cv=this.cv;this.g2=null;this.uploaded=null;this.sprite=null;this.initGL();
    if(!this.gl){this.g2=cv.getContext("2d");return}
    cv.addEventListener("webglcontextlost",e=>{e.preventDefault();if(cv!==this.cv)return;this.gl=null;
      /* the browser usually gives it back at once; if not, start over on a new canvas */
      this.lost=setTimeout(()=>{if(cv!==this.cv||this.gl)return;const n=document.createElement("canvas");n.width=cv.width;n.height=cv.height;cv.replaceWith(n);this.cv=n;this.setup();this.kick()},800)});
    cv.addEventListener("webglcontextrestored",()=>{if(cv!==this.cv)return;clearTimeout(this.lost);this.initGL();this.uploaded=null;this.sprite=null;this.kick()});
  }
  initGL(){
    const gl=this.gl=this.cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:false});
    if(!gl)return;
    this.pr={};
    for(const k in FS){
      const pr=gl.createProgram();
      [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS[k]]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
        if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(k,gl.getShaderInfoLog(o));gl.attachShader(pr,o)});
      gl.bindAttribLocation(pr,0,"p");gl.bindAttribLocation(pr,1,"a");gl.linkProgram(pr);
      const u={};["uZ","uT","uR","uD","uA","uB","uTime","uC"].forEach(n=>u[n]=gl.getUniformLocation(pr,n));this.pr[k]={pr,u};
    }
    this.buf=gl.createBuffer();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    this.tZ=gl.createTexture();this.tS=gl.createTexture();
  }
  tex(t,im,pre){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pre);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
  async load(id){
    const tok=this.tok=(this.tok||0)+1;
    if(this.id===id&&this.S)return true;
    this.el.classList.add("off");
    try{await loadJS(`assets/${id}.js?v=${window.V}`)}catch(e){return false}
    const S=SCENES[id][this.view],im=new Image();im.src=`assets/${id}-${this.view}.webp?v=${window.V}`;
    const z=new Image();z.src=S.depth;
    await Promise.all([im.decode().catch(()=>{}),z.decode().catch(()=>{}),loadSprite(this.view)]);
    if(tok!==this.tok)return false;
    this.clear();this.pins.innerHTML="";this.id=id;this.S=S;this.unit=S.unit;this.zimg=z;this.uploaded=null;
    this.img.src=im.src;this.layout();await new Promise(r=>requestAnimationFrame(r));
    this.el.classList.remove("off");this.kick();return true;
  }
  /* percent x,y + height in model units -> [x%, y%, depth] of the picture */
  at(x,y,z=0){const m=this.S.m,r=m.map(k=>k[0]*x+k[1]*y+k[2]*z+k[3]);return [(r[0]/r[2]+1)*50,(1-r[1]/r[2])*50,r[2]]}
  /* picture fraction 0..1 -> percent on the floor */
  inv(u,v){
    const m=this.S.m,X=u*2-1,Y=1-v*2;
    const a=m[0][0]-X*m[2][0],b=m[0][1]-X*m[2][1],e=X*m[2][3]-m[0][3],c=m[1][0]-Y*m[2][0],d=m[1][1]-Y*m[2][1],f=Y*m[2][3]-m[1][3],D=a*d-b*c;
    return {x:(e*d-b*f)/D,y:(a*f-e*c)/D};
  }
  layout(){
    if(!this.S||!this.frame)return;
    const f=this.frame(this.S);let {w,left,top}=f;const h=w*this.S.h/this.S.w;
    if(this.zoom>1){
      const cx=f.cx??left+w/2,cy=f.cy??top+h/2,Z=this.zoom,lim=(Z-1)*w*.42;
      this.px=clamp(this.px,-lim,lim);this.py=clamp(this.py,-lim,lim);
      left=cx-(cx-left)*Z+this.px;top=cy-(cy-top)*Z+this.py;w*=Z;
    }else this.px=this.py=0;
    const H=w*this.S.h/this.S.w;
    Object.assign(this.el.style,{width:w+"px",height:H+"px",left:left+"px",top:top+"px"});
    this.cssW=w;const dpr=Math.min(devicePixelRatio||1,2),s=Math.min(dpr,2300/w);
    const bw=Math.round(w*s),bh=Math.round(H*s);
    if(this.cv.width!==bw||this.cv.height!==bh){this.cv.width=bw;this.cv.height=bh}
    this.kick();
  }
  setZoom(z,ax,ay){
    z=clamp(z,1,3.2);const r=this.el.getBoundingClientRect(),w=this.wrap.getBoundingClientRect();
    if(ax==null){ax=w.left+(this.frame(this.S).cx||w.width/2);ay=w.top+(this.frame(this.S).cy||w.height/2)}
    const u=(ax-r.left)/r.width,v=(ay-r.top)/r.height;this.zoom=z;this.layout();
    const q=this.el.getBoundingClientRect();this.px+=ax-(q.left+u*q.width);this.py+=ay-(q.top+v*q.height);this.layout();
  }
  clear(){this.arcs=[];this.puffs=[];this.kick()}
  /* throws: [{from:[x,y]|null, to:[x,y], type, hgt, r, delay, color, dim}] */
  play(list,{instant=false}={}){
    this.arcs=[];this.puffs=[];const now=performance.now()/1000,still=instant||REDUCED.matches&&this.view!=="top"; /* on the map the throw is what was asked for, so it plays even with reduced motion */
    /* throws at the same spot land together, and the smoke opens only when they land */
    const flight=o=>{const L=Math.hypot(o.from[0]-o.to[0],o.from[1]-o.to[1])*this.unit;return clamp(.55+L*.09,.7,1.35)},
      land={},key=o=>o.to.join()+"|"+(o.delay||0);
    list.forEach(o=>{if(o.from)land[key(o)]=Math.max(land[key(o)]||0,flight(o))});
    list.forEach((o,i)=>{
      const start=still?-99:now+(o.delay||0);const dur=land[key(o)],t0=start+(dur||.15);
      const r=o.r||this.trueR();
      if(o.from){
        const a=this.at(...o.from),L=Math.hypot(o.from[0]-o.to[0],o.from[1]-o.to[1])*this.unit;
        const hgt=o.hgt||clamp(L*(this.view==="top"?.16:.26),.35,this.view==="top"?1.3:2.1);
        const n=72,pts=[],fl=[];
        for(let k=0;k<=n;k++){const t=k/n,x=o.from[0]+(o.to[0]-o.from[0])*t,y=o.from[1]+(o.to[1]-o.from[1])*t;
          pts.push(this.at(x,y,.25+(.12-.25)*t+4*hgt*t*(1-t)));fl.push(this.at(x,y,.004))}
        this.arcs.push({pts,fl,start,dur,col:o.color||[1,.52,.24],land:o.type==="smoke"?clamp(r*1.05/Math.hypot(L,hgt*2),.03,.4):.01,dim:o.dim?.35:1});
      }
      if(!o.dim)this.puffs.push({x:o.to[0],y:o.to[1],type:o.type||"smoke",r,t0,seed:i*5.3});
    });
    this.kick();
  }
  /* CS2 smoke: 144 units radius. Mirage measures 3790 units across its model, Dust 2 about 4260. */
  trueR(){return {mirage:.38,dust2:.34}[this.id]||.36}
  kick(){if(this.on&&!this.raf)this.raf=requestAnimationFrame(t=>this.tick(t))}
  start(){this.on=true;this.layout();this.kick()}
  stop(){this.on=false;cancelAnimationFrame(this.raf);this.raf=0}
  tick(ms){
    this.raf=0;if(!this.on||!this.S)return;
    const now=ms/1000,moving=this.arcs.some(a=>now<a.start+a.dur+.1)||this.puffs.some(p=>now<p.t0+1.6);
    /* smooth while something flies, about 30 fps when the smoke only drifts */
    if(moving||REDUCED.matches||!this.last||ms-this.last>30){this.last=ms;this.draw(now)}
    if(!document.hidden&&(moving||this.puffs.length&&!REDUCED.matches))this.kick();
  }
  quad(name,verts,A,B,add){
    const gl=this.gl,{pr,u}=this.pr[name];gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);
    gl.uniform1i(u.uZ,0);gl.uniform1i(u.uT,1);gl.uniform2f(u.uR,this.cv.width,this.cv.height);gl.uniform2f(u.uD,this.S.z[0],this.S.z[1]);
    gl.uniform4f(u.uC,...this.S.c);gl.uniform4f(u.uA,...A);gl.uniform4f(u.uB,...B);gl.uniform1f(u.uTime,this.now%1000);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,verts.length/8);
  }
  /* camera-facing square around a point, size in model units */
  board(x,y,z,s,dy=0){
    const c=this.at(x,y,z),k=this.S.f*s/c[2]/2,X=c[0]/50-1,Y=1-c[1]/50,asp=this.S.w/this.S.h,o=[];
    for(const [i,j] of [[-1,1],[1,1],[-1,-1],[1,-1]])o.push(X+i*k,Y+(-j+dy)*k*asp,0,1,i,j,c[2],0);
    return new Float32Array(o);
  }
  ribbon(pts,wd){ /* wd = half width in model units */
    const asp=this.S.w/this.S.h,o=[],n=pts.length;
    for(let i=0;i<n;i++){
      const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
      let dx=b[0]-a[0],dy=-(b[1]-a[1])/asp;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
      const k=Math.max(this.S.f*wd/p[2],2.0/this.cv.width),X=p[0]/50-1,Y=1-p[1]/50;
      for(const s of [-1,1])o.push(X-dy*k*s,Y+dx*k*s*asp,0,1,s,i/(n-1),p[2],0);
    }
    return new Float32Array(o);
  }
  /* the same scene without WebGL */
  flat(now){
    const c=this.g2,W=this.cv.width,H=this.cv.height,sp=SPRITES[this.view];c.clearRect(0,0,W,H);c.lineCap=c.lineJoin="round";
    const px=q=>[q[0]/100*W,q[1]/100*H],size=(q,m)=>this.S.f*m/q[2]*W/4; /* model units -> half size in pixels */
    const glow=(x,y,R,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)};
    for(const p of this.puffs.filter(p=>now>=p.t0).sort((a,b)=>this.at(b.x,b.y)[2]-this.at(a.x,a.y)[2])){
      const t=now-p.t0,e=1-Math.pow(1-clamp(t/.95,0,1),3);
      if(p.type==="smoke"&&sp&&sp.img){
        const q=this.at(p.x,p.y,sp.z*(p.r/sp.r)),[x,y]=px(q),h=size(q,sp.size*(p.r/sp.r)*(.45+.55*e)),n=sp.cols*sp.rows,f=REDUCED.matches?0:(now/sp.sec*n+p.seed)%n,w=sp.img.naturalWidth/sp.cols,k=sp.img.naturalHeight/sp.rows;
        glow(x,y,h*1.1,"0,0,0",.45*e);
        const put=(i,a)=>{c.globalAlpha=a;c.drawImage(sp.img,i%sp.cols*w,Math.floor(i/sp.cols)*k,w,k,x-h,y-h,2*h,2*h)},i=Math.floor(f),a=clamp(t/.18,0,1);
        put(i,a);put((i+1)%n,a*(f-i));c.globalAlpha=1;
      }else if(p.type!=="smoke"){
        const q=this.at(p.x,p.y,.15),[x,y]=px(q),h=size(q,p.r*2.6)*(.4+.6*e),b=.55+.45*Math.exp(-t*2.5);c.globalCompositeOperation="lighter";
        if(p.type==="flash")glow(x,y,h,"255,247,230",b);else{glow(x,y,h,"255,90,20",b*.9);glow(x,y,h*.5,"255,200,90",b*(REDUCED.matches?.8:.8+.12*Math.sin(now*9+p.seed)))}
        c.globalCompositeOperation="source-over";
      }
    }
    for(const a of this.arcs){
      const h=clamp((now-a.start)/a.dur,0,1);if(h<=0)continue;
      const n=a.pts.length-1,m=Math.max(1,Math.round(h*n)),col=a.col.map(v=>Math.round(v*255)).join(),u=size(a.pts[0],.054);
      for(const [w,o] of [[u*5,.18],[Math.max(2,u*2),1]]){c.beginPath();for(let i=0;i<=m;i++)c.lineTo(...px(a.pts[i]));c.strokeStyle=`rgba(${col},${o*(a.dim<1?.3:1)})`;c.lineWidth=w;c.stroke()}
      if(h<1){const q=a.pts[m],[x,y]=px(q);glow(x,y,size(q,.36),"255,250,240",1)}
    }
  }
  draw(now){
    if(this.g2&&this.S)return this.flat(now);
    const gl=this.gl;if(!gl||!this.S)return;this.now=now;
    if(!this.uploaded&&this.zimg&&this.zimg.naturalWidth){gl.activeTexture(gl.TEXTURE0);this.tex(this.tZ,this.zimg);this.uploaded=true}
    const sp=SPRITES[this.view];
    if(!this.sprite&&sp&&sp.img){gl.activeTexture(gl.TEXTURE1);this.tex(this.tS,sp.img,true);this.sprite=sp}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tZ);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.tS);
    gl.viewport(0,0,this.cv.width,this.cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    const live=this.puffs.filter(p=>now>=p.t0).sort((a,b)=>this.at(b.x,b.y)[2]-this.at(a.x,a.y)[2]);
    for(const p of live)if(p.type==="smoke"&&sp){ // contact shadow, lying on the floor
      const g=sstep(0,.8,now-p.t0),R=p.r*1.45/this.unit,o=[];
      for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const c=this.at(p.x+i*R,p.y+j*R,0);o.push(c[0]/50-1,1-c[1]/50,0,1,i,j,c[2],0)}
      this.quad("shadow",new Float32Array(o),[0,0,0,0],[0,.62*g,0,0]);
    }
    for(const a of this.arcs){const h=clamp((now-a.start)/a.dur,0,1);if(h<=0)continue;this.quad("floor",this.ribbon(a.fl,.13),[h,0,0,0],[...a.col,.16*a.dim])}
    for(const p of live){
      const t=now-p.t0;
      if(p.type==="smoke"&&sp){
        const g=1-Math.pow(1-clamp(t/.95,0,1),3),s=sp.size*(p.r/sp.r)*(.45+.55*g),k=sp.cols*sp.rows,fr=REDUCED.matches?0:((now/sp.sec*k+p.seed)%k);
        this.quad("smoke",this.board(p.x,p.y,sp.z*(p.r/sp.r),s),[fr,sp.cols,sp.rows,p.r*1.2*g],[g,clamp(t/.18,0,1),0,0]);
      }else if(p.type==="molly"){const g=1-Math.pow(1-clamp(t/.7,0,1),2);this.quad("fire",this.board(p.x,p.y,.12,p.r*2.7,.22),[0,0,0,0],[g*.98,clamp(t/.15,0,1),0,0])}
      else if(p.type==="flash"||p.type==="he")this.quad("burst",this.board(p.x,p.y,.2,p.r*(p.type==="he"?3.4:4.2)),[t<0?0:Math.min(t,90),p.type==="he"?1:0,0,0],[0,1,0,0]);
    }
    for(const a of this.arcs){
      const h=clamp((now-a.start)/a.dur,0,1);if(h<=0)continue;const e=h<1?0:1;
      this.quad("arc",this.ribbon(a.pts,.15),[h,e,a.land,1],[...a.col,.20*a.dim]);
      this.quad("arc",this.ribbon(a.pts,.027),[h,e,a.land,0],[a.col[0],a.col[1]+.1,a.col[2]+.12,a.dim<1?.3:1]);
      if(h<1){const n=a.pts.length-1,q=a.pts[Math.min(n,Math.round(h*n))],k=this.S.f*.16/q[2],asp=this.S.w/this.S.h,X=q[0]/50-1,Y=1-q[1]/50,o=[];
        for(const [i,j] of [[-1,1],[1,1],[-1,-1],[1,-1]])o.push(X+i*k,Y-j*k*asp,0,1,i,j,q[2],0);
        this.quad("burst",new Float32Array(o),[.05,0,0,0],[0,.8,0,0])}
    }
  }
}
async function loadSprite(view){
  await loadJS(`assets/smoke-${view}.js?v=${window.V}`).catch(()=>{});const s=SPRITES[view];if(!s||s.img)return;
  const i=new Image();i.src=s.src;await i.decode().catch(()=>{});s.img=i;
}
addEventListener("resize",()=>dispatchEvent(new Event("stage-resize")));
