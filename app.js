const LANG_KEY = 'deck:lang';
const THEME_KEY = 'deck:theme';
let currentLang = localStorage.getItem(LANG_KEY) || 'pt';
let currentTheme = localStorage.getItem(THEME_KEY) || 'light';
let userMatch = null;
let discoveryAnswers = {};

// Discovery Data structure mapping options to specific MBA points
const questions = [
  {
    id: 'q1', title: 'q1_title', sub: 'q1_sub',
    options: [
      { id: 'o1', lbl: 'A', text: 'q1_o1', scores: { applied: 3, da: 1, ds: 0 } },
      { id: 'o2', lbl: 'B', text: 'q1_o2', scores: { applied: 0, da: 3, ds: 1 } },
      { id: 'o3', lbl: 'C', text: 'q1_o3', scores: { applied: 0, da: 1, ds: 3 } },
      { id: 'o4', lbl: 'D', text: 'q1_o4', scores: { applied: 1, da: 1, ds: 1 } },
      { id: 'o5', lbl: 'E', text: 'q1_o5', scores: { applied: 1, da: 2, ds: 1 } }
    ]
  },
  {
    id: 'q2', title: 'q2_title', sub: 'q2_sub',
    options: [
      { id: 'o1', lbl: 'A', text: 'q2_o1', scores: { applied: 1, da: 1, ds: 1 } },
      { id: 'o2', lbl: 'B', text: 'q2_o2', scores: { applied: 1, da: 1, ds: 1 } },
      { id: 'o3', lbl: 'C', text: 'q2_o3', scores: { applied: 3, da: 1, ds: 0 } },
      { id: 'o4', lbl: 'D', text: 'q2_o4', scores: { applied: 0, da: 2, ds: 2 } },
      { id: 'o5', lbl: 'E', text: 'q2_o5', scores: { applied: 1, da: 1, ds: 1 } }
    ]
  },
  {
    id: 'q3', title: 'q3_title', sub: 'q3_sub',
    options: [
      { id: 'o1', lbl: 'A', text: 'q3_o1', scores: { applied: 3, da: 1, ds: 0 } },
      { id: 'o2', lbl: 'B', text: 'q3_o2', scores: { applied: 2, da: 2, ds: 0 } },
      { id: 'o3', lbl: 'C', text: 'q3_o3', scores: { applied: 0, da: 3, ds: 1 } },
      { id: 'o4', lbl: 'D', text: 'q3_o4', scores: { applied: 0, da: 1, ds: 3 } },
      { id: 'o5', lbl: 'E', text: 'q3_o5', scores: { applied: 0, da: 0, ds: 4 } }
    ]
  },
  {
    id: 'q4', title: 'q4_title', sub: 'q4_sub',
    options: [
      { id: 'o1', lbl: 'A', text: 'q4_o1', scores: { applied: 1, da: 3, ds: 0 } },
      { id: 'o2', lbl: 'B', text: 'q4_o2', scores: { applied: 3, da: 0, ds: 0 } },
      { id: 'o3', lbl: 'C', text: 'q4_o3', scores: { applied: 0, da: 3, ds: 0 } },
      { id: 'o4', lbl: 'D', text: 'q4_o4', scores: { applied: 0, da: 1, ds: 3 } },
      { id: 'o5', lbl: 'E', text: 'q4_o5', scores: { applied: 3, da: 1, ds: 1 } },
      { id: 'o6', lbl: 'F', text: 'q4_o6', scores: { applied: 1, da: 1, ds: 1 } }
    ]
  },
  {
    id: 'q5', title: 'q5_title', sub: 'q5_sub',
    options: [
      { id: 'o1', lbl: 'A', text: 'q5_o1', scores: { applied: 5, da: 0, ds: 0 } },
      { id: 'o2', lbl: 'B', text: 'q5_o2', scores: { applied: 0, da: 4, ds: 1 } },
      { id: 'o3', lbl: 'C', text: 'q5_o3', scores: { applied: 0, da: 0, ds: 5 } }
    ]
  }
];

// Helper to get string
function t(key) {
  if (!window.I18N || !window.I18N[currentLang]) return key;
  return window.I18N[currentLang][key] || key;
}

// Update DOM strings
function updateI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.documentElement.lang = currentLang;
}

