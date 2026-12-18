const $ = (sel, scope=document) => scope.querySelector(sel)
const $$ = (sel, scope=document) => Array.from(scope.querySelectorAll(sel))
const number = n => String(n).padStart(2, '0')
const main = $('main')
const dialog = $('dialog')
const total = steps.length
const storageId = 'macropad.anleitung.v1'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let stored = {}
try { stored = JSON.parse(localStorage.getItem(storageId)) || {} } catch {}
const valid = n => Number.isInteger(n) && n >= 0 && n < total
const done = new Set(Array.isArray(stored.done) ? stored.done.filter(valid) : [])
let current = valid(stored.current) ? stored.current : 0
let target = null
let noticeTimer
function notice(text) {
  $('#toast').textContent = text
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(()=> { $('#toast').textContent = '' }, 3000)
}
let storageFailed = false
function save() {
  try {
    localStorage.setItem(storageId, JSON.stringify({current, done: [...done]}))
  } catch {
    if (!storageFailed) notice('Dein Browser lässt hier kein Speichern zu. Die Häkchen gelten für diese Sitzung.')
    storageFailed = true
  }
}
function modal(markup, kind='') {
  dialog.className = kind
  $('.dialog-body').innerHTML = markup
  if (!dialog.open) dialog.showModal()
  $('.dialog-body').scrollTop = 0
  $('.close').focus({preventScroll:true})
}
dialog.addEventListener('click', e => {
  if (e.target === dialog || e.target.closest('.close')) dialog.close()
})
$('#menu').onclick = () => {
  modal(`<h2 id="modal-heading">Alle Schritte</h2><ol class="chapters">`+
    steps.map((step,i)=>`<li><button data-step="${i}" ${i===current?'aria-current="step"':''}>
      <span class="mono">${number(i+1)}</span>${step[1]}${done.has(i)?'<span aria-label="erledigt">✓</span>':''}
    </button></li>`).join('')+'</ol>', 'contents')
}
main.innerHTML = steps.map(([group,title],i)=>{
  const [intro,body,scene,style] = content(i)
  return `<section class="${style}" id="schritt-${i+1}" aria-labelledby="heading-${i}">
    <div class="page">
      <div class="heading">
        <p class="kicker"><span class="mono">${number(i+1)}</span>${group}</p>
        <${i?'h2':'h1'} id="heading-${i}">${title}</${i?'h2':'h1'}>
        ${intro ? '<p class="intro">'+intro+'</p>' : ''}
      </div>
      <div class="text">${body}</div>
      <div class="scene">${scene}</div>
    </div>
  </section>`
}).join('')
const pages = $$('section',main)
$('#timeline').innerHTML = steps.map((step,i)=>`<button data-step="${i}" title="${number(i+1)} · ${step[1]}" aria-label="Schritt ${i+1} · ${step[1]}"></button>`).join('')
const lines = $$('#timeline button')
function update() {
  pages.forEach((s,i)=>{
    s.classList.toggle('active',i===current)
    s.inert = i!==current
    s.setAttribute('aria-hidden',String(s.inert))
    lines[i].classList.toggle('finished',done.has(i))
    if (i===current) lines[i].setAttribute('aria-current','step')
    else lines[i].removeAttribute('aria-current')
  })
  $('#count').textContent = done.size+' von '+total+' erledigt'
  $('#progress').style.strokeDasharray = done.size+' 13'
  $('#position').innerHTML = `<b>${number(current+1)}</b><span>/</span>${total}`
  $('#done').setAttribute('aria-pressed',String(done.has(current)))
  $('#prev').disabled = current===0
  $('#next').disabled = current===total-1
  document.title = steps[current][1]+' · Macropad'
}
function topOf(i) {return pages[i].offsetTop}
function go(i, instant=false) {
  if (!valid(i)) return
  if (dialog.open) dialog.close()
  if (main.contains(document.activeElement)) main.focus({preventScroll:true})
  const skip = Math.abs(i-current)>1 || target!==null
  current = i
  target = i
  update()
  save()
  const top = topOf(i)
  main.scrollTo({top,behavior:instant||skip||reduced.matches?'instant':'smooth'})
  if (Math.abs(main.scrollTop-top)<1) target=null
}
main.addEventListener('scrollend',()=>{ target=null; sync() })
function sync() {
  if (target!==null) {
    if (Math.abs(main.scrollTop - topOf(target))<2) target=null
    else return
  }
  const mid = main.scrollTop+main.clientHeight/2
  const i = pages.findLastIndex(s=>s.offsetTop<=mid)
  if (valid(i) && i!==current) {
    current=i
    update()
    save()
  }
}
main.addEventListener('scroll',sync,{passive:true})
// A short wheel tick falls below the browser's snap distance on a full page.
// Keep native scrolling for touch, the code listing and taller pages.
let wheelSum=0, lastWheel=-Infinity, turned=false
main.addEventListener('wheel', e=>{
  if (dialog.open || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX)>Math.abs(e.deltaY)) return
  const direction=Math.sign(e.deltaY)
  const pre=e.target.closest('pre')
  const canScroll = (el,position,height) => direction>0 ? position < height-el.clientHeight-1 : position>1
  if(pre && canScroll(pre,pre.scrollTop,pre.scrollHeight)) return
  const offset=main.scrollTop-topOf(current)
  if (target===null && canScroll(main,offset,pages[current].offsetHeight)) return
  const now=performance.now()
  if(now-lastWheel>175 || (wheelSum && direction!==Math.sign(wheelSum))) {
    wheelSum=0
    turned=false
  }
  lastWheel=now
  e.preventDefault()
  if(turned) return
  wheelSum+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?main.clientHeight:1)
  if(Math.abs(wheelSum)>=36) {
    turned=true
    go(current+direction)
  }
},{passive:false})

