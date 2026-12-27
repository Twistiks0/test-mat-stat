const main = document.querySelector('main')
const dialog = document.querySelector('dialog')
const groups = [exam.slice(0,3), theory.slice(0,10), exam.slice(3,6), [theory[10], ...exam.slice(6)]]
const names = ['Экзаменационный билет','Теория матстата','Практика по ИДЗ','Значимость корреляции']
// В сохранениях первые 8 уроков теории идут перед практикой.
const lessons = [...groups[0], ...theory.slice(0,8), ...groups[2], ...theory.slice(8,10), ...groups[3]]
const all = lessons.flatMap(l => l.questions)
const data = JSON.parse(localStorage.matstat || 'null') || {done:[], errors:[], xp:0, days:{}}
const day = (offset=0) => {
  const d = new Date()
  d.setDate(d.getDate()+offset)
  return d.toDateString()
}
const icons = {
 talk:'<path fill="#11b7ac" d="M2 14a14 12 0 1 1 8 11l-7 5 2-9Z"/><path stroke="white" stroke-width="3.5" stroke-linecap="round" d="M10 14h.1m6 0h.1m6 0h.1"/>',
 fire:'<path fill="#ff8625" d="M15 1C16 9 2 10 5 22a12 12 0 0 0 23-5c0-4-2-8-5-10 0 3-1 5-3 6 1-6-2-10-5-12"/><path fill="#ffcf34" d="M17 15c-1 4-7 5-6 10a6 6 0 0 0 11-2c0-3-3-5-5-8"/>',
 bolt:'<path fill="#ffbf00" d="M15 2h11L19 13h8L10 31l3-13H5Z" stroke="#ffbf00" stroke-width="2" stroke-linejoin="round"/>',
 home:'<rect x="5" y="13" width="22" height="17" rx="3" fill="#ffbf43"/><path fill="#ff674e" d="M1 14 14 3q2-2 4 0l13 11q2 4-3 4H4q-5 0-3-4"/><path fill="#aa623e" d="M12 30v-6a4 4 0 0 1 8 0v6"/>',
 gym:'<g transform="rotate(-35 16 16)" fill="#9458ed"><rect x="1" y="13" width="30" height="6" rx="3"/><rect x="5" y="6" width="6" height="20" rx="3"/><rect x="21" y="6" width="6" height="20" rx="3"/><path stroke="#bc90ff" stroke-width="3" d="M11 14h10M7 9v8m16-8v8"/></g>',
 book:'<path fill="#229cde" d="M2 5h28v23H2z"/><path fill="#69d9ff" d="M3 3q8-1 13 3 5-4 13-3v21q-8-1-13 3-5-4-13-3Z"/><path stroke="white" stroke-width="2" d="M16 6v21M6 9l7 1m-7 4 7 1m6-5 7-1m-7 6 7-1"/>',
 cup:'<path fill="none" stroke="#ed9415" stroke-width="4" d="M9 7H2q0 11 11 11M23 7h7q0 11-11 11M16 16v11M10 29h12"/><path fill="#ffc514" d="M6 3H26Q26 22 16 22T6 3"/><path fill="#fff49c" d="M16 6l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4Z"/>',
 target:'<circle cx="15" cy="17" r="14" fill="#ff5267"/><circle cx="15" cy="17" r="9" stroke="white" stroke-width="4" fill="none"/><path stroke="#405680" stroke-width="2" d="M15 17 28 4"/><path fill="#25bbef" d="M22 10V5l6-5v4h4l-5 6Z"/>',
 star:'<path fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="3" d="m16 3 4 8 9 1-7 7 2 9-8-4-8 4 2-9-7-7 9-1Z"/>',
 chart:'<path stroke="currentColor" stroke-linecap="round" stroke-width="6" d="M6 26v-7m10 7V6m10 20V13"/>',
 bulb:'<path fill="currentColor" d="M11 23C11 19 5 19 5 12a11 11 0 1 1 22 0c0 7-6 7-6 11ZM11 26h10q0 5-5 5t-5-5"/>',
 check:'<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="5" d="m4 16 8 8L28 8"/>',
 list:'<path stroke="currentColor" stroke-linecap="round" stroke-width="3" d="M4 7h1m6 0h17M4 16h1m6 0h17M4 25h1m6 0h17"/>'
}
const icon = k => '<svg aria-hidden="true" viewBox="0 0 32 32">'+icons[k]+'</svg>'
const fox = '<img src="mascot.svg" alt="Лисёнок">'
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const bar = (n,total) => '<div class="bar"><i style="width:'+Math.min(100,n*100/total)+'%"></i></div>'
const shuffle = list => {
  const a = [...list]
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
let page=0, savedScroll=0
function menu(){
  dialog.innerHTML = '<button class="close" onclick="dialog.close()" aria-label="Закрыть">×</button><h2>Все уроки</h2>'+groups.map((g,i)=>'<h3>'+names[i]+'</h3>'+g.map(l=>'<button class="row" onclick="start('+lessons.indexOf(l)+')">'+l.title+' ›</button>').join('')).join('')
  dialog.showModal()
}
function path(g,i){
  const next=groups.flat().find(l=>!data.done.includes(lessons.indexOf(l)))
  return `<section class="unit u${i}">
    <button class="banner" onclick="menu()"><span><small>Раздел ${i+1} из ${groups.length}</small>${names[i]}</span>${icon('list')}</button>
    <div class="track">${g.map((l,j)=>{
      const id=lessons.indexOf(l), done=data.done.includes(id), active=l===next
      return `<div class="step" style="--dx:${[0,-1,-1.45,-1,0,1,1.45,1][j%8]}">
        <button class="node ${active?'active':done?'done':''}" onclick="start(${id})">${active?'<b>Начать</b>':''}${icon(done?'check':['star','chart','bulb'][j%3])}<span>${l.title}</span></button></div>`
    }).join('')}
    <button class="node final" onclick="mix(${i})">${icon('cup')}<span>Итоговый раунд</span></button>
    ${fox}
    <svg class="scenery" aria-hidden="true" viewBox="0 0 360 480">
      <path fill="#e1f6ff" d="M13 85q0-12 13-12a17 17 0 0 1 33 1q14-2 14 11Z M277 364q0-12 14-12a19 19 0 0 1 37-3q17-1 17 15Z"/>
      <g fill="#c6ed92"><path id="grass${i}" d="M34 166q-15-16 1-7 2-19 6-1 17-11 4 8Z"/><use href="#grass${i}" x="257" y="-62"/><use href="#grass${i}" x="-15" y="255"/></g>
      <path fill="#ffda54" d="m274 136 4 9 7 3-7 3-4 9-3-9-7-3 7-3ZM317 178l3 7 6 3-6 2-3 8-3-8-6-2 6-3Z"/>
    </svg></div></section>`
}
function home(p=page){
  page=p
  let streak=0
  const gap=data.days[day()]?0:1
  while(data.days[day(-gap-streak)]) streak++
  const xp=data.days[day()]||0
  const goal=`<article><h2>Цель на день</h2><div class="goal">${icon('target')}<div>${xp} / 30 XP${bar(xp,30)}</div></div></article>`
  main.innerHTML=`<header><div><strong><em>Σ</em>Матстат</strong>
    <nav>${['Уроки','Игры','Конспект','Прогресс','Объясни'].map((t,i)=>`<button class="${p===i?'on':''}" onclick="home(${i})">${icon(['home','gym','book','cup','talk'][i])}${t}</button>`).join('')}</nav>
    <button class="stats" onclick="home(3)">${icon('fire')}${streak} ${icon('bolt')}${data.xp} XP</button></div></header>
    <div class="layout"><div>${[()=>`<button class="row game" onclick="home(5)">${icon('bulb')} С нуля · коротко и с тестами ›</button>`+groups.map(path).join(''),games,notes,()=>`<h1>Прогресс</h1>${goal}<article><h2>Пройдено уроков · ${data.done.length} из ${lessons.length}</h2>${bar(data.done.length,lessons.length)}<p>Дней подряд · ${streak}</p>Всего опыта · ${data.xp} XP</article>${practice()}`,talkPlan,guide][p]()}</div>
    ${p!==3?`<aside>${goal}${practice()}<article><h2>Прогресс курса</h2><p>${data.done.length} из ${lessons.length} уроков</p>${bar(data.done.length,lessons.length)}</article></aside>`:''}</div>`
  scrollTo(0,0)
}
function guide(){
  return `<h1>Матстат с нуля</h1>
    <p>Если времени мало, пройди первые 6 тем. Это основы и весь билет. Читай по одной карточке и сразу решай тест. Если застрянешь, нажми на книгу в тесте.</p>
    ${quickNotes.map(([l,idea,example],i)=>{
      const id=lessons.indexOf(l)
      return `<article class="guide"><small>${i+1} / ${quickNotes.length} · ${i<3?'Основы':i<6?'Билет':i<13?'Теория':i<16?'Практика':'Презентация'}${data.done.includes(id)?' · Пройдено':''}</small>
        <h2>${l.title}</h2><p>${idea}</p><p>${example}</p>
        <button class="outline" onclick="start(${id})">Тест · ${l.questions.length} заданий</button></article>`
    }).join('')}`
}
function practice(){
  return `<article><h2>${icon('gym')} Тренировка</h2><p>${data.errors.length?'Заданий с ошибками · '+data.errors.length:'Повтори материал в короткой игре из 5 заданий.'}</p><button class="outline" onclick="mix(-1)">${data.errors.length?'Исправить ошибки':'Тренироваться'}</button></article>`
}
function games(){
  return '<h1>Игры</h1>'+['Найди пары','Собери формулу','Блиц по билету','Ответь вслух','Вслух по презентации'].map((t,i)=>`<button class="row game" onclick="mix(${i+4})">${icon(['book','gym','bolt','bulb','chart'][i])}${t} ›</button>`).join('')+practice()
}
function dictionary(){
  dialog.innerHTML = '<button class="close" onclick="dialog.close()" aria-label="Закрыть">×</button><h2>Словарь</h2><input type="search" placeholder="Найти термин" aria-label="Найти термин"><div></div>'
  const input=dialog.querySelector('input')
  input.oninput=()=>{
    const query=input.value.trim().toLowerCase()
    dialog.querySelector('div').innerHTML=glossary.filter(pair=>pair.join(' ').toLowerCase().includes(query))
      .map(([term,meaning])=>`<p><b>${esc(term)}</b><br>${esc(meaning)}</p>`).join('')||'<p>Ничего не найдено</p>'
  }
  input.oninput()
  dialog.showModal()
  dialog.scrollTop=0
}
function notes(){
  return '<h1>Конспект</h1><button class="row game" onclick="dictionary()">'+icon('book')+'Словарь ›</button>'+groups.flat().map(l=>'<details><summary>'+l.title+'</summary>'+l.questions.map(q=>q.pairs?q.pairs.map(a=>'<p>'+esc(a.join(' — '))+'</p>').join(''):'<p><b>'+esc(q.prompt||q[0])+'</b><br>'+esc(q.order?q.order.join(' '):q[1])+'<br>'+esc(q.why||q[4])+'</p>').join('')+'</details>').join('')
}
function mix(i){
  if(i===7 || i===8){
    const questions=i===8?groups[3].flatMap(l=>l.questions):all
    return start(-2,shuffle(questions.filter(Array.isArray)).slice(0,5))
  }
  const pool=i===-1?(data.errors.length?data.errors.map(id=>all[id]):all):
    i===4?all.filter(q=>q.pairs):i===5?all.filter(q=>q.order):
    groups[i===6?0:i].flatMap(l=>l.questions).filter(q=>i!==6||Array.isArray(q))
  start(-1,shuffle(pool).slice(0,i===4?3:5))
}
let queue,lesson,pos,score,q,selection,matched,miss,choices,checked
function start(id,items){
  dialog.close()
  savedScroll=scrollY
  lesson=id
  queue=items||lessons[id].questions
  pos=score=0
  question()
}
function leave(){
  home()
  scrollTo(0,savedScroll)
}
function question(){
  q=queue[pos]
  matched=[]
  selection=[]
  miss=checked=false
  choices=shuffle((q.order||q.pairs||q.slice(1,4)).map((_,i)=>i))
  if(!choices.some((n,i)=>n!==i)) choices.push(choices.shift())
  main.innerHTML=`<div class="quiz"><div class="top"><button onclick="leave()" aria-label="Выйти">×</button>${bar(pos,queue.length)}${pos+1} / ${queue.length}<button onclick="dictionary()" aria-label="Словарь" title="Словарь">${icon('book')}</button></div>
  <small>${lesson===-2?'Ответь вслух':lesson<0?'Тренировка':lessons[lesson].title}</small>
  <h1>${esc(q.prompt||q[0]||'Соедини пары')}</h1><div id="options"></div><footer aria-live="polite"></footer></div>`
  if(lesson===-2){
    document.querySelector('#options').innerHTML='<p>Сформулируй ответ и сверь его с разбором. Самопроверка без XP.</p>'
    document.querySelector('footer').innerHTML='<button class="primary" onclick="reveal()">Показать ответ</button>'
  }else options()
  scrollTo(0,0)
}
function reveal(){
  document.querySelector('#options').innerHTML=`<article><b>${esc(q[1])}</b><p>${esc(q[4])}</p></article>`
  document.querySelector('footer').innerHTML='<button class="row" onclick="next()">Нужно повторить</button><button class="primary" onclick="score++;next()">Ответил верно</button>'
}
function options(){
  const tile=(n,label,disabled=false)=>`<button class="tile ${selection.includes(n)?'selected':''}" onclick="pick(${n})" ${disabled?'disabled':''}>${esc(label)}</button>`
  document.querySelector('#options').innerHTML=q.pairs?
    '<div class="pairs">'+choices.map((n,i)=>tile(i,q.pairs[i][0],matched.includes(i))+tile(n+4,q.pairs[n][1],matched.includes(n))).join('')+'</div>':
    q.order?'<div class="slots">'+selection.map(n=>tile(n,q.order[n])).join('')+'</div><div class="bank">'+choices.map(n=>tile(n,q.order[n],selection.includes(n))).join('')+'</div>':
    choices.map(n=>tile(n,q[n+1])).join('')
  document.querySelector('footer').innerHTML=q.pairs?'<p>Выбери термин и его значение</p>':`<button class="primary" onclick="check()" ${selection.length===(q.order?.length||1)?'':'disabled'}>Проверить</button>`
}
function pick(n){
  if(checked)return
  if(q.pairs){
    const a=selection[0]
    if(a===undefined || (a<4)===(n<4)) selection=[n]
    else{
      selection=[]
      if(a%4!==n%4){
        miss=true
        options()
        document.querySelector('footer').textContent='Пара не подходит. Попробуй ещё раз.'
        return
      }
      matched.push(n%4)
    }
  }else if(q.order) selection=selection.includes(n)?selection.filter(x=>x!==n):[...selection,n]
  else selection=[n]
  options()
  if(matched.length===4)check()
}
function check(){
  if(checked)return
  checked=true
  const ok=!miss&&selection.every((n,i)=>n===i)
  const id=all.indexOf(q)
  data.errors=data.errors.filter(x=>x!==id)
  if(ok)score++
  else data.errors.push(id)
  localStorage.matstat=JSON.stringify(data)
  document.querySelectorAll('.tile').forEach(t=>t.disabled=true)
  document.querySelector('.top .bar i').style.width=(pos+1)*100/queue.length+'%'
  const footer=document.querySelector('footer')
  footer.className=ok?'yes':'no'
  footer.innerHTML=`<h2>${ok?'Верно!':miss?'Все пары собраны!':'Запомни ответ'}</h2>${q.pairs?(miss?'Повтори пары без ошибок для получения XP.':''):(!ok?'<b>'+esc(q.order?q.order.join(' '):q[1])+'</b>':'')+'<p>'+esc(q.why||q[4])+'</p>'}<button class="primary" onclick="next()">Дальше</button>`
  footer.scrollIntoView({block:'nearest'})
}
function next(){
  if(++pos<queue.length)return question()
  if(lesson===-2){
    main.innerHTML=`<div class="result">${fox}<h1>Самопроверка</h1><h2>Вспомнил · ${score} из ${pos}</h2><button class="outline" onclick="pos=score=0;question()">Ещё раз</button><button class="primary" onclick="leave()">Готово</button></div>`
    scrollTo(0,0)
    return
  }
  const xp=score*5
  data.xp+=xp
  data.days[day()]=(data.days[day()]||0)+xp
  if(lesson>=0&&!data.done.includes(lesson)&&score===queue.length)data.done.push(lesson)
  localStorage.matstat=JSON.stringify(data)
  main.innerHTML=`<div class="result">${fox}<h1>${score===pos?'Отличная работа!':'Раунд завершён'}</h1><h2>Без ошибок · ${score} из ${pos}</h2><h2>+${xp} XP</h2>${score<pos?'<p>Пройди раунд без ошибок, чтобы получить зачёт.</p><button class="outline" onclick="pos=score=0;question()">Ещё раз</button>':''}<button class="primary" onclick="leave()">Готово</button></div>`
  scrollTo(0,0)
}
const quickNotes = [
  [theory[8], 'Из 300 студентов опросили 24. Все 300 — генеральная совокупность. Опрошенные — выборка, её размер n = 24. Каждый участник опроса — респондент.',
    'Признак — то, что измеряем, например время учёбы. Если каждый дал два ответа, студентов всё равно 24. Храни оба ответа в одной строке.'],
  [theory[2], 'Возьми баллы 2, 3, 5, 18. Среднее — сумма, делённая на количество, здесь 28 / 4 = 7. Медиана — середина по порядку. Тут два центральных числа, берём (3 + 5) / 2 = 4. Замени 18 на 90, и вырастет только среднее из этих двух.',
    'Мода встречается чаще всего. Размах — максимум минус минимум. Средние 50% данных лежат между квартилями Q₁ и Q₃, ширина этой части равна Q₃ − Q₁. Длинный хвост справа обычно означает положительную асимметрию.'],
  [theory[9], 'Пусть H₀ — средние баллы равны, а H₁ — отличаются. Заранее выбираем порог α, обычно 0,05. Тест выдаёт число p. Если p ≤ α, отвергаем H₀.',
    'При p = 0,12 и α = 0,05 данных мало, чтобы заявить о различии. Равенство тоже не доказано.'],
  [exam[0], 'K — число, которое посчитали по данным. Если оно попало в критическую область, отвергаем H₀. Если росту отвечают большие K, ищем рост справа. Для отличия в любую сторону смотрим оба края. Например, −2,4 выходит за границы ±2,07.',
    'Ошибка I рода — ложная тревога. Её риск ограничивает α. Ошибка II рода — пропуск реального эффекта. Если шанс пропуска β = 20%, то мощность, то есть шанс заметить эффект, равна 1 − β = 80%.'],
  [exam[1], 'Прямая ŷ = a + bx предсказывает среднее Y по X. В ŷ = 5,215 + 0,268x число a — прогноз при нуле, b — наклон. Прибавь 1 к x, и прогноз вырастет на 0,268.',
    'Метод наименьших квадратов (МНК) выбирает прямую с самой маленькой суммой квадратов ошибок. Производные суммы по a и b приравнивают к нулю. Наклон b равен ковариации X и Y, делённой на дисперсию X. Черта сверху означает среднее. Запомни a = ȳ − b·x̄.'],
  [exam[2], 'P — вероятность. В P(H₁ | A) справа стоит то, что уже известно. Лампочка бракованная (A). Каков шанс, что она с первой фабрики (H₁)?',
    'Из 1000 лампочек ожидаем 600 × 3% = 18 бракованных с первой и 400 × 5% = 20 со второй. Всего 38, или 3,8%. Среди бракованных доля первой равна 18 / 38 ≈ 47,4%. Это и есть формула Байеса P(H₁ | A) = P(H₁)·P(A | H₁) / P(A).'],
  [theory[0], 'F(x) — вероятность получить значение ≤ x. Для «больше x» бери 1 − F(x). Если F(5) = 0,8 и F(2) = 0,3, то шанс получить больше 2 и не больше 5 равен 0,8 − 0,3 = 0,5.',
    'Скачок F — вероятность попасть точно в эту точку. У величины с плотностью она нулевая. Fₙ показывает долю по данным. В ряду 1, 2, 2, 5 три числа из четырёх не больше 2, значит Fₙ(2) = ¾.'],
  [theory[1], 'Ожидание M — среднее с учётом шансов. Если 2 выпадает в 75% случаев, а 6 в 25%, получим M(X) = 2 × 0,75 + 6 × 0,25 = 3. Для M(3X − 2) подставь вместо X тройку.',
    'Дисперсия D измеряет разброс вокруг среднего. Прибавь всем по 7 — разброс тот же. Умножь всё на 2 — дисперсия вырастет в 2² = 4 раза. Для независимых X и Y даже у разности дисперсии складываются.'],
  [theory[3], 'Вычти среднее из каждого числа, возведи разности в квадрат и сложи. Деление на n − 1 даст исправленную дисперсию s². Корень из неё — стандартное отклонение s. Несмещённая оценка в среднем даёт верный ответ.',
    'Стандартная ошибка показывает, как гуляет среднее от выборки к выборке. Для независимых наблюдений с одинаковым разбросом σ она равна σ / √n. Например, 12 / √36 = 2. При повторах примерно 95 из 100 доверительных интервалов уровня 95% накроют истинное среднее.'],
  [theory[4], 'Из 80 деталей бракованы 12. Доля брака равна 12 / 80 = 0,15. Обратно, если шанс брака 0,2, из 150 ожидаем 150 × 0,2 = 30. Если ожидается мало случаев брака, для проверки доли бери точный биномиальный тест.',
    'Критерий согласия χ² Пирсона сравнивает реальные и ожидаемые количества. Для 8 групп и 2 параметров, оценённых по этим группам, число степеней свободы равно 8 − 1 − 2 = 5.'],
  [theory[5], 'Сравниваем разброс при нормальном распределении. Для одной группы сравни s² с заданной дисперсией σ₀². Если n = 11, s² = 6 и σ₀² = 4, получишь χ² = (n − 1)s² / σ₀² = 10 × 6 / 4 = 15.',
    'Для двух независимых групп дели одну дисперсию на другую. Это F Фишера, например 6 / 3 = 2. Для нескольких независимых групп подойдёт критерий Бартлетта. Степеней свободы на одну меньше, чем групп.'],
  [theory[6], 'Те же люди до и после курса? Парный t-тест берёт разность баллов каждого. Для 16 пар будет 16 − 1 = 15 степеней свободы.',
    'Две независимые нормальные группы? Для сравнения средних бери t-тест Уэлча. При общей дисперсии подходит и t-тест Стьюдента. Манн–Уитни сравнивает ранги — места в общем ряду. При равенстве на местах 4 и 5 оба получают 4,5.'],
  [theory[7], 'Корреляция Пирсона r лежит от −1 до 1. Плюс — оба признака обычно растут вместе, минус — один растёт, другой падает. Чем ближе к ±1, тем теснее линейная связь. При нуле возможна нелинейная связь.',
    'Спирмен заменяет значения каждого признака рангами, сохраняя пары. Ковариация тоже показывает направление связи. Считай её по формуле M(XY) − M(X)M(Y), например 14 − 3 × 4 = 2.'],
  [exam[3], 'В каждой строке оценки одного человека. Для среднего X дели сумму 143 на 24. Для медианы X возьми в упорядоченном ряду среднее 12-го и 13-го значений.',
    'Для исправленной дисперсии дели сумму квадратов отклонений на 23. Извлеки корень и получишь s. Ошибка среднего SE = s / √24. Для границ интервала вычти и прибавь погрешность. Получится 5,958 ± 1,235, то есть от 4,723 до 7,193.'],
  [exam[4], 'Раздели разность средних на её стандартную ошибку. Получишь t = (34 − 31) / 2,291 ≈ 1,31. У Уэлча p = 0,2081 больше 0,05. Различие не установлено.',
    'Во второй задаче при общей дисперсии степеней свободы 6 + 6 − 2 = 10. У Стьюдента t = 2,520 больше порога 2,228, поэтому отвергаем H₀. Манн–Уитни работает с рангами и может дать другой вывод.'],
  [exam[5], 'При x = 6 прогноз равен 5,215 + 0,268 × 6 ≈ 6,82. Если человек поставил 8, остаток равен 8 − 6,82 = 1,18. R² = 0,312 означает, что прямая объясняет 31,2% разброса оценок.',
    'F проверяет, равен ли наклон нулю. Для одной переменной и свободного члена F = R² / (1 − R²) × (n − 2) ≈ 9,98. Это выше порога 4,30. Связь значима, но люди всё равно отвечают по-разному. Поэтому интервал для одного человека шире, чем для среднего.'],
  [theory[10], 'По каждой паре найди отклонения от средних X и Y. Сложи произведения отклонений и раздели на √(сумма квадратов отклонений X × сумма квадратов отклонений Y). Получишь выборочный коэффициент Пирсона rв. Он может отличаться от нуля случайно.',
    'Проверяем гипотезу H₀ о том, что в генеральной совокупности rг = 0. Для связи любого знака берём H₁ с rг ≠ 0. При α = 0,05 на каждый хвост приходится 0,025. Для точного t-теста нужны независимые пары из двумерного нормального распределения.'],
  [exam[6], 'На слайде 8 даны n = 27 и rв = 0,5. Степеней свободы k = n − 2 = 25. Подставь значения в T = rв · √k / √(1 − rв²). Получишь 0,5 · 5 / √0,75 ≈ 2,89.',
    'В таблице Стьюдента для k = 25 и двусторонней проверки при α = 0,05 найди tкр ≈ 2,06. Так как |T| > 2,06, отвергаем H₀. Связь положительная и значимая. В простой линейной регрессии со свободным членом R² = 0,5² = 0,25. Модель объясняет 25% разброса Y.'],
  [exam[7], 'Можно сравнить |rв| сразу с порогом rкр = tкр / √(tкр² + n − 2). При том же α с ростом выборки порог снижается. Для двусторонней проверки при α = 0,05 и n = 30 он равен примерно 0,361, а при n = 50 уже 0,279.',
    'Пусть rв = −0,30. Для 30 пар 0,30 < 0,361, поэтому данных мало, чтобы отвергнуть H₀. Для 50 пар 0,30 > 0,279, поэтому обратная связь значима. Сила связи по выборке та же. Причинность из этого не следует.']
]

const talks = [
  {
    title:'Выборка и статистика', minutes:10,
    simple:'Всех, про кого хотим сделать вывод, называют генеральной совокупностью. Тех, кого изучили, называют выборкой. Статистика — число, которое вычисляют по выборке.',
    example:'Хочу узнать, сколько студенты вуза тратят на дорогу. Опрашиваю 30 человек. Среднее время в пути у них — 40 минут.',
    answer:'Все студенты вуза — генеральная совокупность. Моя выборка — 30 опрошенных. По их ответам я получил среднее 40 минут. Это оценка среднего времени для всего вуза. В другой выборке результат может отличаться.',
    follow:[
      ['Почему плохо опрашивать только соседей по общежитию?', 'Они живут в одном месте. Их дорога может сильно отличаться от дороги остальных студентов.'],
      ['Как нашли среднее?', 'Сложил время всех опрошенных и разделил на число ответов.']
    ],
    check:'Из всех заказов кафе случайно выбрали три. Их готовили 5, 7 и 12 минут. Что здесь выборка? Какое среднее получили и что оно оценивает?',
    key:'Выборка — три заказа. Среднее равно (5 + 7 + 12) / 3 = 8 минут. Для всех заказов кафе это лишь приблизительная оценка по трём наблюдениям.'
  },
  {
    title:'Зачем проверять гипотезы', minutes:10,
    simple:'Гипотеза — предположение, которое можно проверить по данным. H₀ — исходное предположение, H₁ — альтернатива. Заранее выбираем правило, по которому решим, достаточно ли оснований отвергнуть H₀.',
    example:'На пачке написано 500 г. В десяти пачках в среднем оказалось 498 г. Возможно, это обычный разброс. А может, автомат систематически недосыпает.',
    answer:'Проверяю, есть ли недовес в среднем. По H₀ автомат кладёт в среднем 500 г, по H₁ — меньше 500 г. Чтобы оценить разницу в 2 г, нужно знать, сколько пачек проверили и как сильно различается их масса.',
    follow:[
      ['Почему в H₁ стоит «меньше»?', 'До измерений нас интересовал только недовес. Если важны отклонения в обе стороны, берём «не равно».'],
      ['Что значит «не отвергли H₀»?', 'Данных недостаточно, чтобы отвергнуть исходное предположение. Оно всё ещё может оказаться неверным.']
    ],
    check:'Доставка обещает в среднем 30 минут. Хочешь проверить, не приходится ли ждать дольше. Сформулируй обе гипотезы. Достаточно ли одной доставки за 45 минут для вывода о среднем?',
    key:'H₀ — среднее время равно 30 минутам. H₁ — больше 30 минут. Одна долгая доставка может быть исключением. По ней нельзя оценить обычный разброс времени.'
  },
  ...ticketTalk, ...practiceTalk,
  {
    title:'Значимость корреляции для 27 пар', minutes:10,
    simple:'Корреляция Пирсона r показывает направление и силу линейной связи. Даже если в целом корреляция нулевая, в выборке может получиться ненулевое r. Проверка помогает оценить, насколько необычен результат при H₀.',
    example:'У каждого студента записали часы подготовки и балл. Это одна пара. Положительное r означает, что у тех, кто готовился дольше, баллы обычно выше.',
    answer:'В презентации 27 пар и rв = 0,5. Проверяю H₀ о нулевой корреляции против H₁ о связи любого знака. Считаю T = rв · √(n − 2) / √(1 − rв²) = 0,5 · √25 / √0,75 ≈ 2,89. При α = 0,05 границы равны ±2,06. Выходим за правую границу, поэтому отвергаю H₀. Положительная связь статистически значима.',
    follow:[
      ['Откуда взяли 25 и 2,06?', 'У критерия n − 2 = 25 степеней свободы. Для них в таблице Стьюдента берём значение 2,06. При двусторонней проверке в каждом хвосте по 2,5%.'],
      ['Значит, один признак влияет на другой?', 'Корреляция сама по себе этого не доказывает. Например, на часы подготовки и балл может влиять мотивация.']
    ],
    check:'В тех же условиях получили rв = −0,5 и T = −2,89. Границы равны ±2,06. Как изменится вывод и почему?',
    key:'−2,89 левее −2,06. Снова отвергаем H₀. Связь значима, но теперь она обратная. При росте одного признака другой обычно снижается.'
  },
  {
    title:'Как объём выборки меняет порог r', minutes:10,
    simple:'Порог r — граница, с которой сравниваем модуль корреляции при двусторонней проверке. Чем больше независимых пар, тем точнее оценка. При том же уровне значимости можно обнаружить более слабую связь.',
    example:'Связь между временем в телефоне и длительностью сна легче отличить от случайных колебаний по данным 100 человек, чем по данным 10.',
    answer:'Можно сразу сравнить |rв| с порогом rкр = tкр / √(tкр² + n − 2). Для 27 пар и tкр = 2,06 получаю примерно 0,381. Наши 0,5 выше порога. Вывод тот же, что и при проверке через T.',
    follow:[
      ['Почему берём модуль?', 'Проверяем связь любого знака. Модуль нужен для сравнения с порогом, а знак показывает направление.'],
      ['Значимая связь всегда сильная?', 'Нет. Для 100 пар при α = 0,05 даже rв = 0,21 выше порога 0,197. Связь слабая, хотя и значимая.']
    ],
    check:'В двух выборках rв = −0,30. Для 30 пар порог равен 0,361, для 50 пар — 0,279. Объясни оба вывода и причину разницы.',
    key:'Для 30 пар 0,30 < 0,361, оснований отвергнуть H₀ мало. Для 50 пар 0,30 > 0,279, обратная связь значима. Сила связи в выборках одинакова. При большем числе пар снизился порог.'
  }
]
data.talk ||= {}
function nextTalk(){
  const fresh=talks.findIndex((t,i)=>data.talk[i]===undefined)
  return fresh<0?talks.findIndex((t,i)=>!data.talk[i]):fresh
}
function talkPlan(){
  const next=nextTalk()
  const done=talks.filter((t,i)=>data.talk[i]).length
  const sections={0:'Основы',2:'Билет',5:'ИДЗ',8:'Презентация'}
  return `<h1>Объясни своими словами</h1>
    <article class="guide talkIntro">${fox}<small>План на 2 часа</small>
    <h2>${done===talks.length?'Все темы пройдены':'Объяснил · '+done+' из '+talks.length}</h2>
    ${bar(done,talks.length)}
    <p>Разбери пример, затем расскажи тему вслух и ответь на вопросы без подсказок. Сверяй смысл, слова могут отличаться.</p>
    <button class="primary" onclick="talkStep(${Math.max(0,next)})">${next<0?'Повторить первую тему':data.talk[next]===false?'Повторить сложное':Object.keys(data.talk).length?'Продолжить':'Начать'}</button></article>
    ${talks.map((t,i)=>`${sections[i]?'<h3>'+sections[i]+'</h3>':''}
      <button class="row game topic ${i===next?'current':''}" onclick="talkStep(${i})">
      <b>${data.talk[i]?icon('check'):i+1}</b><span>${esc(t.title)}${data.talk[i]===false?'<small>Повторить</small>':''}</span>
      <time>${t.minutes} мин</time></button>`).join('')}`
}
function talkStep(i,step=0){
  const t=talks[i]
  const labels=['Как это работает','Ответ преподавателю','Вопросы преподавателя','Без подсказок','Сверь ответ']
  const content=[
    `<p>${esc(t.simple)}</p><article class="guide"><h2>${icon('bulb')} На примере</h2><p>${esc(t.example)}</p></article>`,
    `<article class="guide"><h2>${icon('talk')} Как можно ответить</h2><p>${esc(t.answer)}</p></article><p>На следующем экране перескажи это по памяти. Объясни, что ты сделал, зачем и какой вывод получил.</p>`,
    `<p>Сначала расскажи тему своими словами. Затем ответь на оба вопроса вслух. Нажми на вопрос, чтобы свериться.</p>${t.follow.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}`,
    `<h2>${esc(t.check)}</h2><p>Ответь вслух и объясни ход решения.</p>`,
    `<article class="guide"><h2>${icon('target')} Разбор</h2><p>${esc(t.key)}</p></article><p>Смог объяснить и решение, и причину? Если застрял, отметь тему для повторения.</p>`
  ]
  main.innerHTML=`<div class="quiz talk">
    <div class="top"><button aria-label="К плану" onclick="home(4)">×</button>${bar(step+1,5)}${step+1}/5</div>
    <small>Тема ${i+1} · ${labels[step]}</small><h1 tabindex="-1">${esc(t.title)}</h1>
    <section>${content[step]}</section>
    <footer>${step===4?`<button class="primary" onclick="rateTalk(${i},true)">Объяснил сам</button>
      <button class="outline" onclick="rateTalk(${i},false)">Нужно повторить</button>`:
      `<button class="primary" onclick="talkStep(${i},${step+1})">${['Как ответить','Рассказать самому','Проверить себя','Показать разбор'][step]}</button>`}
    ${step?`<button class="back" onclick="talkStep(${i},${step-1})">Назад</button>`:''}</footer></div>`
  main.querySelector('h1').focus()
  scrollTo(0,0)
}
function rateTalk(i,ok){
  data.talk[i]=ok
  localStorage.matstat=JSON.stringify(data)
  const next=nextTalk()
  main.innerHTML=`<div class="result">${fox}<h1>${ok?'Тема пройдена!':'Вернёмся к этой теме'}</h1>
    <h2>${next<0?'Все 10 тем пройдены':(data.talk[next]===false?'Повтори':'Дальше')+' · '+esc(talks[next].title)}</h2>
    ${next<0?'':`<button class="primary" onclick="talkStep(${next})">Продолжить</button>`}
    <button class="outline" onclick="home(4)">К плану</button></div>`
  scrollTo(0,0)
}
home()
