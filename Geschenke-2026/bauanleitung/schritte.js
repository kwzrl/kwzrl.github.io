const steps = [
  ["Vorbereitung","Die Bauteile"],
  ["Vorbereitung","Die Belegung"],
  ...["GP0","GP1","GP2","GP3"].map((pin,i) => ["Verdrahtung", "Taste "+(i+1)+" an "+pin]),
  ["Verdrahtung","Gemeinsame Masse"],
  ["Montage","Das Gehäuse"],
  ["Einrichtung","CircuitPython"],
  ["Einrichtung","KMK kopieren"],
  ["Einrichtung","Die Datei code.py"],
  ["Einrichtung","Mit dem Mac verknüpfen"],
  ["Funktionstest","Alle vier Tasten testen"]
]
function content(i) {
  if (i===0) return ['Vier Tasten für den Mac mini deines Bruders. Ein Nachmittag und etwa 25–35&nbsp;€ reichen.', partRows(),assembly(),'parts']
  if (i===1) return layout()
  if (i>=2 && i<=6) return connect(i-2)
  if (i===7) return mount()
  return [flash,kmk,fileStep,mac,finish][i-8]()
}

const pinButton = `<button class="link" data-pinout>${icon('M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5M9 9h6v6H9z')}Pinplan öffnen</button>`
const bullets = (...items)=>`<ol class="instructions">${items.map(s=>`<li>${s}</li>`).join('')}</ol>`
function connect(i) {
  const notes = [
    ['Zieh USB ab. Die Buchse zeigt nach oben, die Bauteile zeigen zu dir.', 'Verbinde einen Metallkontakt des ersten Schalters mit <b>GP0</b>, dem Stift oben links neben der LED.', 'Steck die Dupont-Buchse von unten auf den Stift. Prüfe, ob das Kabel am Schalter fest sitzt.'],
    ['Der zweite Schalter von links sendet später den Minecraft-Befehl.', 'Verbinde einen der beiden Metallkontakte mit <b>GP1</b>, dem zweiten Stift von oben auf der linken Seite.', 'Lass den anderen Metallkontakt frei. Die Masseverbindung folgt in Schritt 7.'],
    ['Überspringe Pin 3 am Pico. Den brauchst du gleich für die gemeinsame Masse.', 'Verbinde einen Metallkontakt des dritten Schalters mit <b>GP2</b> an Pin 4.', 'Kontrolliere die Lücke. Zwischen GP1 und GP2 bleibt genau ein Stift frei.'],
    ['Die vierte Taste sitzt rechts außen. Sie bekommt die letzte Signalleitung.', 'Verbinde einen Metallkontakt des letzten Schalters mit <b>GP3</b>, dem fünften Stift von oben links.', 'An jedem Schalter sollte jetzt noch ein Metallkontakt frei sein. Lass USB weiter abgezogen.'],
    ['Ein Tastendruck verbindet den jeweiligen GP-Pin mit der Masse (GND).', 'Verbinde die vier freien Metallkontakte miteinander und mit <b>GND an Pin 3</b>. Isoliere offene Kontakte.', 'Alternativ legst du je ein Kabel zu den GND-Pins 3, 8, 13 und 18. Dioden und Widerstände entfallen.']
  ][i]
  return [notes[0],`<div class="copy"><p>${notes[1]}</p><p>${notes[2]}</p></div>${pinButton}
    <p class="note">Schalter von unten, Pico von oben. Wähle einen Schalter, um seine Leitung zu verfolgen.</p>`,wiring(i),'wiring']
}
function mount() {
  return ['Für MX-Schalter sind Ausschnitte von <b>14&nbsp;×&nbsp;14&nbsp;mm</b> und <b>19,05&nbsp;mm</b> Abstand von Mitte zu Mitte üblich.',
    bullets('Führe die Kabel durch die Platte und lass die Schalter einrasten. Löten ist optional.',
      'Befestige den Pico isoliert in der Box. Lass USB und BOOTSEL zugänglich.',
      'Drück die Kappen gerade auf die Kreuze. Prüfe, ob alle Tasten zurückfedern.'),
    assembly(true),'mount']
}

