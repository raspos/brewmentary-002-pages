(() => {
  // 국가데이터처 「2024년 소득이동통계 결과」 12쪽, 전년도 3분위 행.
  // Use the published upward total. Adding the rounded 4th and 5th cells gives 17.6.
  const flows = [
    { key: 'up', share: 17.5, ko: '4·5분위로', en: 'Upper 40%' },
    { key: 'same', share: 57.6, ko: '3분위 유지', en: 'Middle 20%' },
    { key: 'down', share: 24.9, ko: '1·2분위로', en: 'Lower 40%' }
  ]
  let instance = 0

  function ribbons() {
    const prefix = 'm19-' + (++instance) + '-'
    // Both nodes and each cross section share the same 240-unit scale.
    let start = 180
    const bands = flows.map(({ key, share }, i) => {
      const id = prefix + key
      const h = share * 2.4
      const a = start, b = i * 200 + 100 - h / 2
      start += h
      const line = y => `M0 ${a+y} C285 ${a+y} 315 ${b+y} 600 ${b+y}`
      const shape = line(0) + ` L600 ${b+h} C315 ${b+h} 285 ${a+h} 0 ${a+h} Z`
      return `<g class="m19-${key}">
        <defs>
          <linearGradient id="${id}">
            <stop stop-color="#d7dedc" stop-opacity=".22"/>
            <stop offset=".48" stop-color="currentColor" stop-opacity=".38"/>
            <stop offset="1" stop-color="currentColor" stop-opacity=".78"/>
          </linearGradient>
        </defs>
        <path d="${shape}" fill="url(#${id})"/>
        <g fill="none" stroke="currentColor">
          <path d="${line(0)} ${line(h)}" opacity=".65" vector-effect="non-scaling-stroke"/>
          <path d="${line(h / 2)}" pathLength="1" class="m19-current" vector-effect="non-scaling-stroke"/>
        </g>
        <path d="M600 ${b}v${h}" stroke="currentColor" stroke-width="5" vector-effect="non-scaling-stroke"/>
      </g>`
    })
    return `<svg aria-hidden="true" viewBox="0 0 600 600" preserveAspectRatio="none">
      ${bands.join('')}
      <path d="M0 180v240" stroke="#eee8dc" stroke-width="5" vector-effect="non-scaling-stroke"/>
    </svg>`
  }

  window.buildMobility19 = (host, en) => {
    const t = (ko, english) => en ? english : ko
    const description = t(
      '2023년 개인소득 3분위였던 사람 중 2024년에 4·5분위로 오른 사람은 17.5%, 3분위에 남은 사람은 57.6%, 1·2분위로 내려간 사람은 24.9%였다.',
      'Of those in the middle fifth of individual incomes in 2023, 17.5% moved up, 57.6% stayed in the middle fifth and 24.9% moved down in 2024.'
    )
    host.innerHTML = `<div class="plate mob19" lang="${t('ko','en')}">
      <article>
        <div class="slug">2023 — 2024　 /　 ${t('개인소득','INDIVIDUAL INCOME')}</div>
        <h2>${t('소득 3분위의 1년','The middle fifth, a year on')}</h2>
        <p class="lead">${t(
          '두 해 모두 근로소득이나 사업소득을 신고한 15세 이상을 세전 소득에 따라 20%씩 다섯 집단으로 나눴다.',
          'People aged 15 and over who reported wages or business income in both years were divided into five equal groups by pre-tax income.'
        )}</p>
        <p class="aside">${t(
          '개인의 소득 순위만으로는 가구가 중산층에서 벗어났는지 알 수 없다.',
          'Individual rankings alone cannot tell us whether a household left the middle class.'
        )}</p>
      </article>
      <div class="m19-map" role="img" aria-label="${description}">
        <span class="m19-from">2023</span><span class="m19-to">2024</span>
        <div class="m19-origin"><b>${t('3분위','3rd quintile')}</b><span>${t('가운데 20%','Middle 20%')}</span></div>
        ${ribbons()}
        <div class="m19-ends">${flows.map(f => `
          <div class="m19-${f.key}"><span>${t(f.ko,f.en)}</span><b>${f.share}<small>%</small></b></div>
        `).join('')}</div>
      </div>
      <div class="footnote">
        <span>${t('국가데이터처 · 2024년 소득이동통계 결과 12쪽 · 개인 세전 명목소득','2024 Income Mobility Statistics, p. 12 · Nominal pre-tax individual income')}</span>
        <a target="_blank" rel="noopener" href="context12.html${en?'?lang=en':''}#mobility">${t('원표와 해설 ↗','Data & notes ↗')}</a>
      </div>
    </div>`
  }
})()
