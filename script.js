/* ============================================================
   ARASAN B — PORTFOLIO_OS behavior
   ============================================================ */
(function(){
  "use strict";

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Smooth scroll (Lenis, with safe fallback) ---------- */
  var lenis = null;
  try{
    if (window.Lenis && !reduceMotion){
      lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
      function raf(time){ lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }
  }catch(e){ /* Lenis unavailable — native scroll still works */ }

  /* ---------- Loader boot sequence ---------- */
  var loader = document.querySelector('.loader');
  var loaderFill = document.querySelector('.loader-line-fill');
  var loaderPct = document.querySelector('.loader-status .val');
  var loaderMarkSpans = document.querySelectorAll('.loader-mark span');

  function finishLoad(){
    document.body.classList.remove('no-scroll');
    if (loader){ loader.classList.add('done'); }
    revealHero();
    setTimeout(function(){ document.querySelector('.hud').classList.add('visible'); }, 500);
  }

  window.addEventListener('load', function(){
    document.body.classList.add('no-scroll');
    var pct = 0;
    var target = 100;
    var interval = setInterval(function(){
      pct += Math.random()*18 + 6;
      if (pct >= target){ pct = target; clearInterval(interval); }
      if (loaderFill) loaderFill.style.width = pct + '%';
      if (loaderPct) loaderPct.textContent = Math.floor(pct) + '%';
      if (pct >= target){ setTimeout(finishLoad, 380); }
    }, 140);

    if (window.gsap && loaderMarkSpans.length){
      window.gsap.to(loaderMarkSpans, { opacity:1, y:0, duration:.6, stagger:.05, ease:'power3.out', delay:.2 });
    } else {
      loaderMarkSpans.forEach(function(s){ s.style.opacity = 1; s.style.transform='none'; });
    }
  });

  // Safety net: never trap the user behind the loader
  setTimeout(function(){
    if (loader && !loader.classList.contains('done')) finishLoad();
  }, 4500);

  /* ---------- Custom cursor ---------- */
  var dot = document.querySelector('.cursor-dot');
  var ring = document.querySelector('.cursor-ring');
  if (dot && ring && window.matchMedia('(hover:hover)').matches){
    var rx=0, ry=0, mx=0, my=0;
    window.addEventListener('mousemove', function(e){
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      document.documentElement.style.setProperty('--mx', mx + 'px');
      document.documentElement.style.setProperty('--my', my + 'px');
    });
    (function loop(){
      rx += (mx-rx)*0.16; ry += (my-ry)*0.16;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, .skill-card, .project-card, .service-card, input, textarea').forEach(function(el){
      el.addEventListener('mouseenter', function(){ ring.classList.add('is-active'); });
      el.addEventListener('mouseleave', function(){ ring.classList.remove('is-active'); });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll('[data-magnetic]').forEach(function(btn){
    btn.addEventListener('mousemove', function(e){
      var r = btn.getBoundingClientRect();
      var x = e.clientX - r.left - r.width/2;
      var y = e.clientY - r.top - r.height/2;
      btn.style.transform = 'translate(' + x*0.22 + 'px,' + y*0.35 + 'px)';
    });
    btn.addEventListener('mouseleave', function(){ btn.style.transform = ''; });
  });

  /* ---------- Rail: page highlight + scroll progress ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main .section[id]'));
  var railLinks = document.querySelectorAll('.rail-nav a');
  var railFill = document.querySelector('.rail-track-fill');

  function setActiveRailLink(){
    if (!railLinks.length) return;
    var currentPath = window.location.pathname.split('/').pop() || 'index.html';
    var currentPage = currentPath.toLowerCase();

    railLinks.forEach(function(a){
      var li = a.closest('li');
      var href = a.getAttribute('href') || '';
      var targetPage = href.split('/').pop().split('#')[0].toLowerCase();
      var matchesPage = targetPage === currentPage || (currentPage === '' && targetPage === 'index.html');
      li.classList.toggle('active', matchesPage);
    });
  }

  function onScroll(){
    if (!sections.length) {
      if (railFill) railFill.style.height = '0%';
      return;
    }

    var doc = document.documentElement;
    var scrolled = doc.scrollTop || document.body.scrollTop;
    var height = doc.scrollHeight - doc.clientHeight;
    var pct = height > 0 ? (scrolled/height)*100 : 0;
    if (railFill) railFill.style.height = pct + '%';

    var mid = window.innerHeight * 0.4;
    var current = sections[0];
    sections.forEach(function(sec){
      var r = sec.getBoundingClientRect();
      if (r.top <= mid) current = sec;
    });
    railLinks.forEach(function(a){
      var li = a.closest('li');
      var href = a.getAttribute('href') || '';
      var isHomeLink = href.split('/').pop().split('#')[0].toLowerCase() === 'index.html';
      var matchesSection = current && (href === '#' + current.id || (isHomeLink && current.id === 'hero'));
      if (!matchesSection) {
        var currentPath = window.location.pathname.split('/').pop() || 'index.html';
        var currentPage = currentPath.toLowerCase();
        var targetPage = href.split('/').pop().split('#')[0].toLowerCase();
        matchesSection = targetPage === currentPage || (currentPage === '' && targetPage === 'index.html');
      }
      li.classList.toggle('active', matchesSection);
    });
  }
  window.addEventListener('scroll', onScroll, { passive:true });
  setActiveRailLink();
  
  /* ---------- Top-nav active link (page-level) ---------- */
  function setActiveTopNav(){
    var topLinks = document.querySelectorAll('.top-nav a');
    if (!topLinks.length) return;
    var currentPath = window.location.pathname.split('/').pop() || 'index.html';
    var currentPage = currentPath.toLowerCase();
    topLinks.forEach(function(a){
      var href = a.getAttribute('href') || '';
      var target = href.split('/').pop().split('#')[0].toLowerCase();
      a.classList.toggle('active', target === currentPage || (target === 'index.html' && currentPage === ''));
    });
  }
  setActiveTopNav();
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  (function mobileNav(){
    var toggle = document.querySelectorAll('.top-nav-toggle');
    var mobileNavs = document.querySelectorAll('.mobile-nav');
    if (!toggle.length || !mobileNavs.length) return;
    toggle.forEach(function(btn, i){
      var nav = mobileNavs[i] || mobileNavs[0];
      btn.addEventListener('click', function(){ nav.classList.toggle('open'); btn.classList.toggle('open'); setActiveTopNav(); });
    });
    // Close when link clicked
    mobileNavs.forEach(function(nav){
      nav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ nav.classList.remove('open'); }); });
    });
  })();

  /* ---------- HUD live clock ---------- */
  var clockEl = document.getElementById('hud-clock');
  function tick(){
    if (!clockEl) return;
    var d = new Date();
    var opts = { hour:'2-digit', minute:'2-digit', hour12:false, timeZone:'Asia/Kolkata' };
    try{
      clockEl.textContent = d.toLocaleTimeString('en-GB', opts) + ' IST';
    }catch(e){
      clockEl.textContent = d.toLocaleTimeString();
    }
  }
  tick(); setInterval(tick, 1000*20);

  /* ---------- Hero typed subheadline ---------- */
  var typedEl = document.getElementById('hero-typed');
  var typedStrings = [
    'Java Full Stack Developer',
    'B.Tech Information Technology',
    'Coimbatore, Tamil Nadu, India'
  ];
  function typeLoop(i, ci, deleting){
    if (!typedEl) return;
    var full = typedStrings[i % typedStrings.length];
    if (!deleting){
      ci++;
      typedEl.textContent = full.slice(0, ci);
      if (ci === full.length){ setTimeout(function(){ typeLoop(i, ci, true); }, 1400); return; }
      setTimeout(function(){ typeLoop(i, ci, false); }, 46);
    } else {
      ci--;
      typedEl.textContent = full.slice(0, ci);
      if (ci === 0){ setTimeout(function(){ typeLoop(i+1, 0, false); }, 300); return; }
      setTimeout(function(){ typeLoop(i, ci, true); }, 22);
    }
  }
  if (typedEl){ typeLoop(0,0,false); }

  /* ---------- Radar / sensor-sweep canvas (hero signature) ---------- */
  (function radar(){
    var canvas = document.getElementById('radar');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var w, h, cx, cy, radius, angle = 0;
    var blips = [];

    function size(){
      var box = canvas.parentElement.getBoundingClientRect();
      var s = Math.min(box.width, box.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = s * dpr; canvas.height = s * dpr;
      canvas.style.width = s + 'px'; canvas.style.height = s + 'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      w = s; h = s; cx = w/2; cy = h/2; radius = w/2 - 8;
      if (!blips.length){
        for (var i=0;i<5;i++){
          blips.push({ a: Math.random()*Math.PI*2, r: radius * (0.35 + Math.random()*0.6), life:0 });
        }
      }
    }
    window.addEventListener('resize', size);
    size();

    function draw(){
      ctx.clearRect(0,0,w,h);
      // rings
      ctx.strokeStyle = 'rgba(148,163,184,0.18)';
      ctx.lineWidth = 1;
      for (var k=1;k<=4;k++){
        ctx.beginPath();
        ctx.arc(cx, cy, radius*k/4, 0, Math.PI*2);
        ctx.stroke();
      }
      // crosshair
      ctx.beginPath();
      ctx.moveTo(cx-radius, cy); ctx.lineTo(cx+radius, cy);
      ctx.moveTo(cx, cy-radius); ctx.lineTo(cx, cy+radius);
      ctx.strokeStyle = 'rgba(148,163,184,0.10)';
      ctx.stroke();

      // sweep gradient
      var grad = ctx.createConicGradient ? ctx.createConicGradient(angle - Math.PI/2, cx, cy) : null;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx,cy);
      var sweepWidth = 0.9;
      ctx.arc(cx, cy, radius, angle - sweepWidth, angle, false);
      ctx.closePath();
      if (grad){
        grad.addColorStop(0, 'rgba(0,245,255,0)');
        grad.addColorStop(0.85, 'rgba(0,245,255,0)');
        grad.addColorStop(1, 'rgba(0,245,255,0.28)');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = 'rgba(0,245,255,0.10)';
      }
      ctx.fill();
      ctx.restore();

      // sweep line
      ctx.beginPath();
      ctx.moveTo(cx,cy);
      ctx.lineTo(cx + Math.cos(angle)*radius, cy + Math.sin(angle)*radius);
      ctx.strokeStyle = 'rgba(0,245,255,0.85)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // center node
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI*2);
      ctx.fillStyle = '#00F5FF';
      ctx.fill();

      // blips lit up as the sweep passes them
      blips.forEach(function(b){
        var diff = Math.atan2(Math.sin(angle-b.a), Math.cos(angle-b.a));
        if (Math.abs(diff) < 0.14){ b.life = 1; }
        b.life *= 0.965;
        if (b.life > 0.02){
          var bx = cx + Math.cos(b.a)*b.r, by = cy + Math.sin(b.a)*b.r;
          ctx.beginPath();
          ctx.arc(bx, by, 3 + 5*(1-b.life), 0, Math.PI*2);
          ctx.strokeStyle = 'rgba(124,58,237,' + (b.life*0.9) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(bx, by, 2.2, 0, Math.PI*2);
          ctx.fillStyle = 'rgba(124,58,237,' + b.life + ')';
          ctx.fill();
        }
      });

      angle += reduceMotion ? 0 : 0.014;
      requestAnimationFrame(draw);
    }
    draw();
  })();

  /* ---------- Optional ambient particle field (three.js), fails silently ---------- */
  (function particles(){
    if (reduceMotion) return;
    var mount = document.getElementById('particles');
    if (!mount || !window.THREE) return;
    try{
      var w = mount.clientWidth, h = mount.clientHeight;
      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(60, w/h, 0.1, 100);
      camera.position.z = 5;
      var renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 1.6));
      mount.appendChild(renderer.domElement);

      var count = 220;
      var geo = new THREE.BufferGeometry();
      var pos = new Float32Array(count*3);
      for (var i=0;i<count;i++){
        pos[i*3] = (Math.random()-0.5)*8;
        pos[i*3+1] = (Math.random()-0.5)*8;
        pos[i*3+2] = (Math.random()-0.5)*8;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
      var mat = new THREE.PointsMaterial({ color: 0x00F5FF, size: 0.028, transparent:true, opacity:0.55 });
      var points = new THREE.Points(geo, mat);
      scene.add(points);

      window.addEventListener('resize', function(){
        var w2 = mount.clientWidth, h2 = mount.clientHeight;
        camera.aspect = w2/h2; camera.updateProjectionMatrix();
        renderer.setSize(w2, h2);
      });

      function loop(){
        points.rotation.y += 0.0009;
        points.rotation.x += 0.0003;
        renderer.render(scene, camera);
        requestAnimationFrame(loop);
      }
      loop();
    }catch(e){ /* three.js not critical to the experience */ }
  })();

  /* ---------- Project card 3D tilt ---------- */
  document.querySelectorAll('.project-card').forEach(function(card){
    card.addEventListener('mousemove', function(e){
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left)/r.width - 0.5;
      var py = (e.clientY - r.top)/r.height - 0.5;
      card.style.transform = 'perspective(900px) rotateY(' + (px*5) + 'deg) rotateX(' + (-py*5) + 'deg)';
    });
    card.addEventListener('mouseleave', function(){ card.style.transform = 'perspective(900px) rotateY(0) rotateX(0)'; });
  });

  /* ---------- GSAP scroll reveals ---------- */
  function revealHero(){
    if (!window.gsap) return;
    var tl = window.gsap.timeline();
    tl.to('.hero-kicker', { opacity:1, y:0, duration:.7, ease:'power3.out' })
      .to('.hero-title', { opacity:1, y:0, duration:.9, ease:'power3.out' }, '-=0.45')
      .to('.hero-sub', { opacity:1, y:0, duration:.7, ease:'power3.out' }, '-=0.5')
      .to('.btn-row', { opacity:1, y:0, duration:.7, ease:'power3.out' }, '-=0.45')
      .to('.hero-visual', { opacity:1, scale:1, duration:1, ease:'power3.out' }, '-=0.9');
  }

  try{
    if (window.gsap && window.ScrollTrigger){
      window.gsap.registerPlugin(window.ScrollTrigger);
      document.querySelectorAll('.reveal').forEach(function(el){
        window.gsap.to(el, {
          opacity:1, y:0, duration: 0.9, ease:'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%' }
        });
      });
      window.gsap.utils.toArray('.reveal-stagger').forEach(function(group){
        var kids = group.children;
        window.gsap.to(kids, {
          opacity:1, y:0, duration:0.7, stagger:0.09, ease:'power3.out',
          scrollTrigger: { trigger: group, start:'top 88%' }
        });
      });
    } else {
      document.querySelectorAll('.reveal, .reveal-stagger *').forEach(function(el){ el.style.opacity=1; el.style.transform='none'; });
    }
  }catch(e){
    document.querySelectorAll('.reveal, .reveal-stagger *').forEach(function(el){ el.style.opacity=1; el.style.transform='none'; });
  }

  /* ---------- Contact form (mailto handoff — no backend) ---------- */
  var form = document.getElementById('contact-form');
  if (form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var message = form.message.value.trim();
      var note = form.querySelector('.form-note');
      if (!name || !email || !message){
        note.textContent = 'Fill in every field before sending.';
        note.classList.remove('ok');
        return;
      }
      var subject = encodeURIComponent('Portfolio enquiry from ' + name);
      var body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
      window.location.href = 'mailto:arasanpoopathi0617@gmail.com?subject=' + subject + '&body=' + body;
      note.textContent = 'Opening your email app…';
      note.classList.add('ok');
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
