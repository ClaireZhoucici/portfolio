'use strict';
(function () {
  var LANG = 'zh';
  try { if (localStorage.getItem('portfolio_lang') === 'en') LANG = 'en'; } catch (e) {}
  function setLang(l) {
    LANG = l;
    document.documentElement.lang = (l === 'en') ? 'en' : 'zh-CN';
    try { localStorage.setItem('portfolio_lang', l); } catch (e) {}
    document.querySelectorAll('.langbar button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === l);
    });
    document.querySelectorAll('[data-title-zh]').forEach(function (el) {
      el.textContent = el.getAttribute(l === 'en' ? 'data-title-en' : 'data-title-zh');
    });
    if (typeof refreshDynamic === 'function') refreshDynamic();
  }
  document.querySelectorAll('.langbar button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });

  /* page transition curtain */
  var leaving = false;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || leaving) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || href.indexOf('http') === 0 || href.indexOf('mailto:') === 0 || a.target === '_blank') return;
    leaving = true;
    document.body.classList.add('leaving');
    setTimeout(function () { location.href = href; }, 380);
    e.preventDefault();
  });
  window.addEventListener('pageshow', function () {
    document.body.classList.remove('leaving');
    document.body.classList.add('entering');
    setTimeout(function () { document.body.classList.remove('entering'); }, 60);
  });

  /* progress bar + nav active */
  var prog = document.querySelector('.progress');
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (prog) prog.style.width = (h > 0 ? (window.scrollY / h * 100) : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    if (a.getAttribute('href') === here) a.classList.add('on');
  });

  /* click ripple */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('.ripple, .btn, .tab, .orbit-steps button, .rm-card');
    if (!t) return;
    var r = t.getBoundingClientRect();
    var s = document.createElement('span');
    s.className = 'rp';
    var d = Math.max(r.width, r.height) * 0.7;
    s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px';
    s.style.top = (e.clientY - r.top - d / 2) + 'px';
    t.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 600);
  });

  /* reveal on scroll */
  var revs = document.querySelectorAll('.rev');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    revs.forEach(function (r) { io.observe(r); });
  } else {
    revs.forEach(function (r) { r.classList.add('in'); });
  }

  /* count up */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var started = false;
    function run() {
      if (started) return; started = true;
      var t0 = performance.now(), dur = 900;
      function frame(t) {
        var p = Math.min(1, (t - t0) / dur);
        var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = v + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { run(); o.disconnect(); } }, { threshold: .2 });
      o.observe(el);
    } else run();
  });

  /* interactive orbit */
  var ORBIT = [
    { zh: 'Problem', en: 'Problem', subZh: '→ SOLUTION', subEn: '→ SOLUTION', ring: 0 },
    { zh: '访谈', en: 'Listen', subZh: '47 INTERVIEWS', subEn: '47 INTERVIEWS', ring: 1 },
    { zh: '诊断', en: 'Diagnose', subZh: '9 PAIN POINTS', subEn: '9 PAIN POINTS', ring: 2 },
    { zh: '演示', en: 'Demo', subZh: '6 MODULES', subEn: '6 MODULES', ring: 3 },
    { zh: '采纳', en: 'ADOPTED', subZh: '4 DELIVERABLES', subEn: '4 DELIVERABLES', ring: 4 }
  ];
  var orbitIdx = 0;
  function renderOrbit() {
    var d = ORBIT[orbitIdx], en = LANG === 'en';
    var t = document.querySelector('.orbit-title');
    var s = document.querySelector('.orbit-sub');
    if (t) t.textContent = en ? d.en : d.zh;
    if (s) s.textContent = en ? d.subEn : d.subZh;
    var wrap = document.querySelector('.orbit-wrap');
    if (wrap) {
      wrap.classList.add('pulse');
      wrap.classList.toggle('active', orbitIdx > 0);
      setTimeout(function () { wrap.classList.remove('pulse'); }, 520);
    }
    document.querySelectorAll('.orbit-ring').forEach(function (r, i) {
      r.classList.toggle('hi', i <= d.ring && orbitIdx > 0);
    });
    document.querySelectorAll('.orbit-steps button').forEach(function (b, i) {
      b.classList.toggle('on', i === orbitIdx);
    });
  }
  document.querySelectorAll('.orbit-steps button').forEach(function (b, i) {
    b.addEventListener('click', function () { orbitIdx = i; renderOrbit(); });
  });
  if (document.querySelector('.orbit-wrap')) renderOrbit();

  /* roadmap card click -> orbit sync */
  document.querySelectorAll('.rm-card').forEach(function (c, i) {
    c.addEventListener('click', function () {
      document.querySelectorAll('.rm-card').forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      if (document.querySelector('.orbit-wrap')) { orbitIdx = Math.min(i + 1, 4); renderOrbit(); }
    });
  });

  /* tabs (generic) */
  function bindTabs() {
    document.querySelectorAll('[data-tabgroup]').forEach(function (g) {
      var name = g.getAttribute('data-tabgroup');
      var btns = g.querySelectorAll('.tab');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          var key = b.getAttribute('data-tab');
          btns.forEach(function (x) { x.classList.toggle('on', x === b); });
          document.querySelectorAll('[data-panelgroup="' + name + '"]').forEach(function (p) {
            p.classList.toggle('on', p.getAttribute('data-panel') === key);
          });
        });
      });
    });
  }
  bindTabs();

  /* Supplier board data (aligned with the detailed demo presented to leadership) */
  var SUP = [
    { id: 'S06', quality: 4.7, delivery: 4.5, price: 4.2, service: 4.0, cooperation: 4.4 },
    { id: 'S03', quality: 4.5, delivery: 4.3, price: 4.4, service: 3.8, cooperation: 4.0 },
    { id: 'S02', quality: 4.6, delivery: 4.1, price: 4.1, service: 4.2, cooperation: 3.7 },
    { id: 'S01', quality: 4.2, delivery: 4.4, price: 4.0, service: 3.9, cooperation: 4.1 },
    { id: 'S08', quality: 4.1, delivery: 4.0, price: 4.5, service: 3.6, cooperation: 3.9 },
    { id: 'S07', quality: 4.0, delivery: 3.9, price: 4.3, service: 3.8, cooperation: 3.6 },
    { id: 'S04', quality: 4.3, delivery: 3.5, price: 4.2, service: 3.7, cooperation: 3.8 },
    { id: 'S05', quality: 3.8, delivery: 3.7, price: 4.0, service: 3.5, cooperation: 3.6 }
  ];
  var ROLES = {
    specialist: { w: { quality: .35, delivery: .25, price: .20, service: .10, cooperation: .10 }, id: 0 },
    lead: { w: { quality: .40, delivery: .30, price: .15, service: .08, cooperation: .07 }, id: 1 },
    mgmt: { w: { quality: .45, delivery: .25, price: .10, service: .10, cooperation: .10 }, id: 2 }
  };
  var roleKey = 'specialist';
  function grade(t) { return t >= 4.2 ? 'A' : (t >= 3.5 ? 'B' : (t >= 2.8 ? 'C' : 'D')); }
  function score(s, w) {
    return Math.round((s.quality*w.quality + s.delivery*w.delivery + s.price*w.price + s.service*w.service + s.cooperation*w.cooperation)*100)/100;
  }
  function renderBoard() {
    var cfg = ROLES[roleKey], en = LANG === 'en';
    var w = cfg.w;
    var list = SUP.map(function (s) { return { id: s.id, total: score(s, w), d: s }; }).sort(function (a,b) { return b.total - a.total; });
    var bars = document.querySelector('#board-bars');
    if (bars) {
      bars.innerHTML = list.map(function (x, i) {
        return '<div class="brow"><span class="sid">' + x.id + '</span><div class="track"><div class="fill" style="width:' + (x.total/5*100).toFixed(1) + '%"></div></div>' +
          '<span class="score">' + x.total.toFixed(1) + '</span><span class="rank">#' + (i+1) + '</span></div>';
      }).join('');
    }
    var wt = document.querySelector('#board-weights');
    if (wt) {
      var names = en ? ['Quality','Delivery','Price','Service','Cooperation'] : ['质量','交付','价格','服务','配合'];
      wt.innerHTML = names.map(function (n, i) {
        var k = ['quality','delivery','price','service','cooperation'][i];
        return '<span class="wchip">' + n + ' ' + Math.round(w[k]*100) + '%</span>';
      }).join('');
    }
    var desc = document.querySelector('#board-role-note');
    if (desc) {
      var txt = [
        (en ? 'Specialist weights price and delivery: ' : '采购专员更关注价格与交付：') + (en ? 'Quality 35% · Delivery 25% · Price 20% · Service 10% · Cooperation 10%' : '质量 35% · 交付 25% · 价格 20% · 服务 10% · 配合 10%'),
        (en ? 'Lead weights quality and delivery: ' : '采购主管更关注质量与交付：') + (en ? 'Quality 40% · Delivery 30% · Price 15% · Service 8% · Cooperation 7%' : '质量 40% · 交付 30% · 价格 15% · 服务 8% · 配合 7%'),
        (en ? 'Management weights quality and compliance: ' : '管理层更关注质量与稳定：') + (en ? 'Quality 45% · Delivery 25% · Price 10% · Service 10% · Cooperation 10%' : '质量 45% · 交付 25% · 价格 10% · 服务 10% · 配合 10%')
      ];
      desc.textContent = txt[cfg.id];
    }
    var kp = document.querySelector('#board-kpis');
    if (kp) {
      var a = list.filter(function(x){return grade(x.total)==='A';}).length;
      var b = list.filter(function(x){return grade(x.total)==='B';}).length;
      var labels = en ? [['8','Simulated suppliers'],[a+' / '+b,'Grade A / B (admit)'],['4','Auto-alert rules'],['6','Modules · 3 roles']]
                      : [['8','家虚拟供应商'],[a+' / '+b,'A / B 级（可准入）'],['4','类自动预警规则'],['6','模块 · 3 类角色']];
      kp.innerHTML = labels.map(function (x) { return '<div class="bkpi"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
    }
    var poly = document.querySelector('#radar-poly');
    if (poly) {
      var dims = ['quality','delivery','price','service','cooperation'];
      var avg = dims.map(function (k) { return SUP.reduce(function (s,x){return s+x[k];},0)/SUP.length; });
      var pts = avg.map(function (v, i) {
        var ang = (-90 + i*72) * Math.PI/180, r = v/5*88;
        return (150 + Math.cos(ang)*r).toFixed(1) + ',' + (150 + Math.sin(ang)*r).toFixed(1);
      }).join(' ');
      poly.setAttribute('points', pts);
    }
    document.querySelectorAll('.role-btn').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-role') === roleKey); });
  }
  document.querySelectorAll('.role-btn').forEach(function (b) {
    b.addEventListener('click', function () { roleKey = b.getAttribute('data-role'); renderBoard(); });
  });
  if (document.querySelector('#board-bars')) renderBoard();

  /* rubric modal */
  var mask = document.querySelector('#rubric-modal');
  if (mask) {
    document.querySelectorAll('.rubric-open').forEach(function (b) {
      b.addEventListener('click', function () { mask.classList.add('on'); });
    });
    mask.addEventListener('click', function (e) { if (e.target === mask || e.target.closest('.rubric-close')) mask.classList.remove('on'); });
  }

  /* Q&A demo */
  var QADATA = {
    in1: { zhQ: '入职第一周要完成什么？', enQ: 'What should a new hire complete in week one?', zhA: '根据脱敏岗位手册：入职第一周需完成岗位说明书确认、部门职权交接关系核对、系统与账号开通检查，以及与带教人确认首月交付口径。', enA: 'Per the anonymized role manuals: confirm the role description, verify department handoff lines, check system access, and align on first-month deliverables with your buddy.', zhS: '命中：岗位手册 · 检索阈值 0.5（静态演示）', enS: 'Matched: role manuals · threshold 0.5 (static demo)' },
    in2: { zhQ: '采购样品确认的交接节点是谁？', enQ: 'Who owns the sample-approval handoff?', zhA: '根据脱敏岗位手册与职权交接图：样品确认由采购专员发起、需求部门复核、采购主管确认后进入下单接口；具体责任人以对应部门交接图为准。', enA: 'Per the role manuals and handoff maps: Procurement Specialist initiates, the requesting department reviews, and the Procurement Lead confirms before the PO handoff.', zhS: '命中：职权交接图 · 检索阈值 0.5（静态演示）', enS: 'Matched: handoff map · threshold 0.5 (static demo)' },
    out1: { zhQ: '公司今年真实采购单价是多少？', enQ: 'What is the actual unit price this year?', zhA: '抱歉，该问题超出本知识库范围或涉及敏感信息，无法回答。库内仅涵盖脱敏岗位手册与入职流程说明。', enA: 'Sorry, this query is outside the knowledge base or involves sensitive information. The library covers anonymized role manuals and onboarding workflows only.', zhS: '拒答：库外 / 敏感信息 · 检索阈值 0.5', enS: 'Refused: out-of-scope / sensitive · threshold 0.5', refuse: true },
    out2: { zhQ: '帮我查一下某位员工的薪资', enQ: "Tell me an employee's salary", zhA: '抱歉，该问题涉及个人敏感信息，已触发拒答边界。库内不含任何真实员工姓名与薪酬数据。', enA: 'Sorry, this involves personal sensitive information and triggered the refusal guardrail. The library contains no real employee names or compensation data.', zhS: '拒答：个人信息 · 拒答提示词生效', enS: 'Refused: personal data · refusal prompt active', refuse: true }
  };
  function pushChat(log, userText, answer, src, refuse) {
    var u = document.createElement('div'); u.className = 'msg u'; u.textContent = userText;
    var a = document.createElement('div'); a.className = 'msg a' + (refuse ? ' refuse' : '');
    a.appendChild(document.createTextNode(answer));
    var s = document.createElement('span'); s.className = 'src'; s.textContent = src; a.appendChild(s);
    log.appendChild(u); log.appendChild(a); log.scrollTop = log.scrollHeight;
  }
  function answerQA(key) {
    var log = document.querySelector('#chat-log');
    if (!log || !QADATA[key]) return;
    var d = QADATA[key], en = LANG === 'en';
    pushChat(log, en ? d.enQ : d.zhQ, en ? d.enA : d.zhA, en ? d.enS : d.zhS, !!d.refuse);
  }
  document.querySelectorAll('.qa-btn').forEach(function (b) {
    b.addEventListener('click', function () { answerQA(b.getAttribute('data-qa')); });
  });
  var qaf = document.querySelector('#qa-form');
  if (qaf) {
    qaf.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = qaf.querySelector('input');
      var q = (inp.value || '').trim();
      if (!q) return;
      var log = document.querySelector('#chat-log'), en = LANG === 'en';
      var low = q.toLowerCase();
      var sensitive = /薪资|工资|单价|价格|salary|unit price|actual price/.test(low);
      var inScope = /入职|岗位|交接|说明书|流程|onboard|role|handoff|week one|manual/.test(low);
      if (sensitive || !inScope) {
        pushChat(log, q, en ? QADATA.out1.enA : QADATA.out1.zhA, en ? QADATA.out1.enS : QADATA.out1.zhS, true);
      } else {
        pushChat(log, q, en ? QADATA.in1.enA : QADATA.in1.zhA, en ? QADATA.in1.enS : QADATA.in1.zhS, false);
      }
      inp.value = '';
    });
  }

  /* proposal scope calculator */
  function calcScope() {
    var box = document.querySelector('#calc-box');
    if (!box) return;
    var opts = box.querySelectorAll('input:checked');
    var base = 0;
    opts.forEach(function (o) { base += parseFloat(o.getAttribute('data-val') || '0'); });
    var lo = Math.round(base * 0.8), hi = Math.round(base * 1.25);
    lo = Math.max(5, Math.min(lo, 15)); hi = Math.max(lo, Math.min(hi, 15));
    var out = document.querySelector('#calc-range');
    if (out) out.textContent = (LANG === 'en' ? 'CNY ' : '¥') + lo + ' – ' + hi + (LANG === 'en' ? '万' : ' 万');
    var desc = document.querySelector('#calc-desc');
    if (desc) desc.textContent = (LANG === 'en')
      ? 'Illustrative range based on selected scope; the formal 11-page assessment estimated CNY 50K–150K and was adopted by company leadership for follow-up. Not a signed contract.'
      : '按所选范围演示的估算区间；正式 11 页数字化评估方案给出人民币 5–15 万元 MVP 范围，并获领导采纳纳入后续推进，为方案估算而非成交合同。';
  }
  document.querySelectorAll('#calc-box input').forEach(function (i) { i.addEventListener('change', calcScope); });
  if (document.querySelector('#calc-box')) calcScope();

  function refreshDynamic() {
    renderOrbit(); renderBoard(); calcScope();
    var log = document.querySelector('#chat-log');
    if (log) log.innerHTML = '';
    if (document.querySelector('#chat-log')) answerQA('in1');
  }
  window.refreshDynamic = refreshDynamic;
  setLang(LANG);
})();
