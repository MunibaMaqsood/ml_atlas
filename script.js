/* ---------- Catalog data: name, family, type, idea, equations, use, strengths, limits, key settings ---------- */
const ALGOS=[
["k-nearest neighbours (kNN)", "Classification", "Supervised", "Predicts a query from the labels or values of its closest training examples. There is no training step, so the data is the model.", "ŷ = mode{ yᵢ : xᵢ ∈ Nₖ(x) }\nRegression: ŷ = mean of the k neighbours’ y\nd(x, x′) = ‖x − x′‖₂ or Manhattan ‖x − x′‖₁", "Modest datasets where distance is meaningful: local classification and similarity tasks.", "A simple nonparametric baseline that adapts to local structure.", "Weak with irrelevant features and in high dimensions. Prediction is slow on large data. Needs scaled features.", "Neighbours k, distance metric"],
["Naive Bayes", "Classification", "Supervised", "Estimates class probabilities with Bayes’ rule, assuming the features are independent once the class is known.", "P(c | x) ∝ P(c) · Πⱼ P(xⱼ | c)\nPredict c = argmax P(c | x)\nGaussian version: P(xⱼ | c) = N(xⱼ; μⱼc, σ²ⱼc)", "A fast probabilistic baseline: spam filtering and document categorisation.", "Efficient, with interpretable probabilistic scores.", "Correlated features make the probabilities poorly calibrated.", "Class prior, likelihood model"],
["Linear regression", "Regression", "Supervised", "Predicts a number as a weighted sum of the features. The weights minimise the squared error.", "ŷ = β₀ + β₁x₁ + β₂x₂\nL = (1/n) Σᵢ (yᵢ − ŷᵢ)²\nClosed form: β = (XᵀX)⁻¹ Xᵀy\nGradient descent: β ← β − η∇L", "Roughly linear relationships: house prices, sales, demand, energy use. Inspect the residuals.", "Interpretable coefficients and a strong predictive baseline.", "Misses non-linear patterns, is sensitive to outliers and can extrapolate badly.", "Learning rate η, noise"],
["Logistic regression", "Classification", "Supervised", "Models a binary class probability as the sigmoid of a linear score, then applies a probability threshold.", "p = σ(z) = 1 / (1 + e⁻ᶻ),  z = wᵀx + b\nL = −mean[ y ln p + (1 − y) ln(1 − p) ]\nPredict 1 if p ≥ t", "Churn, pass/fail and fraud classification baselines.", "An interpretable baseline with probabilities and an adjustable threshold.", "Assumes linear log-odds. Needs engineered features for non-linear patterns.", "Learning rate η, threshold t"],
["Support vector machine (SVM)", "Classification", "Supervised", "Seeks the decision boundary with the largest margin while penalising points that violate it.", "min ½‖w‖² + C · mean max(0, 1 − yᵢ(wᵀxᵢ + b)),  yᵢ ∈ {−1, +1}\nKernels replace xᵢ·xⱼ with a similarity K(xᵢ, xⱼ)", "Text classification and geometric separation on small to medium feature sets.", "The margin acts as regularisation, which often gives strong baselines.", "Features must be scaled. C and the kernel need tuning. Costly on large datasets.", "Penalty C, kernel or feature map"],
["Decision tree", "Classification", "Supervised", "Recursively splits feature space with simple feature tests, choosing the split that most reduces impurity.", "Gini = 1 − Σₖ pₖ²\nEntropy H = −Σₖ pₖ log₂ pₖ\nGain = impurity(parent) − Σ (nᵢ/n) · impurity(childᵢ)", "Interpretable tabular decisions: risk scoring and decision analysis.", "Handles non-linear interactions and yields readable rules.", "Deep trees overfit and the regions are axis-aligned. Limit the depth.", "Maximum depth, Gini or entropy"],
["Random forest", "Ensembles", "Supervised", "Combines many trees, each trained on a bootstrap sample and a random subset of features at each split.", "Classification: ŷ = mode{ T₁(x), …, T_B(x) }\nRegression: ŷ = (1/B) Σᵦ Tᵦ(x)", "Non-linear tabular patterns, demand estimation and feature exploration.", "Diverse trees cut variance, so it is more stable than a single tree.", "Less transparent than a single small tree, and heavier to train and store.", "Number of trees B, depth"],
["Principal component analysis (PCA)", "Dimensionality", "Unsupervised", "Finds orthogonal directions of maximum variance and projects the data onto a lower-dimensional subspace.", "Σvⱼ = λⱼvⱼ\nZ = (X − μ)V_q\nExplained variance = Σⱼ≤q λⱼ / Σⱼ λⱼ", "Compression, correlated sensor features and exploratory plots.", "Compresses correlated variables and supports visualisation.", "Captures only linear structure. Components are hard to interpret. Standardise first if scales differ.", "Number of components q, correlation"],
["Manifold learning", "Dimensionality", "Unsupervised", "Finds low-dimensional coordinates for data with curved intrinsic geometry. Covers MDS, Isomap and LLE.", "MDS stress = Σᵢ<ⱼ (‖zᵢ − zⱼ‖ − dᵢⱼ)²\nLLE: min Σᵢ ‖zᵢ − Σⱼ wᵢⱼ zⱼ‖²\nIsomap: MDS on graph shortest-path distances", "Exploratory embeddings of curved data, image features and sensor patterns.", "Unrolls structure that a linear projection would overlap or distort.", "Depends on the neighbourhood size, and a disconnected neighbour graph breaks it.", "Method, neighbourhood size"],
["K-means clustering", "Unsupervised", "Unsupervised", "Partitions samples into k compact clusters by minimising the within-cluster squared distance.", "J = Σⱼ Σ_{xᵢ∈Cⱼ} ‖xᵢ − μⱼ‖²\nAssign to nearest μⱼ, then μⱼ = mean(Cⱼ)\nSilhouette sᵢ = (bᵢ − aᵢ) / max(aᵢ, bᵢ)", "Customer segmentation, grouping sensor states, exploratory clustering.", "Finds groups without labels and runs quickly.", "Sensitive to initialisation, outliers and the choice of k. Prefers compact clusters of similar scale.", "Clusters k, noise"]
];
const FK={Regression:"reg",Classification:"cls",Ensembles:"ens",Unsupervised:"uns",Dimensionality:"dim"};
function initials(nm){const w=nm.replace(/\(.*?\)/g,"").split(/[\s-]+/).filter(Boolean);return(w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).toUpperCase();}
const FAMILIES=["All","Regression","Classification","Ensembles","Unsupervised","Dimensionality"];