$('#done').onclick=()=>{
  if (done.has(current)) done.delete(current)
  else done.add(current)
  update()
  save()
  if(done.size===total) notice('Alle Schritte erledigt. Viel Freude beim Verschenken!')
}
$('#prev').onclick = () => go(current-1)
$('#next').onclick = () => go(current+1)
$('.brand').onclick = e => {e.preventDefault(); go(0)}
document.addEventListener('click', e=>{
  const button = e.target.closest('[data-step]')
  if (button) go(+button.dataset.step)
})
document.addEventListener('keydown', e=>{
  if (e.defaultPrevented || dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('textarea, input, select')) return
  if (e.target.closest('pre') && !['ArrowLeft','ArrowRight'].includes(e.key)) return
  const dest = {ArrowUp:current-1, ArrowLeft:current-1, PageUp:current-1,
    ArrowDown:current+1, ArrowRight:current+1, PageDown:current+1, Home:0, End:total-1}[e.key]
  if (dest!==undefined) {
    e.preventDefault()
    go(dest)
  }
})
history.scrollRestoration='manual'
go(current,true)
setupParts()
setupWires()
setupAssembly()

$('#plug').onclick = () => {
  const visual = $('.boot-image')
  visual.classList.remove('play')
  void visual.getBoundingClientRect()
  visual.classList.add('play')
  $('#plug').innerHTML = icon('M4 10a8 8 0 1 1 2 8M4 4v6h6')+'Erneut zeigen'
  if (reduced.matches) notice('BOOTSEL gedrückt halten, USB einstecken, dann loslassen.')
}
$('#expand').onclick = () => {
  modal('<h2 id="modal-heading">code.py</h2><pre tabindex="0">'+$('.code pre').innerHTML+'</pre>', 'full-file')
}
$('#copy').onclick = async () => {
  let copied = false
  try {
    await navigator.clipboard.writeText(python)
    copied = true
  } catch {
    const field = document.createElement('textarea')
    field.value = python
    field.style.cssText = 'position:fixed;top:0;left:-5000px'
    document.body.append(field)
    field.select()
    try { copied = document.execCommand('copy') } catch {}
    field.remove()
    $('#copy').focus({preventScroll:true})
  }
  if (!copied) {
    const range=document.createRange()
    range.selectNodeContents($('pre'))
    const selection=window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    notice('Der Code ist markiert. Drück ⌘ C zum Kopieren.')
    return
  }
  notice('Code kopiert')
}

// Match only the three function keys and the known macro. Keep no input history.
function keyTest() {
  const keys = $$('.test-pad button')
  const status = $('.test-state')
  const toggle = $('#listen')
  const found = new Set()
  const macro = 't/gamemode creative'
  let active=false, char=0, last=0
  function stop(){
    active=false
    char=0
    toggle.textContent=found.size?'Erneut testen':'Tastentest starten'
    if (found.size<4) status.textContent = found.size+' von 4 Signalen erkannt. Test beendet.'
  }
  function mark(i) {
    found.add(i)
    keys[i].classList.add('received')
    keys[i].querySelector('span').textContent='✓'
    status.textContent=`Taste ${i+1} erkannt · ${found.size} von 4`
    if (found.size===4) {
      stop()
      status.textContent='Alle vier Signale erkannt.'
    }
  }
  toggle.onclick=()=>{
    if(active) return stop()
    active=true
    found.clear()
    keys.forEach((key,i)=>{
      key.classList.remove('received')
      key.querySelector('span').textContent=i+1
      key.setAttribute('aria-pressed','false')
    })
    toggle.textContent='Test beenden'
    status.textContent='Test läuft. Drück eine Taste am Macropad.'
  }
  keys.forEach((key,i)=>key.onclick=()=>{
    if(active){
      status.textContent='Drück die Taste am angeschlossenen Macropad.'
      return
    }
    keys.forEach((item,index)=>item.setAttribute('aria-pressed',String(index===i)))
    status.textContent='Vorschau · '+['F18 für Diktat','T → /gamemode creative → Eingabe','F19 für Kurzbefehl 1','F20 für Kurzbefehl 2'][i]
  })
  document.addEventListener('keydown',e=>{
    if(!active || current!==total-1 || dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
    const code = e.key
    const functionKey = {F18:0,F19:2,F20:3}[code]
    if(functionKey!==undefined) {
      e.preventDefault()
      mark(functionKey)
      return
    }
    if (code==='Shift') return
    if(performance.now()-last>1600) char=0
    last=performance.now()
    if(code==='Enter' && char>0) {
      e.preventDefault()
      if(char===macro.length) mark(1)
      else status.textContent='Befehl unvollständig. Prüfe das deutsche Tastaturlayout.'
      char=0
    } else if (code.length===1) {
      if(char || code==='t') e.preventDefault()
      if(code===macro[char]) char++
      else if(char>0) {
        char=0
        status.textContent='Unerwartetes Zeichen. Prüfe die Tastaturbelegung am Mac.'
      }
    }
  })
  new MutationObserver(()=>{ if(active && current!==total-1) stop() })
    .observe(pages[total-1],{attributes:true,attributeFilter:['inert']})
}
keyTest()
