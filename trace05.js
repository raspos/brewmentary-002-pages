(() => {
  'use strict'
  // Quantities stay in the published units (10,000 KRW or percentage points).
  const sessions = new WeakMap()
  window.buildTrace05 = function buildTrace05(host, en = false) {
    const { years, ch5 } = window.journey
    const t = (ko, eng) => en ? eng : ko
    const groups = ['lower', 'middle', 'upper']
    const labels = t(['하위 25%', '가운데 50%', '상위 25%'], ['Bottom 25%', 'Middle 50%', 'Top 25%'])
    const ink = ['#a6cbdc', '#fff7e8', '#f2bd96']
    const measures = {
      pay: [t('월임금', 'Pay'), t('주된 일자리 월임금', 'Monthly pay at main job'), 400],
      own: [t('자가 거주', 'Housing'), t('자가 거주 가구에 속한 비율', 'Living in an owner-occupied home'), 100],
      net: [t('가구 주요 순자산', 'Net assets'), t('가구 주요 순자산', 'Household net assets'), 80000]
    }
    const first = 1998, last = 2024
    const all = Array.from({ length: last - first + 1 }, (_, i) => first + i)
    // The same chapter host is reused after switching language or returning from a film.
    const query = new URLSearchParams(location.search)
    const given = Number(query.get('year'))
    const linked = Number.isInteger(given) && given >= first && given <= last
    const metric = query.get('metric')
    let {year, mode, real, solo, picked} = sessions.get(host) || {
      year: linked ? given : document.body.classList.contains('continuous') ? first : last,
      mode: Object.hasOwn(measures,metric) ? metric : 'pay',
      real: query.get('real') === '1', solo: -1, picked: linked
    }
    let touched = sessions.has(host)
    let frame = 0, destroyed = false, geometry, width, height, ratio
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const section = document.createElement('section')
    section.className = 'tr05'
    section.lang = t('ko','en')
    section.setAttribute('aria-label', t('247명의 26년', '247 people over 26 years'))
    const arrow = (dir, name) => '<button type="button" data-delta="'+dir+'" aria-label="'+name+'"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="'+ (dir < 0 ? 'M13 3L6 10L13 17' : 'M7 3L14 10L7 17') +'" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>'
    section.innerHTML =
      '<div class="tr05-top"><div><h2>'+t('247명의 26년','247 people over 26 years')+'</h2>'+
      '<p></p></div>'+
      '<div class="tr05-tabs" role="group" aria-label="'+t('지표','Measure')+'">'+
        Object.entries(measures).map(([k,m]) => '<button type="button" data-metric="'+k+'">'+m[0]+'</button>').join('')+'</div></div>'+
      '<div class="tr05-body">'+
        '<div class="tr05-year">'+arrow(-1,t('이전 해','Previous year'))+'<strong></strong>'+arrow(1,t('다음 해','Next year'))+'</div>'+
        '<div class="tr05-head"><h3></h3><button type="button" class="tr05-switch">'+t('2024년 물가로','2024 prices')+'<i aria-hidden="true"></i></button></div>'+
        '<div class="tr05-keys" role="group" aria-label="'+t('집단별 선 강조','Highlight a group')+'">'+
          groups.map((k,i) => '<button type="button" data-line="'+i+'" style="--tr05-line:'+ink[i]+'"><span class="tr05-label"><i aria-hidden="true"></i>'+
            labels[i]+'<small></small></span><span class="tr05-num"></span><span class="tr05-iqr"></span></button>').join('')+'</div>'+
        '<div class="tr05-graph"><canvas aria-hidden="true"></canvas><input type="range" min="1998" max="2024" value="2024" step="1" aria-label="'+t('조사 연도','Survey year')+'"></div>'+
        '<div class="tr05-guide"><span>'+t('↔ 연도 이동 · 집단 선택','↔ Drag year or pick group')+'</span>'+
          '<a class="tr05-detail" href="timeline.html">'+t('6개 지표 살펴보기 →','All 6 measures →')+'</a></div>'+
        '<p class="tr05-range"></p>'+
      '</div>'+
      '<div class="tr05-notes"><p></p><span>'+t('한국노동패널 1–27차', 'KLIPS · Waves 1–27')+'</span></div>'+
      '<div class="tr05-assist" role="status" aria-atomic="true"></div>'
    host.appendChild(section)
    const $ = q => section.querySelector(q)
    const $$ = q => [...section.querySelectorAll(q)]
    const canvas = $('canvas'), ctx = canvas.getContext('2d')
    const input = $('input'), prices = $('.tr05-switch'), plot = $('.tr05-graph')
    const keys = $$('[data-line]')
    const fmt = (v, digits=0) => v.toLocaleString(en?'en-US':'ko-KR', { maximumFractionDigits:digits })
    const field = () => !real || mode === 'own' ? mode : mode === 'pay' ? 'realPay' : 'realNet'
    const value = (y, g) => years[y][g][field()]
    const noValue = t('산출 불가','Unavailable')
    function money(v) {
      if (en) return '₩'+fmt(v/100,real?3:2)+'m'
      if (mode === 'net' && v >= 10000 && v % 10000 === 0) return fmt(v/10000)+'억 원'
      return fmt(v,mode === 'pay'?1:0)+'만 원'
    }
    function amount(v) {
      return v == null ? '—' : mode === 'own' ? v.toFixed(1)+'%' : money(v)
    }
    function interval(k, raw) {
      const r = ch5.years[year]?.[k]
      if (mode === 'own' || !r || raw == null || r[mode+'_weighted_q25'] == null) return ''
      // Real quartiles use the same annual deflator as that year's median.
      const factor = real ? raw / r[mode+'_weighted_median'] : 1
      const [lo, hi] = [25,75].map(q => r[mode+'_weighted_q'+q]*factor)
      if (en) return '₩'+fmt(lo/100,2)+'–'+fmt(hi/100,2)+'m'
      if (mode==='net' && lo>=10000) return fmt(lo/10000,2)+'–'+fmt(hi/10000,2)+'억 원'
      return fmt(lo)+'–'+fmt(hi)+'만 원'
    }
    function update() {
      const own = mode === 'own', cash = !own
      prices.hidden = own
      prices.setAttribute('aria-pressed',String(real))
      $$('[data-metric]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.metric === mode)))
      $$('[data-delta]').forEach(b => b.disabled = Number(b.dataset.delta) < 0 ? year === first : year === last)
      $('.tr05-year strong').textContent = year
      $('h3').textContent = measures[mode][1]
      input.value = year
      input.dataset.picked = picked ? '1' : '0'
      const view = new URLSearchParams({lang:t('ko','en'), year, metric:mode, real:+real, mid:1})
      $('.tr05-detail').href = 'timeline.html?'+view
      const desc = [year, measures[mode][1], own ? '' : (real ? t('2024년 가격','2024 prices') : t('당시 가격','Current prices'))]
      const hasRanges = cash && ch5.years[year] && value(year,groups[0]) != null
      keys.forEach((key,i) => {
        const k = groups[i], v = value(year,k), n = years[year][k][mode+'N']
        const number = v == null ? noValue : amount(v)
        const band = interval(k,v)
        key.querySelector('small').textContent = n ? t(n+'명','n='+n) : ''
        key.querySelector('.tr05-num').innerHTML = amount(v).replace(/(만 원|억 원|m|%)$/, '<em>$1</em>')
        key.querySelector('.tr05-iqr').textContent = band
        const line = labels[i]+' '+number+(n ? t(' · '+n+'명',' · n='+n) : '')+(band ? t(' · 가운데 절반 ',' · Middle 50% ')+band : '')
        key.setAttribute('aria-pressed',String(i===solo))
        key.setAttribute('aria-label',line+t(' · 선 강조',' · Highlight line'))
        desc.push(line)
      })
      $('.tr05-range').textContent = hasRanges
        ? t('금액 아래는 집단 내 가운데 50% 범위', 'Small type shows the middle 50% within each group.')
        : mode==='net' && year===first ? t('1998년은 순자산 산출 불가','No net asset measure in 1998.')
        : own ? t('가구의 소유 여부 기준','Ownership by the household.')
        : real ? t('2024년 가격으로 환산','Adjusted to 2024 prices.') : t('조사 당시 명목 금액','At each year’s prices.')
      $('.tr05-top p').textContent = mode === 'pay' ?
        t('1998년 비슷한 월급을 받았던 사람들의 연도별 월급 변화다.', 'How monthly pay changed for people earning similar wages in 1998.') :
        own ? t('1998년 비슷한 월급을 받았던 사람 중 자가 가구에 속한 비율이다.', 'The share living in an owner-occupied home among people earning similar wages in 1998.') :
        t('1998년 비슷한 월급을 받았던 사람들의 가구 주요 순자산 변화다.', 'How household net assets changed for people earning similar wages in 1998.')
      $('.tr05-notes p').textContent = t('2024년 가구 주요 순자산 기준 집단 구분 · 연도별 유효 응답자의 ', 'Grouped by household net assets in 2024 · Valid responses each year · ')+
        (own ? t('가중 비율','Weighted shares') : t('가중중앙값','Weighted medians'))
      input.setAttribute('aria-valuetext', desc.filter(Boolean).join(' · '))
      if (document.activeElement !== input) $('.tr05-assist').textContent = desc.filter(Boolean).join(' · ')
    }

    // Retain exact annual observations. Only the reveal and cursor move between years.
    function size() {
      if (destroyed) return
      width = plot.clientWidth
      height = plot.clientHeight
      if (!width || !height) return
      ratio = Math.min(devicePixelRatio || 1, 3)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio,0,0,ratio,0,0)
      const small = width < 530
      geometry = { l:small?43:67, r:width-(small?18:26), top:15, bot:height-(small?46:55), small }
      input.style.left = (geometry.l-12)+'px'
      input.style.width = (geometry.r-geometry.l+24)+'px'
      draw()
    }
    function symbol(x,y,i,r,c) {
      ctx.beginPath()
      if (i===0) ctx.arc(x,y,r,0,Math.PI*2)
      if (i===1) ctx.rect(x-r*.9,y-r*.9,r*1.8,r*1.8)
      if (i===2) {
        ctx.moveTo(x,y-r*1.3)
        ctx.lineTo(x+r*1.3,y)
        ctx.lineTo(x,y+r*1.3)
        ctx.lineTo(x-r*1.3,y)
        ctx.closePath()
      }
      ctx.fillStyle=c
      ctx.fill()
    }
    function tick(v) {
      if (!v) return '0'
      if (mode==='own') return v+'%'
      if (en) return '₩'+v/100+'m'
      return mode==='pay' ? v+'만' : (v/10000)+'억'
    }
    function stroke(x1,y1,x2,y2,col,w=1) {
      ctx.beginPath()
      ctx.moveTo(x1,y1)
      ctx.lineTo(x2,y2)
      ctx.strokeStyle=col
      ctx.lineWidth=w
      ctx.stroke()
    }
    let head = year, reveal = 1, opacity = 1
    function draw() {
      if (!geometry || !width || !height) return
      const {l,r,top,bot,small}=geometry
      const X = y => l+(r-l)*(y-first)/(last-first)
      const Y = v => bot-(bot-top)*v/measures[mode][2]
      const cursor=X(head), split=X(year)
      ctx.clearRect(0,0,width,height)
      ctx.save()
      ctx.textAlign='right'
      ctx.textBaseline='middle'
      ctx.font = '500 '+(small?11:13)+'px Pretendard, sans-serif'
      for (let i=0;i<=4;i++) {
        const v=measures[mode][2]*i/4, y=Y(v)
        ctx.fillStyle='#bbc6c9'
        ctx.fillText(tick(v),l-10,y)
        stroke(l,y,r,y,i?'#c8dce224':'#c8dce255')
      }
      const stamps = width < 400 ? [1998,2006,2015,2024] : small ? [1998,2004,2011,2018,2024] : [1998,2003,2008,2013,2018,2024]
      ctx.textAlign='center'
      all.forEach(y => {
        const major=stamps.includes(y)
        stroke(X(y),bot,X(y),bot+(major?9:5),major?'#abbec4':'#708489')
        if (major) {
          ctx.fillStyle='#c5ced0'
          ctx.fillText(y,X(y),bot+(small?30:34))
        }
      })
      const beam=ctx.createLinearGradient(cursor-52,0,cursor+52,0)
      beam.addColorStop(0,'#f2c4a000')
      beam.addColorStop(.5,'#f2c4a00e')
      beam.addColorStop(1,'#f2c4a000')
      ctx.fillStyle=beam
      ctx.fillRect(l,top,r-l,bot-top)
      stroke(cursor,top-7,cursor,bot+8,'#ffebcdbb',1.1)
      symbol(cursor,bot+9,0,8,'#071019')
      symbol(cursor,bot+9,0,6,'#fff7e8')
      symbol(cursor,bot+9,0,2,'#15252d')
      const order = [0,1,2].sort((a,b) => Number(a===solo)-Number(b===solo))
      ctx.lineJoin='round'
      ctx.lineCap='round'
      order.forEach(i => {
        const k=groups[i]
        const p = new Path2D()
        let linked=false
        all.forEach(y=>{
          const v=value(y,k)
          if (v==null) { linked=false; return }
          if (linked) p.lineTo(X(y),Y(v))
          else p.moveTo(X(y),Y(v))
          linked=true
        })
        ctx.save()
        const dim=solo>=0 && i!==solo
        ctx.globalAlpha=opacity*(dim ? .17 : 1)
        ctx.strokeStyle=ink[i]
        ctx.lineWidth=small?1.8:2.45
        if (i===1) ctx.setLineDash(small?[4,3]:[7,5])
        ctx.save()
        ctx.globalAlpha*=.28
        ctx.stroke(p)
        ctx.restore()
        ctx.beginPath()
        ctx.rect(0,0,Math.min(l+(width-l)*reveal,split+1),height)
        ctx.clip()
        ctx.shadowBlur=dim||small?0:9
        ctx.shadowColor=ink[i]+'42'
        ctx.stroke(p)
        ctx.shadowBlur=0
        if (!dim) all.forEach(y=>{
          const v=value(y,k)
          if(v!=null) symbol(X(y),Y(v),i,small?1.75:2.35,ink[i])
        })
        ctx.restore()
      })
      if (reveal > .98) {
        order.forEach((i,j)=>{
          const v=value(year,groups[i])
          if (v==null || (solo>=0 && i!==solo)) return
          const y=Y(v)
          const tied=solo===-1 && order.slice(j+1).some(idx=>value(year,groups[idx])===v)
          const radius=(small?4:5)+(tied?5:0)
          symbol(split,y,i,radius+1.9,'#071017')
          symbol(split,y,i,radius,ink[i])
        })
      }
      ctx.restore()
    }
    function animate(kind) {
      cancelAnimationFrame(frame)
      const t0 = performance.now(), begin=head
      const duration = motion.matches ? 0 : kind==='open' ? 830 : kind==='mode' ? 390 : document.body.classList.contains('continuous') ? 1100 : 110
      const paint = now => {
        if (destroyed) return
        const u=duration?Math.min(1,(now-t0)/duration):1
        const ease=1-Math.pow(1-u,3)
        reveal = kind === 'open' ? ease : 1
        opacity = kind === 'mode' ? .2+.8*ease : 1
        head=begin+(year-begin)*ease
        draw()
        if (u<1) frame=requestAnimationFrame(paint)
      }
      paint(t0)
    }
    function select(y, byReader = true) {
      if (byReader) picked = true
      const to=Math.max(first,Math.min(last,y))
      if (year===to) return
      touched=true
      year=to
      update()
      animate('year')
    }
    input.addEventListener('input',e=>select(Number(input.value),e.isTrusted))
    section.addEventListener('keydown',e=>{
      if(e.target===input && ['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','PageUp','PageDown','End','Home'].includes(e.key)) e.stopPropagation()
    })
    section.addEventListener('click',e=>{
      const button=e.target.closest('button')
      if (!button) return
      touched=true
      const d=button.dataset
      if ('delta' in d) return select(year+Number(d.delta))
      if ('line' in d) solo=solo===Number(d.line)?-1:Number(d.line)
      if ('metric' in d) mode=d.metric
      if (button===prices) real=!real
      update()
      animate('mode')
    })
    update()
    size()
    const observer = new ResizeObserver(size)
    observer.observe(plot)
    const revealOnView = new IntersectionObserver(rows=>{
      if (!destroyed && rows.some(r=>r.isIntersecting)) {
        revealOnView.disconnect()
        if (!touched) animate('open')
      }
    })
    revealOnView.observe(section)
    document.fonts.ready.then(()=>{if(!destroyed) draw()})
    return () => {
      sessions.set(host, {year, mode, real, solo, picked})
      destroyed=true
      cancelAnimationFrame(frame)
      observer.disconnect()
      revealOnView.disconnect()
      section.remove()
    }
  }
})()