/* ---------- Catalog UI ---------- */
(function(){
  const cards=document.getElementById('cards'),chips=document.getElementById('chips'),q=document.getElementById('q'),shown=document.getElementById('shown'),toggle=document.getElementById('toggleAll');
  let fam='All',open=false;
  const counts=document.getElementById('counts');
  [[ALGOS.length,'algorithms'],[new Set(ALGOS.map(a=>a[1])).size,'families'],[6,'live labs'],[0,'']].slice(0,3).forEach(([n,l])=>{const s=document.createElement('span');const b=document.createElement('b');b.textContent=n;s.append(b,l);counts.append(s);});
  FAMILIES.forEach(f=>{const b=document.createElement('button');b.className='chip';b.type='button';b.textContent=f;if(f!=='All'){b.classList.add('fc');b.style.setProperty('--f','var(--f-'+FK[f]+')');}b.setAttribute('aria-pressed',f==='All');b.onclick=()=>{fam=f;[...chips.children].forEach(c=>c.setAttribute('aria-pressed',c.textContent===f));draw();};chips.append(b);});
  function mk(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
  function draw(){
    const term=q.value.trim().toLowerCase();cards.textContent='';let n=0;
    ALGOS.forEach(a=>{
      if(fam!=='All'&&a[1]!==fam)return;
      if(term&&!(a[0]+' '+a[3]+' '+a[5]+' '+a[1]+' '+a[4]).toLowerCase().includes(term))return;
      n++;
      const c=mk('article','algo');c.style.setProperty('--f','var(--f-'+FK[a[1]]+')');
      const hd=mk('div','ahead');hd.append(mk('div','badge',initials(a[0])));
      const tt=mk('div','atitle');tt.append(mk('h4','',a[0]));
      const t=mk('div','tags');t.append(mk('span','tag fam',a[1]),mk('span','tag',a[2]));tt.append(t);hd.append(tt);c.append(hd);
      c.append(mk('p','idea',a[3]));
      const dl=mk('dl');[['Use',a[5]],['Strengths',a[6]],['Limits',a[7]],['Settings',a[8]]].forEach(([k,v])=>{dl.append(mk('dt','',k),mk('dd','',v));});c.append(dl);
      const d=mk('details');d.open=open;d.append(mk('summary','','Equations'));d.append(mk('pre','math',a[4]));c.append(d);
      cards.append(c);
    });
    if(!n){cards.append(mk('div','empty','No algorithm matches. Try a broader word or choose All.'));}
    shown.textContent=n+' of '+ALGOS.length+' algorithms';
  }
  q.addEventListener('input',draw);
  toggle.onclick=()=>{open=!open;toggle.textContent=open?'Collapse all equations':'Expand all equations';cards.querySelectorAll('details').forEach(d=>d.open=open);};
  draw();
})();

/* ---------- Shared numeric helpers ---------- */
const $=id=>document.getElementById(id);
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function randn(r){let u=0;while(u===0)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r());}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const sig=z=>1/(1+Math.exp(-z));
function niceTicks(a,b,n){const raw=(b-a)/n,mag=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/mag,s=(f<1.5?1:f<3.5?2:f<7.5?5:10)*mag,out=[];for(let v=Math.ceil(a/s)*s;v<=b+1e-9;v+=s)out.push(+v.toFixed(10));return out;}
function fmt(v){if(Math.abs(v)<1e-9)return'0';if(Math.abs(v)>=10000)return v.toExponential(0);return String(+v.toPrecision(3));}
const redraws=[];
function mkCanvas(id,h,draw){
  const c=$(id),ctx=c.getContext('2d');
  function fit(){const w=c.clientWidth;if(!w)return;const d=window.devicePixelRatio||1;c.style.height=h+'px';c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);draw(ctx,w,h);}
  new ResizeObserver(fit).observe(c.parentElement);redraws.push(fit);
  return{fit};
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>redraws.forEach(f=>f()));
function axes(ctx,w,h,r,o){
  o=o||{};const pad={l:o.yl?48:38,r:10,t:10,b:o.xl?42:26},pw=w-pad.l-pad.r,ph=h-pad.t-pad.b;
  const sx=x=>pad.l+(x-r.x0)/(r.x1-r.x0)*pw,sy=y=>pad.t+ph-(y-r.y0)/(r.y1-r.y0)*ph;
  ctx.lineWidth=1;ctx.font='11px '+css('--mono');ctx.strokeStyle=css('--line');ctx.fillStyle=css('--muted');
  ctx.textAlign='right';ctx.textBaseline='middle';
  niceTicks(r.y0,r.y1,4).forEach(v=>{const y=Math.round(sy(v))+.5;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.fillText(fmt(v),pad.l-5,y);});
  ctx.textAlign='center';ctx.textBaseline='top';
  niceTicks(r.x0,r.x1,6).forEach(v=>{const x=Math.round(sx(v))+.5;ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,pad.t+ph);ctx.stroke();ctx.fillText(fmt(v),x,pad.t+ph+5);});
  ctx.strokeStyle=css('--muted');ctx.strokeRect(pad.l+.5,pad.t+.5,pw,ph);
  ctx.fillStyle=css('--muted');
  if(o.xl){ctx.textBaseline='bottom';ctx.textAlign='center';ctx.fillText(o.xl,pad.l+pw/2,h-3);}
  if(o.yl){ctx.save();ctx.translate(11,pad.t+ph/2);ctx.rotate(-Math.PI/2);ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(o.yl,0,0);ctx.restore();}
  return{sx,sy,pad,pw,ph,clip(){ctx.save();ctx.beginPath();ctx.rect(pad.l,pad.t,pw,ph);ctx.clip();}};
}
function dot(ctx,x,y,rad,fill,ring){ctx.beginPath();ctx.arc(x,y,rad,0,6.2832);ctx.fillStyle=fill;ctx.fill();if(ring){ctx.lineWidth=2;ctx.strokeStyle=ring;ctx.stroke();ctx.lineWidth=1;}}
function line(ctx,pts,color,wd,dash){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=color;ctx.lineWidth=wd||2;ctx.setLineDash(dash||[]);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1;}
function slider(id,out,fmtFn,cb){const s=$(id),o=$(out);const f=()=>{o.textContent=fmtFn(+s.value);if(cb)cb(+s.value);};s.addEventListener('input',f);o.textContent=fmtFn(+s.value);return s;}