// Generate Questions HTML
function renderQuestions() {
  const stage = document.getElementById('stage');
  let html = '';
  questions.forEach((q, i) => {
    html += `
      <section class="slide bg-white qslide" data-label="Q${i+1}">
        <div class="qhead">
          <div class="qnum"><span data-i18n="q_label">Pergunta</span> ${i+1} <span data-i18n="q_of">de</span> 5</div>
          <div class="qdots">
            ${[0,1,2,3,4].map(d => `<div class="d ${d <= i ? 'on' : ''}"></div>`).join('')}
          </div>
        </div>
        <h2 data-i18n="${q.title}"></h2>
        <div class="qsub" data-i18n="${q.sub}"></div>
        <div class="qopts">
          ${q.options.map(o => `
            <button class="qopt" onclick="selectAnswer(${i}, '${o.id}', this)">
              <div class="ltr">${o.lbl}</div>
              <div class="ltxt" data-i18n="${o.text}"></div>
            </button>
          `).join('')}
        </div>
      </section>
    `;
  });
  
  // Create a temporary container to hold the parsed slides, then insert them
  const temp = document.createElement('div');
  temp.innerHTML = html;
  Array.from(temp.children).forEach(child => {
    stage.appendChild(child);
  });
}

window.selectAnswer = function(qIndex, optId, btnEl) {
  const qOpts = btnEl.closest('.qopts').querySelectorAll('.qopt');
  qOpts.forEach(el => el.classList.remove('selected'));
  btnEl.classList.add('selected');
  
  discoveryAnswers[qIndex] = optId;
  
  setTimeout(() => {
    const stage = document.getElementById('stage');
    
    if (qIndex === questions.length - 1) {
      calculateMatch();
    } else {
      stage.next();
    }
  }, 400);
};

function calculateMatch() {
  let scores = { applied: 0, da: 0, ds: 0 };
  
  questions.forEach((q, i) => {
    const ansId = discoveryAnswers[i];
    if (ansId) {
      const opt = q.options.find(o => o.id === ansId);
      if (opt) {
        scores.applied += opt.scores.applied;
        scores.da += opt.scores.da;
        scores.ds += opt.scores.ds;
      }
    }
  });

  let maxScore = -1;
  let winner = 'applied';
  for (const [mba, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      winner = mba;
    }
  }

  showMatch(winner);
}

