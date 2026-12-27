const main = document.querySelector('main')
const dialog = document.querySelector('dialog')
const groups = [exam.slice(0,3), theory, exam.slice(3)]
const names = ['Экзаменационный билет','Теория матстата','Практика по ИДЗ']
// В сохранениях первые 8 уроков теории идут перед практикой.
const lessons = [...groups[0], ...theory.slice(0,8), ...groups[2], ...theory.slice(8)]
const all = lessons.flatMap(l => l.questions)
const data = JSON.parse(localStorage.matstat || 'null') || {done:[], errors:[], xp:0, days:{}}
const day = (offset=0) => {
  const d = new Date()
  d.setDate(d.getDate()+offset)
  return d.toDateString()
}
const icons = {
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
    <button class="banner" onclick="menu()"><span><small>Раздел ${i+1} из 3</small>${names[i]}</span>${icon('list')}</button>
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
    <nav>${['Уроки','Игры','Конспект','Прогресс'].map((t,i)=>`<button class="${p===i?'on':''}" onclick="home(${i})">${icon(['home','gym','book','cup'][i])}${t}</button>`).join('')}</nav>
    <button class="stats" onclick="home(3)">${icon('fire')}${streak} ${icon('bolt')}${data.xp} XP</button></div></header>
    <div class="layout"><div>${[()=>groups.map(path).join(''),games,notes,()=>`<h1>Прогресс</h1>${goal}<article><h2>Пройдено уроков · ${data.done.length} из ${lessons.length}</h2>${bar(data.done.length,lessons.length)}<p>Дней подряд · ${streak}</p>Всего опыта · ${data.xp} XP</article>${practice()}`][p]()}</div>
    ${p!==3?`<aside>${goal}${practice()}<article><h2>Прогресс курса</h2><p>${data.done.length} из ${lessons.length} уроков</p>${bar(data.done.length,lessons.length)}</article></aside>`:''}</div>`
  scrollTo(0,0)
}
function practice(){
  return `<article><h2>${icon('gym')} Тренировка</h2><p>${data.errors.length?'Заданий с ошибками · '+data.errors.length:'Повтори материал в короткой игре из 5 заданий.'}</p><button class="outline" onclick="mix(-1)">${data.errors.length?'Исправить ошибки':'Тренироваться'}</button></article>`
}
function games(){
  return '<h1>Игры</h1>'+['Найди пары','Собери формулу','Блиц по билету','Ответь вслух'].map((t,i)=>`<button class="row game" onclick="mix(${i+3})">${icon(['book','gym','bolt','bulb'][i])}${t} ›</button>`).join('')+practice()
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
  if(i===6)return start(-2,shuffle(all.filter(Array.isArray)).slice(0,5))
  const pool=i===-1?(data.errors.length?data.errors.map(id=>all[id]):all):
    i===3?all.filter(q=>q.pairs):i===4?all.filter(q=>q.order):
    groups[i===5?0:i].flatMap(l=>l.questions).filter(q=>i!==5||Array.isArray(q))
  start(-1,shuffle(pool).slice(0,i===3?3:5))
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
home()