/* ---------- From-scratch models shared by several labs ---------- */
function moons(n,noise,r){const X=[],y=[];for(let i=0;i<n;i++){const c=i%2,t=Math.PI*r();let x,yy;if(c===0){x=Math.cos(t);yy=Math.sin(t);}else{x=1-Math.cos(t);yy=0.5-Math.sin(t);}X.push([x+noise*randn(r),yy+noise*randn(r)]);y.push(c);}const idx=shuffle([...Array(n).keys()],r);return{X:idx.map(i=>X[i]),y:idx.map(i=>y[i])};}
function sortedNeighbors(Xtr,ytr,x){const d=Xtr.map((p,i)=>[(p[0]-x[0])**2+(p[1]-x[1])**2,ytr[i]]);d.sort((a,b)=>a[0]-b[0]);return d.map(v=>v[1]);}
function knnVote(labels,k){let s=0;for(let i=0;i<k&&i<labels.length;i++)s+=labels[i];return s*2>Math.min(k,labels.length)?1:0;}
function fitKNN(X,y,k){return x=>knnVote(sortedNeighbors(X,y,x),k);}
function fitLogit(X,y,iters,lr){
  const n=X.length,m=[0,1].map(j=>mean(X.map(x=>x[j]))),s=[0,1].map(j=>Math.sqrt(mean(X.map(x=>(x[j]-m[j])**2)))||1);
  const Z=X.map(x=>[(x[0]-m[0])/s[0],(x[1]-m[1])/s[1]]);let w0=0,w1=0,b=0;
  for(let it=0;it<(iters||400);it++){let g0=0,g1=0,gb=0;for(let i=0;i<n;i++){const e=sig(w0*Z[i][0]+w1*Z[i][1]+b)-y[i];g0+=e*Z[i][0];g1+=e*Z[i][1];gb+=e;}w0-=(lr||0.5)*g0/n;w1-=(lr||0.5)*g1/n;b-=(lr||0.5)*gb/n;}
  return{w:[w0,w1],b,m,s,prob:x=>sig(w0*(x[0]-m[0])/s[0]+w1*(x[1]-m[1])/s[1]+b)};
}
function fitGNB(X,y){
  const st=[0,1].map(k=>{const P=X.filter((_,i)=>y[i]===k);const mu=[0,1].map(j=>mean(P.map(p=>p[j])));const v=[0,1].map(j=>mean(P.map(p=>(p[j]-mu[j])**2))+1e-6);return{mu,v,lp:Math.log(P.length/X.length)};});
  return x=>{const s=st.map(c=>c.lp+[0,1].reduce((a,j)=>a-0.5*Math.log(2*Math.PI*c.v[j])-(x[j]-c.mu[j])**2/(2*c.v[j]),0));return s[1]>s[0]?1:0;};
}
function fitTree(X,y,depth,maxD){
  const n=y.length,cnt=y.reduce((a,v)=>a+v,0),leaf={leaf:true,p:cnt/n>=0.5?1:0};
  if(depth>=maxD||cnt===0||cnt===n||n<4)return leaf;
  let best=null;
  for(let j=0;j<2;j++){const idx=[...Array(n).keys()].sort((a,b)=>X[a][j]-X[b][j]);let lc=0;
    for(let i=0;i<n-1;i++){lc+=y[idx[i]];if(X[idx[i]][j]===X[idx[i+1]][j])continue;const nl=i+1,nr=n-nl,pl=lc/nl,pr=(cnt-lc)/nr,g=(nl*2*pl*(1-pl)+nr*2*pr*(1-pr))/n;if(!best||g<best.g)best={g,j,t:(X[idx[i]][j]+X[idx[i+1]][j])/2};}}
  if(!best)return leaf;
  const L=[],R=[];X.forEach((x,i)=>(x[best.j]<=best.t?L:R).push(i));
  if(!L.length||!R.length)return leaf;
  return{j:best.j,t:best.t,l:fitTree(L.map(i=>X[i]),L.map(i=>y[i]),depth+1,maxD),r:fitTree(R.map(i=>X[i]),R.map(i=>y[i]),depth+1,maxD)};
}
function treePredictor(X,y,maxD){const T=fitTree(X,y,0,maxD);return x=>{let nd=T;while(!nd.leaf)nd=x[nd.j]<=nd.t?nd.l:nd.r;return nd.p;};}
const accuracy=(f,X,y)=>X.reduce((a,x,i)=>a+(f(x)===y[i]?1:0),0)/X.length;
const pct=v=>(100*v).toFixed(1)+'%';