function showMatch(mba) {
  userMatch = mba;
  
  const stage = document.getElementById('stage');
  
  // Remove previously generated slides after Q5 if any
  const oldDynamic = stage.querySelectorAll('.dynamic-slide');
  oldDynamic.forEach(el => el.remove());

  // Generate Match Slide
  let matchHtml = `
    <section class="slide bg-beige match dynamic-slide" data-label="Match Reveal">
      <div class="kicker" data-i18n="match_kicker">O seu match</div>
      <h2 data-i18n="match_title">Com base no seu perfil:</h2>
      <div class="match-grid">
  `;

  const mbas = ['applied', 'da', 'ds'];
  mbas.forEach(m => {
    const isWinner = m === mba;
    const pct = isWinner ? 98 : (m === 'da' && mba === 'applied' ? 64 : 45); // Fake percentages for visual effect
    
    matchHtml += `
      <div class="match-card ${isWinner ? 'winner' : ''}">
        <div class="pct-ring">
          <div class="pct">${pct}%</div>
          <div class="pct-lbl" data-i18n="match">de match</div>
        </div>
        <h3 data-i18n="${m}_title"></h3>
        <div class="tagline" data-i18n="${m}_line"></div>
        <div class="why">
          <div class="why-title" data-i18n="match_why">Por que este é o seu match</div>
          <ul>
            ${t(m + '_why').map(w => `<li>${w}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  });

  matchHtml += `
      </div>
      <div class="actions">
        <button class="btn accent" onclick="document.getElementById('stage').next()" data-i18n="match_cta">Ver o currículo →</button>
      </div>
    </section>
  `;

  // Generate Curriculum Slide
  const sList = t(mba + '_sprints');
  matchHtml += `
    <section class="slide bg-white curriculum dynamic-slide" data-label="Curriculum">
      <div class="kicker" data-i18n="curr_kicker">Currículo</div>
      <h2 data-i18n="curr_title">O que você vai construir — sprint por sprint.</h2>
      <div class="meta">
        <div class="m"><strong data-i18n="${mba}_hours"></strong> horas</div>
        <div class="m"><strong data-i18n="${mba}_duration"></strong></div>
        <div class="m"><strong data-i18n="${mba}_projects"></strong> projetos</div>
        <div class="m"><strong data-i18n="${mba}_pace"></strong></div>
      </div>
      <div class="sprint-grid">
        ${sList.map((s, i) => `
          <div class="sprint ${i === sList.length - 1 ? 'final' : ''}">
            <div class="n">SPRINT ${i+1}</div>
            <div class="t">${s}</div>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  // Generate Career/Salary Slide
  matchHtml += `
    <section class="slide bg-white ladder dynamic-slide" data-label="Career">
      <div class="kicker" data-i18n="salary_kicker">Onde você está → onde você pode estar</div>
      <h2 data-i18n="salary_title">A escada de carreira depois do MBA.</h2>
      <div class="ladder-track">
        <div class="ladder-step now">
          <div class="step-lbl" data-i18n="salary_now">Hoje</div>
          <div class="step-val">?</div>
          <div class="step-sub" data-i18n="salary_month">/mês</div>
        </div>
        <div class="ladder-step jr">
          <div class="step-lbl" data-i18n="salary_jr">Júnior</div>
          <div class="step-val" data-i18n="${mba}_jr"></div>
          <div class="step-sub" data-i18n="salary_month">/mês</div>
        </div>
        <div class="ladder-step pl">
          <div class="step-lbl" data-i18n="salary_pl">Pleno</div>
          <div class="step-val" data-i18n="${mba}_pl"></div>
          <div class="step-sub" data-i18n="salary_month">/mês</div>
        </div>
        <div class="ladder-step sr">
          <div class="step-lbl" data-i18n="salary_sr">Sênior</div>
          <div class="step-val" data-i18n="${mba}_sr"></div>
          <div class="step-sub" data-i18n="salary_month">/mês</div>
        </div>
      </div>
    </section>
  `;

  // Generate ROI Calculator
  matchHtml += `
    <section class="slide bg-beige roi dynamic-slide" data-label="ROI">
      <div class="kicker" data-i18n="roi_kicker">Calculadora de ROI</div>
      <h2 data-i18n="roi_title">Em quantos meses o MBA se paga?</h2>
      <div class="roi-grid">
        <div class="roi-inputs">
          <div class="roi-field">
            <label data-i18n="roi_your">Seu salário atual (R$/mês)</label>
            <div class="input-wrap">
              <span class="prefix">R$</span>
              <input type="number" id="roi-current" value="8000" oninput="recalcRoi()">
            </div>
          </div>
          <div class="roi-field">
            <label data-i18n="roi_target">Salário alvo após MBA</label>
            <div class="input-wrap">
              <span class="prefix">R$</span>
              <input type="number" id="roi-target" value="12000" oninput="recalcRoi()">
            </div>
          </div>
          <div class="roi-field">
            <label data-i18n="roi_invest">Investimento MBA</label>
            <div class="input-wrap">
              <span class="prefix">R$</span>
              <input type="number" id="roi-invest" value="15000" oninput="recalcRoi()">
            </div>
          </div>
        </div>
        <div class="roi-output">
          <div class="plbl" data-i18n="roi_payback">Payback estimado</div>
          <div>
            <span class="payback" id="roi-res">3.7</span>
            <span class="pmonths" data-i18n="roi_months">meses</span>
          </div>
          <div class="diff">
            <div class="d-lbl">Aumento mensal</div>
            <div class="d-val" id="roi-diff">R$ 4.000</div>
          </div>
        </div>
      </div>
      <div class="roi-note" data-i18n="roi_note">Baseado em diferencial salarial médio. Fonte: Robert Half 2026 · PwC AI Jobs Barometer 2025.</div>
    </section>
  `;

  // Compare Table
  matchHtml += `
    <section class="slide bg-white comp dynamic-slide" data-label="Comparison">
      <div class="kicker" data-i18n="comp_kicker">Comparativo</div>
      <h2 data-i18n="comp_title">Como a gente se compara com FGV, FIAP e USP.</h2>
      <div class="comp-table">
        <div class="h"></div>
        <div class="h tt" data-i18n="${mba}_title"></div>
        <div class="h">FGV</div>
        <div class="h">FIAP</div>
        <div class="h">USP (Esalq)</div>

        <div class="label" data-i18n="comp_hours">Horas</div>
        <div class="tt-col" data-i18n="${mba}_hours"></div>
        <div>~432h</div>
        <div>~360h</div>
        <div>~360h</div>

        <div class="label" data-i18n="comp_projects">Projetos reais</div>
        <div class="tt-col" data-i18n="${mba}_projects"></div>
        <div>1 (TCC)</div>
        <div>1 a 2</div>
        <div>1 (TCC)</div>

        <div class="label" data-i18n="comp_guarantee">Garantia de emprego</div>
        <div class="tt-col yes" data-i18n="comp_yes">Sim</div>
        <div class="no" data-i18n="comp_no">Não</div>
        <div class="no" data-i18n="comp_no">Não</div>
        <div class="no" data-i18n="comp_no">Não</div>

        <div class="label" data-i18n="comp_certs">Certificações internacionais</div>
        <div class="tt-col yes" data-i18n="comp_yes">Sim</div>
        <div class="no" data-i18n="comp_no">Não</div>
        <div class="no" data-i18n="comp_no">Não</div>
        <div class="no" data-i18n="comp_no">Não</div>

        <div class="label" data-i18n="comp_tuition">Investimento</div>
        <div class="tt-col">R$ 13k – 18k</div>
        <div>R$ 30k+</div>
        <div>R$ 22k+</div>
        <div>R$ 15k+</div>
      </div>
    </section>
  `;

  // Credentials
  matchHtml += `
    <section class="slide bg-white credentials dynamic-slide" data-label="Credentials">
      <div class="slide-pad center">
        <div class="kicker" data-i18n="cred_kicker">Credenciais</div>
        <h2 data-i18n="cred_title">Três selos que recrutadores reconhecem.</h2>
        <div class="cred-grid">
          <div class="cred-card">
            <div class="seal red">MEC</div>
            <h3 data-i18n="cred_mec">Diploma MEC · Faculdade Sirius nota 5</h3>
            <p>Seu diploma tem validade em todo o território nacional, emitido pela Faculdade Sirius, que possui nota máxima no MEC.</p>
          </div>
          <div class="cred-card">
            <div class="seal blue">AWS</div>
            <h3 data-i18n="cred_aws">Certificação AWS Academy</h3>
            <p>Trilha integrada para as certificações Cloud Practitioner e Machine Learning da Amazon.</p>
            <div class="logo-slot">AWS Academy</div>
          </div>
          <div class="cred-card">
            <div class="seal green">ASU</div>
            <h3 data-i18n="cred_asu">Certificado Arizona State University</h3>
            <p>Selo da universidade #1 em inovação nos EUA segundo o US News & World Report.</p>
            <div class="logo-slot">ASU</div>
          </div>
        </div>
      </div>
    </section>
  `;

  // Guarantee
  matchHtml += `
    <section class="slide bg-white guarantee dynamic-slide" data-label="Guarantee">
      <div class="seal-big">
        <div class="big-n">100%</div>
        <div class="big-l">Cashback</div>
      </div>
      <div class="kicker" data-i18n="guar_kicker">Zero risco financeiro</div>
      <h1 data-i18n="guar_title">Se você não conseguir emprego em 6 meses, a gente devolve 100%.</h1>
      <p class="lead" data-i18n="guar_sub">Nenhum outro MBA no Brasil oferece isso. Está no contrato.</p>
    </section>
  `;

  // Pricing
  matchHtml += `
    <section class="slide bg-beige pricing dynamic-slide" data-label="Pricing">
      <div class="kicker" data-i18n="price_kicker">Investimento</div>
      <h2 data-i18n="price_title">Três formas de começar.</h2>
      
      <div class="price-locked" id="price-locked">
        <div class="lock-icon">🔒</div>
        <div class="lock-txt" data-i18n="price_hidden">Valores liberados pela consultora</div>
        <button class="btn primary" onclick="document.getElementById('price-locked').style.display='none'; document.getElementById('price-grid').style.display='grid';" data-i18n="price_reveal">Revelar investimento</button>
      </div>

      <div class="price-grid" id="price-grid" style="display:none;">
        <div class="price-card">
          <div class="plan" data-i18n="price_20x">Parcelado 20x</div>
          <div class="pval"><span class="x">20x</span> 899<span class="pm">,00</span></div>
          <div class="ptot">Total: R$ 17.980,00</div>
          <div class="perks">
            <div class="perk">Boleto ou Pix</div>
            <div class="perk">Sem comprometer limite</div>
          </div>
        </div>
        <div class="price-card best" data-badge="Melhor valor">
          <div class="plan" data-i18n="price_vista">À vista</div>
          <div class="pval"><span class="x">R$</span> 13.900<span class="pm">,00</span></div>
          <div class="ptot">Economia de R$ 4.080,00</div>
          <div class="perks">
            <div class="perk">22% de desconto</div>
            <div class="perk">Pix ou Transferência</div>
          </div>
        </div>
        <div class="price-card">
          <div class="plan" data-i18n="price_12x">Cartão 12x</div>
          <div class="pval"><span class="x">12x</span> 1.250<span class="pm">,00</span></div>
          <div class="ptot">Total: R$ 15.000,00</div>
          <div class="perks">
            <div class="perk">Cartão de crédito</div>
            <div class="perk">Até 2 cartões</div>
          </div>
        </div>
      </div>
      <div class="reveal-row">
        <button class="btn ghost" onclick="document.getElementById('price-locked').style.display='flex'; document.getElementById('price-grid').style.display='none';" data-i18n="price_hide">Ocultar investimento</button>
      </div>
    </section>
  `;

  // Closing
  const month = new Date().toLocaleString(currentLang === 'pt' ? 'pt-BR' : 'en-US', { month: 'long' });
  const capMonth = month.charAt(0).toUpperCase() + month.slice(1);
  const closeTitle = t('close_title').replace('{month}', capMonth);
  
  matchHtml += `
    <section class="slide bg-dark closing dynamic-slide" data-label="Closing">
      <div class="kicker" data-i18n="close_kicker">Próximo passo</div>
      <h1>${closeTitle}</h1>
      <p class="lead" data-i18n="close_sub">A gente pode fazer a matrícula financeira hoje e a pedagógica essa semana.</p>
      <div class="ctas">
        <button class="btn accent" data-i18n="close_yes">Garantir minha vaga</button>
        <button class="btn ghost" data-i18n="close_think">Preciso de mais tempo</button>
      </div>
    </section>
  `;

  const temp = document.createElement('div');
  temp.innerHTML = matchHtml;
  Array.from(temp.children).forEach(child => {
    stage.appendChild(child);
  });

  updateI18n();
  setTimeout(() => stage.next(), 50);
}

