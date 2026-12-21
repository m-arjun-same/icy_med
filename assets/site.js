/* IC Med Spa, shared site script */
(function(){
  var D=document, W=window, root=D.documentElement;
  /* Always open a page at the very top (unless the link points at a section on it) */
  try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(e){}
  function hashTarget(){var h=(location.hash||'').slice(1);if(!h)return null;try{return D.getElementById(decodeURIComponent(h))}catch(e){return null}}
  function toTop(){var t=hashTarget();if(t){t.scrollIntoView();W.scrollBy(0,-90)}else W.scrollTo(0,0)}
  toTop();
  var userScrolled=false;['wheel','touchmove','keydown'].forEach(function(ev){W.addEventListener(ev,function(){userScrolled=true},{passive:true,once:true})});
  W.addEventListener('load',function(){if(userScrolled&&!hashTarget())return;if(W.scrollY>2||hashTarget())toTop();if(W.__dcLenis)W.__dcLenis.scrollTo(hashTarget()||0,{immediate:true,offset:hashTarget()?-90:0})});
  W.addEventListener('pageshow',function(e){if(e.persisted)toTop()});
  var reduce=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=W.matchMedia('(pointer: fine)').matches;
  /* phones and tablets: native scrolling, no pinned sections (pins + touch momentum = the page 'locks') */
  var touchy=W.matchMedia('(pointer: coarse)').matches||W.matchMedia('(hover: none)').matches||innerWidth<900;
  var hasGsap=!!(W.gsap&&W.ScrollTrigger);
  /* curtain: lifted by script once the page is measured (CSS lifts it after ~2.6s as a fallback) */
  var curtainEarly=root.classList.contains('pt-loading')&&(!W.performance||performance.now()<2300);
  function liftCurtain(){if(curtainEarly&&(!W.performance||performance.now()<2450))root.classList.add('pt-go')}
  /* hash fallback: remember the hash a link points to, in case the host drops it on navigation */
  function wantedHash(){var h=(location.hash||'').slice(1);if(!h){try{h=sessionStorage.getItem('dc_hash')||''}catch(e){}}try{sessionStorage.removeItem('dc_hash')}catch(e){}return h}
  D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="#"]');if(!a)return;var h=a.getAttribute('href');if(h.charAt(0)==='#')return;try{sessionStorage.setItem('dc_hash',h.split('#')[1]||'')}catch(x){}},true);
  var PRODUCTS=W.DC_PRODUCTS||[];
  var byId={};PRODUCTS.forEach(function(p){byId[p.id]=p});
  var page=D.body.getAttribute('data-page')||'';
  function $(s,c){return (c||D).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||D).querySelectorAll(s))}
  function money(n){return '$'+(Math.round(n*100)/100).toFixed(n%1?2:0)}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  /* ================= Cart ================= */
  var cart=[];
  try{cart=JSON.parse(localStorage.getItem('dc_cart')||'[]')||[]}catch(e){cart=[]}
  cart=cart.filter(function(l){return byId[l.id]});
  function save(){try{localStorage.setItem('dc_cart',JSON.stringify(cart))}catch(e){}}
  function count(){return cart.reduce(function(a,l){return a+l.q},0)}
  function subtotal(){return cart.reduce(function(a,l){return a+byId[l.id].price*l.q},0)}
  function add(id,q){q=q||1;var l=cart.find(function(x){return x.id===id});if(l)l.q+=q;else cart.push({id:id,q:q});save();render();var p=byId[id];toast(p?p.name+' is in your bag':'Added to your bag');var n=$('.bagbtn .n');if(n){n.classList.add('bump');setTimeout(function(){n.classList.remove('bump')},400)}}
  function setQ(id,q){cart=cart.map(function(l){if(l.id===id)l.q=q;return l}).filter(function(l){return l.q>0});save();render()}
  function lineHTML(l,big){var p=byId[l.id];return '<div class="line"><a href="product.html#'+p.id+'"><img src="img/p-'+p.id+'-sm.webp" alt="'+esc(p.name)+'" loading="lazy"></a><div><h3 class="semi">'+esc(p.name)+'</h3><span class="mono muted">'+esc(p.size)+'</span><div><span class="qty"><button type="button" data-q="-1" data-id="'+p.id+'" aria-label="Remove one">−</button><span>'+l.q+'</span><button type="button" data-q="1" data-id="'+p.id+'" aria-label="Add one">+</button></span><button type="button" class="rm" data-rm="'+p.id+'">Remove</button></div></div><span class="mono">'+money(p.price*l.q)+'</span></div>'}
  function render(){
    $$('.bagbtn .n').forEach(function(n){n.textContent=count()});
    var st=subtotal(),left=Math.max(0,75-st);
    $$('[data-ship-msg]').forEach(function(m){m.textContent=left>0?'You are '+money(left)+' away from free shipping':'You have unlocked free shipping'});
    $$('[data-ship-bar]').forEach(function(b){b.style.width=Math.min(100,st/75*100)+'%'});
    $$('[data-subtotal]').forEach(function(s){s.textContent=money(st)});
    $$('[data-shipping]').forEach(function(s){s.textContent=st===0?'—':(left>0?'$6':'Free')});
    $$('[data-total]').forEach(function(s){s.textContent=money(st+(st>0&&left>0?6:0))});
    $$('[data-cart-items]').forEach(function(box){
      if(!cart.length){box.innerHTML='<div class="drawer__empty"><p class="cond" style="font-size:44px;margin:0">Your bag is empty</p><p class="muted" style="margin:0">Start with the treatment everyone is talking about.</p><a class="pillbtn pillbtn--dark" href="product.html#daybreak-glow-fluid-treatment-50">Shop Daybreak Liquid BBL</a></div>';return}
      box.innerHTML=cart.map(function(l){return lineHTML(l)}).join('');
    });
    $$('[data-cart-hide-empty]').forEach(function(el){el.hidden=!cart.length});
  }
  D.addEventListener('click',function(e){
    var a=e.target.closest('[data-add]');
    if(a){e.preventDefault();var q=1;var qe=a.getAttribute('data-qty-from');if(qe){var qn=$(qe);if(qn)q=parseInt(qn.textContent,10)||1}add(a.getAttribute('data-add'),q);if(a.hasAttribute('data-open-bag'))openBag();return}
    var qb=e.target.closest('[data-q]');
    if(qb){var id=qb.getAttribute('data-id'),l=cart.find(function(x){return x.id===id});if(l)setQ(id,l.q+parseInt(qb.getAttribute('data-q'),10));return}
    var rm=e.target.closest('[data-rm]');
    if(rm){setQ(rm.getAttribute('data-rm'),0);return}
    if(e.target.closest('[data-open-bag]')){e.preventDefault();openBag();return}
    if(e.target.closest('[data-close-bag]')){closeBag();return}
  });
  var drawer=$('.drawer'),scrim=$('.scrim'),lenis=null;
  function openBag(){if(!drawer)return;drawer.classList.add('on');scrim.classList.add('on');drawer.setAttribute('aria-hidden','false');if(lenis)lenis.stop();setTimeout(function(){var x=$('.drawer .x');if(x)x.focus()},300)}
  function closeBag(){if(!drawer)return;drawer.classList.remove('on');scrim.classList.remove('on');drawer.setAttribute('aria-hidden','true');if(lenis)lenis.start()}
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&drawer&&drawer.classList.contains('on'))closeBag()});
  render();

  /* ================= Toast ================= */
  var tt;
  function toast(m){var t=$('#toast');if(!t)return;$('#toastT').textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2600)}
  W.dcToast=toast;

  /* ================= Forms ================= */
  $$('form[data-form]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();var msg=$('.msg, .news__msg',f.parentNode)||$('.msg',f);var ok=true;
      $$('input[required], textarea[required], select[required]',f).forEach(function(i){if(!i.value.trim())ok=false;if(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value.trim()))ok=false});
      if(!ok){if(msg)msg.textContent=f.getAttribute('data-err')||'Please fill in every field. Emails look like you@email.com.';return}
      if(msg)msg.textContent=f.getAttribute('data-ok')||'Thank you. You are in.';f.reset();
    });
  });

  /* ================= Fit giant words ================= */
  function fit(){$$('[data-fit]').forEach(function(el){var t=parseFloat(el.getAttribute('data-fit'));el.style.fontSize='100px';var w=el.scrollWidth||1;el.style.fontSize=(100*el.clientWidth*t/w)+'px'})}
  fit();W.addEventListener('resize',fit);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(fit);

  /* ================= Clock ================= */
  function tick(){var c=$('#clock');if(c)c.textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}
  tick();setInterval(tick,30000);

  /* ================= Menu letters ================= */
  $$('.menu__links .roll').forEach(function(r){
    var t=r.textContent;r.textContent='';r.setAttribute('aria-label',t);
    t.split('').forEach(function(c,i){var s=D.createElement('span');s.className='ch';s.style.setProperty('--i',i);s.setAttribute('aria-hidden','true');var a=D.createElement('span');a.textContent=c===' '?' ':c;s.appendChild(a);s.appendChild(a.cloneNode(true));r.appendChild(s)});
  });

  /* ================= Page transitions ================= */
  var pt=$('.pt');
  D.addEventListener('click',function(e){
    var a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank')return;
    var href=a.getAttribute('href');if(!href||href.charAt(0)==='#'||/^(https?:|mailto:|tel:)/.test(href))return;
    var here=location.pathname.split('/').pop()||'index.html';var dest=href.split('#')[0]||here;
    if(dest===here&&href.indexOf('#')>-1){return}
    if(!pt||reduce)return;
    e.preventDefault();pt.classList.add('is-leaving');setTimeout(function(){location.href=href},650);
  });
  W.addEventListener('pageshow',function(e){if(e.persisted&&pt)pt.classList.remove('is-leaving')});

  /* ================= Polaroids (no library) ================= */
  $$('.pol').forEach(function(p){
    var sx,sy,ox=0,oy=0,drag=false;p.style.transform='translate(0,0) rotate(var(--r))';
    p.addEventListener('pointerdown',function(e){if(e.pointerType==='touch')return;drag=true;sx=e.clientX-ox;sy=e.clientY-oy;p.setPointerCapture(e.pointerId);W.__z=(W.__z||20)+1;p.style.zIndex=W.__z;p.style.transition='none'});
    p.addEventListener('pointermove',function(e){if(!drag)return;ox=e.clientX-sx;oy=e.clientY-sy;p.style.transform='translate('+ox+'px,'+oy+'px) rotate(0deg) scale(1.05)'});
    function up(){if(!drag)return;drag=false;p.style.transition='transform .6s cubic-bezier(.16,1,.3,1)';p.style.transform='translate('+ox+'px,'+oy+'px) rotate(var(--r))'}
    p.addEventListener('pointerup',up);p.addEventListener('pointercancel',up);
  });

  /* ================= Page: shop ================= */
  if(page==='shop'){
    var sCards=$$('.shop-grid .card'),chips=$$('.chip'),sel=$('#sort');
    function apply(cat,anim){
      chips.forEach(function(c){c.setAttribute('aria-pressed',String(c.getAttribute('data-cat')===cat))});
      sCards.forEach(function(c){var show=cat==='all'||c.getAttribute('data-cat')===cat;c.classList.toggle('is-hidden',!show)});
      var promo=$('.shop-promo');if(promo)promo.style.display=cat==='all'?'':'none';
      $('#count').textContent=sCards.filter(function(c){return !c.classList.contains('is-hidden')}).length+' products';
      if(anim&&W.gsap)gsap.fromTo(sCards.filter(function(c){return !c.classList.contains('is-hidden')}),{y:40,opacity:0},{y:0,opacity:1,stagger:.05,duration:.8,ease:'expo.out'});
      if(W.ScrollTrigger)ScrollTrigger.refresh();
    }
    chips.forEach(function(c){c.addEventListener('click',function(){apply(c.getAttribute('data-cat'),1);try{history.replaceState(null,'','#'+c.getAttribute('data-cat'))}catch(e){}})});
    sel.addEventListener('change',function(){
      var g=$('.shop-grid'),v=sel.value,list=sCards.slice();
      list.sort(function(a,b){var pa=byId[a.getAttribute('data-id')],pb=byId[b.getAttribute('data-id')];if(v==='low')return pa.price-pb.price;if(v==='high')return pb.price-pa.price;if(v==='name')return pa.name.localeCompare(pb.name);return pa.order-pb.order});
      list.forEach(function(c){g.appendChild(c)});
    });
    var h=wantedHash();apply(['face','body','sun'].indexOf(h)>-1?h:'all');
    W.addEventListener('hashchange',function(){var k=(location.hash||'').slice(1);apply(['face','body','sun'].indexOf(k)>-1?k:'all',1);var g=$('.shop-tools')||$('.shop-grid');if(g)(lenis?lenis.scrollTo(g,{offset:-100}):g.scrollIntoView({behavior:'smooth'}))});
  }

  /* ================= Page: product ================= */
  function renderProduct(){
    var id=(location.hash||'').slice(1)||wantedHash();var p=byId[id]||byId['daybreak-glow-fluid-treatment-50'];if(!p)return;
    D.title=p.name+' | IC Med Spa';
    var md=$('meta[name="description"]');if(md)md.setAttribute('content',p.name+'. '+p.tagline+' '+money(p.price)+', '+p.size+'. Free shipping over $75.');
    $$('[data-p]').forEach(function(el){var k=el.getAttribute('data-p');if(k==='price')el.textContent=money(p.price);else if(p[k]!==undefined)el.textContent=p[k]});
    $('#pCrumb').textContent=p.name;$('#pCat').textContent=p.catLabel;$('#pCat').setAttribute('href',({sun:'sun-care.html',face:'face.html',body:'body.html'})[p.cat]||'shop.html');
    var g=$('.gallery');g.innerHTML='<figure><img src="img/p-'+p.id+'.webp" alt="'+esc(p.name)+' by IC Med Spa, '+esc(p.size)+'"></figure>'+p.gallery.map(function(x){return '<figure><img src="img/'+x[0]+'.webp" alt="'+esc(x[1])+'" loading="lazy"></figure>'}).join('');
    $('#pBenefits').innerHTML=p.benefits.map(function(b){return '<p>'+esc(b)+'</p>'}).join('');
    $('#pInci').textContent=p.inci;$('#pHow').textContent=p.how;
    $('#pKeys').innerHTML=p.keys.map(function(k){return '<div class="key" data-reveal><b class="cond">'+esc(k[0])+'</b><h3 class="semi">'+esc(k[1])+'</h3><p>'+esc(k[2])+'</p></div>'}).join('');
    $$('[data-add-current]').forEach(function(b){b.setAttribute('data-add',p.id)});
    var sb=$('.stickybuy img');if(sb){sb.src='img/p-'+p.id+'-sm.webp';sb.alt=p.name}
    var rel=PRODUCTS.filter(function(x){return x.id!==p.id&&(x.cat===p.cat||x.pair===p.id||p.pair===x.id)}).concat(PRODUCTS.filter(function(x){return x.id!==p.id&&x.cat!==p.cat})).slice(0,4);
    $('#pRelated').innerHTML=rel.map(cardHTML).join('');
    var ld=$('#pLd');if(ld)ld.textContent=JSON.stringify({"@context":"https://schema.org","@type":"Product","name":p.name,"description":p.desc,"image":"https://www.ic-med-spa.com/img/p-"+p.id+".webp","sku":"DC-"+p.order,"brand":{"@type":"Brand","name":"IC Med Spa"},"offers":{"@type":"Offer","price":p.price.toFixed(2),"priceCurrency":"USD","availability":"https://schema.org/InStock","url":"https://www.ic-med-spa.com/product.html#"+p.id}});
    var qn=$('#pQty');if(qn)qn.textContent='1';
  }
  function cardHTML(p){return '<article class="card" data-reveal><a class="card__media" href="product.html#'+p.id+'" data-tilt>'+(p.badge?'<span class="card__tag'+(p.badgeBlue?' card__tag--blue':'')+'">'+esc(p.badge)+'</span>':'')+'<img class="main" src="img/p-'+p.id+'-sm.webp" alt="'+esc(p.name)+'" loading="lazy"><img class="alt" src="img/'+p.alt+'.webp" alt="" loading="lazy"><button class="card__quick" type="button" data-add="'+p.id+'">Quick add · '+money(p.price)+'</button></a><div class="card__row"><h3><a href="product.html#'+p.id+'">'+esc(p.name)+'</a></h3><span class="pr">'+money(p.price)+'</span></div><span class="mono">'+esc(p.size)+'</span><p>'+esc(p.short)+'</p></article>'}
  if(page==='product'){
    renderProduct();
    W.addEventListener('hashchange',function(){renderProduct();W.scrollTo(0,0);if(W.ScrollTrigger)ScrollTrigger.refresh()});
    var qn=$('#pQty');
    $$('[data-pq]').forEach(function(b){b.addEventListener('click',function(){qn.textContent=Math.max(1,(parseInt(qn.textContent,10)||1)+parseInt(b.getAttribute('data-pq'),10))})});
    $$('.opt').forEach(function(o){o.addEventListener('click',function(){$$('.opt').forEach(function(x){x.setAttribute('aria-pressed','false')});o.setAttribute('aria-pressed','true');$('#pSub').textContent=o.getAttribute('data-sub')})});
    var sbuy=$('.stickybuy'),mainBuy=$('#mainBuy');
    if(sbuy&&'IntersectionObserver' in W)new IntersectionObserver(function(en){sbuy.classList.toggle('on',!en[0].isIntersecting&&en[0].boundingClientRect.top<0)}).observe(mainBuy);
  }

  /* ================= Page: cart ================= */
  if(page==='cart'){
    var r=$('#upsell');if(r){var have={};cart.forEach(function(l){have[l.id]=1});r.innerHTML=PRODUCTS.filter(function(p){return !have[p.id]}).slice(0,4).map(cardHTML).join('')}
    var co=$('#checkout');if(co)co.addEventListener('click',function(){toast(cart.length?'Checkout opens on the live store':'Your bag is empty')});
  }

  /* ================= Page: quiz ================= */
  if(page==='routine'){
    var ans={},steps=$$('.qstep'),bar=$('.quiz__progress i');
    function go(i){steps.forEach(function(s,k){s.classList.toggle('on',k===i)});bar.style.width=((i+1)/steps.length*100)+'%';if(W.gsap)gsap.from(steps[i].querySelectorAll('h2, .qopt, .card, p, .pillbtn'),{y:40,opacity:0,stagger:.05,duration:.9,ease:'expo.out'})}
    $$('.qopt').forEach(function(o){o.addEventListener('click',function(){var s=o.closest('.qstep'),i=steps.indexOf(s);ans[s.getAttribute('data-q')]=o.getAttribute('data-v');if(i<steps.length-2)go(i+1);else{result();go(steps.length-1)}})});
    function result(){
      var picks=['shoreline-gel-cleanser'];
      picks.push({dry:'surf-barrier-cream',oily:'salt-water-essence',combo:'dew-drop-serum'}[ans.skin]||'dew-drop-serum');
      picks.push({glow:'sunrise-c-drops',calm:'after-sun-cooling-gel',hydrate:'dew-drop-serum'}[ans.goal]||'sunrise-c-drops');
      picks.push('daybreak-glow-fluid-treatment-50');
      picks=picks.filter(function(v,i,a){return a.indexOf(v)===i});
      if(picks.length<4)picks.push(ans.sun==='daily'?'afterglow-body-oil':'overnight-tide-mask');
      var names={dry:'Dry and thirsty',oily:'Oily and shiny',combo:'A bit of both'};
      $('#qSkin').textContent=names[ans.skin]||'Your skin';
      $('#qCards').innerHTML=picks.slice(0,4).map(function(id){return cardHTML(byId[id])}).join('');
      var tot=picks.slice(0,4).reduce(function(a,id){return a+byId[id].price},0);
      $('#qTotal').textContent=money(tot)+' · '+money(Math.round(tot*.85))+' as a set';
      $('#qAddAll').onclick=function(){picks.slice(0,4).forEach(function(id){var l=cart.find(function(x){return x.id===id});if(l)l.q++;else cart.push({id:id,q:1})});save();render();toast('Your routine is in your bag');openBag()};
    }
    $$('[data-restart]').forEach(function(b){b.addEventListener('click',function(){ans={};go(0)})});
  }

  /* ================= Page: FAQ ================= */
  if(page==='faq'){
    var qi=$('#faqSearch');qi.addEventListener('input',function(){var v=qi.value.trim().toLowerCase();$$('.faq details').forEach(function(d){var m=!v||d.textContent.toLowerCase().indexOf(v)>-1;d.style.display=m?'':'none';if(v&&m)d.open=true});$$('.faq section').forEach(function(s){s.style.display=$$('details',s).some(function(d){return d.style.display!=='none'})?'':'none'})});
  }

  /* ================= Page: account tabs ================= */
  $$('.tabs').forEach(function(t){var bs=$$('button',t);bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-selected',String(x===b));var pn=$('#'+x.getAttribute('aria-controls'));if(pn)pn.hidden=x!==b})})})});

  /* ================= Page: coming soon ================= */
  if(page==='soon'){
    var target=new Date();target.setDate(target.getDate()+12);target.setHours(9,0,0,0);
    (function cd(){var s=Math.max(0,(target-new Date())/1000);var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=Math.floor(s%60);$('#cdD').textContent=String(d).padStart(2,'0');$('#cdH').textContent=String(h).padStart(2,'0');$('#cdM').textContent=String(m).padStart(2,'0');$('#cdS').textContent=String(sec).padStart(2,'0');setTimeout(cd,1000)})();
  }

  /* ================= WebGL liquid hero ================= */
  var glState={strength:0,mx:.5,my:.5,tx:.5,ty:.5};
  (function initGL(){
    var canvas=$('#heroGl'),img=$('#heroImg'),media=$('#heroMedia');
    if(reduce||!canvas||!img)return;
    var gl=canvas.getContext('webgl',{premultipliedAlpha:false,antialias:false});if(!gl)return;
    var fx=parseFloat(media.getAttribute('data-fx')||'.55'),fy=parseFloat(media.getAttribute('data-fy')||'.45');
    var vs='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
    var fs=['precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 res,isz,m,foc;uniform float time,str;',
      'vec2 cover(vec2 uv){float ra=res.x/res.y,ri=isz.x/isz.y;vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.);vec2 o=(1.-s)*foc;return uv*s+o;}',
      'void main(){vec2 uv=v;',
      ' float w=sin(uv.y*7.+time*.55)*.0035+sin(uv.x*11.-time*.7)*.0025+sin((uv.x+uv.y)*18.+time*1.1)*.0012;',
      ' uv+=vec2(w,w*.7);',
      ' vec2 d=(v-m)*vec2(res.x/res.y,1.);float dist=length(d);',
      ' float rip=sin(dist*46.-time*7.)*exp(-dist*5.5)*str*.022;',
      ' uv+=normalize(d+1e-5)*rip;',
      ' vec2 c=cover(uv);float sp=.0025*str+.0005;',
      ' vec3 col=vec3(texture2D(t,c+vec2(sp,0.)).r,texture2D(t,c).g,texture2D(t,c-vec2(sp,0.)).b);',
      ' float glint=0.;',
      ' col+=glint*vec3(1.,.97,.9);gl_FragColor=vec4(col,1.);}'].join('\n');
    function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
    try{
      var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
      var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      var U={};['t','res','isz','m','time','str','foc'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
      gl.uniform2f(U.foc,fx,fy);
      var tex=gl.createTexture();
      var start=function(){
        try{gl.bindTexture(gl.TEXTURE_2D,tex);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)});gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.uniform2f(U.isz,img.naturalWidth,img.naturalHeight)}catch(err){return}
        var resize=function(){var dpr=Math.min(W.devicePixelRatio||1,1.75);canvas.width=media.clientWidth*dpr;canvas.height=media.clientHeight*dpr;gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(U.res,canvas.width,canvas.height)};
        resize();W.addEventListener('resize',resize);media.classList.add('gl');
        var t0=performance.now(),vis=true;new IntersectionObserver(function(en){vis=en[0].isIntersecting}).observe(media);
        (function loop(){requestAnimationFrame(loop);if(!vis)return;glState.mx+=(glState.tx-glState.mx)*.08;glState.my+=(glState.ty-glState.my)*.08;glState.strength*=.965;gl.uniform1f(U.time,(performance.now()-t0)/1000);gl.uniform2f(U.m,glState.mx,glState.my);gl.uniform1f(U.str,Math.min(glState.strength,1.4)+.12);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)})();
      };
      if(img.complete&&img.naturalWidth)start();else img.addEventListener('load',start);
      var lx=0,ly=0;media.parentNode.addEventListener('pointermove',function(e){var r=media.getBoundingClientRect();glState.tx=(e.clientX-r.left)/r.width;glState.ty=(e.clientY-r.top)/r.height;var dv=Math.hypot(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;glState.strength=Math.min(glState.strength+dv*.012,1.6)});
    }catch(err){}
  })();

  /* ================= Join the Club pop-up ================= */
  (function(){
    if(['home','cart','account','404','coming-soon'].indexOf(page)>-1)return; /* home: pop is display:none there, opening it would lenis.stop() invisibly and freeze scroll */
    var seen=false;try{seen=!!(sessionStorage.getItem('dc_pop')||localStorage.getItem('dc_joined'))}catch(e){}
    if(seen)return;
    var el=D.createElement('div');el.className='pop';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','popTitle');
    el.innerHTML='<div class="pop__bg" data-pop-close></div>'+
      '<div class="pop__card">'+
        '<button class="pop__x" type="button" aria-label="Close" data-pop-close><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="1.6"/></svg></button>'+
        '<div class="pop__media"><img src="img/batch3-14.webp" alt="Sun-warmed skin with water droplets under palm shadows" loading="lazy">'+
          '<div class="pop__stamp" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><path id="popc" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs><text font-family="DM Mono, monospace" font-size="9.6" letter-spacing="2.6" fill="currentColor"><textPath href="#popc">IC MED SPA · SKIN CLUB · MEMBERS · </textPath></text><circle cx="50" cy="50" r="15" fill="currentColor"/></svg></div></div>'+
        '<div class="pop__body">'+
          '<span class="pop__eyebrow">The IC Med Spa</span>'+
          '<h2 class="pop__title" id="popTitle">Take <em>15%</em> off your first glow.</h2>'+
          '<p>Join the Club for early access to drops, the weekly glow report and members-only beach-day sets.</p>'+
          '<form class="pop__form" novalidate><label class="sr-only" for="popEmail">Email address</label><input id="popEmail" type="email" placeholder="you@email.com" autocomplete="email" required><button class="pillbtn pillbtn--dark" type="submit">Unlock 15% off</button></form>'+
          '<button class="pop__no" type="button" data-pop-close>No thanks, I\'ll pay full price</button>'+
          '<div class="pop__ok"><p>You\'re in. Use this code at checkout:</p><span class="pop__code">CLUB15</span></div>'+
          '<p class="pop__fine">One email a week, unsubscribe anytime. New members only.</p>'+
        '</div>'+
      '</div>';
    var shown=false,last=null;
    function open(){if(shown||D.body.classList.contains('menu-open')||(drawer&&drawer.classList.contains('on')))return;shown=true;try{sessionStorage.setItem('dc_pop','1')}catch(e){}
      D.body.appendChild(el);last=D.activeElement;void el.offsetWidth;el.classList.add('is-on');if(lenis)lenis.stop();
      setTimeout(function(){var i=$('#popEmail',el);if(i&&fine)i.focus({preventScroll:true})},700)}
    function close(){el.classList.remove('is-on');if(lenis)lenis.start();setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},900);if(last&&last.focus)try{last.focus({preventScroll:true})}catch(e){}}
    el.addEventListener('click',function(e){if(e.target.closest('[data-pop-close]'))close()});
    D.addEventListener('keydown',function(e){if(e.key==='Escape'&&el.classList.contains('is-on'))close()});
    $('.pop__form',el).addEventListener('submit',function(e){e.preventDefault();var i=$('#popEmail',el);if(!i.value||!/.+@.+\..+/.test(i.value)){i.focus();i.setAttribute('aria-invalid','true');i.style.borderColor='#C2410C';return}
      el.classList.add('is-done');try{localStorage.setItem('dc_joined','1')}catch(x){}});
    /* show after 9s, or once they have scrolled 40% of the page, whichever comes first */
    var t=setTimeout(open,9000);
    W.addEventListener('scroll',function onS(){var H=D.documentElement.scrollHeight-innerHeight;if(H>0&&scrollY/H>.4){clearTimeout(t);W.removeEventListener('scroll',onS);setTimeout(open,600)}},{passive:true});
    W.__dcPop=open;
  })();

  /* ================= Menu (works with or without GSAP) ================= */
  var menu=$('#menu'),mbtn=$('#menuBtn'),mlbl=$('#menuLabel'),mOpen=false;

  if(!hasGsap){
    if(mbtn)mbtn.addEventListener('click',function(){mOpen=!mOpen;menu.style.visibility=mOpen?'visible':'hidden';menu.style.clipPath=mOpen?'none':'';$$('.menu__links .roll').forEach(function(r){r.style.transform='none'});$('.menu__side').style.opacity=1;mbtn.setAttribute('aria-expanded',String(mOpen));mlbl.textContent=mOpen?'Close':'Menu';D.body.classList.toggle('menu-open',mOpen)});
    $$('[data-count]').forEach(function(el){el.textContent=el.getAttribute('data-count')+(el.getAttribute('data-suffix')||'')});
    liftCurtain();
    return;
  }

  /* ================================================================
     Motion (GSAP + ScrollTrigger + Lenis)
     ================================================================ */
  gsap.registerPlugin(ScrollTrigger);
  /* hold every tween until the curtain lifts, so entrances are seen instead of playing behind it */
  if(curtainEarly)gsap.globalTimeline.pause();
  ScrollTrigger.config({ignoreMobileResize:true});
  if(false&&W.Lenis&&!reduce&&!touchy){ /* native scroll only: smooth-scroll hijack removed 2026-12-21 (PageDown/End/fast-scroll stuck bug) */
    lenis=new Lenis({lerp:.12,wheelMultiplier:1.15});W.__dcLenis=lenis;
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
    /* keyboard + hash go through Lenis, else native jumps get eaten by the smooth target */
    D.addEventListener('keydown',function(e){
      var t=e.target;if(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName)))return;
      if(D.body.classList.contains('menu-open'))return;
      var page=innerHeight*.92,dest=null;
      if(e.key==='PageDown'||(e.key===' '&&!e.shiftKey))dest=lenis.targetScroll+page;
      else if(e.key==='PageUp'||(e.key===' '&&e.shiftKey))dest=lenis.targetScroll-page;
      else if(e.key==='End')dest=lenis.limit;
      else if(e.key==='Home')dest=0;
      else if(e.key==='ArrowDown')dest=lenis.targetScroll+120;
      else if(e.key==='ArrowUp')dest=lenis.targetScroll-120;
      if(dest===null)return;e.preventDefault();lenis.scrollTo(Math.max(0,Math.min(lenis.limit,dest)),{duration:.9});
    });
    var goHash=function(){var el=hashTarget();if(el){ScrollTrigger.refresh();lenis.scrollTo(el,{offset:-90,immediate:true})}};
    if(location.hash){setTimeout(goHash,400);setTimeout(function(){if(!userScrolled)goHash()},1600)}
    W.addEventListener('hashchange',goHash);
    D.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||a.closest('.menu'))return;var id=a.getAttribute('href');if(id.length<2)return;var el;try{el=D.querySelector(id)}catch(x){return}if(el){e.preventDefault();lenis.scrollTo(el,{offset:-90,duration:1.4})}});
  }
  /* native anchors: offset for fixed header, works for #visit on load + hashchange */
  var goNativeHash=function(){var el=hashTarget();if(el)setTimeout(function(){W.scrollTo(0,el.getBoundingClientRect().top+W.scrollY-84)},60)};
  if(location.hash){setTimeout(goNativeHash,500);setTimeout(function(){if(!userScrolled)goNativeHash()},1700)}
  W.addEventListener('hashchange',goNativeHash);
  var headH=function(){var h=$('.head');return h?h.offsetHeight:64};

  /* ---------- Menu: circle wipe from the button ---------- */
  if(menu&&mbtn){
    var peek=$('.menu__peek'),peeks=peek?$$('img',peek):[];
    var origin=function(){var r=mbtn.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,R:Math.hypot(Math.max(r.left,innerWidth-r.left),Math.max(r.top,innerHeight-r.top))+40}};
    var openM=function(){mOpen=true;var o=origin();D.body.classList.add('menu-open');mbtn.setAttribute('aria-expanded','true');menu.setAttribute('aria-hidden','false');mlbl.textContent='Close';if(lenis)lenis.stop();
      gsap.killTweensOf([menu,'.menu__links .roll','.menu__side']);
      gsap.set(menu,{visibility:'visible',clipPath:'circle(0px at '+o.x+'px '+o.y+'px)'});
      gsap.to(menu,{clipPath:'circle('+o.R+'px at '+o.x+'px '+o.y+'px)',duration:1.1,ease:'expo.inOut'});
      gsap.fromTo('.menu__links .roll',{yPercent:105},{yPercent:0,duration:1,stagger:.06,ease:'expo.out',delay:.45});
      gsap.fromTo('.menu__side',{opacity:0,y:24},{opacity:1,y:0,duration:.9,delay:.75,ease:'expo.out'});
      gsap.fromTo('.menu__side > *',{y:30,opacity:0},{y:0,opacity:1,stagger:.08,duration:.9,delay:.8,ease:'expo.out'});
    };
    var closeM=function(cb){mOpen=false;var o=origin();mbtn.setAttribute('aria-expanded','false');menu.setAttribute('aria-hidden','true');mlbl.textContent='Menu';
      gsap.to('.menu__links .roll',{yPercent:-105,duration:.5,stagger:.03,ease:'power3.in'});
      gsap.to(menu,{clipPath:'circle(0px at '+o.x+'px '+o.y+'px)',duration:.9,ease:'expo.inOut',delay:.25,onComplete:function(){gsap.set(menu,{visibility:'hidden'});D.body.classList.remove('menu-open');if(lenis)lenis.start();if(cb)cb()}});
    };
    mbtn.addEventListener('click',function(){mOpen?closeM():openM()});
    D.addEventListener('keydown',function(e){if(e.key==='Escape'&&mOpen)closeM()});
    $$('.menu__links a').forEach(function(a){
      a.addEventListener('mouseenter',function(){var k=+a.getAttribute('data-peek');peeks.forEach(function(p,i){p.classList.toggle('on',i===k)});gsap.to(peek,{opacity:1,scale:1,duration:.5,ease:'expo.out'})});
      a.addEventListener('mouseleave',function(){gsap.to(peek,{opacity:0,scale:.7,duration:.4})});
    });
    $$('#menu a[href]').forEach(function(a){a.addEventListener('click',function(e){var href=a.getAttribute('href');if(/^https?:/.test(href))return;var here=location.pathname.split('/').pop()||'index.html';var dest=href.split('#')[0];if(dest===here||dest===''){e.preventDefault();closeM(function(){var h=href.split('#')[1];var el=h&&D.getElementById(h);if(dest==='product.html'||dest==='shop.html'){location.hash=h||''}else if(el&&lenis)lenis.scrollTo(el,{offset:-90})})}})});
    if(peek){var px=gsap.quickTo(peek,'x',{duration:.7,ease:'power3'}),py=gsap.quickTo(peek,'y',{duration:.7,ease:'power3'}),prr=gsap.quickTo(peek,'rotation',{duration:.8,ease:'power3'}),plx=0;
      menu.addEventListener('mousemove',function(e){px(e.clientX+150);py(e.clientY);prr(gsap.utils.clamp(-12,12,(e.clientX-plx)*.5));plx=e.clientX})}
  }

  /* ---------- Cursor ---------- */
  if(fine){
    var cur=$('.cur');if(cur){var cx=gsap.quickTo(cur,'x',{duration:.25,ease:'power3'}),cy=gsap.quickTo(cur,'y',{duration:.25,ease:'power3'});
    W.addEventListener('mousemove',function(e){cx(e.clientX);cy(e.clientY)});
    D.addEventListener('mouseover',function(e){if(e.target.closest('a,button,.pol,[data-tilt],summary,select,input'))gsap.to(cur,{scale:3.2,duration:.4,overwrite:'auto'})});
    D.addEventListener('mouseout',function(e){if(e.target.closest('a,button,.pol,[data-tilt],summary,select,input'))gsap.to(cur,{scale:1,duration:.4,overwrite:'auto'})});}
  }

  /* ---------- Intro (after page curtain) ---------- */
  var heroT=gsap.timeline({delay:.15,defaults:{ease:'expo.out'}});
  if($('.hero')){
    heroT.from('.hero__media',{clipPath:'inset(50% 0% 50% 0%)',duration:1.6,ease:'expo.inOut'})
      .from('.hero__word .l',{yPercent:110,duration:1.4,stagger:.05},'-=.6')
      .from('.hero__cta > *, .hero__meta > *',{y:24,opacity:0,duration:1,stagger:.08},'-=1.1');
  }
  heroT.from('.head > *',{y:-16,opacity:0,duration:.9,stagger:.06},0);

  /* ================= PINS FIRST (document order) ================= */
  if($('.hero')){
    var hp={t:0},hm=$('#heroMedia');
    gsap.timeline({scrollTrigger:touchy?{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}:{trigger:'.hero',start:function(){return 'top top+='+headH()},end:'+=90%',scrub:true,pin:true,anticipatePin:1}})
      .to(hp,{t:1,ease:'none',duration:1,onUpdate:function(){var k=hp.t;hm.style.clipPath='inset('+(k*6)+'% '+(k*3)+'% '+(k*6)+'% '+(k*3)+'% round '+(k*28)+'px)'}},0)
      .to('.hero__word .l',{yPercent:function(i){return -30-((i%3)*25)},ease:'none',duration:1},0)
      .to('.hero__cta, .hero__meta',{opacity:0,y:-40,duration:.5},0);
  }
  var mm=gsap.matchMedia();
  if($('.scan')){
    mm.add('(min-width: 901px) and (pointer: fine)',function(){
      var NS='http://www.w3.org/2000/svg',scan=$('.scan'),inner=$('.scan__inner',scan);
      var svg=D.createElementNS(NS,'svg');svg.setAttribute('class','scan__svg');inner.appendChild(svg);
      var lis=$$('.callouts li',scan),frame=$('.scan__prod .frame',scan),paths=[];
      var targets=[[.5,.28],[.5,.5],[.52,.62],[.5,.8]];
      function draw(){var ir=inner.getBoundingClientRect(),pr=frame.getBoundingClientRect();
        lis.forEach(function(li,i){var r=li.getBoundingClientRect();var x1=r.left-ir.left-14,y1=r.top-ir.top+1;var x2=pr.left-ir.left+pr.width*targets[i][0],y2=pr.top-ir.top+pr.height*targets[i][1];
          var p=paths[i]?paths[i][0]:D.createElementNS(NS,'path'),c=paths[i]?paths[i][1]:D.createElementNS(NS,'circle');
          p.setAttribute('d','M'+x1+' '+y1+' H'+(x1-40)+' L'+x2+' '+y2);p.setAttribute('pathLength','1');c.setAttribute('cx',x2);c.setAttribute('cy',y2);c.setAttribute('r',4);c.style.transformOrigin=x2+'px '+y2+'px';
          if(!paths[i]){svg.appendChild(p);svg.appendChild(c);p.style.strokeDasharray=1;p.style.strokeDashoffset=1;c.style.transform='scale(0)';paths.push([p,c])}})}
      var stl=gsap.timeline({scrollTrigger:{trigger:scan,start:function(){return 'top top+='+headH()},end:'+=180%',scrub:1,pin:true,anticipatePin:1,onRefresh:function(){var pg=stl?stl.progress():0;if(stl)stl.progress(0);draw();if(stl)stl.progress(pg)}}});
      draw();
      stl.to('.scan__bg',{scaleY:1,ease:'none',duration:1},0)
         .from(frame,{scale:.75,rotation:-5,yPercent:10,duration:1,ease:'power2.out'},0)
         .from('.scan__copy > *',{y:50,opacity:0,stagger:.08,duration:.4},.05);
      lis.forEach(function(li,i){stl.from(li,{x:60,opacity:0,duration:.35},.5+i*.32);stl.to(paths[i][0],{strokeDashoffset:0,duration:.35,ease:'none'},.5+i*.32);stl.to(paths[i][1],{scale:1,duration:.15},.8+i*.32)});
      stl.to({},{duration:.4});
      return function(){svg.remove()};
    });
    mm.add('(max-width: 900px), (pointer: coarse)',function(){
      gsap.to('.scan__bg',{scaleY:1,ease:'none',scrollTrigger:{trigger:'.scan',start:'top 80%',end:'bottom bottom',scrub:true}});
      gsap.from('.callouts li',{x:40,opacity:0,stagger:.12,duration:1,scrollTrigger:{trigger:'.callouts',start:'top 85%'}});
    });
  }
  if($('.pano')){
    var pp={t:0},pimg=$('.pano__img');
    var setP=function(){var k=1-pp.t,sm=innerWidth<900;var ix=(sm?8:22)*k,iy=(sm?22:24)*k;pimg.style.clipPath='inset('+iy+'% '+ix+'% '+iy+'% '+ix+'% round '+(30*k)+'px)'};
    setP();
    if(touchy){
      gsap.timeline({scrollTrigger:{trigger:'.pano',start:'top 90%',end:'center 55%',scrub:true}})
        .to(pp,{t:1,duration:1,ease:'none',onUpdate:setP},0)
        .fromTo('.pano__img img',{scale:1.3},{scale:1,duration:1,ease:'none'},0);
      gsap.from('.pano__copy .row',{opacity:0,y:30,duration:1,ease:'expo.out',scrollTrigger:{trigger:'.pano__copy',start:'top 80%'}});
    }else{
    gsap.timeline({scrollTrigger:{trigger:'.pano',start:function(){return 'top top+='+headH()},end:'+=120%',scrub:1,pin:true,anticipatePin:1}})
      .to(pp,{t:1,duration:1,ease:'power2.inOut',onUpdate:setP},0)
      .fromTo('.pano__img img',{scale:1.35},{scale:1,duration:1,ease:'none'},0)
      .from('.pano__copy h2 .split-line>span',{yPercent:110,stagger:.08,duration:.3,ease:'power3.out'},.7)
      .from('.pano__copy .row',{opacity:0,y:30,duration:.25},.8);
    }
  }

  /* ================= Generic reveals ================= */
  // split headings into masked words
  $$('[data-split]').forEach(function(h){
    if(h.querySelector('.split-line'))return;
    var walk=function(node){Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){var f=D.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(D.createTextNode(' '))}else{var o=D.createElement('span');o.className='split-line';o.style.display='inline-block';var i=D.createElement('span');i.textContent=w;o.appendChild(i);f.appendChild(o)}});n.parentNode.replaceChild(f,n)}
      else if(n.nodeType===1&&n.tagName!=='BR'){walk(n)}})};
    walk(h);
    gsap.from($$('.split-line>span',h),{yPercent:115,rotation:4,duration:1.3,stagger:.045,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 88%'}});
  });
  $$('[data-reveal]').forEach(function(el){gsap.from(el,{y:60,opacity:0,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 90%'}})});
  $$('[data-stagger]').forEach(function(el){gsap.from(el.children,{y:50,opacity:0,duration:1.2,stagger:.08,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 88%'}})});
  $$('[data-img]').forEach(function(f){var img=$('img',f);
    gsap.fromTo(f,{clipPath:'inset(100% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.6,ease:'expo.inOut',scrollTrigger:{trigger:f,start:'top 88%'}});
    if(img)gsap.fromTo(img,{scale:1.3},{scale:1,duration:2,ease:'expo.out',scrollTrigger:{trigger:f,start:'top 88%'}});
  });
  $$('[data-parallax]').forEach(function(img){gsap.fromTo(img,{yPercent:-7},{yPercent:7,ease:'none',scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}})});
  $$('[data-count]').forEach(function(el){var o={v:0},to=parseFloat(el.getAttribute('data-count')),suf=el.getAttribute('data-suffix')||'';el.textContent='0'+suf;
    ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:function(){gsap.to(o,{v:to,duration:2.2,ease:'power3.out',onUpdate:function(){el.textContent=Math.round(o.v)+suf}})}})});
  $$('.band-img img').forEach(function(img){gsap.fromTo(img,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}})});
  $$('.band-img').forEach(function(b){gsap.fromTo(b,{clipPath:'inset(12% 8% 12% 8% round 30px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',scrollTrigger:{trigger:b,start:'top bottom',end:'top 25%',scrub:true}})});
  if(page!=='product')$$('.card').forEach(function(c,i){if(c.hasAttribute('data-reveal'))return;gsap.from(c,{y:70,opacity:0,duration:1.2,delay:(i%4)*.08,ease:'expo.out',scrollTrigger:{trigger:c,start:'top 92%'}})});
  $$('.phero h1').forEach(function(h){if(!h.hasAttribute('data-split')){h.setAttribute('data-split','');}});

  /* ---------- Velocity band ---------- */
  var band=$('.band__track');
  if(band){band.innerHTML+=band.innerHTML;var bx=0,bdir=-1,bv=0,sk=gsap.quickTo(band,'skewX',{duration:.4,ease:'power3'});
    gsap.ticker.add(function(){var half=band.scrollWidth/2;bx+=(1.1+bv)*bdir;if(bx<=-half)bx+=half;if(bx>0)bx-=half;gsap.set(band,{x:bx});bv*=.9});
    ScrollTrigger.create({start:0,end:'max',onUpdate:function(s){var v=s.getVelocity();bdir=v<0?1:-1;bv=Math.min(Math.abs(v)/120,18);sk(gsap.utils.clamp(-14,14,-v/180))}});}

  /* ---------- Statement lines ---------- */
  $$('.state__lines>span').forEach(function(l){var x=+l.getAttribute('data-x');gsap.fromTo(l,{xPercent:0},{xPercent:x<0?7:-7,ease:'none',scrollTrigger:{trigger:'.state',start:'top bottom',end:'bottom top',scrub:true}})});
  if($('.state__lines'))gsap.from('.state__lines .thumb',{width:0,duration:1.4,ease:'expo.out',stagger:.15,scrollTrigger:{trigger:'.state__lines',start:'top 75%'}});

  /* ---------- 3D tilt ---------- */
  if(fine)D.addEventListener('mousemove',function(e){var c=e.target.closest('[data-tilt]');if(!c)return;var r=c.getBoundingClientRect();gsap.to(c,{rotationY:((e.clientX-r.left)/r.width-.5)*12,rotationX:-((e.clientY-r.top)/r.height-.5)*12,duration:.6,ease:'power3',overwrite:'auto'})});
  if(fine)D.addEventListener('mouseout',function(e){var c=e.target.closest('[data-tilt]');if(c&&!c.contains(e.relatedTarget))gsap.to(c,{rotationY:0,rotationX:0,duration:.8,ease:'power3',overwrite:'auto'})});

  /* ---------- Stacking cards ---------- */
  var cards=$$('.stack__card');
  cards.forEach(function(c,i){
    gsap.from($('.stack__img img',c),{scale:1.3,ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'top top',scrub:true}});
    if(i===cards.length-1)return;var nx=cards[i+1];
    gsap.to(c,{scale:.9,ease:'none',scrollTrigger:{trigger:nx,start:'top bottom',end:'top top+=84',scrub:true}});
    gsap.to($('.stack__dim',c),{opacity:.45,ease:'none',scrollTrigger:{trigger:nx,start:'top bottom',end:'top top+=84',scrub:true}});
  });

  /* ---------- Reel ---------- */
  $$('.reel__row').forEach(function(r){var d=+r.getAttribute('data-dir');
    gsap.fromTo(r,{x:function(){return d<0?0:-(r.scrollWidth-innerWidth)}},{x:function(){return d<0?-(r.scrollWidth-innerWidth):0},ease:'none',scrollTrigger:{trigger:'.reel',start:'top bottom',end:'bottom top',scrub:.6,invalidateOnRefresh:true}})});
  if($('.reel__item')){var skI=gsap.quickTo('.reel__item','skewX',{duration:.5,ease:'power3'});ScrollTrigger.create({trigger:'.reel',start:'top bottom',end:'bottom top',onUpdate:function(s){skI(gsap.utils.clamp(-8,8,s.getVelocity()/250))}})}

  /* ---------- Panels, spotlight, polaroids, social ---------- */
  if($('.panels'))gsap.from('.panel',{clipPath:'inset(100% 0% 0% 0% round 22px)',duration:1.6,stagger:.12,ease:'expo.inOut',scrollTrigger:{trigger:'.panels',start:'top 85%'}});
  if($('.spot__imgs')){gsap.from('.spot__imgs .b',{y:120,rotation:6,opacity:0,duration:1.6,ease:'expo.out',scrollTrigger:{trigger:'.spot__imgs',start:'top 70%'}})}
  if($('#board'))gsap.from('.pol',{y:300,rotation:function(i){return i%2?40:-40},opacity:0,stagger:.12,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:'#board',start:'top 80%'},onComplete:function(){$$('.pol').forEach(function(p){p.style.transform='translate(0,0) rotate(var(--r))'})}});
  var shd=$('.social__handle');if(shd){gsap.fromTo(shd,{backgroundPosition:'50% 0%'},{backgroundPosition:'50% 100%',ease:'none',scrollTrigger:{trigger:shd,start:'top bottom',end:'bottom top',scrub:true}})}
  if($('.igrid'))gsap.from('.igrid a',{y:80,opacity:0,stagger:.06,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:'.igrid',start:'top 90%'}});

  /* ---------- Footer ---------- */
  if($('.foot__giant'))gsap.from('.foot__giant',{yPercent:60,opacity:0,duration:1.8,ease:'expo.out',scrollTrigger:{trigger:'.foot__giant',start:'top 100%'}});
  gsap.from('.foot__cols > div',{y:40,opacity:0,stagger:.08,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:'.foot__cols',start:'top 92%'}});

  /* ---------- Ingredients hover image ---------- */
  var fl=$('.ingr-float');
  if(fl&&fine){var fi=$$('img',fl),fx=gsap.quickTo(fl,'x',{duration:.6,ease:'power3'}),fy=gsap.quickTo(fl,'y',{duration:.6,ease:'power3'}),fr=gsap.quickTo(fl,'rotation',{duration:.8,ease:'power3'}),flx=0;
    $$('.ingr-list li').forEach(function(li,i){li.addEventListener('mouseenter',function(){fi.forEach(function(im,k){im.classList.toggle('on',k===i%fi.length)});gsap.to(fl,{opacity:1,scale:1,duration:.5,ease:'expo.out'})});li.addEventListener('mouseleave',function(){gsap.to(fl,{opacity:0,scale:.6,duration:.4})})});
    W.addEventListener('mousemove',function(e){fx(e.clientX+140);fy(e.clientY);fr(gsap.utils.clamp(-12,12,(e.clientX-flx)*.5));flx=e.clientX})}

  /* ---------- Article reading bar ---------- */
  if($('.readbar'))gsap.to('.readbar',{scaleX:1,ease:'none',scrollTrigger:{trigger:'.article',start:'top top',end:'bottom bottom',scrub:true}});

  /* ---------- Product gallery: images slide in ---------- */
  if(page==='product'){gsap.from('.gallery figure',{clipPath:'inset(100% 0% 0% 0%)',duration:1.5,stagger:.12,ease:'expo.inOut',delay:.5});gsap.from('.buy > *',{y:40,opacity:0,stagger:.06,duration:1.1,ease:'expo.out',delay:.6})}

  /* ---------- Image-first hero: opens up, then drifts as you scroll ---------- */
  if($('.cfirst')){
    gsap.from('.cfirst__img',{clipPath:'inset(14% 10% 14% 10% round 32px)',duration:1.7,ease:'expo.inOut'});
    gsap.from('.cfirst__img img',{scale:1.25,duration:2.2,ease:'expo.out'});
    gsap.to('.cfirst__img img',{yPercent:12,ease:'none',scrollTrigger:{trigger:'.cfirst',start:'top top',end:'bottom top',scrub:true}});
  }

  /* ---------- Start: wait for fonts (max 900ms), measure, lift curtain, play ---------- */
  var started=false;
  function start(){if(started)return;started=true;ScrollTrigger.refresh();
    if(curtainEarly&&performance.now()<2450){liftCurtain();setTimeout(function(){gsap.globalTimeline.resume()},300)}
    else gsap.globalTimeline.resume();}
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(start);
  setTimeout(start,900);
  /* re-measure as images settle, so scroll reveals fire at the right spot */
  var rT;function reMeasure(){clearTimeout(rT);rT=setTimeout(function(){ScrollTrigger.refresh()},250)}
  if(!touchy)$$('img').forEach(function(im){if(!im.complete)im.addEventListener('load',reMeasure,{once:true})});
  W.addEventListener('load',reMeasure);
  /* safety net: never leave content held */
  setTimeout(function(){if(gsap.globalTimeline.paused())gsap.globalTimeline.resume()},3000);
})();