/* ---------- Lab 1: gradient descent ---------- */
(function(){
  const r=rng(7),n=40,X=[],Y=[];
  for(let i=0;i<n;i++){const x=-4+8*r();X.push(x);Y.push(1.5*x+2+1.5*randn(r));}
  const mx=mean(X),my=mean(Y);let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(X[i]-mx)*(Y[i]-my);sxx+=(X[i]-mx)**2;}
  const W=sxy/sxx,B=my-W*mx;
  const loss=(w,b)=>{let s=0;for(let i=0;i<n;i++){const e=w*X[i]+b-Y[i];s+=e*e;}return s/n;};
  const Lstar=loss(W,B);
  let w,b,hist,epoch,timer=null;
  const lr=slider('gd-lr','gd-lr-o',v=>v.toFixed(2));
  const fit=mkCanvas('gd-fit',260,(ctx,cw,ch)=>{
    const a=axes(ctx,cw,ch,{x0:-5,x1:5,y0:-10,y1:12},{xl:'x',yl:'y'});
    a.clip();line(ctx,[[a.sx(-5),a.sy(W*-5+B)],[a.sx(5),a.sy(W*5+B)]],css('--muted'),1.5,[5,4]);
    line(ctx,[[a.sx(-5),a.sy(w*-5+b)],[a.sx(5),a.sy(w*5+b)]],css('--accent'),2.5);ctx.restore();
    X.forEach((x,i)=>dot(ctx,a.sx(x),a.sy(Y[i]),3.5,css('--k0')));
    ctx.fillStyle=css('--muted');ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText('solid = current fit, dashed = closed-form optimum',a.pad.l+6,a.pad.t+4);
  });
  const lossC=mkCanvas('gd-loss',200,(ctx,cw,ch)=>{
    const logs=hist.map(v=>isFinite(v)?Math.min(8,Math.log10(Math.max(v,1e-6))):8);
    const lo=Math.min(Math.log10(Lstar)-0.3,Math.min(...logs)),hi=Math.min(8.2,Math.max(...logs)+0.3),xm=Math.max(60,epoch);
    const a=axes(ctx,cw,ch,{x0:0,x1:xm,y0:lo,y1:Math.max(hi,lo+1)},{xl:'epoch',yl:'log10 MSE'});
    a.clip();line(ctx,[[a.pad.l,a.sy(Math.log10(Lstar))],[a.pad.l+a.pw,a.sy(Math.log10(Lstar))]],css('--muted'),1.2,[5,4]);
    line(ctx,logs.map((v,i)=>[a.sx(i),a.sy(v)]),css('--k1'),2);ctx.restore();
  });
  function stop(){if(timer){clearInterval(timer);timer=null;}$('gd-run').textContent='Run';}
  function step(){let gw=0,gb=0;for(let i=0;i<n;i++){const e=w*X[i]+b-Y[i];gw+=e*X[i];gb+=e;}const eta=+lr.value;w-=eta*2/n*gw;b-=eta*2/n*gb;epoch++;hist.push(loss(w,b));}
  function render(){
    const L=hist[hist.length-1];
    $('gd-epoch').textContent=epoch;$('gd-loss-v').textContent=isFinite(L)?(L>1e6?L.toExponential(1):L.toFixed(3)):'overflow';
    $('gd-wb').textContent=isFinite(w)&&Math.abs(w)<1e6?w.toFixed(2)+', '+b.toFixed(2):'diverged';
    $('gd-opt').textContent=W.toFixed(2)+', '+B.toFixed(2);
    const note=$('gd-note');
    if(L>hist[0]*5||!isFinite(L)){note.textContent='The loss is growing. The step is too large, so each update overshoots the minimum. Lower η and reset.';note.className='note warn';}
    else if(epoch>0&&L-Lstar<0.01){note.textContent='Converged. The loss matches the closed-form minimum of '+Lstar.toFixed(3)+'.';note.className='note';}
    else{note.textContent='Press Run, or Step to advance one update at a time.';note.className='note';}
    fit.fit();lossC.fit();
  }
  function reset(){stop();w=-2;b=-4;epoch=0;hist=[loss(w,b)];render();}
  $('gd-reset').onclick=reset;
  $('gd-step').onclick=()=>{stop();step();render();};
  $('gd-run').onclick=()=>{if(timer){stop();return;}$('gd-run').textContent='Pause';timer=setInterval(()=>{for(let k=0;k<3;k++){step();const L=hist[hist.length-1];if(!isFinite(L)||L>1e12||epoch>=3000||(epoch>10&&Math.abs(hist[epoch-1]-L)<1e-11)){stop();break;}}render();},40);};
  lr.addEventListener('input',()=>{reset();});
  reset();
})();