window.recalcRoi = function() {
  const curr = parseFloat(document.getElementById('roi-current').value) || 0;
  const tgt = parseFloat(document.getElementById('roi-target').value) || 0;
  const inv = parseFloat(document.getElementById('roi-invest').value) || 0;
  
  const diff = tgt - curr;
  if (diff > 0) {
    const months = (inv / diff).toFixed(1);
    document.getElementById('roi-res').textContent = months;
    document.getElementById('roi-diff').textContent = 'R$ ' + diff.toLocaleString('pt-BR');
  } else {
    document.getElementById('roi-res').textContent = '—';
    document.getElementById('roi-diff').textContent = 'R$ 0';
  }
};

// UI Toggles
document.getElementById('lang-seg').addEventListener('click', e => {
  if (e.target.tagName === 'BUTTON') {
    document.getElementById('lang-seg').querySelectorAll('button').forEach(b => b.classList.remove('on'));
    e.target.classList.add('on');
    currentLang = e.target.getAttribute('data-val');
    localStorage.setItem(LANG_KEY, currentLang);
    updateI18n();
    if (userMatch) {
      // Re-render match slides with new language strings
      const stage = document.getElementById('stage');
      const currentIndex = stage.index;
      showMatch(userMatch);
      stage.goTo(currentIndex);
    }
  }
});

