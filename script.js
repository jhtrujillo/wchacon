
(function () {
  "use strict";

  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* SPLASH */
  function initSplash() {
    var splash = document.getElementById("splash");
    if (!splash) return;
    setTimeout(function () {
      splash.style.opacity = "0";
      splash.style.pointerEvents = "none";
      setTimeout(function () { splash.style.display = "none"; }, 500);
    }, 3800);
  }

  /* NAV */
  function initNav() {
    var nav = document.getElementById("nav");
    if (!nav) return;
    function onScroll() {
      nav.classList[window.scrollY > 40 ? "add" : "remove"]("scrolled");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* REVEALS */
  function initReveals() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) { el.classList.add("is-visible"); });
    }, 6000);
  }

  /* COUNT-UP ANIMATION */
  function initCounters() {
    var counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var target = parseInt(el.getAttribute("data-count"));
        var suffix = el.querySelector("span") ? el.querySelector("span").outerHTML : "";
        var duration = 1800;
        var start = performance.now();
        function update(now) {
          var elapsed = now - start;
          var progress = Math.min(elapsed / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          var current = Math.floor(eased * target);
          var display = target >= 1000 ? (current >= 1000 ? Math.floor(current/1000) + "k" : current) : current;
          el.innerHTML = display + suffix;
          if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
        io.unobserve(el);
      });
    }, { threshold: 0.3 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* CURSOR */
  function initCursor() {
    var root = document.querySelector("[data-cursor-root]");
    if (!root || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    var ring = root.querySelector(".cursor-ring"), dot = root.querySelector(".cursor-dot");
    var tx = 0, ty = 0, rx = 0, ry = 0, firstMove = false;
    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (dot) dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
      if (!firstMove) { firstMove = true; rx = tx; ry = ty; if (ring) ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)"; root.classList.add("is-ready"); }
    }, { passive: true });
    (function tick() {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      if (ring) ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      requestAnimationFrame(tick);
    })();
    var HOVER = ".service-card, .gallery-item, .equipo-card, .club-tier, .btn, a[href], button";
    document.addEventListener("mouseover", function (e) { if (e.target.closest(HOVER)) root.classList.add("is-interactive"); });
    document.addEventListener("mouseout",  function (e) { if (e.target.closest(HOVER) && !e.relatedTarget?.closest?.(HOVER)) root.classList.remove("is-interactive"); });
  }

  /* SMOOTH ANCHORS */
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
    });
  }

  /* FORM */
  function initForm() {
    var btn = document.getElementById("formSubmit"), msg = document.getElementById("formMsg");
    if (!btn || !msg) return;
    btn.addEventListener("click", function () {
      var nombre = document.getElementById("f-nombre");
      if (!nombre || !nombre.value.trim()) { nombre && nombre.focus(); return; }
      btn.textContent = "Enviando..."; btn.style.opacity = ".7";
      setTimeout(function () { btn.style.display = "none"; msg.style.display = "block"; }, 1200);
    });
  }

  /* ─── TIENDA / CARRITO ─── */
  var PRODUCTS = {
    shampoo:{ name:'Shampoo ELIXIR', vol:'1000 ml', price:85000, img:'images/shampoo.png' },
    acond:{ name:'Acondicionador ELIXIR', vol:'1000 ml', price:85000, img:'images/acondicionador.png' },
    elixir:{ name:'Elixir Capilar', vol:'60 ml', price:95000, img:'images/elixir.png' },
    kit:{ name:'Kit Completo ELIXIR', vol:'Shampoo + Acondicionador + Elixir', price:250000, img:'images/kit.png' }
  };
  var TIERS = { none:{label:'',rate:0,pct:0}, silver:{label:'Silver',rate:.10,pct:10}, gold:{label:'Gold',rate:.15,pct:15}, platinum:{label:'Platinum',rate:.20,pct:20} };
  var cart = {}, tier = 'none';
  try { cart = JSON.parse(localStorage.getItem('wc_cart')||'{}') || {}; } catch(e){ cart = {}; }
  try { tier = localStorage.getItem('wc_tier') || 'none'; if(!TIERS[tier]) tier = 'none'; } catch(e){ tier = 'none'; }

  function fmt(n){ return '$' + Math.round(n).toLocaleString('es-CO'); }
  function saveCart(){ try { localStorage.setItem('wc_cart', JSON.stringify(cart)); localStorage.setItem('wc_tier', tier); } catch(e){} }
  function cartCount(){ var n=0; for(var k in cart) n += cart[k]; return n; }

  window.addToCart = function(id){ if(!PRODUCTS[id]) return; cart[id] = (cart[id]||0) + 1; saveCart(); renderCart(); renderBadge(); showToast(PRODUCTS[id].name + ' agregado'); openCart(); };
  window.changeQty = function(id,d){ if(!cart[id]) return; cart[id] += d; if(cart[id] <= 0) delete cart[id]; saveCart(); renderCart(); renderBadge(); };
  window.removeItem = function(id){ delete cart[id]; saveCart(); renderCart(); renderBadge(); };
  window.openCart = function(){ var dr=document.getElementById('cart-drawer'), sc=document.getElementById('cart-scrim'); if(dr) dr.classList.add('open'); if(sc) sc.classList.add('open'); };
  window.closeCart = function(){ var dr=document.getElementById('cart-drawer'), sc=document.getElementById('cart-scrim'); if(dr) dr.classList.remove('open'); if(sc) sc.classList.remove('open'); };
  window.setTier = function(t){ tier = TIERS[t] ? t : 'none'; saveCart(); renderTierUI(); renderPrices(); renderCart(); };

  function renderBadge(){ var b=document.getElementById('cartBadge'); if(!b) return; var n=cartCount(); if(n>0){ b.hidden=false; b.textContent=n; } else { b.hidden=true; } }
  function renderTierUI(){ var els=document.querySelectorAll('.tier-opt'); for(var i=0;i<els.length;i++){ els[i].classList.toggle('active', els[i].getAttribute('data-tier')===tier); } }
  function renderPrices(){
    var rate = TIERS[tier].rate;
    var a = document.querySelectorAll('[data-price-for]');
    for(var i=0;i<a.length;i++){ var id=a[i].getAttribute('data-price-for'); var base=PRODUCTS[id].price; if(rate>0){ a[i].innerHTML = fmt(base*(1-rate)) + ' <span class="price-was">'+fmt(base)+'</span>'; } else { a[i].textContent = fmt(base); } }
    var b = document.querySelectorAll('[data-price-plain]');
    for(var j=0;j<b.length;j++){ var id2=b[j].getAttribute('data-price-plain'); b[j].textContent = fmt(PRODUCTS[id2].price*(1-rate)); }
  }
  function renderCart(){
    var wrap=document.getElementById('cart-items'), foot=document.getElementById('cart-foot');
    if(!wrap) return;
    var ids=Object.keys(cart);
    if(ids.length===0){ wrap.innerHTML = '<div class="cart-empty">Tu carrito está vacío.<br>Agrega productos de la línea ELIXIR.</div>'; if(foot) foot.style.display='none'; return; }
    if(foot) foot.style.display='block';
    var html='';
    for(var i=0;i<ids.length;i++){ var id=ids[i], p=PRODUCTS[id], q=cart[id];
      html += '<div class="cart-item">'
        + '<div class="cart-item-img"><img src="'+p.img+'" alt="'+p.name+'"></div>'
        + '<div class="cart-item-info">'
        + '<div class="cart-item-name">'+p.name+'</div>'
        + '<div class="cart-item-vol">'+p.vol+'</div>'
        + '<div class="cart-item-price">'+fmt(p.price)+'</div>'
        + '<div class="cart-qty"><button class="qty-btn" onclick="changeQty(\''+id+'\',-1)" aria-label="Quitar uno">−</button>'
        + '<span class="qty-val">'+q+'</span>'
        + '<button class="qty-btn" onclick="changeQty(\''+id+'\',1)" aria-label="Agregar uno">+</button></div>'
        + '<button class="cart-item-remove" onclick="removeItem(\''+id+'\')">Eliminar</button>'
        + '</div></div>';
    }
    wrap.innerHTML = html;
    var sub=0; for(var k=0;k<ids.length;k++){ sub += PRODUCTS[ids[k]].price * cart[ids[k]]; }
    var rate=TIERS[tier].rate, disc=sub*rate, total=sub-disc;
    var st=document.getElementById('cart-subtotal'); if(st) st.textContent=fmt(sub);
    var dl=document.getElementById('cart-disc-line');
    if(rate>0){ if(dl) dl.style.display='flex'; var lbl=document.getElementById('cart-disc-label'); if(lbl) lbl.textContent='Descuento Club W. '+TIERS[tier].label+' (−'+TIERS[tier].pct+'%)'; var dv=document.getElementById('cart-disc'); if(dv) dv.textContent='−'+fmt(disc); }
    else { if(dl) dl.style.display='none'; }
    var tt=document.getElementById('cart-total'); if(tt) tt.textContent=fmt(total);
    var note=document.getElementById('cart-tier-note');
    if(note){ note.innerHTML = rate>0 ? '✓ Descuento Club W. <strong>'+TIERS[tier].label+'</strong> aplicado.' : 'Tip: selecciona tu nivel Club W. en la tienda y obtén hasta 20% de descuento.'; }
  }
  window.checkoutWhatsApp = function(){
    var ids=Object.keys(cart); if(ids.length===0) return;
    var sub=0, lines=[];
    for(var i=0;i<ids.length;i++){ var p=PRODUCTS[ids[i]], q=cart[ids[i]]; sub += p.price*q; lines.push('\u2022 '+p.name+' ('+p.vol+') x'+q+' — '+fmt(p.price*q)); }
    var rate=TIERS[tier].rate, disc=sub*rate, total=sub-disc;
    var msg='Hola! Quiero hacer un pedido de la línea ELIXIR:\n\n'+lines.join('\n')+'\n\nSubtotal: '+fmt(sub);
    if(rate>0) msg += '\nDescuento Club W. '+TIERS[tier].label+' (-'+TIERS[tier].pct+'%): -'+fmt(disc);
    msg += '\nTotal: '+fmt(total);
    window.open('https://wa.me/573167417745?text='+encodeURIComponent(msg), '_blank');
  };
  var toastT;
  function showToast(txt){ var t=document.getElementById('cart-toast'); if(!t) return; var s=t.querySelector('span'); if(s) s.textContent=txt; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(function(){ t.classList.remove('show'); }, 2200); }
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeCart(); });
  renderBadge(); renderTierUI(); renderPrices(); renderCart();

  /* MOBILE NAV */
  window.toggleMobileNav = function () { var n = document.getElementById("mobile-nav"); if (n) n.classList.toggle("open"); };
  window.closeMobileNav  = function () { var n = document.getElementById("mobile-nav"); if (n) n.classList.remove("open"); };

  /* HERO PARALLAX - subtle */
  function initParallax() {
    var bg = document.getElementById("heroBg");
    if (!bg) return;
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      bg.style.transform = "translateY(" + (y * 0.28) + "px)";
    }, { passive: true });
  }

  function boot() {
    safe(initSplash,   "splash");
    safe(initNav,      "nav");
    safe(initReveals,  "reveals");
    safe(initCounters, "counters");
    safe(initCursor,   "cursor");
    safe(initAnchors,  "anchors");
    safe(initForm,     "form");
    safe(initParallax, "parallax");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