/* ---------- Lab 2: k-means ---------- */
(function(){
  const r0=rng(11),P=[];
  [[-2,-1.5],[2.2,-1],[0,2.4]].forEach(c=>{for(let i=0;i<50;i++)P.push([c[0]+0.8*randn(r0),c[1]+0.8*randn(r0)]);});
  const d2=(p,c)=>(p[0]-c[0])**2+(p[1]-c[1])**2;
  function lloyd(K,seed){
    const r=rng(seed);let C=[P[Math.floor(r()*P.length)].slice()];
    while(C.length<K){const d=P.map(p=>Math.min(...C.map(c=>d2(p,c)))),tot=d.reduce((a,b)=>a+b,0);let t=r()*tot,i=0;for(;i<P.length-1;i++){t-=d[i];if(t<=0)break;}C.push(P[i].slice());}
    const a=new Array(P.length).fill(-1);
    for(let it=0;it<100;it++){let ch=false;P.forEach((p,i)=>{let bk=0,bd=Infinity;C.forEach((c,k)=>{const d=d2(p,c);if(d<bd){bd=d;bk=k;}});if(a[i]!==bk){a[i]=bk;ch=true;}});
      const S=C.map(()=>[0,0,0]);P.forEach((p,i)=>{const s=S[a[i]];s[0]+=p[0];s[1]+=p[1];s[2]++;});C=C.map((c,k)=>S[k][2]?[S[k][0]/S[k][2],S[k][1]/S[k][2]]:c);if(!ch)break;}
    let J=0;P.forEach((p,i)=>{J+=d2(p,C[a[i]]);});return J;
  }
  const elbow=[];for(let k=1;k<=8;k++){let best=Infinity;for(let s=1;s<=4;s++)best=Math.min(best,lloyd(k,s*13+k));elbow.push(best);}
  let K=3,seed=1,cent,assign,iter,conv,timer=null;
  function init(){const r=rng(seed*101+K),idx=new Set();while(idx.size<K)idx.add(Math.floor(r()*P.length));cent=[...idx].map(i=>P[i].slice());assign=new Array(P.length).fill(-1);iter=0;conv=false;stop();}
  function step(){
    if(conv)return;let ch=false;
    P.forEach((p,i)=>{let bk=0,bd=Infinity;cent.forEach((c,k)=>{const d=d2(p,c);if(d<bd){bd=d;bk=k;}});if(assign[i]!==bk){assign[i]=bk;ch=true;}});
    const S=cent.map(()=>[0,0,0]);P.forEach((p,i)=>{const s=S[assign[i]];s[0]+=p[0];s[1]+=p[1];s[2]++;});
    cent=cent.map((c,k)=>S[k][2]?[S[k][0]/S[k][2],S[k][1]/S[k][2]]:c);iter++;conv=!ch;
  }
  function inertia(){let J=0;P.forEach((p,i)=>{if(assign[i]>=0)J+=d2(p,cent[assign[i]]);});return J;}
  function silhouette(){
    if(K<2||assign[0]<0)return null;let tot=0;
    P.forEach((p,i)=>{const sum=new Array(K).fill(0),cnt=new Array(K).fill(0);P.forEach((q,j)=>{if(i===j)return;const dd=Math.sqrt(d2(p,q));sum[assign[j]]+=dd;cnt[assign[j]]++;});
      const own=assign[i];if(cnt[own]===0)return;const a=sum[own]/cnt[own];let b=Infinity;for(let k=0;k<K;k++)if(k!==own&&cnt[k])b=Math.min(b,sum[k]/cnt[k]);tot+=(b-a)/Math.max(a,b);});
    return tot/P.length;
  }
  const kc=i=>css('--k'+(i%8));
  const plot=mkCanvas('km-plot',280,(ctx,cw,ch)=>{
    const a=axes(ctx,cw,ch,{x0:-5,x1:5,y0:-4,y1:5},{xl:'feature 1',yl:'feature 2'});
    P.forEach((p,i)=>dot(ctx,a.sx(p[0]),a.sy(p[1]),3.5,assign[i]<0?css('--muted'):kc(assign[i])));
    cent.forEach((c,k)=>{const x=a.sx(c[0]),y=a.sy(c[1]);ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+9,y);ctx.lineTo(x,y+9);ctx.lineTo(x-9,y);ctx.closePath();ctx.fillStyle=kc(k);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=css('--surface');ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle=css('--ink');ctx.stroke();});
  });
  const elb=mkCanvas('km-elbow',180,(ctx,cw,ch)=>{
    const a=axes(ctx,cw,ch,{x0:0.5,x1:8.5,y0:0,y1:Math.max(...elbow)*1.05},{xl:'k',yl:'best inertia'});
    line(ctx,elbow.map((v,i)=>[a.sx(i+1),a.sy(v)]),css('--muted'),2);
    elbow.forEach((v,i)=>dot(ctx,a.sx(i+1),a.sy(v),i+1===K?6:3.5,i+1===K?css('--accent'):css('--muted')));
  });
  function stop(){if(timer){clearInterval(timer);timer=null;}$('km-run').textContent='Run';}
  function render(){
    $('km-it').textContent=iter;$('km-j').textContent=iter?inertia().toFixed(1):'–';
    const s=silhouette();$('km-sil').textContent=s===null?'–':s.toFixed(2);
    $('km-state').textContent=conv?'converged':(iter?'running':'ready');
    plot.fit();elb.fit();
  }
  const ks=slider('km-k','km-k-o',v=>v,v=>{K=v;init();render();});
  $('km-step').onclick=()=>{stop();step();render();};
  $('km-seed').onclick=()=>{seed++;init();render();};
  $('km-run').onclick=()=>{if(timer){stop();return;}if(conv){init();}$('km-run').textContent='Pause';timer=setInterval(()=>{step();render();if(conv)stop();},450);};
  init();render();
})();

