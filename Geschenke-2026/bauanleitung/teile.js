const python = `import board
from kmk.kmk_keyboard import KMKKeyboard
from kmk.keys import KC
from kmk.scanners.keypad import KeysScanner
from kmk.modules.macros import Macros, Tap, Delay

keyboard = KMKKeyboard()
keyboard.modules.append(Macros())

# Vier Tasten: jeweils zwischen GP-Pin und GND
keyboard.matrix = KeysScanner(
    pins=[board.GP0, board.GP1, board.GP2, board.GP3],
    value_when_pressed=False,
    pull=True,
)

# Deutsches Tastaturlayout am Mac: "/" ist Shift+7
SLASH = KC.LSFT(KC.N7)

# Minecraft: Chat öffnen (T), Befehl tippen, Enter
MINECRAFT = KC.MACRO(
    Tap(KC.T), Delay(200),
    Tap(SLASH), "gamemode creative",
    Tap(KC.ENTER),
)

keyboard.keymap = [[
    KC.F18,      # Taste 1: Mikro / Diktat (am Mac verknüpfen)
    MINECRAFT,   # Taste 2: Minecraft-Befehl
    KC.F19,      # Taste 3: frei (Kurzbefehle-App)
    KC.F20,      # Taste 4: frei (Kurzbefehle-App)
]]

if __name__ == "__main__":
    keyboard.go()`

const shops = [
  "https://www.amazon.de/s?k=Raspberry+Pi+Pico+H",
  "https://www.amazon.de/s?k=mechanische+Switches+Gateron",
  "https://www.amazon.de/s?k=Keycaps+blank+MX",
  "https://www.amazon.de/s?k=Jumper+Kabel+Dupont",
  "https://www.amazon.de/s?k=Micro+USB+auf+USB+C+Kabel",
  "https://www.amazon.de/s?k=kleine+Holzbox+unlackiert",
  "https://www.amazon.de/s?k=L%C3%B6tkolben+Set",
  "https://www.amazon.de/s?k=EC11+Drehencoder",
  "https://www.amazon.de/s?k=Macropad+DIY+Kit+RP2040"
]

// Quantity, name, estimated cost, illustration and selection notes.
const parts = [
  ['1', 'Raspberry Pi Pico H', '6–8 €', 'single', 'Die Stiftleisten sind bereits angelötet. Der Pico meldet sich am Mac als USB-Tastatur. Ein Pico WH geht auch, braucht aber die Firmware für den Pico W.'],
  ['4', 'MX-Schalter', '5–10 €', 'switch', 'Mechanische Schalter, etwa von Gateron oder Outemu. Bei drei und fünf Stiften nutzt du jeweils die zwei dünnen Metallkontakte. Die Kunststoffstifte halten den Schalter in Position.'],
  ['4', 'Tastenkappen', '5–10 €', 'cap', 'Nimm vier gleich hohe Kappen in Standardbreite (1u) mit MX-Kreuzaufnahme, zum Beispiel im DSA-Profil. Blanko-Kappen kannst du selbst beschriften.'],
  ['1', 'Dupont-Kabelset', '5 €', 'lead', 'Du brauchst vier Signalleitungen und die Masseverbindung. Nimm Buchsen für die Pico-Stifte im 2,54-mm-Raster. Für die freien Schalterkontakte brauchst du passende Steckverbinder oder eine Lötverbindung.'],
  ['1', 'Micro-USB-Kabel', '5 €', 'usb', 'Ein Datenkabel verbindet den Pico mit dem Mac mini. Ein reines Ladekabel reicht nicht. Hat der Mac USB-C, nimm Micro-USB auf USB-C.'],
  ['1', 'Gehäuse', '0–10 €', 'box', 'Eine kleine Holzbox, eine Brotdose oder ein 3D-Druck bieten Platz für den Pico. Die Zeichnung zeigt ein Beispiel mit dünner Montageplatte und einer Öffnung für USB.'],
  ['', 'Lötkolben-Set', '15 €', '', 'Setze die Schalter vor dem Löten in die Montageplatte. So lassen sich die Kontakte anschließend dauerhaft verbinden.'],
  ['', 'Drehencoder EC11', '3–5 €', '', 'Ein Drehknopf, zum Beispiel für die Lautstärke. Dafür brauchst du zusätzliche Anschlüsse und eigenen Code.']
]
const functions = [
  ['Diktat','F18','Drück die blaue Taste und sprich. In Schritt 12 verknüpfst du F18 mit der Diktierfunktion von macOS.'],
  ['Minecraft','Makro','Die Taste öffnet mit T den Chat, wartet 200 ms, tippt <code>/gamemode creative</code> und drückt die Eingabetaste.'],
  ['App öffnen','F19','Die dritte Taste ist frei. Mit der App „Kurzbefehle“ kannst du zum Beispiel Discord öffnen.'],
  ['Stummschalten','F20','Auch die vierte Taste ist frei. Du kannst F20 zum Beispiel in Discord zum Stummschalten zuweisen.']
]
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const arrow = icon('M5 19 19 5M6 5h13v13')
const plus = icon('M5 12h14M12 5v14')
const external = (url,text,cls='link',label='')=> `<a target="_blank" rel="noopener noreferrer" href="${url}" class="${cls}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${text}${arrow}</a>`
const picture = (name,alt='',cls='') => `<img src="teile/${name}.webp" alt="${alt}" class="${cls}" draggable="false">`
const partRows = () => `<ul class="part-list">${parts.slice(0,6).map(([qty,name,price],i)=>
  `<li><button data-part="${i}" aria-label="${name} ansehen">
    <span class="qty">${qty}×</span>${name}<span class="price">${price}</span>
  </button>${external(shops[i],'','shop',name+' auf Amazon.de suchen')}</li>`).join('')}</ul>
  <button class="link buy" data-buy aria-label="Einkaufsliste">${icon('M4 5h16v16H4zM8 3v4m8-4v4M8 11h8m-8 5h6')}Einkaufsliste</button>`
