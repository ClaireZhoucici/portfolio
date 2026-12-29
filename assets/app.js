'use strict';
(function () {
  var LANG = 'zh';
  try { if (localStorage.getItem('portfolio_lang') === 'en') LANG = 'en'; } catch (e) {}
  function en() { return LANG === 'en'; }
  function bi(zh, e) { return en() ? e : zh; }

  function applyLang(l) {
    LANG = l;
    document.documentElement.lang = (l === 'en') ? 'en' : 'zh-CN';
    document.querySelectorAll('.langbar button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === l);
    });
    document.querySelectorAll('[data-title-zh]').forEach(function (el) {
      el.textContent = el.getAttribute(l === 'en' ? 'data-title-en' : 'data-title-zh');
    });
    if (typeof refreshDynamic === 'function') refreshDynamic();
  }
  document.querySelectorAll('.langbar button').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      if (l === LANG) return;
      try { localStorage.setItem('portfolio_lang', l); } catch (e) {}
      location.reload();
    });
  });

  /* functional reading progress + active nav */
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

  /* generic tabs: only show/hide real content */
  function bindTabs() {
    document.querySelectorAll('[data-tabgroup]').forEach(function (g) {
      var name = g.getAttribute('data-tabgroup');
      var btns = g.querySelectorAll('.tab');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          var key = b.getAttribute('data-tab');
          btns.forEach(function (x) { x.classList.toggle('on', x === b); });
          document.querySelectorAll('[data-panelgroup="' + name + '"]').forEach(function (p) {
            var show = p.getAttribute('data-panel') === key;
            p.classList.toggle('on', show);
            if (show) {
              p.classList.add('in');
              p.querySelectorAll('.on-reveal').forEach(function (r) { r.classList.add('in'); });
            }
          });
          if (key === 'p5' && typeof restartNewsBar === 'function') restartNewsBar();
        });
      });
    });
  }
  bindTabs();

  /* ---------- HOME: functional orbit (click node / label / metric -> evidence) ---------- */
  var ORBIT = [
    { center: 'Problem', sub: bi('— 访谈与诊断', '— DISCOVERY'), arc: 552,
      stat: '47', unit: bi('场访谈 · 9 项流程痛点', 'role-holder interviews · 9 workflow pain points'),
      text: bi('两人团队共同牵头一线访谈与 4 天驻场，复核 233 份岗位文件，把散乱诉求收敛为可讨论的问题清单。', 'Co-led 47 interviews and four days on-site with one teammate; cross-checked 233 documents and turned scattered complaints into a short, agreed problem list.'),
      href: 'case-02.html', link: bi('看诊断案例 →', 'See the diagnosis →') },
    { center: 'Solution', sub: bi('— 可演示方案', '— SOLUTION'), arc: 322,
      stat: '5', unit: bi('个精选亮点 · 同源演示', 'highlights · same leadership demo'),
      text: bi('从 6 模块体系中精选价格走势、五维评估、询价核价、AI 寻源与资讯溯源 5 个亮点，每处都可点击看到判断逻辑。', 'Five parts of the six-module demo that changed a decision: price trends, supplier scoring, quote checks, AI sourcing and sourced market news.'),
      href: 'case-01.html', link: bi('看可点击看板 →', 'Try the dashboard →') },
    { center: 'Adoption', sub: bi('— 领导采纳', '— ADOPTION'), arc: 46,
      stat: '4', unit: bi('项核心交付获领导采纳', 'core deliverables signed off'),
      text: bi('文档体系、整改对照、评估方案与供应商看板均获公司领导采纳；评估方案给出 13 周三阶段与人民币 5–15 万元 MVP 范围。', 'Leadership approved the role documents, fix list, assessment and supplier dashboard. The assessment set out a 13-week plan and an MVP estimate of CNY 50K–150K.'),
      href: 'proposal.html', link: bi('看方案与报价 →', 'See scope & estimate →') }
  ];
  var orbitIdx = 0;
  function setStage(i, animate) {
    orbitIdx = i;
    var d = ORBIT[i];
    document.querySelectorAll('.o-node').forEach(function (n) {
      n.classList.toggle('on', n.getAttribute('data-ostep') === String(i));
    });
    document.querySelectorAll('#orbit-labels button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-ostep') === String(i));
    });
    document.querySelectorAll('#metric-band .metric').forEach(function (m) {
      m.classList.toggle('on', m.getAttribute('data-ostep') === String(i));
    });
    var arc = document.querySelector('#o-arc');
    if (arc) arc.setAttribute('stroke-dashoffset', d.arc);
    var c = document.querySelector('#o-center'), cs = document.querySelector('#o-center-sub');
    if (c) {
      c.textContent = d.center;
      if (animate) {
        c.classList.remove('swap');
        void c.getBoundingClientRect();
        c.classList.add('swap');
      }
    }
    if (cs) cs.textContent = d.sub;
    var box = document.querySelector('#evidence');
    if (!box) return;
    box.innerHTML = '<div class="ev-top"><span class="ev-stat">' + d.stat + '</span><span class="ev-unit">' + d.unit + '</span></div>' +
      '<p>' + d.text + '</p><a href="' + d.href + '">' + d.link + '</a>';
    if (animate) {
      box.classList.remove('ev-in');
      void box.offsetWidth;
      box.classList.add('ev-in');
    }
  }
  document.querySelectorAll('[data-ostep]').forEach(function (el) {
    if (el.tagName === 'g') {
      el.addEventListener('click', function () { setStage(parseInt(el.getAttribute('data-ostep'), 10), true); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setStage(parseInt(el.getAttribute('data-ostep'), 10), true); }
      });
    } else {
      el.addEventListener('click', function () { setStage(parseInt(el.getAttribute('data-ostep'), 10), true); });
    }
  });
  if (document.querySelector('#evidence')) setStage(0, false);

  /* ---------- HIGHLIGHT 1: price trend chart (functional time horizons) ---------- */
  var TL = {
    compare: {
      title: bi('采购对照：市场网价 vs 公司采购价（镀锌板 1.0mm · 元/吨）', 'Benchmark: market rate vs purchase price (galvanized 1.0mm · CNY/t)'),
      labels: ['01','02','03','04','05','06','07','08'],
      a: [3860, 3890, 3920, 3950, 3930, 3910, 3940, 3920],
      b: [3820, 3890, 3880, 3900, 3860, 3910, 3870, 3850],
      marks: true,
      note: bi('4 笔采购加权均价 3,850，同期市场 3,920，偏差 -1.8%（买对）；红点表示高于同期市场。', '4 purchases averaged 3,850 vs market 3,920, -1.8% (below market); red dots mean above market.')
    },
    day: {
      title: bi('日视图：Mysteel 天津网价走势（示意）', 'Daily view: Tianjin market rate (illustrative)'),
      labels: ['D1','D2','D3','D4','D5','D6','D7','D8'],
      a: [3880, 3895, 3910, 3900, 3925, 3940, 3930, 3920],
      b: [3860, 3880, 3890, 3900, 3895, 3910, 3900, 3885]
    },
    week: {
      title: bi('周视图：市场网价 vs 采购价（示意）', 'Weekly view: market rate vs purchase price (illustrative)'),
      labels: ['W1','W2','W3','W4','W5','W6','W7','W8'],
      a: [3820, 3850, 3880, 3910, 3900, 3930, 3920, 3950],
      b: [3800, 3830, 3890, 3880, 3870, 3900, 3890, 3910]
    },
    month: {
      title: bi('月视图：镀锌板 / 冷轧板双材质路径（趋势估算）', 'Monthly view: galvanized vs cold-rolled (trend estimate)'),
      labels: ['1月','2月','3月','4月','5月','6月','7月','8月'],
      a: [3810, 3840, 3890, 3920, 3900, 3940, 3960, 3930],
      b: [4050, 4080, 4120, 4150, 4110, 4160, 4190, 4170]
    },
    year: {
      title: bi('年视图：年度均价与采购对照（趋势估算）', 'Yearly view: annual average vs purchase (trend estimate)'),
      labels: ['2020','2021','2022','2023','2024','2025','2026','*'],
      a: [3620, 4980, 4560, 4040, 3920, 3860, 3910, 3920],
      b: [3580, 4920, 4500, 3990, 3880, 3820, 3850, 3850]
    },
    '5y': {
      title: bi('近 5 年：主材价格区间与趋势估算', 'Last 5 years: material price band (trend estimate)'),
      labels: ['2022','2023','2024','2025','2026','','',''],
      a: [4560, 4040, 3920, 3860, 3910, 0, 0, 0],
      b: [4500, 3990, 3880, 3820, 3850, 0, 0, 0]
    }
  };
  var tlKey = 'compare';
  function renderPriceChart() {
    var svg = document.querySelector('#price-chart');
    if (!svg) return;
    var d = TL[tlKey];
    var vals = d.a.concat(d.b).filter(function (v) { return v > 0; });
    var min = Math.floor((Math.min.apply(null, vals) - 120) / 100) * 100;
    var max = Math.ceil((Math.max.apply(null, vals) + 120) / 100) * 100;
    var L = 58, R = 20, T = 56, B = 34, W = 760, H = 260;
    var pw = W - L - R, ph = H - T - B;
    function x(i) { return L + (i / (d.a.length - 1)) * pw; }
    function y(v) { return T + ph - ((v - min) / (max - min)) * ph; }
    var s = '';
    s += '<text x="' + L + '" y="22" font-size="11" font-weight="700" fill="#16324F">' + d.title + '</text>';
    for (var g = 0; g <= 4; g++) {
      var v = min + (max - min) * g / 4, gy = y(v);
      s += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + (W - R) + '" y2="' + gy.toFixed(1) + '" stroke="#E3DFD5" stroke-width="0.8"/>';
      s += '<text x="' + (L - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="9.5" fill="#6B7570">' + Math.round(v) + '</text>';
    }
    function path(arr) {
      return arr.map(function (v, i) { return (v > 0 ? (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1) : ''); }).join(' ');
    }
    s += '<path d="' + path(d.a) + '" fill="none" stroke="#16324F" stroke-width="2.2" stroke-linejoin="round"/>';
    s += '<path d="' + path(d.b) + '" fill="none" stroke="#E86A33" stroke-width="2" stroke-dasharray="6 4" stroke-linejoin="round"/>';
    d.a.forEach(function (v, i) { if (v > 0) s += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="3" fill="#16324F"/>'; });
    d.b.forEach(function (v, i) {
      if (v <= 0) return;
      var col = '#E86A33';
      if (d.marks) { col = v < d.a[i] ? '#2F6F52' : (v > d.a[i] ? '#A63D2F' : '#8A8A8A'); }
      s += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="4" fill="' + col + '" stroke="#FAF8F4" stroke-width="1"/>';
    });
    d.labels.forEach(function (lb, i) {
      if (lb) s += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="9.5" fill="#6B7570">' + lb + '</text>';
    });
    s += '<line x1="' + L + '" y1="' + (H - 4) + '" x2="' + (L + 18) + '" y2="' + (H - 4) + '" stroke="#16324F" stroke-width="2.2"/>';
    s += '<text x="' + (L + 23) + '" y="' + (H - 1) + '" font-size="9.5" fill="#6B7570">' + (d.a === TL.month.a ? bi('镀锌板', 'Galvanized') : bi('市场网价', 'Market rate')) + '</text>';
    s += '<line x1="' + (L + 108) + '" y1="' + (H - 4) + '" x2="' + (L + 126) + '" y2="' + (H - 4) + '" stroke="#E86A33" stroke-width="2" stroke-dasharray="5 3"/>';
    s += '<text x="' + (L + 131) + '" y="' + (H - 1) + '" font-size="9.5" fill="#6B7570">' + (d.a === TL.month.a ? bi('冷轧板', 'Cold-rolled') : bi('公司采购价', 'Purchase price')) + '</text>';
    if (d.note) s += '<text x="' + L + '" y="42" font-size="9.5" fill="#2F6F52">' + d.note + '</text>';
    svg.innerHTML = s;
    svg.querySelectorAll('path').forEach(function (p) {
      try {
        var len = p.getTotalLength();
        var orig = p.getAttribute('stroke-dasharray') || 'none';
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
        p.classList.add('chart-path');
        p.addEventListener('animationend', function () {
          p.style.strokeDasharray = orig;
          p.style.strokeDashoffset = '';
          p.classList.remove('chart-path');
        });
      } catch (e) {}
    });
  }
  document.querySelectorAll('#tl-tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      tlKey = b.getAttribute('data-tl');
      document.querySelectorAll('#tl-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderPriceChart();
    });
  });
  if (document.querySelector('#price-chart')) renderPriceChart();

  /* ---------- HIGHLIGHT 2: five-dimension scoring ---------- */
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
  var DIMS = ['quality', 'delivery', 'price', 'service', 'cooperation'];
  var DIMN = { zh: ['质量','交期','价格','服务','配合'], en: ['Quality','Delivery','Price','Service','Cooperation'] };
  var CONCL = { A: bi('可准入', 'Approve'), B: bi('待观察', 'Monitor'), C: bi('不建议', 'Hold'), D: bi('待评估', 'Re-evaluate') };
  var roleKey = 'specialist', supId = 'S06';
  function grade(t) { return t >= 4.2 ? 'A' : (t >= 3.5 ? 'B' : (t >= 2.8 ? 'C' : 'D')); }
  function score(s, w) { return Math.round((s.quality*w.quality + s.delivery*w.delivery + s.price*w.price + s.service*w.service + s.cooperation*w.cooperation)*100)/100; }
  function renderBoard() {
    var w = ROLES[roleKey].w;
    var names = DIMN[en() ? 'en' : 'zh'];
    var wt = document.querySelector('#board-weights');
    if (wt) wt.innerHTML = names.map(function (n, i) { return '<span class="wchip">' + n + ' ' + Math.round(w[DIMS[i]]*100) + '%</span>'; }).join('');
    var list = SUP.map(function (s) { return { id: s.id, total: score(s, w), d: s }; }).sort(function (a,b) { return b.total - a.total; });
    var bars = document.querySelector('#board-bars');
    if (bars) {
      bars.innerHTML = list.map(function (x) {
        var g = grade(x.total);
        return '<div class="brow' + (x.id === supId ? ' on' : '') + '" data-sup="' + x.id + '"><span class="sid">' + x.id +
          '</span><div class="track"><div class="fill" style="width:' + (x.total/5*100).toFixed(1) + '%"></div></div>' +
          '<span class="score">' + x.total.toFixed(2) + '</span><span class="grade g-' + g + '">' + g + ' · ' + CONCL[g] + '</span></div>';
      }).join('');
      bars.querySelectorAll('.brow').forEach(function (r) {
        r.addEventListener('click', function () { supId = r.getAttribute('data-sup'); renderBoard(); });
      });
    }
    /* radar: selected supplier vs 8-supplier average */
    var svg = document.querySelector('#radar-svg');
    if (svg) {
      var sel = SUP.filter(function (s) { return s.id === supId; })[0] || SUP[0];
      var avg = DIMS.map(function (k) { return SUP.reduce(function (s,x){return s+x[k];},0)/SUP.length; });
      var pts = function (arr) {
        return arr.map(function (v, i) {
          var ang = (-90 + i*72) * Math.PI/180, r = v/5*88;
          return (150 + Math.cos(ang)*r).toFixed(1) + ',' + (150 + Math.sin(ang)*r).toFixed(1);
        }).join(' ');
      };
      var grid = [1,2,3,4,5].map(function (lv) {
        return '<polygon points="' + pts([lv,lv,lv,lv,lv]) + '" fill="none" stroke="#E3DFD5" stroke-width="0.9"/>';
      }).join('');
      var axes = DIMS.map(function (_, i) {
        var ang = (-90 + i*72) * Math.PI/180;
        return '<line x1="150" y1="150" x2="' + (150 + Math.cos(ang)*88).toFixed(1) + '" y2="' + (150 + Math.sin(ang)*88).toFixed(1) + '" stroke="#E3DFD5" stroke-width="0.9"/>';
      }).join('');
      var labels = names.map(function (n, i) {
        var ang = (-90 + i*72) * Math.PI/180, lx = 150 + Math.cos(ang)*112, ly = 150 + Math.sin(ang)*112;
        return '<text x="' + lx.toFixed(1) + '" y="' + (ly+4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#16324F">' + n + '</text>';
      }).join('');
      svg.innerHTML = grid + axes +
        '<polygon points="' + pts(avg) + '" fill="rgba(232,106,51,.12)" stroke="#E86A33" stroke-width="1.4" stroke-dasharray="4 3"/>' +
        '<polygon points="' + pts(DIMS.map(function(k){return sel[k];})) + '" fill="rgba(22,50,79,.16)" stroke="#16324F" stroke-width="2"/>' +
        labels +
        '<text x="150" y="292" text-anchor="middle" font-size="9.5" fill="#6B7570">' + supId + ' ' + bi('五维画像（实线）vs 均值（虚线）', 'profile (solid) vs average (dashed)') + '</text>';
    }
    var det = document.querySelector('#sup-detail');
    if (det) {
      var s2 = SUP.filter(function (x) { return x.id === supId; })[0] || SUP[0];
      var t = score(s2, w), g = grade(t);
      var best = DIMS.slice().sort(function (a,b) { return s2[b]-s2[a]; })[0];
      var worst = DIMS.slice().sort(function (a,b) { return s2[a]-s2[b]; })[0];
      var ni = DIMN[en() ? 'en' : 'zh'];
      det.innerHTML = '<b style="color:var(--ink)">' + supId + ' · ' + t.toFixed(2) + ' / ' + g + '（' + CONCL[g] + '）</b><br>' +
        bi('强项：', 'Strength: ') + ni[DIMS.indexOf(best)] + ' ' + s2[best].toFixed(1) + '　' + bi('短板：', 'Weakness: ') + ni[DIMS.indexOf(worst)] + ' ' + s2[worst].toFixed(1) + '<br>' +
        bi('判断依据：综合分按当前角色权重计算；准入结论由人工确认，AI 仅给初判。', 'Basis: weighted composite under the selected role; admission requires human confirmation, AI only advises.');
    }
    document.querySelectorAll('#role-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-role') === roleKey); });
  }
  document.querySelectorAll('#role-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { roleKey = b.getAttribute('data-role'); renderBoard(); });
  });
  if (document.querySelector('#board-bars')) renderBoard();

  /* ---------- HIGHLIGHT 3: historical benchmark toggle ---------- */
  var ht = document.querySelector('#hist-toggle');
  if (ht) {
    ht.addEventListener('click', function () {
      var box = document.querySelector('#hist-box');
      var open = box.style.display !== 'none';
      box.style.display = open ? 'none' : 'block';
      ht.classList.toggle('on', !open);
      ht.innerHTML = open ? bi('展开历史价基准对照（3 条）', 'Show 3 past-price benchmarks')
                          : bi('收起历史价基准对照', 'Hide past-price benchmarks');
    });
  }

  /* ---------- HIGHLIGHT 4: AI sourcing pipeline ---------- */
  var FLOW = [
    { title: bi('AI 线索 · 24 条待核', 'AI leads · 24 to verify'),
      text: bi('从公开渠道按品类与资质自动筛出线索，只记录公开可核实信息；联系方式标「演示-待核验」，疑似同一家公司提示人工比对，不自动合并。', 'Leads screened from public channels by category and credentials. Only verifiable public fields are recorded; contacts marked "demo - to verify"; suspected duplicates flagged for human comparison, never auto-merged.'),
      gate: bi('闸门：人工核验来源与主体唯一性后才可转候选。', 'Checkpoint: a person verifies the source and company identity before it becomes a candidate.') },
    { title: bi('候选 · 9 家审核中', 'Candidates · 9 under review'),
      text: bi('按渠道、工厂、资质、联系方式 / 链接筛选候选，缩小优先跟进范围；展开可见物料、规格与参考价，链接直达供应商详情页。', 'Filter by channel, factory, credentials and links to narrow priorities; expandable materials, specs and reference prices with direct links to supplier detail pages.'),
      gate: bi('闸门：转正前不打分、不触发预警，避免未核实主体进入绩效体系。', 'Checkpoint: no scores or alerts before approval, so unverified companies stay out of the scorecard.') },
    { title: bi('在用 · 8 家已建档', 'Active · 8 on file'),
      text: bi('审核通过后进入供应商总表，作为唯一档案与评分入口；质量、交期、价格、服务、配合五维打分与准入结论集中呈现。', 'Approved suppliers enter the single master profile and scoring table, with five-dimension scores and admission conclusions in one place.'),
      gate: bi('闸门：导入、改分、审核权限分离，变更写审计日志、不物理删除。', 'Checkpoint: importing, scoring and approving are separate permissions. Every change is logged; nothing is hard-deleted.') }
  ];
  var flowIdx = 0;
  function renderFlow() {
    var box = document.querySelector('#flow-detail');
    if (!box) return;
    var d = FLOW[flowIdx];
    box.innerHTML = '<b style="color:var(--ink)">' + d.title + '</b><br>' + d.text +
      '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line);color:var(--gold);font-weight:700">' + d.gate + '</div>';
    document.querySelectorAll('#flow-tabs button').forEach(function (b, i) { b.classList.toggle('on', i === flowIdx); });
  }
  document.querySelectorAll('#flow-tabs button').forEach(function (b, i) {
    b.addEventListener('click', function () { flowIdx = i; renderFlow(); });
  });
  if (document.querySelector('#flow-detail')) renderFlow();

  /* ---------- HIGHLIGHT 4b: geographic point map + sidebar (no boundaries) ---------- */
  var GEO = [
    { id: 'ZJ', zh: '浙江', en: 'Zhejiang', x: 303, y: 246, n: 3, days: 1, cats: { zh: '五金冲压、喷涂', en: 'Metal stamping, coating' }, note: { zh: '候选最多且当日可达，优先现场审厂', en: 'Largest pool, same-day reach; prioritise on-site audits' } },
    { id: 'JS', zh: '江苏', en: 'Jiangsu', x: 264, y: 188, n: 2, days: 2, cats: { zh: '钢材贸易、表面处理', en: 'Steel trading, surface treatment' }, note: { zh: '邻近基地，适合小批量试样', en: 'Close to base, good for pilot batches' } },
    { id: 'SD', zh: '山东', en: 'Shandong', x: 210, y: 102, n: 1, days: 3, cats: { zh: '镀锌板、管材', en: 'Galvanized sheet, tube' }, note: { zh: '原材料端，适合比对市场网价', en: 'Raw-material side, useful for market-rate checks' } },
    { id: 'HB', zh: '河北', en: 'Hebei', x: 135, y: 70, n: 1, days: 4, cats: { zh: '冷轧板、支架', en: 'Cold-rolled sheet, brackets' }, note: { zh: '距离较远，先线上核验资质', en: 'Farther away; verify credentials online first' } },
    { id: 'GD', zh: '广东', en: 'Guangdong', x: 99, y: 368, n: 2, days: 4, cats: { zh: '包装、五金件', en: 'Packaging, hardware' }, note: { zh: '配套品类为主，按需补位', en: 'Complementary categories, add on demand' } }
  ];
  var geoId = 'ZJ';
  function renderGeo() {
    var svg = document.querySelector('#src-map');
    if (!svg) return;
    var isEn = en();
    var hub = GEO[0];
    var s = '<defs><pattern id="gdot" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r="1" fill="#16324F" opacity=".09"/></pattern></defs>' +
      '<rect x="0" y="0" width="400" height="400" fill="url(#gdot)"/>';
    [90, 170, 250].forEach(function (r, i) {
      s += '<circle cx="' + hub.x + '" cy="' + hub.y + '" r="' + r + '" fill="none" stroke="#E86A33" stroke-opacity=".20" stroke-width="1" stroke-dasharray="3 6"/>';
      if (i < 2) s += '<text x="' + hub.x + '" y="' + (hub.y - r - 5) + '" text-anchor="middle" font-size="8" fill="#B7A69A">' + (i ? '≈1000 km' : '≈500 km') + '</text>';
    });
    s += '<text x="' + hub.x + '" y="' + (hub.y + 42) + '" text-anchor="middle" font-size="8.5" fill="#B7A69A">' + bi('基地', 'Base') + '</text>';
    GEO.forEach(function (p) {
      if (p.id === hub.id) return;
      var on = p.id === geoId;
      s += '<line x1="' + hub.x + '" y1="' + hub.y + '" x2="' + p.x + '" y2="' + p.y + '" stroke="' + (on ? '#E86A33' : '#C9C2B8') + '" stroke-width="' + (on ? 1.8 : 1) + '" stroke-dasharray="' + (on ? '0' : '3 4') + '" opacity="' + (on ? 1 : .65) + '"/>';
    });
    GEO.forEach(function (p) {
      var on = p.id === geoId;
      var r = 6.5 + p.n * 1.7;
      s += '<g class="geo-node" data-geo="' + p.id + '" style="cursor:pointer">';
      if (on) s += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (r + 12) + '" fill="#E86A33" opacity=".14"/>';
      s += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (r + 12) + '" fill="transparent"/>';
      s += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="' + (on ? '#E86A33' : '#16324F') + '" stroke="#FFFFFF" stroke-width="2"/>';
      s += '<text x="' + p.x + '" y="' + (p.y + 4) + '" text-anchor="middle" font-size="' + Math.min(13, r * 0.95) + '" font-weight="700" fill="#FFFFFF" pointer-events="none">' + p.n + '</text>';
      s += '<text x="' + p.x + '" y="' + (p.y - r - 9) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + (on ? '#E86A33' : '#16324F') + '" pointer-events="none">' + (isEn ? p.en : p.zh) + '</text>';
      s += '</g>';
    });
    svg.innerHTML = s;
    svg.querySelectorAll('.geo-node').forEach(function (g) {
      g.addEventListener('click', function () { geoId = g.getAttribute('data-geo'); renderGeo(); });
    });
    var det = document.querySelector('#geo-detail');
    if (det) {
      var cur = GEO.filter(function (x) { return x.id === geoId; })[0] || GEO[0];
      det.innerHTML = '<div class="gd-name">' + (isEn ? cur.en : cur.zh) + '</div>' +
        '<div class="gd-stats"><div><b>' + cur.n + '</b><span>' + bi('家候选', 'candidates') + '</span></div><div><b>≈' + cur.days + '</b><span>' + bi('天陆运', 'days by road') + '</span></div></div>' +
        '<p class="gd-cats"><b style="color:var(--ink)">' + bi('覆盖品类：', 'Categories: ') + '</b>' + (isEn ? cur.cats.en : cur.cats.zh) + '</p>' +
        '<p class="gd-note">' + (isEn ? cur.note.en : cur.note.zh) + '</p>';
    }
    var list = document.querySelector('#geo-list');
    if (list) {
      list.innerHTML = GEO.map(function (p) {
        return '<button class="geo-li' + (p.id === geoId ? ' on' : '') + '" data-geo="' + p.id + '"><span>' + (isEn ? p.en : p.zh) + '</span><span class="g-n">' + p.n + ' ' + bi('家', 'cand.') + '</span><span class="g-d">≈' + p.days + ' ' + bi('天', 'd') + '</span></button>';
      }).join('');
      list.querySelectorAll('.geo-li').forEach(function (b) {
        b.addEventListener('click', function () { geoId = b.getAttribute('data-geo'); renderGeo(); });
      });
    }
  }
  if (document.querySelector('#src-map')) renderGeo();

  /* ---------- HIGHLIGHT 5: news ticker (functional rotation + source links) ---------- */
  var NEWS = [
    { cat: bi('原材料行情', 'Materials'), src: 'Mysteel 我的钢铁网', url: 'https://www.mysteel.com/', date: 'DEMO · 2026-12',
      t: bi('演示样例：镀锌板现货网价周度波动跟踪', 'Sample: weekly galvanized sheet spot-price movement'),
      d: bi('演示文案，非真实新闻。用于展示行情与采购价同图对照的数据入口，以及来源与日期标注方式。', 'Sample text, not a live news item. Shows how market data enters the price-benchmark chart with source and date labels.'),
      link: bi('与仪表盘价格走势联动，辅助判断议价时机', 'Links to the price-trend chart for negotiation timing') },
    { cat: bi('美国关税', 'US Tariffs'), src: 'USTR', url: 'https://ustr.gov/', date: 'DEMO · 2026-12',
      t: bi('演示样例：户外休闲品类关税动态调整提示', 'Sample: tariff adjustment watch for outdoor leisure categories'),
      d: bi('演示文案，非真实新闻。展示关税动态如何按品类归类并推送至采购与管理层。', 'Sample text, not a live news item. Shows how tariff updates are categorized and routed to procurement and management.'),
      link: bi('与供应商预警联动，提示报价重议与备选寻源', 'Links to supplier alerts for renegotiation or alternate sourcing') },
    { cat: bi('进出口政策', 'Trade Policy'), src: bi('中国海关总署 / 商务部', 'China Customs / MOFCOM'), url: 'http://www.customs.gov.cn/', date: 'DEMO · 2026-12',
      t: bi('演示样例：出口报关与史料的合规口径更新', 'Sample: export declaration and documentation compliance update'),
      d: bi('演示文案，非真实新闻。展示政策类资讯的原文链接可点开核对，避免二手转述失真。', 'Sample text, not a live news item. Demonstrates direct original-source links to avoid distorted second-hand summaries.'),
      link: bi('与采购交接节点联动，更新合规检查项', 'Links to procurement handoff checklists') },
    { cat: bi('汇率', 'FX'), src: 'Reuters', url: 'https://www.reuters.com/', date: 'DEMO · 2026-12',
      t: bi('演示样例：加元 / 人民币汇率波动观察', 'Sample: CAD / CNY FX movement watch'),
      d: bi('演示文案，非真实新闻。展示外部宏观信息如何与进口主材成本口径并列查阅。', 'Sample text, not a live news item. Shows how macro signals sit alongside imported-material cost bases.'),
      link: bi('辅助核算进口报价的成本区间', 'Supports cost-range checks on imported quotes') },
    { cat: bi('海运', 'Freight'), src: 'Reuters', url: 'https://www.reuters.com/', date: 'DEMO · 2026-12',
      t: bi('演示样例：美西航线运价与交期波动提示', 'Sample: US West Coast freight rate and transit-time watch'),
      d: bi('演示文案，非真实新闻。展示运价变化与供应商交期评估的组合视角。', 'Sample text, not a live news item. Combines freight movement with supplier delivery assessments.'),
      link: bi('与交期评分和陆运天数估算联动', 'Links to delivery scoring and transit-day estimates') },
    { cat: bi('钢铁产能', 'Steel Output'), src: 'Mysteel 我的钢铁网', url: 'https://www.mysteel.com/', date: 'DEMO · 2026-12',
      t: bi('演示样例：重点钢厂开工率与库存周报入口', 'Sample: mill utilization and inventory weekly entry'),
      d: bi('演示文案，非真实新闻。展示产能与库存指标如何作为价格趋势判断的背景信息。', 'Sample text, not a live news item. Provides context behind price-trend readings.'),
      link: bi('辅助判断大盘同步上涨还是单家异常抬价', 'Helps distinguish market-wide rises from single-supplier hikes') },
    { cat: bi('环保政策', 'Env. Policy'), src: bi('商务部 / 权威站点', 'MOFCOM / Authority'), url: 'https://www.mofcom.gov.cn/', date: 'DEMO · 2026-12',
      t: bi('演示样例：表面处理与排放合规要求跟踪', 'Sample: surface-treatment and emissions compliance watch'),
      d: bi('演示文案，非真实新闻。展示合规风险如何沉淀为供应商资质核验项。', 'Sample text, not a live news item. Shows how compliance risks become supplier credential checks.'),
      link: bi('与准入资质校验联动', 'Links to admission credential checks') },
    { cat: bi('行业快讯', 'Industry'), src: '上海期货交易所', url: 'https://www.shfe.com.cn/', date: 'DEMO · 2026-12',
      t: bi('演示样例：钢材期货主力合约波动提示', 'Sample: steel futures front-month movement watch'),
      d: bi('演示文案，非真实新闻。展示交易所公开数据作为行情参照的接入位置。', 'Sample text, not a live news item. Shows where exchange data enters as a market reference.'),
      link: bi('辅助判断锁定框架价或分批采购的时机', 'Supports framework-price vs staggered-purchase timing') }
  ];
  var newsIdx = 0, newsTimer = null, newsHover = false, newsUserPaused = false;
  function newsSetBarPaused() {
    var bar = document.querySelector('#news-prog');
    if (bar) bar.classList.toggle('paused', newsHover || newsUserPaused);
  }
  function restartNewsBar() {
    var bar = document.querySelector('#news-prog');
    if (!bar) return;
    bar.style.animation = 'none';
    void bar.offsetWidth;
    bar.style.animation = '';
    newsSetBarPaused();
  }
  function renderNews() {
    var box = document.querySelector('#news-card');
    if (!box) return;
    var d = NEWS[newsIdx];
    box.innerHTML = '<div class="nt-meta">' + d.cat + ' · ' + d.src + ' · ' + d.date + ' · ' + bi('演示样例，非真实新闻', 'Illustrative sample, not live news') + '</div>' +
      '<h4>' + d.t + '</h4><p>' + d.d + '</p>' +
      '<a href="' + d.url + '" target="_blank" rel="noopener">' + bi('前往权威来源站点核对原文', 'Open original source') + ' ↗</a>' +
      '<div style="margin-top:8px;font-size:10.5px;color:var(--gold);font-weight:700">' + d.link + '</div>';
    box.classList.remove('nt-in');
    void box.offsetWidth;
    box.classList.add('nt-in');
    document.querySelectorAll('#news-tabs button').forEach(function (b, i) { b.classList.toggle('on', i === newsIdx); });
    var cnt = document.querySelector('#news-count');
    if (cnt) cnt.textContent = ('0' + (newsIdx + 1)).slice(-2) + ' / ' + ('0' + NEWS.length).slice(-2);
    restartNewsBar();
  }
  document.querySelectorAll('#news-tabs button').forEach(function (b, i) {
    b.addEventListener('click', function () { newsIdx = i; renderNews(); });
  });
  var newsPauseBtn = document.querySelector('#news-pause');
  if (newsPauseBtn) {
    newsPauseBtn.addEventListener('click', function () {
      newsUserPaused = !newsUserPaused;
      newsPauseBtn.innerHTML = newsUserPaused
        ? '<span class="zh-t">继续轮播</span><span class="en-t">Resume</span>'
        : '<span class="zh-t">暂停轮播</span><span class="en-t">Pause</span>';
      newsPauseBtn.classList.toggle('on', newsUserPaused);
      newsSetBarPaused();
    });
  }
  var newsCard = document.querySelector('#news-card');
  if (newsCard) {
    newsCard.addEventListener('mouseenter', function () { newsHover = true; newsSetBarPaused(); });
    newsCard.addEventListener('mouseleave', function () { newsHover = false; newsSetBarPaused(); });
    renderNews();
    newsTimer = setInterval(function () {
      var p5 = document.querySelector('[data-panelgroup="hl"][data-panel="p5"]');
      if (!newsHover && !newsUserPaused && p5 && p5.classList.contains('on')) {
        newsIdx = (newsIdx + 1) % NEWS.length;
        renderNews();
      }
    }, 5000);
    if (newsTimer && newsTimer.unref) newsTimer.unref();
  }

  /* ---------- CASE 03: Q&A guardrail demo ---------- */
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
    var d = QADATA[key];
    pushChat(log, en() ? d.enQ : d.zhQ, en() ? d.enA : d.zhA, en() ? d.enS : d.zhS, !!d.refuse);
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
      var low = q.toLowerCase();
      var sensitive = /薪资|工资|单价|价格|salary|unit price|actual price/.test(low);
      var inScope = /入职|岗位|交接|说明书|流程|onboard|role|handoff|week one|manual/.test(low);
      if (sensitive || !inScope) {
        pushChat(document.querySelector('#chat-log'), q, en() ? QADATA.out1.enA : QADATA.out1.zhA, en() ? QADATA.out1.enS : QADATA.out1.zhS, true);
      } else {
        pushChat(document.querySelector('#chat-log'), q, en() ? QADATA.in1.enA : QADATA.in1.zhA, en() ? QADATA.in1.enS : QADATA.in1.zhS, false);
      }
      inp.value = '';
    });
  }

  /* ---------- PROPOSAL: scope calculator ---------- */
  function calcScope() {
    var box = document.querySelector('#calc-box');
    if (!box) return;
    var base = 0;
    box.querySelectorAll('input:checked').forEach(function (o) { base += parseFloat(o.getAttribute('data-val') || '0'); });
    var lo = Math.max(5, Math.min(Math.round(base * 0.8), 15));
    var hi = Math.max(lo, Math.min(Math.round(base * 1.25), 15));
    var out = document.querySelector('#calc-range');
    if (out) out.textContent = en() ? 'CNY ' + (lo * 10) + 'K – ' + (hi * 10) + 'K' : '¥' + lo + ' – ' + hi + ' 万';
    var desc = document.querySelector('#calc-desc');
    if (desc) desc.textContent = en()
      ? 'Ballpark for the modules ticked. The 11-page assessment put the MVP at CNY 50K–150K and leadership accepted it for follow-up. Not a signed contract.'
      : '按所选范围演示的估算区间；正式 11 页数字化评估方案给出人民币 5–15 万元 MVP 范围，并获领导采纳纳入后续推进，为方案估算而非成交合同。';
  }
  document.querySelectorAll('#calc-box input').forEach(function (i) { i.addEventListener('change', calcScope); });
  if (document.querySelector('#calc-box')) calcScope();

  function refreshDynamic() {
    setStage(orbitIdx, false); renderPriceChart(); renderBoard(); renderFlow(); renderGeo(); renderNews(); calcScope();
    var log = document.querySelector('#chat-log');
    if (log) { log.innerHTML = ''; answerQA('in1'); }
  }
  /* ---------- MOTION: count-up numbers + scroll reveal (transform/opacity only after JS adds class) ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target) || el.getAttribute('data-done') === '1') return;
    el.setAttribute('data-done', '1');
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    var noSep = el.getAttribute('data-sep') === 'none';
    function fmt(n) { return (!noSep && n >= 1000) ? n.toLocaleString('en-US') : String(n); }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.textContent = prefix + fmt(target) + suffix; return; }
    var start = null, dur = 900;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = prefix + fmt(target) + suffix;
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = prefix + fmt(target) + suffix; }, 1400);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: .35 });
      counters.forEach(function (c) { cio.observe(c); });
    } else {
      counters.forEach(animateCount);
    }
  }
  var revealEls = document.querySelectorAll(
    '.case-card, .tile, .ins, .phase, .sec-head, .journey .j-item, .cap, .pit, .note, ' +
    '.demo-frame, .calc, .flow3, .gov, .ba>div, .sales-in>div, .cta-in>div, .sales-stats>div, .tl-career, .pitfalls .pit'
  );
  if (revealEls.length && 'IntersectionObserver' in window) {
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) {
      revealEls.forEach(function (el, i) {
        el.classList.add('reveal', 'on-reveal');
        el.style.transitionDelay = ((i % 4) * 65) + 'ms';
      });
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); }
        });
      }, { threshold: .06, rootMargin: '0px 0px -18px 0px' });
      revealEls.forEach(function (el) { rio.observe(el); });
    }
  }

  /* ---------- CONTACT: prefilled mailto + copy fallback (never a blank page) ---------- */
  function openContact() {
    var cm = document.querySelector('#contact-modal');
    if (!cm) return;
    var ml = document.querySelector('#cm-mail');
    if (ml) ml.href = 'mailto:zhoumeiyi17@126.com?subject=' +
      encodeURIComponent(en() ? 'Portfolio inquiry - Presales / Solutions' : '作品集沟通 · 售前 / 解决方案岗位');
    var tip = document.querySelector('#cm-tip');
    if (tip) tip.textContent = '';
    cm.classList.add('open');
    cm.setAttribute('aria-hidden', 'false');
  }
  function closeContact() {
    var cm = document.querySelector('#contact-modal');
    if (!cm) return;
    cm.classList.remove('open');
    cm.setAttribute('aria-hidden', 'true');
  }
  document.querySelectorAll('.js-contact').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openContact(); });
  });
  var cmClose = document.querySelector('#cm-close');
  if (cmClose) cmClose.addEventListener('click', closeContact);
  var cmMask = document.querySelector('#contact-modal');
  if (cmMask) cmMask.addEventListener('click', function (e) { if (e.target === cmMask) closeContact(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeContact(); });
  var cmCopy = document.querySelector('#cm-copy');
  if (cmCopy) cmCopy.addEventListener('click', function () {
    var addr = 'zhoumeiyi17@126.com';
    var done = function () {
      var tip = document.querySelector('#cm-tip');
      if (tip) tip.textContent = en() ? 'Copied. Paste it into your mail app.' : '已复制邮箱，可直接粘贴到收件人。';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(done, done);
    else {
      var ta = document.createElement('textarea'); ta.value = addr; document.body.appendChild(ta);
      ta.select(); try { document.execCommand('copy'); } catch (err) {}
      document.body.removeChild(ta); done();
    }
  });

  window.refreshDynamic = refreshDynamic;
  applyLang(LANG);
})();