/* ---------- Lab 3: kNN ---------- */
(function(){
  let noise=0.3,k=5,Xtr,ytr,Xte,yte,nbTr,nbTe;
  function build(){
    const d=moons(200,noise,rng(21));Xtr=d.X.slice(0,140);ytr=d.y.slice(0,140);Xte=d.X.slice(140);yte=d.y.slice(140);
    nbTr=Xtr.map(x=>sortedNeighbors(Xtr,ytr,x));nbTe=Xte.map(x=>sortedNeighbors(Xtr,ytr,x));
  }
  const accK=(nb,y,kk)=>nb.reduce((a,l,i)=>a+(knnVote(l,kk)===y[i]?1:0),0)/nb.length;
  const plot=mkCanvas('knn-plot',300,(ctx,cw,ch)=>{
    const a=axes(ctx,cw,ch,{x0:-1.6,x1:2.6,y0:-1.1,y1:1.6},{xl:'x₁',yl:'x₂'});
    const cell=8;ctx.globalAlpha=0.17;
    for(let px=a.pad.l;px<a.pad.l+a.pw;px+=cell)for(let py=a.pad.t;py<a.pad.t+a.ph;py+=cell){
      const x=-1.6+(px+cell/2-a.pad.l)/a.pw*4.2,y=1.6-(py+cell/2-a.pad.t)/a.ph*2.7;
      ctx.fillStyle=knnVote(sortedNeighbors(Xtr,ytr,[x,y]),k)?css('--k1'):css('--k0');ctx.fillRect(px,py,Math.min(cell,a.pad.l+a.pw-px),Math.min(cell,a.pad.t+a.ph-py));}
    ctx.globalAlpha=1;
    Xtr.forEach((p,i)=>dot(ctx,a.sx(p[0]),a.sy(p[1]),3.2,ytr[i]?css('--k1'):css('--k0')));
    Xte.forEach((p,i)=>dot(ctx,a.sx(p[0]),a.sy(p[1]),3.6,yte[i]?css('--k1'):css('--k0'),css('--ink')));
  });
  const ks=[];for(let i=1;i<=25;i+=2)ks.push(i);
  const acc=mkCanvas('knn-acc',190,(ctx,cw,ch)=>{
    const tr=ks.map(v=>accK(nbTr,ytr,v)),te=ks.map(v=>accK(nbTe,yte,v));
    const lo=Math.floor(Math.min(...tr,...te)*20)/20-0.02;
    const a=axes(ctx,cw,ch,{x0:0,x1:26,y0:lo,y1:1.02},{xl:'k',yl:'accuracy'});
    a.clip();ctx.strokeStyle=css('--accent');ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(a.sx(k),a.pad.t);ctx.lineTo(a.sx(k),a.pad.t+a.ph);ctx.stroke();ctx.setLineDash([]);
    line(ctx,tr.map((v,i)=>[a.sx(ks[i]),a.sy(v)]),css('--k2'),2);line(ctx,te.map((v,i)=>[a.sx(ks[i]),a.sy(v)]),css('--k1'),2);ctx.restore();
    ctx.font='11px '+css('--mono');ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=css('--k2');ctx.fillText('train',a.pad.l+8,a.pad.t+4);ctx.fillStyle=css('--k1');ctx.fillText('test',a.pad.l+56,a.pad.t+4);
  });
  function render(){
    const tr=accK(nbTr,ytr,k),te=accK(nbTe,yte,k);
    $('knn-tr').textContent=pct(tr);$('knn-te').textContent=pct(te);
    const n=$('knn-note');
    if(k<=3&&tr-te>0.04){n.textContent='Low k with a train-test gap of '+(100*(tr-te)).toFixed(1)+' points: the model is memorising training noise.';n.className='note warn';}
    else if(k>=19){n.textContent='High k smooths the boundary a lot and can underfit the curved moons.';n.className='note';}
    else{n.textContent='Moderate k usually balances the two. Try k = 1 and compare.';n.className='note';}
    plot.fit();acc.fit();
  }
  slider('knn-k','knn-k-o',v=>v,v=>{k=v;render();});
  slider('knn-n','knn-n-o',v=>v.toFixed(2),v=>{noise=v;build();render();});
  build();render();
})();