document.getElementById('theme-seg').addEventListener('click', e => {
  if (e.target.tagName === 'BUTTON') {
    document.getElementById('theme-seg').querySelectorAll('button').forEach(b => b.classList.remove('on'));
    e.target.classList.add('on');
    currentTheme = e.target.getAttribute('data-val');
    localStorage.setItem(THEME_KEY, currentTheme);
    applyTheme();
  }
});

document.getElementById('override-seg').addEventListener('click', e => {
  if (e.target.tagName === 'BUTTON') {
    document.getElementById('override-seg').querySelectorAll('button').forEach(b => b.classList.remove('on'));
    e.target.classList.add('on');
    const mba = e.target.getAttribute('data-val');
    showMatch(mba);
  }
});

document.getElementById('btn-reset-discovery').addEventListener('click', () => {
  discoveryAnswers = {};
  document.querySelectorAll('.qopt').forEach(el => el.classList.remove('selected'));
  const stage = document.getElementById('stage');
  const oldDynamic = stage.querySelectorAll('.dynamic-slide');
  oldDynamic.forEach(el => el.remove());
  userMatch = null;
  stage.goTo(4); // Back to Q1
});

function applyTheme() {
  if (currentTheme === 'dark') {
    document.body.classList.add('dark');
  } else {
    document.body.classList.remove('dark');
  }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderQuestions();
  updateI18n();
  applyTheme();
  
  // Set initial segments
  document.getElementById('lang-seg').querySelectorAll('button').forEach(b => {
    if (b.getAttribute('data-val') === currentLang) b.classList.add('on');
    else b.classList.remove('on');
  });
  document.getElementById('theme-seg').querySelectorAll('button').forEach(b => {
    if (b.getAttribute('data-val') === currentTheme) b.classList.add('on');
    else b.classList.remove('on');
  });
});
