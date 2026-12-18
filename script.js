/* ---------- Catalog data: name, family, type, idea, equations, use, strengths, limits, key settings ---------- */
const ALGOS=[
["Linear regression","Regression","Supervised","Predicts a number as a weighted sum of the features. The weights are chosen to minimise squared error.","ŷ = wᵀx + b\nL(w) = (1/n) Σ (yᵢ − ŷᵢ)²\nNormal equation: w = (XᵀX)⁻¹ Xᵀy\nGradient: ∇L = (2/n) Xᵀ(Xw − y)\nUnder Gaussian noise, least squares is the maximum-likelihood estimate.","Price, demand and trend forecasting. Baseline for any numeric target.","Fast, interpretable, closed form.","Assumes a linear relationship. Outliers and collinear features distort it.","Optional regularisation"],
["Ridge regression","Regression","Supervised","Linear regression with an L2 penalty that shrinks the weights and stabilises the fit.","L(w) = (1/n) ‖y − Xw‖² + λ‖w‖²\nw = (XᵀX + λI)⁻¹ Xᵀy\nEquivalent to a Gaussian prior on w (MAP estimate).\nλ trades bias for variance.","Many correlated features, small datasets.","Stable with collinearity, always has a solution.","Keeps every feature. Needs scaled inputs.","λ"],
["Lasso regression","Regression","Supervised","Linear regression with an L1 penalty that drives some weights exactly to zero.","L(w) = (1/n) ‖y − Xw‖² + λ‖w‖₁\nNo closed form. Coordinate descent uses soft-thresholding:\nS(z, λ) = sign(z) · max(|z| − λ, 0)\nThe L1 penalty performs feature selection.","Feature selection with many candidate predictors.","Sparse, interpretable models.","Picks one of a group of correlated features arbitrarily.","λ"],
["Polynomial regression","Regression","Supervised","Expands x into powers so a linear model can fit curves.","φ(x) = [1, x, x², …, x^d]\nŷ = wᵀφ(x), fitted by least squares\nNon-linear in x, linear in w.\nDegree d controls bias and variance.","Smooth non-linear trends in one or two features.","Simple, reuses linear regression.","Wild behaviour at the edges for high degree.","Degree d, λ"],
["Support vector regression","Regression","Supervised","Fits a tube of width ε around the data and ignores errors inside it.","minimise ½‖w‖² + C Σ (ξᵢ + ξᵢ*)\nsubject to |yᵢ − (wᵀxᵢ + b)| ≤ ε + ξ\nε-insensitive loss: max(0, |y − ŷ| − ε)\nKernels give non-linear fits.","Noisy numeric targets with moderate data size.","Robust to small errors, kernel flexibility.","Slow on large data. Several settings to tune.","C, ε, kernel"],
["Logistic regression","Classification","Supervised","Models the probability of a class with a sigmoid of a linear score.","p = σ(wᵀx + b),  σ(z) = 1 / (1 + e⁻ᶻ)\nL(w) = −(1/n) Σ [yᵢ log pᵢ + (1 − yᵢ) log(1 − pᵢ)]\n∇L = (1/n) Xᵀ(p − y)\nThis is the negative log-likelihood of a Bernoulli model.","Churn, default and diagnosis probabilities.","Calibrated probabilities, interpretable weights, convex loss.","Linear boundary unless features are expanded.","λ, threshold"],
["k-nearest neighbours","Classification","Supervised","Labels a point by a vote among its k closest training points.","ŷ(x) = majority class among the k nearest points\nd(x, x′) = ‖x − x′‖₂\nRegression: ŷ = (1/k) Σ yᵢ over the neighbours\nSmall k: low bias, high variance. Large k: smoother boundary.","Small datasets, recommendation prototypes.","No training step, flexible boundary.","Slow prediction, needs scaled features, suffers in high dimensions.","k, distance"],
["Naive Bayes","Classification","Supervised","Applies Bayes' rule and assumes features are independent given the class.","P(c | x) ∝ P(c) · Π_j P(x_j | c)\nGaussian form: P(x_j | c) = N(x_j; μ_jc, σ²_jc)\nŷ = argmax_c [ log P(c) + Σ_j log P(x_j | c) ]","Text and spam filtering, quick baselines.","Very fast, works with little data.","Independence assumption is rarely true. Probabilities are overconfident.","Smoothing α"],
["Support vector machine","Classification","Supervised","Finds the boundary with the widest margin between classes.","minimise ½‖w‖² + C Σ ξᵢ\nsubject to yᵢ(wᵀxᵢ + b) ≥ 1 − ξᵢ, ξᵢ ≥ 0\nMargin width = 2 / ‖w‖\nRBF kernel: K(x, x′) = exp(−γ‖x − x′‖²)","Medium-sized, high-dimensional data such as text.","Strong margins, kernel trick for curved boundaries.","Slow on large data, no direct probabilities.","C, γ, kernel"],
["Decision tree","Classification","Supervised","Splits the data with a sequence of yes-no questions on single features.","Gini(S) = 1 − Σ_k p_k²\nEntropy(S) = −Σ_k p_k log₂ p_k\nGain = Impurity(parent) − Σ (n_child / n) · Impurity(child)\nGreedy rule: choose the split with the largest gain, then recurse.","Rule-like decisions that must be explained.","Interpretable, handles mixed features, no scaling.","Overfits easily, unstable to small data changes.","Max depth, min leaf size"],
["Linear discriminant analysis","Classification","Supervised","Projects data to separate class means while keeping each class compact.","Fisher criterion: J(w) = (wᵀ S_B w) / (wᵀ S_W w)\nδ_k(x) = xᵀΣ⁻¹μ_k − ½ μ_kᵀΣ⁻¹μ_k + ln π_k\nAssumes Gaussian classes with a shared covariance Σ.","Small samples, supervised dimension reduction.","Closed form, also reduces dimension.","Weak when classes have different shapes.","Shrinkage"],
["Random forest","Ensembles","Supervised","Averages many decorrelated trees, each grown on a bootstrap sample.","Draw B bootstrap samples. Grow a tree on each with a random feature subset per split.\nŷ = (1/B) Σ_b T_b(x)  or majority vote\nVar = ρσ² + (1 − ρ)σ²/B, where ρ is the correlation between trees","Strong default for tabular data.","Accurate, robust, little tuning, out-of-bag error estimate.","Larger and less interpretable than one tree.","Trees B, features per split, depth"],
["Gradient boosting","Ensembles","Supervised","Adds small trees one at a time, each correcting the current errors.","F₀(x) = constant;  F_m(x) = F_{m−1}(x) + ν · h_m(x)\nh_m fits the pseudo-residuals rᵢ = −∂L(yᵢ, F(xᵢ)) / ∂F(xᵢ)\nFor squared error, rᵢ = yᵢ − F_{m−1}(xᵢ)\nν is the learning rate.","Top performer on many tabular problems and competitions.","High accuracy, flexible loss functions.","Sensitive to settings, can overfit noisy data.","Learning rate ν, trees, depth"],
["AdaBoost","Ensembles","Supervised","Reweights misclassified points so each new weak learner focuses on them.","ε_m = Σ wᵢ · 1[h_m(xᵢ) ≠ yᵢ]\nα_m = ½ ln((1 − ε_m) / ε_m)\nwᵢ ← wᵢ · exp(α_m · 1[miss]), then renormalise\nH(x) = sign(Σ α_m h_m(x))","Binary classification with simple learners such as stumps.","Simple, few settings.","Sensitive to label noise and outliers.","Rounds, learning rate"],
["Isolation forest","Ensembles","Unsupervised","Finds anomalies as points that random splits isolate quickly.","s(x, n) = 2^(−E[h(x)] / c(n))\nh(x) is the path length in a random tree.\nc(n) is the average path length for n points.\ns close to 1 means anomaly, around 0.5 means normal.","Fraud and fault detection without labels.","Fast, scales well, no distance metric.","Threshold choice is subjective.","Trees, contamination"],
["K-means","Unsupervised","Unsupervised","Splits data into k groups around centroids by alternating assignment and averaging.","J = Σᵢ ‖xᵢ − μ_c(i)‖²   (inertia)\nAssign: c(i) = argminₖ ‖xᵢ − μₖ‖²\nUpdate: μₖ = mean of points assigned to k\nJ never increases, so the loop converges to a local minimum.","Customer segmentation, vector quantisation.","Simple, fast, scales to large data.","Needs k, assumes round similar-sized clusters, depends on start.","k, initialisation"],
["Hierarchical clustering","Unsupervised","Unsupervised","Merges the closest clusters step by step into a tree called a dendrogram.","Start with n singleton clusters, merge the closest pair repeatedly.\nSingle: min d(a, b)   Complete: max d(a, b)   Average: mean d(a, b)\nWard: merge the pair with the smallest rise in within-cluster variance.\nCut the dendrogram at a height to pick the cluster count.","Small data where nested structure matters.","No k needed up front, visual dendrogram.","O(n²) memory and worse time.","Linkage, cut height"],
["DBSCAN","Unsupervised","Unsupervised","Grows clusters from dense regions and labels sparse points as noise.","N_ε(p) = { q : d(p, q) ≤ ε }\nCore point: |N_ε(p)| ≥ minPts\nClusters expand by density reachability from core points.\nPoints reachable from no core point are noise.","Arbitrary-shaped clusters and outlier detection.","Finds odd shapes, flags noise, no k.","Struggles with varying density. Sensitive to ε.","ε, minPts"],
["Gaussian mixture model","Unsupervised","Unsupervised","Soft clustering that models data as a blend of Gaussians, fitted with EM.","p(x) = Σ_k π_k N(x | μ_k, Σ_k)\nE-step: γ_ik = π_k N(xᵢ | μ_k, Σ_k) / Σ_j π_j N(xᵢ | μ_j, Σ_j)\nM-step: μ_k = Σ γ_ik xᵢ / Σ γ_ik,  π_k = (1/n) Σ γ_ik\nEach EM iteration does not decrease the log-likelihood.","Overlapping clusters, density estimation.","Gives membership probabilities, elliptical clusters.","Local optima, needs the number of components.","Components, covariance type"],
["Association rules (Apriori)","Unsupervised","Unsupervised","Finds items that frequently occur together in transactions.","support(A) = count(A) / N\nconfidence(A → B) = support(A ∪ B) / support(A)\nlift(A → B) = confidence(A → B) / support(B)\nApriori prunes using: every subset of a frequent itemset is frequent.","Market-basket analysis and cross-selling.","Readable rules.","Many rules, many are trivial.","Min support, min confidence"],
["Principal component analysis","Dimensionality","Unsupervised","Rotates the data onto the directions of greatest variance.","Centre X, covariance S = (1/n) XᵀX, solve S v = λ v\nz = W_kᵀ (x − μ), W_k = top-k eigenvectors\nExplained variance ratio = λᵢ / Σⱼ λⱼ\nEquivalent to the SVD X = UΣVᵀ.","Compression, denoising, visualising many features.","Fast, removes correlation, closed form.","Linear only, components are hard to interpret.","Components k"],
["t-SNE","Dimensionality","Unsupervised","Maps high-dimensional points to 2D while keeping close neighbours close.","p_{j|i} = exp(−‖xᵢ − xⱼ‖² / 2σᵢ²) / Σₖ exp(−‖xᵢ − xₖ‖² / 2σᵢ²)\nq_ij ∝ (1 + ‖yᵢ − yⱼ‖²)⁻¹\nMinimise KL(P ‖ Q) = Σ p_ij log(p_ij / q_ij) over the map points y.","Plotting embeddings and clusters.","Reveals local structure clearly.","Distances between clusters are not meaningful. Run-to-run variation.","Perplexity"],
["Matrix factorisation","Dimensionality","Unsupervised","Approximates a sparse ratings matrix by two low-rank factors.","R ≈ U Vᵀ\nminimise Σ_(u,i) observed (r_ui − p_uᵀ q_i)² + λ(‖p_u‖² + ‖q_i‖²)\nSolved with alternating least squares or SGD.","Recommender systems.","Learns latent tastes and traits.","Cold-start for new users or items.","Rank, λ"],
["Multilayer perceptron","Neural networks","Supervised","Stacks layers of weighted sums and non-linearities, trained by backpropagation.","a⁽ˡ⁾ = f(W⁽ˡ⁾ a⁽ˡ⁻¹⁾ + b⁽ˡ⁾)\nBackprop: δ⁽ˡ⁾ = (W⁽ˡ⁺¹⁾ᵀ δ⁽ˡ⁺¹⁾) ⊙ f′(z⁽ˡ⁾)\n∂L/∂W⁽ˡ⁾ = δ⁽ˡ⁾ a⁽ˡ⁻¹⁾ᵀ\nW ← W − η ∂L/∂W\nCommon f: ReLU(z) = max(0, z), tanh, sigmoid.","General function approximation on tabular data.","Flexible, learns features.","Needs data and tuning, hard to interpret.","Layers, width, η, regularisation"],
["Convolutional neural network","Neural networks","Supervised","Slides shared small filters over an image to detect local patterns.","(I ∗ K)[i, j] = Σ_m Σ_n I[i+m, j+n] · K[m, n]\nOutput size = ⌊(W − F + 2P) / S⌋ + 1\nPooling reduces resolution.\nShared kernels cut the parameter count.","Image classification and detection.","Translation-aware, few parameters per layer.","Data and compute hungry.","Filters, stride, padding"],
["Recurrent network (LSTM)","Neural networks","Supervised","Processes sequences with a memory cell controlled by gates.","f_t = σ(W_f [h_{t−1}, x_t] + b_f)   forget gate\ni_t = σ(W_i [h_{t−1}, x_t] + b_i)   input gate\nc_t = f_t ⊙ c_{t−1} + i_t ⊙ tanh(W_c [h_{t−1}, x_t] + b_c)\nh_t = o_t ⊙ tanh(c_t)","Sequences, sensor streams, older text models.","Handles order and long dependencies better than plain RNNs.","Sequential, slow to train compared with transformers.","Hidden size, layers"],
["Transformer","Neural networks","Supervised","Lets every position attend to every other through learned weights.","Attention(Q, K, V) = softmax(Q Kᵀ / √d_k) V\nQ = XW_Q, K = XW_K, V = XW_V\nMulti-head: concatenate several attention outputs, then project.\nPositional encodings supply word order.","Language, vision and audio models.","Parallel training, scales with data and compute.","Quadratic cost in sequence length, large data needs.","Heads, layers, width"],
["Q-learning","Reinforcement","Reinforcement","Learns the value of each action in each state from rewards.","Q(s, a) ← Q(s, a) + α [ r + γ max_a′ Q(s′, a′) − Q(s, a) ]\nBellman optimality: Q*(s, a) = E[ r + γ max_a′ Q*(s′, a′) ]\nε-greedy: explore with probability ε, otherwise take argmax_a Q(s, a).","Games, control, small decision problems.","Model-free, converges in tabular settings.","Table grows with states. Needs many interactions.","α, γ, ε"],
["Policy gradient","Reinforcement","Reinforcement","Directly adjusts a policy to make high-reward actions more likely.","J(θ) = E_π[ G_t ]\n∇_θ J = E[ ∇_θ log π_θ(a | s) · G_t ]\nθ ← θ + α ∇_θ log π_θ(a | s) · G_t   (REINFORCE)","Continuous actions, robotics.","Handles continuous action spaces.","High variance, sample hungry.","α, baseline"],
["Gradient descent","Optimization","Optimization","Repeatedly steps against the gradient of the loss.","θ ← θ − η ∇L(θ), using all n samples each step\nFor L = ½θᵀAθ it converges when η < 2 / λ_max(A)\nThe condition number λ_max / λ_min sets the speed.","Training almost every parametric model.","Simple, general.","Slow on ill-conditioned problems. Needs a good η.","Learning rate η"],
["Stochastic gradient descent","Optimization","Optimization","Uses one sample or a small batch per step for fast, noisy progress.","θ ← θ − η ∇L_i(θ)  (one sample or a mini-batch of B)\nThe gradient is noisy but unbiased: E[∇L_i] = ∇L\nMomentum: v ← βv + ∇L;  θ ← θ − ηv","Large datasets and deep networks.","Cheap steps, can escape shallow minima.","Noisy path, needs a learning-rate schedule.","η, batch size, β"],
["Adam","Optimization","Optimization","Adapts the step size of each parameter using running gradient statistics.","m ← β₁ m + (1 − β₁) g\nv ← β₂ v + (1 − β₂) g²\nm̂ = m / (1 − β₁ᵗ),  v̂ = v / (1 − β₂ᵗ)\nθ ← θ − η m̂ / (√v̂ + ε)\nDefaults: β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸","Default optimiser for deep learning.","Fast, robust to scaling.","Can generalise slightly worse than tuned SGD.","η, β₁, β₂"],
["ARIMA","Time series","Supervised","Models a series from its own past values and past errors after differencing.","ARIMA(p, d, q): φ(B)(1 − B)^d y_t = c + θ(B) ε_t\nAR part: φ(B) = 1 − φ₁B − … − φ_p B^p\nMA part: θ(B) = 1 + θ₁B + … + θ_q B^q\nd is the number of differences needed for stationarity.","Sales, demand and economic forecasting.","Statistical framework with intervals.","Needs stationarity. Manual order selection.","p, d, q"],
["Exponential smoothing","Time series","Supervised","Forecasts with a weighted average that favours recent observations.","Simple: ℓ_t = α y_t + (1 − α) ℓ_{t−1},  ŷ_{t+1} = ℓ_t\nHolt adds a trend: b_t = β(ℓ_t − ℓ_{t−1}) + (1 − β) b_{t−1}\nHolt-Winters adds a seasonal term s_t with period m.","Short-term forecasts with trend or seasonality.","Few parameters, strong baseline.","Limited with irregular patterns or many drivers.","α, β, γ"]
];
const FK={Regression:"reg",Classification:"cls",Ensembles:"ens",Unsupervised:"uns",Dimensionality:"dim","Neural networks":"neu",Reinforcement:"rei",Optimization:"opt","Time series":"time"};
function initials(nm){const w=nm.replace(/\(.*?\)/g,"").split(/[\s-]+/).filter(Boolean);return(w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).toUpperCase();}
const FAMILIES=["All","Regression","Classification","Ensembles","Unsupervised","Dimensionality","Neural networks","Reinforcement","Optimization","Time series"];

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
function fitCentroid(X,y){const c=[0,1].map(k=>{const P=X.filter((_,i)=>y[i]===k);return[mean(P.map(p=>p[0])),mean(P.map(p=>p[1]))];});return x=>((x[0]-c[0][0])**2+(x[1]-c[0][1])**2)<=((x[0]-c[1][0])**2+(x[1]-c[1][1])**2)?0:1;}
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
      ['Nearest centroid',fitCentroid(D.X,D.y)],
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