/* ---------- Lab 4: logistic regression, confusion matrix, cost ---------- */
(function(){
  const r=rng(33),pts=[],lab=[];
  for(let i=0;i<300;i++){const c=i%2;pts.push([(c?1:-1)*1.0+1.25*randn(r),(c?1:-1)*0.7+1.25*randn(r)]);lab.push(c);}
  const idx=shuffle([...Array(300).keys()],r),X=idx.map(i=>pts[i]),Y=idx.map(i=>lab[i]);
  const Xtr=X.slice(0,210),ytr=Y.slice(0,210),Xte=X.slice(210),yte=Y.slice(210);
  const M=fitLogit(Xtr,ytr,500,0.5),probs=Xte.map(M.prob);
  let t=0.5,cost=1;
  const conf=th=>{let tp=0,fp=0,fn=0,tn=0;probs.forEach((p,i)=>{const pr=p>=th?1:0;if(pr&&yte[i])tp++;else if(pr)fp++;else if(yte[i])fn++;else tn++;});return{tp,fp,fn,tn};};
  const roc=[];{const th=[1.01,...[...probs].sort((a,b)=>b-a),-0.01],P=yte.reduce((a,v)=>a+v,0),N=yte.length-P;th.forEach(x=>{const c=conf(x);roc.push([c.fp/N,c.tp/P]);});}
  let auc=0;for(let i=1;i<roc.length;i++)auc+=(roc[i][0]-roc[i-1][0])*(roc[i][1]+roc[i-1][1])/2;
  const plot=mkCanvas('lr-plot',280,(ctx,cw,ch)=>{
    const a=axes(ctx,cw,ch,{x0:-5,x1:5,y0:-4,y1:4},{xl:'x₁',yl:'x₂'});
    Xtr.forEach((p,i)=>{ctx.globalAlpha=0.35;dot(ctx,a.sx(p[0]),a.sy(p[1]),3,ytr[i]?css('--k1'):css('--k0'));});ctx.globalAlpha=1;
    Xte.forEach((p,i)=>dot(ctx,a.sx(p[0]),a.sy(p[1]),3.8,yte[i]?css('--k1'):css('--k0'),css('--ink')));
    const L=Math.log(t/(1-t));a.clip();
    const yAt=x1=>{const z1=(x1-M.m[0])/M.s[0],z2=(L-M.b-M.w[0]*z1)/M.w[1];return M.m[1]+M.s[1]*z2;};
    line(ctx,[[a.sx(-5),a.sy(yAt(-5))],[a.sx(5),a.sy(yAt(5))]],css('--accent'),2.5);ctx.restore();
    ctx.fillStyle=css('--muted');ctx.font='11px '+css('--mono');ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText('ringed = held-out test points, line = threshold t',a.pad.l+6,a.pad.t+4);
  });
  const rocC=mkCanvas('lr-roc',220,(ctx,cw,ch)=>{
    const a=axes(ctx,cw,ch,{x0:0,x1:1,y0:0,y1:1},{xl:'false positive rate',yl:'true positive rate'});
    line(ctx,[[a.sx(0),a.sy(0)],[a.sx(1),a.sy(1)]],css('--muted'),1,[4,4]);
    line(ctx,roc.map(p=>[a.sx(p[0]),a.sy(p[1])]),css('--k2'),2.5);
    const c=conf(t),P=c.tp+c.fn,N=c.fp+c.tn;dot(ctx,a.sx(c.fp/N),a.sy(c.tp/P),6,css('--accent'),css('--surface'));
  });
  function render(){
    const c=conf(t),n=yte.length;
    const pre=c.tp+c.fp?c.tp/(c.tp+c.fp):0,rec=c.tp+c.fn?c.tp/(c.tp+c.fn):0,f1=pre+rec?2*pre*rec/(pre+rec):0;
    $('lr-cm').innerHTML='<div></div><div class="h">predicted 0</div><div class="h">predicted 1</div><div class="h">actual 0</div><div class="c good"><b>'+c.tn+'</b>TN</div><div class="c bad"><b>'+c.fp+'</b>FP</div><div class="h">actual 1</div><div class="c bad"><b>'+c.fn+'</b>FN</div><div class="c good"><b>'+c.tp+'</b>TP</div>';
    $('lr-acc').textContent=pct((c.tp+c.tn)/n);$('lr-f1').textContent=f1.toFixed(2);$('lr-pre').textContent=pre.toFixed(2);$('lr-rec').textContent=rec.toFixed(2);$('lr-auc').textContent=auc.toFixed(2);
    const cur=c.fp+cost*c.fn;$('lr-cost').textContent=cur;
    let bt=0.5,bc=Infinity;for(let x=0.01;x<1;x+=0.01){const cc=conf(x),v=cc.fp+cost*cc.fn;if(v<bc-1e-9){bc=v;bt=x;}}
    $('lr-note').textContent='Cost = false alarms + '+cost+' × misses. The cheapest threshold is about '+bt.toFixed(2)+' with total cost '+bc+'. A costlier miss pushes the best threshold down.';
    plot.fit();rocC.fit();
  }
  slider('lr-t','lr-t-o',v=>v.toFixed(2),v=>{t=v;render();});
  slider('lr-c','lr-c-o',v=>v+'×',v=>{cost=v;render();});
  render();
})();