const bootDiagram = `<svg class="boot-image" viewBox="0 0 550 483" role="img" aria-label="Die weiße BOOTSEL-Taste liegt unter der LED links von der USB-Buchse. Erst drücken, dann USB anschließen.">
  <defs>
    <linearGradient id="veil" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <linearGradient id="rubber"><stop stop-color="#b3b0ac"/><stop offset=".12" stop-color="#eae9e6"/><stop offset=".4" stop-color="#f8f7f6"/><stop offset=".73" stop-color="#ecebe9"/><stop offset=".95" stop-color="#dad9d7"/><stop offset="1" stop-color="#bbbab7"/></linearGradient>
    <linearGradient id="steel"><stop stop-color="#676768"/><stop offset=".1" stop-color="#c5c6c8"/><stop offset=".46" stop-color="#e3e3e3"/><stop offset=".88" stop-color="#b2b3b7"/><stop offset="1" stop-color="#787878"/></linearGradient>
  </defs>
  <g class="usb-head">
    <path d="M-16 -84h32V73h-32z" fill="url(#rubber)"/>
    <rect x="-23" y="3" width="46" height="41" rx="6" fill="url(#rubber)"/>
    <rect x="-34" y="113" width="68" height="46" rx="2.4" fill="url(#steel)" stroke="#86868a"/>
    <rect x="-23" y="130" width="7" height="17" rx="2" fill="#828388"/>
    <rect x="16" y="130" width="7" height="17" rx="2" fill="#828388"/>
    <path d="M-23 132h7l-1 8h-5zM16 132h7l-1 8h-5z" fill="#ccc"/>
    <rect x="-50" y="28" width="100" height="92" rx="9" fill="url(#rubber)" stroke="#d4d3d0"/>
    <g fill="#c4c4c5"><path d="M0 94-5 85H5Z"/><circle cy="55" r="5"/><circle cx="11" cy="68" r="3.3"/><rect x="-14" y="58" width="6" height="6"/></g>
    <path d="M0 55V88M0 79l11-6v-5M0 73l-11-6v-6" fill="none" stroke="#c4c4c5" stroke-width="2.4"/>
  </g>
  <image href="teile/pico.webp" x="202" y="157" width="230" height="570"/>
  <rect x="190" y="387" width="254" height="96" fill="url(#veil)"/>
  <g fill="none" stroke-width="1" stroke="#8e9098">
    <path d="M382 77h64"/><path d="M111 312.4H254" stroke="#1549ed" stroke-width="1.5"/>
  </g>
  <text x="458" y="82" font-size="15">Micro-USB</text>
  <text x="96" y="318" fill="#1549ed" text-anchor="end" font-size="18" font-weight="570">BOOTSEL</text>
  <circle cx="282.2" cy="312.4" r="28" fill="none" stroke="white" stroke-width="5"/>
  <circle cx="282.2" cy="312.4" r="28" fill="none" class="pulse" stroke="#1549ed" stroke-width="3"/>
</svg>`
const folder = `<svg class="folder" viewBox="0 0 300 260" role="img" aria-label="Der entpackte Ordner kmk">
  <defs>
    <linearGradient id="folder-front" x1=".2" y1="0" x2=".24" y2="1">
      <stop stop-color="#86c7ff"/><stop offset=".08" stop-color="#56aafa"/><stop offset=".92" stop-color="#2792ed"/><stop offset="1" stop-color="#0876cf"/>
    </linearGradient>
    <linearGradient id="folder-back" x2="0" y2="1"><stop stop-color="#398edb"/><stop offset=".7" stop-color="#0456a3"/></linearGradient>
    <linearGradient id="paper" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".3" stop-color="#cfdae9"/></linearGradient>
  </defs>
  <path d="M20 45q0-12 12-12h75q7 0 11 4l21 18h129q12 0 12 12v151q0 12-12 12H32q-12 0-12-12Z" fill="url(#folder-back)" stroke="#267dc3"/>
  <rect x="25" y="68" width="250" height="146" rx="7" fill="#dbe4ed"/>
  <rect x="23" y="74" width="254" height="146" rx="7" fill="url(#paper)"/>
  <path d="M18 94q0-10 10-10h81q7 0 14-4l14-10q6-4 14-4h120q11 0 11 11l-2 137q0 15-12 15H31q-11 0-11-15Z" fill="url(#folder-front)" stroke="#378bd8"/>
  <path d="M20 95q0-9 10-9h80q7 0 14-4l14-10q6-4 13-4h119q10 0 10 10" fill="none" stroke="#bce4ff" stroke-width="2.5"/>
  <text x="150" y="166" fill="#fff" font-size="53" font-weight="540" letter-spacing="-2" text-anchor="middle">kmk</text>
</svg>`
function flash(){
  return ['Lade die stabile <code>.uf2</code>-Datei für deine Platine. Verwende ein USB-Datenkabel.',
    `<div class="downloads">${external('https://circuitpython.org/board/raspberry_pi_pico/','Pico H') }
      ${external('https://circuitpython.org/board/raspberry_pi_pico_w/','Pico WH')}</div>`+
    bullets('Halte die weiße Taste <b>BOOTSEL</b> gedrückt, verbinde den Pico mit dem Mac und lass die Taste los.',
      'Zieh die <code>.uf2</code>-Datei im Finder auf das Laufwerk <code>RPI-RP2</code>.',
      'Warte auf den Neustart. Das Laufwerk heißt jetzt <code>CIRCUITPY</code>.')+
    '<p class="note desktop">Kein Laufwerk zu sehen? Prüfe das Kabel und steck den Pico bei gedrückter BOOTSEL-Taste erneut an.</p>',
    bootDiagram+`<button class="action" id="plug">${icon('M4 10a8 8 0 1 1 2 8M4 4v6h6')}Anschluss zeigen</button>`,'flash']
}
function kmk(){
  return ['KMK liest die vier Schalter aus und sendet die passenden Tastendrücke an den Mac.',
    external('https://github.com/KMKfw/kmk_firmware','KMK auf GitHub öffnen')+
    bullets('Wähle <b>Code → Download ZIP</b> und entpacke die Datei auf dem Mac.',
      'Kopiere aus <code>kmk_firmware-main</code> den Ordner <code>kmk</code> direkt auf <code>CIRCUITPY</code>.',
      'Prüfe im Finder, ob <code>kmk_keyboard.py</code> im kopierten Ordner liegt.')+
    external('https://github.com/KMKfw/kmk_firmware/blob/main/docs/en/Getting_Started.md','KMK-Anleitung (Englisch)','link secondary'),
    `<div class="transfer">${folder}
      <svg class="transfer-arrow" viewBox="0 0 140 100" aria-hidden="true">
        <path d="M5 8C16 65 64 84 130 84" stroke="#858a92" stroke-dasharray="4 5" stroke-width="1.6" fill="none"/>
        <path d="m122 76 10 8-10 8" stroke="#1549ed" stroke-width="2.3" fill="none"/>
      </svg>${picture('drive','Laufwerk CIRCUITPY','drive')}
    </div><div class="path">CIRCUITPY <span>›</span> kmk <span>›</span> kmk_keyboard.py</div>`,'kmk']
}
function fileStep(){
  const listing = python.split('\n').map(line=>{
    const tokens = line
      .replace(/#.*|"[^"]*"|\b(?:from|import|if|True|False|KC|board|Tap|Delay|Macros|KMKKeyboard|KeysScanner)\b/g,
        word=>`<span class="${word[0]==='#'?'comment':word[0]==='"'?'string':/^(from|import|if|True|False)$/.test(word)?'keyword':'name'}">${word}</span>`)
    return `<span class="code-line">${tokens}</span>`
  }).join('\n')
  return ['Speichere <code>code.py</code> auf <code>CIRCUITPY</code> neben <code>kmk</code>. Die Belegung gilt sofort.',
    `<div class="file-actions"><a class="action primary" download="code.py" href="data:text/plain;charset=utf-8,${encodeURIComponent(python)}">
      ${icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4')}code.py laden</a>
      <button class="action" id="copy">${icon('M9 9h12v12H9zM5 15H3V3h12v2')}Code kopieren</button></div>
    <p>Speichere kopierten Code als reinen Text mit der Endung <code>.py</code> ohne zusätzliches <code>.txt</code>.</p>
    <h3>Deutsches Tastaturlayout</h3>
    <p>Der Pico tippt wie eine US-Tastatur. Am deutschen Mac sind <b>y und z vertauscht</b>. Für <b>/</b> sendet der Code <b>Shift + 7</b>. „gamemode creative“ enthält kein y oder z.</p>
    <p class="note">Für „/time set day“ musst du das y anpassen. Du kannst Claude Code bitten, den Befehl in dieser Datei zu ändern.</p>`,
    `<pre tabindex="0" aria-label="Quellcode der Datei code.py">${listing}</pre>
     <button id="expand" aria-label="Ganzen Code anzeigen" title="Ganzen Code anzeigen">${icon('M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6')}</button>`,'code']
}
function mac(){
  return ['Schließe das Macropad am Mac mini an und wähle das deutsche Tastaturlayout.',
    `<div class="assign">
      <h3>Diktat mit Taste 1 <span>F18</span></h3>
      <p>Aktiviere „Diktat“ in „Systemeinstellungen“ → „Tastatur“. Wähle „Kurzbefehl“ → „Anpassen“ und drück Taste 1.</p>
      <h3>Minecraft mit Taste 2</h3>
      <p>Prüfe in Minecraft, ob <b>T</b> den Chat öffnet.</p>
      <h3>Freie Tasten 3 und 4 <span>F19 · F20</span></h3>
      <p>Öffne in „Kurzbefehle“ z. B. „Discord öffnen“. Wähle „Details“ → „Tastaturkurzbefehl hinzufügen“ und drück Taste 3 oder 4.</p>
    </div>`,
    `<div class="mac-mini">${picture('computer','Mac mini mit angeschlossenem USB-Datenkabel')}
      <span>Zum Pico</span></div>`,'mac']
}
function finish(){
  return ['Starte den Test und drück jede Taste am angeschlossenen Macropad.',
    `<button id="listen" class="action primary">Tastentest starten</button>
    <p class="note">macOS kann F18, F19 und F20 abfangen. Prüfe die Aktionen dann direkt in den Apps.</p>`+
    bullets('Teste Diktat in einer Notiz und probiere die zwei Kurzbefehle aus.',
      'Drück Taste 2 in einer eigenen Minecraft-Welt mit Befehlsrechten. Der Kreativmodus sollte starten.',
      'Zieh USB ab und schließe das Gehäuse. Jetzt kann das Pad unter den Baum.'),
    pad(true)+`<div class="test-state" role="status">Wähle eine Taste für eine Vorschau.</div>`,'test']
}