function shopping() {
  const rows = parts.map(([qty,name,price,,info],i)=>`
    <li><div><strong>${qty?qty+'× ':''}${name}</strong> <span>${price}</span></div>
    ${i<6?picture(parts[i][3],'','thumb'):''}<p>${info}</p>${external(shops[i],'Auf Amazon.de suchen','link',name+' auf Amazon.de suchen')}</li>`)
  modal(`<h2 id="modal-heading">Einkaufsliste</h2>
    <p>Die Preise sind Richtwerte. Prüfe vor dem Bestellen das Lieferdatum.</p>
    <ul class="shopping">${rows.slice(0,6).join('')}</ul><h3>Optional</h3>
    <ul class="shopping">${rows.slice(6).join('')}</ul>
    <h3>Als Komplettset</h3><p>Es gibt auch Sets mit Platine und Gehäuse. Achte auf RP2040, QMK oder VIA. Bei einem anderen Board können Pinbelegung und Einrichtung abweichen.</p>
    ${external(shops[8],'Macropad DIY Kit RP2040 auf Amazon.de suchen')}`,'shopping-list')
}
function detail(i) {
  const [qty,name,price,image,info]=parts[i]
  modal(`<h2 id="modal-heading">${name}</h2>
    <div class="detail">${picture(image,name)}${i===1?picture('bottom','Schalter von unten mit zwei Metallstiften'):''}</div>
    <p class="meta">${qty}× · ca. ${price}</p><p>${info}</p>
    ${external(shops[i],'Auf Amazon.de suchen')}
    ${i===0?'<button class="link more" data-pinout>Alle 40 Pins ansehen</button>':''}`, 'part-detail')
}
// The layers share the same orthographic camera and origin.
const layers = [['box',5],['board',0],['lead',3],['plate',5],['mx',1],['keys',2],['naked',-1],['set',-1]]
function assembly(controls=false) {
  return `<div class="assembly ${controls?'interactive':'intro-model'}">
    <div class="stack" role="img" aria-label="Explosionsansicht mit vier Tastenkappen, MX-Schaltern, Montageplatte, Pico H, Kabeln und Gehäuse">
      <svg class="guides" viewBox="0 0 116 156" aria-hidden="true">
        ${[0,1,2,3].map(i=>`<path d="M${32.5+i*17.53} ${18.8-i*3.49}v${56}"/>`).join('')}
        ${[[-41,-13],[-41,13],[41,-13],[41,13]].map(([x,y])=>`<path d="M${58+.9205*x-.391*y} ${69.6-.18344*x-.432*y}v43"/>`).join('')}
      </svg>
      ${layers.map(([image,part])=>`<div class="layer ${image}" data-object="${part}">${picture(image)}</div>`).join('')}
    </div>
    ${controls?'':[[2,12,16],[1,88,27],[0,16,63],[3,93,56],[5,89,80]].map(([i,x,y])=>
      `<button class="hot" data-part="${i}" style="left:${x}%;top:${y}%" title="${parts[i][1]}" aria-label="Detailansicht · ${parts[i][1]}">${plus}</button>`).join('')}
    </div>${controls?`<button class="action" id="assemble" aria-pressed="false">${icon('M12 3v15m-5-5 5 5 5-5M4 22h16')}Zusammenbauen</button>`:''}`
}
const pad = (testing=false)=>`<div class="pad ${testing?'test-pad':''}">
  ${picture('top','Macropad mit vier Tasten, von oben')}
  ${functions.map(([name],i)=>`<button aria-label="Taste ${i+1} · ${name}" data-key="${i}" style="--n:${i}"><span>${i+1}</span></button>`).join('')}
</div>`
function layout() {
  return [ 'Lege die Tasten von links nach rechts aus. Wähle eine Taste, um ihre Funktion zu sehen.',
    `<div class="bindings">${functions.map(([name,code],i)=>`<button data-key="${i}">
      <span class="mono">0${i+1}</span>${i<2?name:'Frei · '+name}<span class="signal">${code}</span>
    </button>`).join('')}</div>
    <p class="note">macOS erkennt den Pico als Tastatur ohne Treiberinstallation.</p>`,
    pad()+`<p class="explain" aria-live="polite"></p>`,'layout']
}
function highlightPart(i) {
  $$('.intro-model .layer').forEach(el=>{
    el.classList.toggle('hover',+el.dataset.object===i)
    el.classList.toggle('fade',i!==null && i!==4 && +el.dataset.object!==i)
  })
  $$('[data-part]').forEach(el=>el.classList.toggle('lit', +el.dataset.part===i))
}
function selectKey(i) {
  $$('.layout [data-key]').forEach(t=>t.setAttribute('aria-pressed',String(+t.dataset.key===i)))
  $('.layout .explain').innerHTML = functions[i][2]
}
function setupParts() {
  for (const el of $$('[data-part]')) {
    const i=+el.dataset.part
    el.onpointerenter = e=>{ if(e.pointerType==='mouse') highlightPart(i) }
    el.onpointerleave = ()=>highlightPart(null)
    el.onfocus = ()=>highlightPart(i)
    el.onblur = ()=>highlightPart(null)
    el.onclick = ()=>{ highlightPart(null); detail(i) }
  }
  $('[data-buy]').onclick = shopping
  selectKey(0)
  for(const el of $$('.layout [data-key]')) el.onclick=()=> selectKey(+el.dataset.key)
}