/* ---------- Lab 5: bias and variance ---------- */
(function(){
  const LAMS=[0,1e-4,1e-3,1e-2,1e-1,1];
  let seed=5,deg=3,li=0,tr,te;
  const truth=x=>Math.sin(2*Math.PI*x);
  function sample(){const r=rng(seed*7+1);tr={x:[],y:[]};te={x:[],y:[]};for(let i=0;i<30;i++){const x=r();tr.x.push(x);tr.y.push(truth(x)+0.3*randn(r));}for(let i=0;i<100;i++){const x=r();te.x.push(x);te.y.push(truth(x)+0.3*randn(r));}}
  const phi=(x,d)=>{const u=2*x-1,row=[];let p=1;for(let j=0;j<=d;j++){row.push(p);p*=u;}return row;};
  function solve(A,b){const n=b.length;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];
    for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i];}}
    const x=new Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i];}return x;}
  function fitPoly(d,lam){const F=tr.x.map(x=>phi(x,d)),n=d+1,A=Array.from({length:n},()=>new Array(n).fill(0)),b=new Array(n).fill(0);
    F.forEach((row,i)=>{for(let a=0;a<n;a++){b[a]+=row[a]*tr.y[i];for(let c=0;c<n;c++)A[a][c]+=row[a]*row[c];}});for(let j=1;j<n;j++)A[j][j]+=lam;return solve(A,b);}
  const pred=(w,x)=>phi(x,w.length-1).reduce((s,v,j)=>s+v*w[j],0);
  const mse=(w,D)=>mean(D.x.map((x,i)=>(pred(w,x)-D.y[i])**2));
  const fitC=mkCanvas('bv-fit',260,(ctx,cw,ch)=>{
    const a=axes(ctx,cw,ch,{x0:0,x1:1,y0:-1.8,y1:1.8},{xl:'x',yl:'y'}),w=fitPoly(deg,LAMS[li]);
    a.clip();const xs=[];for(let i=0;i<=120;i++)xs.push(i/120);
    line(ctx,xs.map(x=>[a.sx(x),a.sy(truth(x))]),css('--muted'),1.5,[5,4]);line(ctx,xs.map(x=>[a.sx(x),a.sy(pred(w,x))]),css('--accent'),2.5);ctx.restore();
    te.x.forEach((x,i)=>dot(ctx,a.sx(x),a.sy(te.y[i]),2.6,css('--k1')));
    tr.x.forEach((x,i)=>dot(ctx,a.sx(x),a.sy(tr.y[i]),3.8,css('--k0')));
  });
  const errC=mkCanvas('bv-err',200,(ctx,cw,ch)=>{
    const E=[];for(let d=1;d<=12;d++){const w=fitPoly(d,LAMS[li]);E.push([mse(w,tr),mse(w,te)]);}
    const logs=E.flat().map(v=>Math.log10(Math.max(v,1e-4))),lo=Math.floor(Math.min(...logs)),hi=Math.min(3,Math.ceil(Math.max(...logs)));
    const a=axes(ctx,cw,ch,{x0:0.5,x1:12.5,y0:lo,y1:Math.max(hi,lo+1)},{xl:'degree',yl:'log10 MSE'});
    a.clip();line(ctx,E.map((e,i)=>[a.sx(i+1),a.sy(Math.min(3,Math.log10(Math.max(e[0],1e-4))))]),css('--k0'),2);line(ctx,E.map((e,i)=>[a.sx(i+1),a.sy(Math.min(3,Math.log10(Math.max(e[1],1e-4))))]),css('--k1'),2);
    ctx.strokeStyle=css('--accent');ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(a.sx(deg),a.pad.t);ctx.lineTo(a.sx(deg),a.pad.t+a.ph);ctx.stroke();ctx.setLineDash([]);ctx.restore();
  });
  function render(){
    const w=fitPoly(deg,LAMS[li]),a=mse(w,tr),b=mse(w,te);
    $('bv-tr').textContent=a.toFixed(3);$('bv-te').textContent=b>1e3?b.toExponential(1):b.toFixed(3);
    const n=$('bv-note');
    if(deg<=1){n.textContent='Too stiff: both errors are high. This is high bias (underfitting).';n.className='note warn';}
    else if(b>3*a&&b>0.3){n.textContent='Test error is far above training error. The curve is chasing noise: high variance (overfitting). Raise λ or lower the degree.';n.className='note warn';}
    else{n.textContent='The noise level is 0.09 (σ = 0.3), so a test MSE near 0.09 is about as good as any model can do.';n.className='note';}
    fitC.fit();errC.fit();
  }
  slider('bv-d','bv-d-o',v=>v,v=>{deg=v;render();});
  slider('bv-l','bv-l-o',v=>LAMS[v]===0?'0':LAMS[v].toExponential(0).replace('e-','e−'),v=>{li=v;render();});
  $('bv-new').onclick=()=>{seed++;sample();render();};
  sample();render();
})();

/* ---------- Lab 6: model comparison ---------- */
(function(){
  let noise=0.3,m=80,depth=4,k=5,seed=1;
  function render(){
    const rTr=rng(seed*3+100),rTe=rng(seed*3+101);
    const D=moons(m,noise,rTr),T=moons(200,noise,rTe);
    const lg=fitLogit(D.X,D.y,400,0.5);
    const models=[
      ['Logistic regression',x=>lg.prob(x)>=0.5?1:0],
      ['Gaussian naive Bayes',fitGNB(D.X,D.y)],
      ['KNN, k = '+k,fitKNN(D.X,D.y,k)],
      ['Decision tree, depth '+depth,treePredictor(D.X,D.y,depth)]
    ].map(([name,f])=>({name,tr:accuracy(f,D.X,D.y),te:accuracy(f,T.X,T.y)}));
    const bestTe=Math.max(...models.map(v=>v.te)),box=$('cmp-bars');box.textContent='';
    models.forEach(v=>{
      const row=document.createElement('div');row.className='brow';
      const nm=document.createElement('div');nm.textContent=v.name;
      const tk=document.createElement('div');tk.className='btrack';
      [['tr',v.tr],['te',v.te]].forEach(([cls,val])=>{const l=document.createElement('div');l.className='bl';const s=document.createElement('span');s.className=cls;s.style.width=Math.max(2,val*70)+'%';const t=document.createElement('em');t.style.fontStyle='normal';t.textContent=pct(val)+(cls==='te'&&val===bestTe?' best':'');if(cls==='te'&&val===bestTe)l.classList.add('best');l.append(s,t);tk.append(l);});
      row.append(nm,tk);box.append(row);
    });
    const gap=models.reduce((a,v)=>v.tr-v.te>a.g?{g:v.tr-v.te,n:v.name}:a,{g:-1,n:''});
    $('cmp-note').textContent='Largest train-test gap: '+gap.n+' ('+(100*gap.g).toFixed(1)+' points). A big gap means the model fits its training data better than new data.';
  }
  slider('cmp-n','cmp-n-o',v=>v.toFixed(2),v=>{noise=v;render();});
  slider('cmp-m','cmp-m-o',v=>v,v=>{m=v;render();});
  slider('cmp-d','cmp-d-o',v=>v,v=>{depth=v;render();});
  slider('cmp-k','cmp-k-o',v=>v,v=>{k=v;render();});
  $('cmp-new').onclick=()=>{seed++;render();};
  render();
})();