// Physical pin numbers run counterclockwise, viewed from the USB side.
const pinNames = [
  'GP0','GP1','GND','GP2','GP3','GP4','GP5','GND','GP6','GP7',
  'GP8','GP9','GND','GP10','GP11','GP12','GP13','GND','GP14','GP15',
  'GP16','GP17','GND','GP18','GP19','GP20','GP21','GND','GP22','RUN',
  'GP26 / ADC0','GP27 / ADC1','GND / AGND','GP28 / ADC2','ADC_VREF',
  '3V3(OUT)','3V3_EN','GND','VSYS','VBUS'
]
const keyPins = [1,2,4,5]
const pinY = n => 55.7 + 25.4 * (n<=20?n-1:40-n)
function pins(){
  return pinNames.map((name,i)=>{
    const n=i+1, left=n<=20, x=left?391.1:568.9
    return `<g transform="translate(0 ${pinY(n)})" data-pin="${n}" class="pin ${n<=5?'used':''}" aria-label="Pin ${n} · ${name}">
      <path d="M${left?366:594} 0H${x}"/>
      <circle cx="${x}" r="11"/>
      <text x="${left?353:607}" class="pin-number">${n}</text>
      <text x="${left?327:633}" class="pin-name" text-anchor="${left?'end':'start'}">${name}</text>
    </g>`
  }).join('')
}
function picoImage(type='pico') {
  return `<image href="teile/${type}.webp" x="365" y="2" width="230" height="570"/>`
}
const pinSource = 'https://datasheets.raspberrypi.com/pico/Pico-R3-A4-Pinout.pdf'
function pinout(){
  modal(`<h2 id="modal-heading">Pinplan</h2>
    <div class="versions">
      <button aria-pressed="true" data-board="pico">Pico H</button>
      <button aria-pressed="false" data-board="cast">Pico ohne H</button>
    </div>
    <svg class="pinout" viewBox="232 4 526 575" role="img" aria-label="Belegung der 40 Pins des Raspberry Pi Pico mit USB oben">
      ${picoImage()}${pins()}
    </svg>
    <p class="note">Ansicht von oben. Beim Pico H sitzen die Stiftleisten auf der Unterseite. Der Pico ohne H hat halbrunde Randkontakte. Die Nummerierung ist gleich.</p>
    ${external(pinSource,'Offizieller Pinplan von Raspberry Pi (PDF)')}`,'pin-dialog')
  for (const control of $$('[data-board]')) control.onclick=()=>{
    $('.pinout image').setAttribute('href','teile/'+control.dataset.board+'.webp')
    $$('[data-board]').forEach(b=>b.setAttribute('aria-pressed',String(b===control)))
  }
}
function wiring(k) {
  const ground=k===4
  const lines=keyPins.map((n,i)=>{
    const y=57+i*131
    const end=pinY(n)
    const d=`M132 ${y}v-4 Q132 ${y-11} 140 ${y-11} C${175+i*24} ${y-11} ${161+i*26} ${end} 276 ${end}`
    return `<g data-conductor="${i}" class="conductor ${i<k?'wired':''}">
      <path d="${d}" class="gap"/><path d="${d}" class="cable"/>
      <circle cx="132" cy="${y}" r="4.3"/>
      <text x="16" y="${y+46}">0${i+1}</text>
    </g>`
  }).join('')
  const bus = ground?`<g class="ground">
    <path d="M48 425V32H166C207 32 193 ${pinY(3)} 276 ${pinY(3)}" class="gap"/>
    <path d="M48 425V32H166C207 32 193 ${pinY(3)} 276 ${pinY(3)}" class="cable"/>
    ${keyPins.map((n,i)=>`<path d="M48 ${32+131*i}h45q8 0 8 8v17" class="cable"/><circle cx="48" cy="${32+i*131}" r="4"/><circle cx="101" cy="${57+i*131}" r="4.3"/>`).join('')}
  </g>`:''
  return `<div class="connections ${ground?'with-ground':''}">
    <svg class="wire-map" viewBox="0 0 746 578" aria-label="Schalter von unten und Pico von oben, USB oben" role="img">
      ${picoImage()}
      ${keyPins.map((n,i)=>`<image class="switch-bottom" href="teile/bottom.webp" x="55" y="${37+131*i}" width="112" height="129.68"/>`).join('')}
      ${lines}${bus}${pins()}
    </svg>
    ${keyPins.map((n,i)=>`<button aria-label="Leitung von Taste ${i+1}" class="probe" data-wire="${i}" style="top:${(30+131*i)/5.78}%"></button>`).join('')}
    </div><div class="reading" aria-live="polite"></div>`
}
function setupWires() {
  const maps = $$('.connections')
  const compact = matchMedia('(max-width: 880px)')
  function frame() {
    maps.forEach(el=>$('.wire-map',el).setAttribute('viewBox', compact.matches?'0 0 605 578':'0 0 746 578'))
  }
  frame()
  compact.addEventListener('change',frame)
  for(const [k,map] of maps.entries()){
    let locked=k
    const show = i=>{
      const ground=k===4
      $$('[data-conductor]',map).forEach(c=>c.classList.toggle('selected',+c.dataset.conductor===i))
      $$('.probe',map).forEach(t=>t.setAttribute('aria-pressed',String(+t.dataset.wire===i)))
      $$('.pin',map).forEach(pin=>pin.classList.toggle('selected',+pin.dataset.pin===keyPins[i] || (ground&&+pin.dataset.pin===3)))
      map.nextElementSibling.textContent = i===4?'Alle vier Tasten · GND · Pin 3':
        `Taste ${i+1} · GP${i} · Pin ${keyPins[i]}${ground?'  +  GND · Pin 3':''}`
    }
    for (const key of $$('.probe',map)) {
      const i=+key.dataset.wire
      key.onpointerenter=e=>{ if(e.pointerType==='mouse')show(i) }
      key.onpointerleave=()=>show(locked)
      key.onfocus=()=>show(i)
      key.onblur=()=>show(locked)
      key.onclick=()=>{ locked=i===locked?k:i;show(locked) }
    }
    show(k)
  }
  document.addEventListener('click',e=>{ if(e.target.closest('[data-pinout]'))pinout() })
}
function setupAssembly() {
  const btn=$('#assemble')
  const model=$('.interactive')
  btn.onclick=()=>{
    const built = model.classList.toggle('built')
    btn.setAttribute('aria-pressed', String(built))
    $('.stack',model).setAttribute('aria-label',built?'Zusammengebautes Macropad mit vier Tasten':'Explosionsansicht des Macropads')
    btn.innerHTML = built?icon('M12 19V4m-5 5 5-5 5 5M4 22h16')+'Auseinandernehmen':
       icon('M12 3v15m-5-5 5 5 5-5M4 22h16')+'Zusammenbauen'
  }
}
