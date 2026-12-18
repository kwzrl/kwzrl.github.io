(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))n(t);new MutationObserver(t=>{for(const i of t)if(i.type==="childList")for(const l of i.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function s(t){const i={};return t.integrity&&(i.integrity=t.integrity),t.referrerPolicy&&(i.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?i.credentials="include":t.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(t){if(t.ep)return;t.ep=!0;const i=s(t);fetch(t.href,i)}})();const ka="26 Oct 2026",ea=[{name:"Yapcam",note:"Free and open source",usd:0,hi:!0},{name:"Cap",note:"Desktop license, per year",usd:29},{name:"CleanShot X",note:"Basic, one year of updates",usd:35},{name:"Screen Studio",note:"$9 a month, billed yearly",usd:108},{name:"Shotbase",note:"Pro, $13 a month, billed yearly",usd:156},{name:"Tella",note:"Pro, $13 a month, billed yearly",usd:156},{name:"Loom",note:"Business, $18 a month",usd:216}],$a=[["Yapcam",0,!0],["Cap Pro",12],["Loom Business",18],["Shotbase Pro",25],["Screen Studio",29]],sa=216,Ma=29,ta=([a,e,s],n)=>`
  <li class="prc__row${s?" is-hi":""}" style="--f:${e/n}">
    <span class="prc__bar"><i></i></span>
    <span class="prc__name">${a}</span>
    <span class="prc__val"><sup>$</sup>${e}</span>
  </li>`;function Sa(a){a.className="k-sec prc",a.id="compare",a.innerHTML=`
    <div class="prc__panel rv">
      <div class="prc__stats">
        <div><b>$0</b><span>Every feature, every year</span></div>
        <div><b>#1</b><span>Cheapest of the 7 recorders below</span></div>
        <div><b>0</b><span>Subscriptions, watermarks, accounts</span></div>
        <p class="prc__mark" aria-hidden="true">Yapcam</p>
      </div>
      <div class="prc__chart">
        <h3>Price for the first year</h3>
        <ol>${ea.slice(0,6).map(e=>ta([e.name,e.usd,e.hi],sa)).join("")}</ol>
      </div>
      <div class="prc__chart">
        <h3>Price per month</h3>
        <ol>${$a.map(e=>ta(e,Ma)).join("")}</ol>
      </div>
    </div>

    <div class="bm">
      <div class="bm__in">
        <div class="bm__head">
          <h2 class="bm__h kh kh--l rv">Ranked #1 on price.</h2>
          <p class="bm__lede kh-lede rv">What one person pays for the first year of commercial use, the cheapest way each app sells it. <b>Yapcam costs nothing, now and later.</b></p>
        </div>
        <ol class="bm__list">
          ${ea.map((e,s)=>`
            <li class="bm__row${e.hi?" is-hi":""}" style="--f:${Math.max(e.usd/sa,.004)};--d:${s*70}">
              <span class="bm__rank">${s+1}</span>
              <span class="bm__name"><span>${e.name}</span><em>${e.note}</em></span>
              <span class="bm__track"><i></i></span>
              <span class="bm__val">${e.usd?`$${e.usd}`:"Free"}</span>
            </li>`).join("")}
        </ol>
        <p class="bm__src">Prices from each vendor's pricing page on ${ka}, in US dollars before tax. Cap is also free for personal use. Names are trademarks of their owners.</p>
      </div>
    </div>`;for(const[e,s]of[[a,".prc__panel"],[a.querySelector(".bm"),".bm__list"]]){const n=new IntersectionObserver(([t])=>{t.isIntersecting&&(e.classList.add("is-in"),n.disconnect())},{threshold:.25});n.observe(a.querySelector(s))}}const La=Object.freeze(Object.defineProperty({__proto__:null,mount:Sa},Symbol.toStringTag,{value:"Module"})),Ea=[["Is Yapcam really free?","<p>Yes. Every feature, with no trial, no paid tier and no watermark. The code is open source under the Apache License 2.0.</p>"],["Which Mac do I need?","<p>macOS 15 or later on Apple Silicon. Intel Macs and macOS 13 or 14 are not supported yet.</p>"],["Where do my recordings go?",'<p data-claim-not="updates">Into a folder you choose. Recording, captions and export all run on your Mac. There are no Yapcam servers, so nothing is uploaded.</p><p data-claim="updates">Into a folder you choose. Recording, captions and export all run on your Mac, and nothing is uploaded. Yapcam does ask yapcam.app for a new version: at every launch and once a day. That request names your Yapcam version and nothing else: no recordings, no account, no data about your Mac. Turn it off with <b>Automatically check for updates</b> in Settings.</p>'],["How do I get updates?",'<p data-claim="updates">Yapcam checks yapcam.app for a new version at every launch and once a day. When there is one, <b>Update</b> appears in the toolbar and opens the update window, where you install it. <b>Hide</b> puts the notice away until the next version. You can turn the check off with <b>Automatically check for updates</b> in Settings, or check yourself with <b>Check for Updates…</b> in the menu. Your projects stay where they are, and every version is also on <a href="https://github.com/kwzrl/yapcam/releases" rel="noopener">GitHub Releases</a>.</p><p data-claim-not="updates">Yapcam does not check for updates yet. New versions appear on <a href="https://github.com/kwzrl/yapcam/releases" rel="noopener">GitHub Releases</a>; download the new version and replace the app in your Applications folder. Your projects stay where they are.</p>'],["Can I build it from source?",`<p>Yes. You need macOS 15, Apple Silicon, Xcode 26 and Rust stable.</p><pre><span class="c"># clone, build, open</span>
git clone https://github.com/kwzrl/yapcam
cd yapcam &amp;&amp; scripts/build-app.sh
open build/Yapcam.app</pre>`],["What does this website collect?",'<p>yapcam.app is hosted by Vercel. Like any web host, Vercel logs requests to run and protect the site, including your IP address and browser. See the <a href="https://vercel.com/legal/privacy-policy" rel="noopener">Vercel privacy policy</a>.</p><p>Visitor numbers come from Vercel Web Analytics. It sets no cookies and builds no profiles of you, so there is no consent banner. It counts page views, the page you came from, your country and your type of device.</p><p>The download comes from GitHub, where the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">GitHub privacy statement</a> applies.</p><p>The app itself only checks yapcam.app/appcast.xml for updates, at launch unless you turn this off in Settings. The request names your Yapcam version, and like any web request it shows your IP address and preferred languages. Updates and their release notes come from GitHub. Yapcam sends nothing else: no recordings, no account, no hardware details.</p>',"privacy"],["Something broke. Where do I report it?",'<p>Open an issue on <a href="https://github.com/kwzrl/yapcam/issues" rel="noopener">GitHub</a> with your macOS version and what you did. Ideas and feedback are welcome there too. Yapcam is early and moving fast, so expect rough edges and frequent updates.</p>']];function Aa(a){a.className="k-sec fq",a.id="faq",a.innerHTML=`
    <h2 class="fq__h kh kh--c rv" id="faq-title">Frequently asked questions</h2>
    <div class="fq__list">
      ${Ea.map(([s,n,t])=>`<details${t?` id="${t}"`:""}><summary>${s}<i aria-hidden="true"></i></summary><div class="fq__a">${n}</div></details>`).join("")}
    </div>`;const e=location.hash&&a.querySelector(location.hash);e?.tagName==="DETAILS"&&(e.open=!0)}const Ca=Object.freeze(Object.defineProperty({__proto__:null,mount:Aa},Symbol.toStringTag,{value:"Module"}));function Ta(a){a.className="k-sec kin",a.id="headline",a.innerHTML=`
    <p class="kin__p rv">
      <span class="k-dim">Yapcam is a screen recorder for Mac. It</span> zooms in where you click
      <span class="kin__chip kin__chip--zoom" aria-hidden="true"><i class="kin__mini"><b></b><u></u></i></span><span class="k-dim">,</span>
      smooths your cursor
      <span class="kin__chip kin__chip--cursor" aria-hidden="true"><svg viewBox="0 0 56 40"><path class="raw" d="M8 30c4-3 5-9 9-8s3 6 7 4 4-10 8-9 4 7 8 5 5-8 8-9"/><path class="smooth" d="M8 30C18 26 22 16 30 16s14-4 18-9"/></svg></span><span class="k-dim">,</span> keeps your face in the corner
      <span class="kin__chip kin__chip--cam" aria-hidden="true"><video src="/assets/cam/cam.mp4" poster="/assets/cam/cam.jpg" autoplay muted loop playsinline></video></span>
      <span class="k-dim">and costs</span>
      <span class="kin__chip kin__chip--price">$0</span><span class="k-dim">.</span>
    </p>`}const za=Object.freeze(Object.defineProperty({__proto__:null,mount:Ta},Symbol.toStringTag,{value:"Module"})),X={agent:!1,overlays:!1,loupe:!1,camera:!0,uhd:!1,updates:!0};function Pa(a=document){for(const e of a.querySelectorAll("[data-claim]"))X[e.dataset.claim]?e.removeAttribute("data-claim"):e.remove();for(const e of a.querySelectorAll("[data-claim-not]"))X[e.dataset.claimNot]&&e.remove()}const va=matchMedia("(prefers-reduced-motion: reduce)"),x=a=>new Promise(e=>setTimeout(e,a)),_=(a,e=document)=>e.querySelector(a),S=(a,e=document)=>[...e.querySelectorAll(a)],ja={display:'<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.5V20"/>',macwindow:'<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18"/><circle cx="6" cy="6.8" r=".4"/><circle cx="8" cy="6.8" r=".4"/>',"rect.dashed":'<rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke-dasharray="3 2.4"/>',video:'<rect x="3" y="6.5" width="12.5" height="11" rx="2.2"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/>',mic:'<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5v3"/>',speaker:'<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',film:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7.5 4.5v15M16.5 4.5v15M3.5 9h4M3.5 15h4M16.5 9h4M16.5 15h4"/>',folder:'<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"/>',xmark:'<path d="M7 7l10 10M17 7 7 17"/>',gearshape:'<circle cx="12" cy="12" r="3"/><path d="M10.3 3.5h3.4l.5 2.4 1.7.9 2.3-.8 1.7 2.9-1.8 1.6v2l1.8 1.6-1.7 2.9-2.3-.8-1.7.9-.5 2.4h-3.4l-.5-2.4-1.7-.9-2.3.8-1.7-2.9 1.8-1.6v-2L3.9 9.4l1.7-2.9 2.3.8 1.7-.9z"/>',check:'<path d="M5 12.5l4.5 4.5L19 7"/>',"chevron.down":'<path d="M7 10l5 5 5-5"/>',bubble:'<path d="M5 5.5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-8l-4.5 3.5V16.5H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z"/>',blocks:'<rect x="3.5" y="3.5" width="10" height="10" rx="2"/><circle cx="15.5" cy="15.5" r="5"/>',wand:'<path d="M4 20 15 9M13.5 5.5l1.5-1.5M18.5 10.5l1.5-1.5M17 3v3M21 7h-3"/>',undo:'<path d="M9 7 5 11l4 4"/><path d="M5 11h9a5 5 0 0 1 0 10h-2"/>',redo:'<path d="m15 7 4 4-4 4"/><path d="M19 11h-9a5 5 0 0 0 0 10h2"/>',ellipsis:'<circle cx="6" cy="12" r=".9"/><circle cx="12" cy="12" r=".9"/><circle cx="18" cy="12" r=".9"/>',photo:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="m4 18 5.5-5 4 3.5L17 13l3.5 3"/>',cursor:'<path d="M6 3.5 18.5 13l-5.8.9 3.4 6.3-2.3 1.2-3.3-6.3L6 19z"/>',"cam.layout":'<rect x="3" y="4.5" width="18" height="15" rx="2.2"/><circle cx="16" cy="13" r="1.6"/><path d="M13 17.5a3 3 0 0 1 6 0"/>',"cam.style":'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="12" cy="10.5" r="2.6"/><path d="M7.5 18a4.5 4.5 0 0 1 9 0"/>',captions:'<path d="M5 4.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 3.5v-3.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><path d="M7 9.5h10M7 12.5h6"/>',quote:'<path d="M4 6h16M4 10h10M4 14h16M4 18h8"/>',command:'<path d="M9 9V6.5A2.5 2.5 0 1 0 6.5 9H9zm0 0h6m-6 0v6m6-6V6.5A2.5 2.5 0 1 1 17.5 9H15zm0 0v6m0 0h-6m6 0v2.5a2.5 2.5 0 1 0 2.5-2.5H15zm-6 0v2.5A2.5 2.5 0 1 1 6.5 15H9z"/>',anim:'<path d="M4 18c4 0 4-12 8-12s4 12 8 12"/><circle cx="4" cy="18" r="1.3"/><circle cx="20" cy="18" r="1.3"/>',textformat:'<path d="M3 18 8 6l5 12M4.8 14h6.4M15 10.5h5.5M17.75 10.5V18"/>',crop:'<path d="M6.5 3v13.5H21M3 6.5h13.5V21"/>',mask:'<rect x="4" y="5.5" width="16" height="13" rx="2" stroke-dasharray="2.6 2.2"/>',iphone:'<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M10.5 5.5h3"/>',pq:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9.5 5 2.5-5 2.5z"/>',"zoom.in":'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5h5M10.5 8v5"/>',"zoom.out":'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5h5"/>',back:'<path d="M6 5v14M18 5 9 12l9 7z"/>',fwd:'<path d="M18 5v14M6 5l9 7-9 7z"/>',play:'<path d="M7 4.5v15l12-7.5z"/>',pause:'<path d="M8 5v14M16 5v14"/>',scissors:'<circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.5 8.5 20 17M8.5 15.5 20 7"/>',split:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M12 5.5v13"/>',trash:'<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',snap:'<path d="M12 4v16M3 12h5M16 12h5M6 9.5 8.5 12 6 14.5M18 9.5 15.5 12l2.5 2.5"/>',"arrow.up":'<path d="M12 19V5M6 11l6-6 6 6"/>',sparkles:'<path d="M10 3.5 11.6 8.4 16.5 10 11.6 11.6 10 16.5 8.4 11.6 3.5 10 8.4 8.4z"/><path d="M17.5 14.5 18.3 16.7 20.5 17.5 18.3 18.3 17.5 20.5 16.7 18.3 14.5 17.5 16.7 16.7z"/>',compose:'<path d="M11 4.5H6a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h11.5a2 2 0 0 0 2-2v-5"/><path d="M17.5 3.5 20.5 6.5 13 14H10v-3z"/>',scope:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',ibeam:'<path d="M9 4h6M9 20h6M12 4v16M5 9 3 12l2 3M19 9l2 3-2 3"/>',brush:'<path d="M14.5 4.5 19.5 9.5 11 18l-5-5z"/><path d="M6 13c-2 0-3 2-3 4.5V20h2.5C8 20 10 19 11 18"/>',gauge:'<path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 4-5"/>',sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',flag:'<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',stop:'<circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1"/>',restart:'<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4.5V9h4.5"/>',lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',dock:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M6 16.5h12"/><path d="M8 16.5v-.5M12 16.5v-.5M16 16.5v-.5"/>',notes:'<rect x="4.5" y="3.5" width="15" height="17" rx="2.2"/><path d="M8 8.5h8M8 12h8M8 15.5h5"/>',globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.8 3 2.8 14 0 17M12 3.5c-2.8 3-2.8 14 0 17"/>',clipboard:'<rect x="5" y="4.5" width="14" height="16.5" rx="2.2"/><path d="M9 4.5V3.5h6v1M9 11h6M9 15h4"/>',keyboard:'<rect x="2.5" y="6" width="19" height="12" rx="2.2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8"/>',music:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',wave:'<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/>',recover:'<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>',frame:'<rect x="3" y="3" width="18" height="18" rx="3"/><rect x="7" y="7" width="10" height="10" rx="1.5"/>',person:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',cmdk:'<rect x="3" y="3.5" width="18" height="17" rx="3"/><path d="M7 9h10M7 13h6"/>',"eye.slash":'<path d="M3 12s3.5-6 9-6c1.7 0 3.2.6 4.5 1.3M21 12s-3.5 6-9 6c-1.7 0-3.2-.6-4.5-1.3"/><path d="M4 20 20 4"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'},d=(a,e="")=>`<svg viewBox="0 0 24 24" class="${e}" aria-hidden="true">${ja[a]||""}</svg>`;function Ha(a=document){S(".fit",a).forEach(e=>{const s=e.firstElementChild,n=parseFloat(getComputedStyle(e).getPropertyValue("--w"))||1440;new ResizeObserver(([t])=>s.style.setProperty("--s",t.contentRect.width/n)).observe(e)})}class Y{constructor(e,s,{threshold:n=.3,once:t}={}){this.el=e,this.steps=s,this.run=0,this.once=t,this.io=new IntersectionObserver(([i])=>{this.visible=i.isIntersecting,this.visible?this.start():this.stop()},{threshold:n}),this.io.observe(e)}async start(){if(this.active)return;this.active=!0;const e=++this.run;do for(const s of this.steps){if(!this.active||e!==this.run)return;await s()}while(!this.once&&this.active&&e===this.run&&!va.matches);this.active=!1}stop(){this.active=!1,this.run++}restart(e){e&&(this.steps=e),this.stop(),this.visible&&this.start()}}const qa=a=>a.map((e,s)=>`<span class="ln">${s+1}</span>${e}`).join(`
`),_a={code:()=>`
    <div class="wbar"><i></i><i></i><i></i><b>checkout.ts · shop</b></div>
    <div class="wbody">
      <div class="wside">cart.ts<br><span class="on">checkout.ts</span><br>money.ts<br>tax.ts<br>receipt.tsx<br>api.ts</div>
      <div class="wcode">${qa(['<span class="k">import</span> { Item } <span class="k">from</span> <span class="s">"./cart"</span>',"",'<span class="k">export function</span> <span class="f">total</span>(items: Item[]) {','  <span class="k">let</span> cents = <span class="n">0</span>','  <span class="k">for</span> (<span class="k">const</span> item <span class="k">of</span> items) {','<span class="hit" data-target>    cents += Math.<span class="f">round</span>(item.price * <span class="n">100</span>) * item.qty</span>',"  }",'  <span class="k">return</span> cents / <span class="n">100</span>',"}","",'<span class="c">// 2 × 9.99 is 19.98 again</span>'])}</div>
    </div>`,design:()=>`
    <div class="wbar"><i></i><i></i><i></i><b>Onboarding · Screen 2</b></div>
    <div class="wbody">
      <div class="wside">Pages<br>Welcome<br><span class="on">Screen 2</span><br>Permissions<br>Done</div>
      <div class="wdesign"><div class="wart"><div class="img"></div><div class="t"></div><div class="p"></div><div class="p s"></div><div class="cta" data-target>Start</div></div></div>
      <div class="wpanel"><b>Text</b><div class="row"><span>Size</span><span>34</span></div><div class="row"><span>Weight</span><span>600</span></div><div class="row"><span>Tracking</span><span>-3%</span></div><div class="row"><span>Lines</span><span>2</span></div></div>
    </div>`,term:()=>`
    <div class="wbar"><i></i><i></i><i></i><b>zsh · api</b></div>
    <div class="wbody"><div class="wterm"><span class="d">~/api</span> npm test

<span class="g">✓</span> orders › creates an order <span class="d">(12 ms)</span>
<span class="g">✓</span> orders › applies coupon <span class="d">(8 ms)</span>
<span class="r">✕</span> orders › totals two items <span class="d">(4 ms)</span>

  Expected: <span class="g">19.98</span>
  Received: <span class="r" data-target>19.97</span>

<span class="d">Tests:</span> <span class="r">1 failed</span>, <span class="g">2 passed</span>, 3 total
<span class="d">Time:</span>  <span class="y">0.84 s</span></div></div>`,keys:()=>`
    <div class="wbar"><i></i><i></i><i></i><b>Settings · Acme</b></div>
    <div class="wbody"><div class="wweb wkeys"><div class="nav-b"><b>Settings</b><span>General</span><span>Team</span><span>API</span></div>
      <div class="kf"><span>Owner</span><div class="kv" data-secret="mail">lena.hartmann@acme.app</div></div>
      <div class="kf"><span>Secret key</span><div class="kv mono" data-secret="key">sk_live_51Hc7Ezq0aB2fXr9LmWQ</div></div>
      <div class="kf"><span>Webhook</span><div class="kv mono">https://acme.app/hooks/pay</div></div>
      <div class="btns"><span data-target>Roll key</span><span>Copy</span></div></div></div>`,sheet:()=>`
    <div class="wbar"><i></i><i></i><i></i><b>Growth 2026 · Sheets</b></div>
    <div class="wbody"><div class="wsheet">
      <div class="ws-tools"><span>100%</span><span>$</span><span>%</span><span>.0</span><span>123</span><span class="b">B</span><span class="i">I</span></div>
      <div class="ws-grid">
        <i></i><i>A</i><i>B</i><i>C</i><i class="on">D</i><i>E</i>
        ${[["Month","Signups","Active","Revenue"],["Jan","120","80","$900"],["Feb","180","130","$1,400"],["Mar","260","190","$2,100"],["Apr","410","300","$3,300"],["May","620","470","$5,200"],["Jun","880","690","$7,600"]].map((a,e)=>`<i>${e+1}</i>${a.map((s,n)=>`<span class="${e?"":"hd"}${n===3&&e?" sel":""}"${n===3&&e===6?" data-target":""}>${s}</span>`).join("")}<span></span>`).join("")}
      </div>
    </div></div>`,slides:()=>`
    <div class="wbar"><i></i><i></i><i></i><b>Q3 review · Keynote</b></div>
    <div class="wbody">
      <div class="wthumbs"><i></i><i class="on"></i><i></i><i></i></div>
      <div class="wslides"><div class="wslide">
        <h5>Revenue, quarter by quarter</h5>
        <div class="bars"><i style="--h:32%"></i><i style="--h:48%"></i><i style="--h:61%"></i><i class="hi" style="--h:88%" data-target></i></div>
        <p>Q1 · Q2 · Q3 · Q4</p>
      </div></div>
    </div>`,web:()=>`
    <div class="wbar"><i></i><i></i><i></i><b>acme.app</b></div>
    <div class="wbody"><div class="wweb"><div class="nav-b"><b>Acme</b><span>Product</span><span>Pricing</span><span>Docs</span></div>
      <h4>Invoices that send themselves.</h4><p>Connect your bank once. Acme matches, reminds and files.</p>
      <div class="btns"><span data-target>Start free</span><span>Book a demo</span></div>
      <div class="cards"><i></i><i></i><i></i></div></div></div>`},Oa='<svg viewBox="0 0 24 24"><path d="M5 2.5 19.5 13.6l-6.6.8 3.9 7.4-2.7 1.4-3.8-7.4L5 20.4z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg>',Ia=["/assets/cam/cam.mp4","/assets/cam/cam2.mp4"];function T({win:a="code",wall:e="slate",cam:s=1,cls:n=""}={}){return`<div class="stage ${n}" data-wall="${e}">
    <div class="stage__view">
      <div class="stage__win" data-win="${a}">${_a[a]()}</div>
      <div class="ripple"></div>
      <div class="cursor">${Oa}</div>
    </div>
    ${s!==!1?`<div class="cam"><video src="${Ia[+s]}" poster="/assets/cam/cam.jpg" autoplay muted loop playsinline aria-hidden="true"></video></div>`:""}
  </div>`}function G(a,e=.4,s=.5){const n=a.querySelector(".stage__view"),t=a.querySelector("[data-target]");if(!t)return{x:55,y:55};let i=0,l=0,p=t;for(;p&&p!==n;)i+=p.offsetLeft,l+=p.offsetTop,p=p.offsetParent;return{x:(i+t.offsetWidth*e)/n.offsetWidth*100,y:(l+t.offsetHeight*s)/n.offsetHeight*100}}function z(a,e,s){s!=null&&a.style.setProperty("--ct",s+"ms"),a.style.setProperty("--cx",e.x+"%"),a.style.setProperty("--cy",e.y+"%")}function fa(a){a.classList.remove("is-click"),a.offsetWidth,a.classList.add("is-click")}function H(a,e,s){e&&(a.style.setProperty("--zx",e.x+"%"),a.style.setProperty("--zy",e.y+"%")),a.style.setProperty("--z",s)}function Ra(a,e){const s=a.querySelector(".stage__win");s.dataset.win=e,s.innerHTML=_a[e]()}const Z=[{name:"Original",hex:null},{name:"Deep Slate",hex:"#182B42",c2:"#706988",a:115},{name:"Quiet Dawn",hex:"#F2D6BC",c2:"#7599BD",a:-20},{name:"Soft Sage",hex:"#C4D5BE",c2:"#466D63",a:35},{name:"Clear Lagoon",hex:"#0B5967",c2:"#79C8BD",a:80},{name:"Warm Ember",hex:"#3D253E",c2:"#D99569",a:20},{name:"Evening Violet",hex:"#3A376A",c2:"#C4ACC9",a:135}],Ba=[{win:"sheet",w:923,label:"Revenue sheet"},{win:"design",w:413,label:"Onboarding screen"},{win:"term",w:413,label:"Test run"},{win:"web",w:389,label:"Landing page"},{win:"keys",w:418,label:"API settings"},{win:"design",w:392,label:"Button states"},{win:"code",w:418,label:"Pull request"},{win:"web",w:418,label:"Pricing page"},{win:"term",w:1210,label:"Deploy"}],ya=a=>a.hex?`linear-gradient(${90+a.a}deg, ${a.hex}, ${a.c2})`:"none",na=a=>a.hex?`background:${ya(a)}`:"background:conic-gradient(#e2554f, #f2c94c, #5fb36b, #4a90d9, #9b6bd6, #e2554f)";function Ya(a){a.className="k-sec hx",a.id="hex-colors",a.innerHTML=`
    <div class="hx__head">
      <h2 class="hx__h kh kh--l"><span class="kh__l">Pick a background</span> <span class="kh__l kh__dim hx__hex" data-hex>#182B42</span> <span class="kh__l">Get the <span class="hx__exact" data-exact>exact color</span></span></h2>
      <p class="hx__lede kh-lede">182 wallpapers, a solid color or your own image. Yapcam paints it <b>behind your window, and only there.</b> Pick a swatch.</p>
    </div>
    <div class="hx__bar">
      <div class="hx__status" data-status><span class="hx__sdot" data-sdot></span><span data-stext>As recorded</span></div>
      <div class="hx__swatches" role="radiogroup" aria-label="Background">
        ${Z.map((h,r)=>`<button role="radio" aria-checked="${r===0}" data-sw="${r}"><span class="hx__dot" style="${na(h)}"></span>${h.name}</button>`).join("")}
      </div>
    </div>
    <div class="hx__rail" data-rail>
      ${Ba.map(h=>`<figure class="hx__card" style="--w:${h.w}">
        <div class="hx__img">${T({win:h.win,cam:!1,cls:"hx__take"})}</div>
        <figcaption>${h.label}</figcaption>
      </figure>`).join("")}
    </div>
  `;const e=S(".hx__take",a),s=S("[data-sw]",a),n=_("[data-hex]",a),t=_("[data-exact]",a);let i=0;const l=async(h,r)=>{const u=++i,y=Z[h];s.forEach((c,v)=>c.setAttribute("aria-checked",v===h)),y.hex?(n.textContent=y.hex,t.style.color=y.c2):t.style.color="",_("[data-stext]",a).innerHTML=y.hex?`Background <span>${y.hex}</span>`:"As recorded",_("[data-sdot]",a).style.cssText=na(y),a.classList.toggle("is-raw",!y.hex),e.forEach((c,v)=>setTimeout(()=>{u===i&&c.style.setProperty("--wall",ya(y))},r?v*60:v*90))};s.forEach(h=>h.addEventListener("click",()=>{p.stop(),l(+h.dataset.sw,!0)}));const p=new Y(a,Z.slice(1).map((h,r)=>async()=>{l(r+1),await x(3200)}),{threshold:.25});l(0)}const Fa=Object.freeze(Object.defineProperty({__proto__:null,mount:Ya},Symbol.toStringTag,{value:"Module"})),W=2;function Wa(a){a.className="k-sec nk",a.id="native-2k";const e=T({win:"sheet",wall:"slate",cam:0,cls:"nk__stage"});a.innerHTML=`
    <h2 class="nk__h kh kh--c" id="nk-title"><span class="kh__l">1080p60</span> <span class="kh__l">Every detail counts</span></h2>
    <div class="nk__frame">
      <div class="nk__img">
        ${e}
        <div class="nk__lens" aria-hidden="true"><div class="nk__lens-in">${e}</div><span>${W}×</span></div>
        <span class="nk__tag nk__tag--l">1920 × 1080 px · 60 fps</span>
        <span class="nk__tag nk__tag--r">Move to look closer</span>
      </div>
    </div>
    <div class="nk__foot">
      <p class="kh-lede kh-lede--c">Yapcam records your screen at its own pixel size and <b>exports 1080p at 60 fps.</b> Move over the take to look closer.</p>
    </div>`;const s=a.querySelector(".nk__img"),n=a.querySelector(".nk__lens"),t=a.querySelector(".nk__lens-in"),i=(p,h)=>{const r=n.offsetWidth/2,u=s.getBoundingClientRect();t.style.width=u.width+"px",t.style.height=u.height+"px",n.style.transform=`translate(${p-r}px, ${h-r}px)`,t.style.transform=`translate(${r-p*W}px, ${r-h*W}px) scale(${W})`};s.addEventListener("pointermove",p=>{const h=s.getBoundingClientRect();s.classList.add("is-looking"),i(p.clientX-h.left,p.clientY-h.top)}),s.addEventListener("pointerleave",()=>s.classList.remove("is-looking"));const l=()=>{const p=s.getBoundingClientRect();s.classList.contains("is-looking")||i(p.width*.62,p.height*.62)};new ResizeObserver(l).observe(s)}const Da=Object.freeze(Object.defineProperty({__proto__:null,mount:Wa},Symbol.toStringTag,{value:"Module"})),R=1312,B=738,Va={drag:a=>({x:150+a*1040,y:590-Math.sin(a*Math.PI*.85)*380-a*40}),circle:a=>{const e=-Math.PI*.9+a*Math.PI*1.75;return{x:700+Math.cos(e)*420,y:360+Math.sin(e)*230}}},ia=(()=>{let a=7;return()=>(a=a*16807%2147483647)/2147483647-.5})();function Na(a){const e=Va[a],s=90,n=[],t=[],i=[];for(let r=0;r<=s;r++){const u=e(r/s);n.push(u);const y=6+(r%13<3?22:0),c={x:u.x+ia()*y,y:u.y+ia()*y};t.push(c),Math.hypot(c.x-u.x,c.y-u.y)>7&&i.push(c)}const l=r=>r.map((u,y)=>`${y?"L":"M"}${u.x.toFixed(1)} ${u.y.toFixed(1)}`).join(""),p=n.filter((r,u)=>u%6===0||u===s);let h=`M${p[0].x} ${p[0].y}`;for(let r=0;r<p.length-1;r++){const u=p[r-1]||p[r],y=p[r],c=p[r+1],v=p[r+2]||c;h+=`C${(y.x+(c.x-u.x)/6).toFixed(1)} ${(y.y+(c.y-u.y)/6).toFixed(1)},${(c.x-(v.x-y.x)/6).toFixed(1)} ${(c.y-(v.y-y.y)/6).toFixed(1)},${c.x.toFixed(1)} ${c.y.toFixed(1)}`}return{smooth:h,raw:l(t),marks:i,end:n[s],rawEnd:t[s]}}const oa=`
  <defs>
    <linearGradient id="pd-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2a2c"/><stop offset="1" stop-color="#0d0d0e"/></linearGradient>
  </defs>
  <rect width="${R}" height="${B}" fill="url(#pd-wall)"/>
  <g transform="translate(110 70)">
    <rect width="1090" height="600" rx="14" fill="#161617" stroke="rgba(255,255,255,.08)"/>
    <path d="M0 14a14 14 0 0 1 14-14h1062a14 14 0 0 1 14 14v30H0z" fill="#202022"/>
    <circle cx="22" cy="22" r="6" fill="#3a3a3c"/><circle cx="42" cy="22" r="6" fill="#3a3a3c"/><circle cx="62" cy="22" r="6" fill="#3a3a3c"/>
    <rect x="420" y="15" width="250" height="14" rx="7" fill="#2c2c2e"/>
    <rect x="0" y="44" width="220" height="556" fill="#1a1a1b"/>
    ${[0,1,2,3,4,5].map(a=>`<rect x="24" y="${78+a*40}" width="${150-a%3*30}" height="12" rx="6" fill="${a===1?"#3a3a3c":"#2a2a2c"}"/>`).join("")}
    <rect x="270" y="90" width="420" height="34" rx="8" fill="#2c2c2e"/>
    <rect x="270" y="146" width="620" height="14" rx="7" fill="#242426"/><rect x="270" y="172" width="540" height="14" rx="7" fill="#242426"/>
    ${[0,1,2].map(a=>`<rect x="${270+a*260}" y="230" width="236" height="170" rx="12" fill="#1f1f21" stroke="rgba(255,255,255,.05)"/>`).join("")}
    <rect x="270" y="440" width="150" height="44" rx="22" fill="#3a3a3c"/><rect x="436" y="440" width="150" height="44" rx="22" fill="#262628"/>
  </g>`,ca=a=>`<path transform="translate(${a.x-5} ${a.y-3}) scale(1.6)" d="M5 2.5 19.5 13.6l-6.6.8 3.9 7.4-2.7 1.4-3.8-7.4L5 20.4z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/>`;function ra(a){const e=Na(a);return{left:`${oa}<rect width="${R}" height="${B}" fill="rgba(0,0,0,.45)"/>
      <path d="${e.smooth}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>${ca(e.end)}`,right:`${oa}<rect width="${R}" height="${B}" fill="rgba(0,0,0,.3)"/>
      <path d="${e.raw}" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity=".28"/>
      ${e.marks.map(s=>`<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="9" fill="var(--accent)" opacity=".7"/>`).join("")}
      <path d="${e.raw}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${ca(e.rawEnd)}`}}function Ga(a){a.className="k-sec pd",a.id="pixel-diff";const e=ra("drag");a.innerHTML=`
    <div class="pd__head">
      <h2 class="pd__h kh kh--l rv" id="pd-title"><span class="kh__l">Only the moves you meant</span> <span class="kh__l kh__dim">Not one shake more</span></h2>
      <p class="pd__lede kh-lede rv">“Drag across the screen, hand a little shaky.” <b>Yellow marks every shake Yapcam smooths away.</b> Drag to compare.</p>
    </div>
    <div class="pd__card rv" style="--x:69.6%">
      <svg class="pd__layer pd__layer--l" viewBox="0 0 ${R} ${B}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${e.left}</svg>
      <svg class="pd__layer pd__layer--r" viewBox="0 0 ${R} ${B}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${e.right}</svg>
      <div class="pd__line" aria-hidden="true"><span>${d("back")}${d("fwd")}</span></div>
      <input class="pd__range" type="range" min="0" max="100" step=".1" value="69.6" aria-label="Compare smooth and raw cursor">
      <div class="pd__seg" role="tablist" aria-label="Gesture">
        <span class="pd__pill" aria-hidden="true"></span>
        <button role="tab" aria-selected="true" data-shape="drag">${d("cursor")}Quick drag</button>
        <button role="tab" aria-selected="false" data-shape="circle">${d("restart")}Slow circle</button>
      </div>
      <div class="pd__read pd__read--l"><span class="pd__who"><img src="/assets/icon/yapcam-icon-64.png" width="16" height="16" alt="">Yapcam</span><b>Smooth</b><span class="pd__cap">Cursor*</span></div>
      <div class="pd__read pd__read--r"><span class="pd__who">As recorded</span><b>Raw</b><span class="pd__cap">Cursor*</span></div>
    </div>
    <p class="pd__fine"><span>*</span>Drawn for this page, not a capture. Smooth cursor is on by default: tiny shakes are removed and the path keeps its character. Turn it off any time and the cursor plays back exactly as you moved it.</p>`;const s=a.querySelector(".pd__card"),n=a.querySelector(".pd__range");n.addEventListener("input",()=>s.style.setProperty("--x",n.value+"%"));const t=[...a.querySelectorAll("[data-shape]")],i=a.querySelector(".pd__pill");t.forEach((l,p)=>l.addEventListener("click",()=>{t.forEach(r=>r.setAttribute("aria-selected",String(r===l))),i.style.transform=`translateX(${p*100}%)`;const h=ra(l.dataset.shape);a.querySelector(".pd__layer--l").innerHTML=h.left,a.querySelector(".pd__layer--r").innerHTML=h.right}))}const Za=Object.freeze(Object.defineProperty({__proto__:null,mount:Ga},Symbol.toStringTag,{value:"Module"})),Qa=[["globe","Browser"],["command","Code editor"],["keyboard","Terminal"],["brush","Design tool"],["pq","Slides"],["clipboard","Spreadsheet"],["notes","Notes"]];function Ka(a){a.className="k-sec pl",a.id="plugins",a.innerHTML=`
    <h2 class="pl__h kh kh--c rv" id="pl-title"><span class="kh__l">Records every app you use</span> <span class="kh__l">Browser to terminal</span></h2>
    <nav class="pl__dock rv" aria-label="Apps Yapcam records">
      ${Qa.map(([e,s],n)=>`<span class="pl__app" data-tone="${n}" tabindex="0">${d(e)}<em>${s}</em></span>`).join("")}
    </nav>`}const Xa=Object.freeze(Object.defineProperty({__proto__:null,mount:Ka},Symbol.toStringTag,{value:"Module"})),la=a=>{let e=a,s="";for(let n=0;n<22;n++){e=(e*9301+49297)%233280;const t=18+e/233280*64;s+=`<i style="height:${t.toFixed(0)}%"></i>`}return`<span class="rf__wave">${s}</span>`},D={display:{file:"screen.mov",chip:d("display"),card:()=>`<span class="rf__mini">${T({win:"slides",wall:"slate",cam:!1})}</span>`},window:{file:"screen.mov",chip:d("macwindow"),card:()=>`<span class="rf__mini">${T({win:"term",wall:"night",cam:!1})}</span>`},area:{file:"screen.mov",chip:d("rect.dashed"),card:()=>`<span class="rf__mini rf__mini--area">${T({win:"design",wall:"hills",cam:!1})}<b></b></span>`},camera:{file:"camera.mov",chip:'<video src="/assets/cam/cam.mp4" poster="/assets/cam/cam.jpg" autoplay muted loop playsinline></video>',card:()=>'<video src="/assets/cam/cam.mp4" poster="/assets/cam/cam.jpg" autoplay muted loop playsinline></video>'},mic:{file:"mic.m4a",chip:d("mic"),card:()=>`<span class="rf__aud">${d("mic")}${la(7)}</span>`},system:{file:"system.m4a",chip:d("speaker"),card:()=>`<span class="rf__aud">${d("speaker")}${la(31)}</span>`}},da=[{name:"Tutorial",win:"slides",wall:"slate",cam:0,srcs:["display","camera","mic"],text:["Record","display","your whole display with","camera","your camera in the corner and","mic","your mic on its own track."]},{name:"Bug report",win:"term",wall:"night",cam:!1,srcs:["window","mic","system"],text:["Record","window","just the terminal window with","mic","your voice and","system","the sound your Mac makes."]},{name:"Product demo",win:"design",wall:"hills",cam:1,srcs:["area","camera","system"],text:["Record","area","the area you draw with","camera","your camera beside it and","system","the app's own sound."]}].map(a=>a),Q=[{x:845,y:109,r:-3},{x:748,y:288,r:2.5},{x:1293,y:173,r:3}];function Ua(a){a.className="k-sec rf",a.id="references",a.innerHTML=`
    <section class="rf__panel" aria-labelledby="rf-title">
      <div class="rf__bg" aria-hidden="true"></div>
      <div class="rf__shade" aria-hidden="true"></div>
      <svg class="rf__lines" aria-hidden="true"></svg>
      <div class="rf__cards" aria-hidden="true"></div>
      <div class="rf__take"><span class="rf__label">Take</span><p class="rf__text"></p></div>
      <div class="rf__copy">
        <h2 class="rf__h kh kh--l" id="rf-title"><span class="kh__l">Four tracks</span> <span class="kh__l">One take</span></h2>
        <p class="rf__lede kh-lede">Screen, camera, mic and system audio, <b>each on its own track and always in sync.</b></p>
      </div>
      <div class="rf__tabs" role="tablist" aria-label="Example takes">
        ${da.map((r,u)=>`<button role="tab" aria-selected="${u===0}" data-i="${u}">${r.name}</button>`).join("")}
      </div>
    </section>`,a.prepend(a.querySelector(".rf__copy"));const e=a.querySelector(".rf__panel"),s=a.querySelector(".rf__bg"),n=a.querySelector(".rf__cards"),t=a.querySelector(".rf__text"),i=a.querySelector(".rf__lines"),l=[...a.querySelectorAll('[role="tab"]')],p=r=>{const u=da[r];l.forEach((c,v)=>c.setAttribute("aria-selected",v===r)),s.innerHTML=T({win:u.win,wall:u.wall,cam:u.cam,cls:"rf__stage"});let y=0;t.innerHTML=u.text.map(c=>D[c]?`<span class="rf__chip" data-n="${y++}">${D[c].chip}</span>`:c).join(" "),n.innerHTML=u.srcs.map((c,v)=>`
      <figure class="rf__card" data-n="${v}" style="--x:${Q[v].x};--y:${Q[v].y};--r:${Q[v].r}deg">
        <span class="rf__img">${D[c].card()}</span>
        <figcaption>${D[c].file}</figcaption>
      </figure>`).join(""),requestAnimationFrame(h)},h=()=>{const r=e.getBoundingClientRect();if(i.setAttribute("viewBox",`0 0 ${r.width} ${r.height}`),r.width<900){i.innerHTML="";return}i.innerHTML=[...t.querySelectorAll(".rf__chip")].map(u=>{const y=n.querySelector(`.rf__card[data-n="${u.dataset.n}"] .rf__img`);if(!y)return"";const c=u.getBoundingClientRect(),v=y.getBoundingClientRect(),w=c.left+c.width/2-r.left,L=c.top-r.top,M=v.left+v.width/2-r.left>w,o=v.left+v.width/2-r.left,m=v.bottom-r.top+30,g=(w+o)/2+(M?60:-60);return`<path d="M${w} ${L} C ${w} ${L-70}, ${g} ${m+80}, ${o} ${m}"/>`}).join("")};l.forEach(r=>r.addEventListener("click",()=>p(+r.dataset.i))),new ResizeObserver(h).observe(e),p(0)}const Ja=Object.freeze(Object.defineProperty({__proto__:null,mount:Ua},Symbol.toStringTag,{value:"Module"})),A=[{c:"#fad52a",what:"Headline",how:"Zoom 1.6×",z:1.6,box:[10.5,25.5,57,12.5]},{c:"#fad52a",what:"Buttons",how:"Zoom 2.4×",z:2.4,box:[10.5,43,25,11]},{c:"#fad52a",what:"Cards",how:"Zoom 1.2×",z:1.2,box:[10.5,56.5,79,20]},{c:"#f5a524",what:"Pricing",how:"Manual zoom"},{c:"#a259ff",what:"Footer",how:"Instant zoom"},{c:"#22b8cf",what:"Camera",how:"Follow the cursor"}],j=3;function ae(a){a.className="k-sec rg",a.id="regional",a.innerHTML=`
    <div class="rg__head">
      <h2 class="rg__h kh kh--c">Zoom <span class="rg__sel"><span class="rg__selbox" aria-hidden="true"><span class="rg__n" style="--c:${A[0].c}">1</span><i></i><i></i></span>one region</span><br>Keep everything else</h2>
      <p class="rg__lede kh-lede kh-lede--c">Draw a box on the take and set how close to go. Yapcam zooms in there, <b>the rest stays as you recorded it.</b></p>
    </div>
    <div class="rg__frame">
      <div class="rg__zoom" data-zoom>
        ${T({win:"web",wall:"slate",cam:!1,cls:"rg__take"})}
        <div class="rg__soft" data-soft aria-hidden="true"></div>
        ${A.slice(0,j).map((o,m)=>`
          <div class="rg__box" data-box="${m}" style="--c:${o.c};left:${o.box[0]}%;top:${o.box[1]}%;width:${o.box[2]}%;height:${o.box[3]}%" aria-hidden="true">
            <span class="rg__label"><span class="rg__n">${m+1}</span>${o.what}</span>
            <span class="rg__n rg__n--tag">${m+1}</span><i></i><i></i><i></i><i></i>
          </div>`).join("")}
      </div>
    </div>
    <div class="rg__chips">
      <div class="rg__row">
        ${A.map((o,m)=>`<button class="rg__chip${m<j?"":" is-dim"}" data-chip="${m}" ${m<j?"":"disabled"} style="--c:${m<j?o.c:"rgba(255,255,255,.22)"}"><span class="rg__dot">${m+1}</span><b>${o.what}</b><span>${o.how}</span></button>`).join("")}
        <span class="rg__rule" aria-hidden="true"></span>
      </div>
      <div class="rg__row">
        <button class="rg__chip rg__chip--tog" data-auto aria-pressed="false"><span class="rg__sw"></span><b>Auto zoom</b><span data-auto-v>Off</span></button>
        <button class="rg__chip rg__chip--hold" data-hold><b>Hold to see the original</b></button>
      </div>
    </div>
    <p class="rg__cap">Three manual zooms on one take. Each box is a zoom on the timeline you can move, resize and set to its own level.</p>
  `;const e=_("[data-zoom]",a),s=_("[data-soft]",a),n=S("[data-box]",a),t=S("[data-chip]",a),i=_(".stage",a);z(i,{x:78,y:82},0);let l=0,p=-1,h=!1,r=!1;const u=()=>{const o=n.slice(0,l).map((g,f)=>A[f].box),m=["linear-gradient(#000 0 0)",...o.map(()=>"linear-gradient(#000 0 0)")].join(",");s.style.webkitMaskImage=s.style.maskImage=m,s.style.webkitMaskSize=s.style.maskSize=["100% 100%",...o.map(g=>`${g[2]}% ${g[3]}%`)].join(","),s.style.webkitMaskPosition=s.style.maskPosition=["0 0",...o.map(g=>`${g[0]/(100-g[2])*100}% ${g[1]/(100-g[3])*100}%`)].join(","),s.style.opacity=h||p>=0||!l?0:1},y=o=>{l=o,n.forEach((m,g)=>{m.classList.toggle("is-on",g<o),m.classList.toggle("is-last",g===o-1)}),t.forEach((m,g)=>m.classList.toggle("is-lit",g<o)),u()},c=o=>{if(p=o,o<0||h){e.style.transform="",n.forEach(C=>C.classList.remove("is-focus")),u();return}const[m,g,f,b]=A[o].box,k=A[o].z,$=m+f/2,q=g+b/2,F=50-50/k,O=C=>Math.max(-F,Math.min(F,C));e.style.transform=`scale(${k}) translate(${O(50-$)}%, ${O(50-q)}%)`,n.forEach((C,P)=>C.classList.toggle("is-focus",P===o)),t.forEach((C,P)=>C.classList.toggle("is-focus",P===o)),u()},v=new Y(a,[async()=>{c(-1),y(0),t.forEach(o=>o.classList.remove("is-focus")),await x(700)},...[0,1,2].flatMap(o=>[async()=>{z(i,{x:A[o].box[0]+A[o].box[2],y:A[o].box[1]+A[o].box[3]},900),y(o+1),await x(1300)},async()=>{c(o),await x(2e3)},async()=>{c(-1),await x(1e3)}]),async()=>{await x(1800)}]);t.forEach((o,m)=>o.addEventListener("click",()=>{m>=j||(v.stop(),y(j),c(p===m?-1:m))}));const w=_("[data-hold]",a),L=o=>{h=o,w.classList.toggle("is-down",o),a.classList.toggle("is-orig",o),c(o?-1:p)};w.addEventListener("pointerdown",()=>{v.stop(),L(!0)}),["pointerup","pointerleave","pointercancel"].forEach(o=>w.addEventListener(o,()=>h&&L(!1))),w.addEventListener("keydown",o=>{(o.key===" "||o.key==="Enter")&&(o.preventDefault(),L(!0))}),w.addEventListener("keyup",()=>L(!1));const M=_("[data-auto]",a);M.addEventListener("click",()=>{r=!r,M.setAttribute("aria-pressed",r),_("[data-auto-v]",a).textContent=r?"On":"Off"})}const ee=Object.freeze(Object.defineProperty({__proto__:null,mount:ae},Symbol.toStringTag,{value:"Module"})),I=[{tab:"Demo",win:"web",wall:"slate",ar:1083/576,cam:0,refs:["screen","cam","mic"],text:"The signup flow in the browser, camera in the corner. Yapcam zooms in on every click and keeps the cursor smooth.",out:"Export a 16:9 MP4"},{tab:"Tutorial",win:"design",wall:"dawn",ar:16/10,cam:1,refs:["screen","cam","mic"],text:"A walkthrough of the onboarding screen in the design file, narrated with the mic, zooms on each setting.",out:"Add captions"},{tab:"Bug report",win:"term",wall:"night",ar:16/9,cam:!1,refs:["screen","mic"],text:"The failing test in the terminal, recorded as it happens, so the team sees the exact output.",out:"Export a GIF"},{tab:"Onboarding",win:"slides",wall:"hills",ar:3/2,cam:1,refs:["screen","cam","mic"],text:"A first run of the app for new teammates: one take with the camera on, trimmed before it goes out.",out:"Trim the start"},{tab:"Code review",win:"code",wall:"slate",ar:16/9,cam:1,refs:["screen","cam","mic"],text:"Walk through the change in the editor. Yapcam follows the cursor and zooms in on the line that matters.",out:"Export a 16:9 MP4"},{tab:"Handoff",win:"design",wall:"sediment",ar:16/10,cam:!1,refs:["screen","mic"],text:"Every state of the button, one after another, with the text settings in the panel on the right.",out:"Export MOV"},{tab:"Launch",win:"web",wall:"ember",ar:16/9,cam:0,refs:["screen","cam","mic"],text:"The landing page from the top, slow scroll, camera bubble in the corner, ready for the launch post.",out:"Make it square"},{tab:"Support",win:"keys",wall:"hills",ar:4/3,cam:1,refs:["screen","cam","mic"],text:"Where to find the settings a customer asked about, shown in a short take they can watch twice.",out:"Export a GIF"},{tab:"Social",win:"sheet",wall:"night",ar:9/16,cam:1,refs:["screen","cam"],text:"A tall clip for the feed: the same take, reframed to 9:16 with the camera on top.",out:"Make it vertical"}],se={screen:'<span class="uc__thumb uc__thumb--screen"><i></i></span>',cam:'<span class="uc__thumb uc__thumb--cam"><img src="/assets/cam/cam.jpg" alt=""></span>',mic:`<span class="uc__thumb uc__thumb--mic">${d("wave")}</span>`},te=a=>a.refs.filter(e=>e!=="cam"||X.camera);function ne(a){a.className="k-sec uc",a.id="use-cases",a.innerHTML=`
    <h2 class="uc__h kh kh--c"><span class="kh__l">One recorder</span> <span class="kh__l">Every kind of take</span></h2>
    <div class="uc__tabs k-seg" role="tablist" aria-label="Kinds of takes">
      ${I.map((c,v)=>`<button role="tab" aria-selected="${v===0}" data-i="${v}">${c.tab}</button>`).join("")}
    </div>
    <div class="uc__stage">
      <div class="uc__ring" data-ring>
        ${I.map((c,v)=>`<button class="uc__card" data-i="${v}" aria-label="${c.tab}" tabindex="-1">
          ${T({win:c.win,wall:c.wall,cam:c.cam,cls:"uc__take"})}
        </button>`).join("")}
      </div>
      <button class="uc__arrow uc__arrow--l" data-step="-1" aria-label="Previous">${pa("l")}</button>
      <button class="uc__arrow uc__arrow--r" data-step="1" aria-label="Next">${pa("r")}</button>
      <div class="uc__brief" aria-live="polite">
        <div class="uc__refs" data-refs></div>
        <p class="uc__text" data-text></p>
        <div class="uc__row">
          <span class="uc__chip"><img src="/assets/icon/yapcam-icon-64.png" width="14" height="14" alt="">Yapcam</span>
          <span class="uc__sug">${d("sparkles")}<span data-out></span></span>
          <a class="uc__go" href="#regional" aria-label="See how">${d("arrow.up")}</a>
        </div>
      </div>
    </div>
    <div class="uc__cta"><a class="k-btn k-btn--ink" href="https://github.com/kwzrl/yapcam/releases/latest/download/Yapcam.dmg" data-download>Download Yapcam</a></div>
  `;const e=_("[data-ring]",a),s=S(".uc__card",e),n=S('[role="tab"]',a),t=I.length;let i=0,l=new Map;const p=(c=!0)=>{const v=parseFloat(getComputedStyle(a.querySelector(".uc__stage")).getPropertyValue("--ch"))||576,w=e.offsetWidth,L=parseFloat(getComputedStyle(e).getPropertyValue("--gap"))||20,M=f=>Math.min(I[f].ar*v,w-80),o=new Map;o.set(i,w/2-M(i)/2);let m=o.get(i)+M(i)+L,g=o.get(i);for(let f=1;f<=Math.floor((t-1)/2);f++){const b=(i+f)%t;o.set(b,m),m+=M(b)+L}for(let f=1;f<=Math.ceil((t-1)/2);f++){const b=(i-f+t)%t;g-=M(b)+L,o.set(b,g)}if(s.forEach((f,b)=>{const k=o.get(b),$=l.get(b),q=$!=null&&Math.abs(k-$)>w*1.2;f.style.transition=c&&!q?"":"none",f.style.width=M(b)+"px",f.style.transform=`translateX(${k}px)`,f.classList.toggle("is-on",b===i),f.setAttribute("aria-hidden",b!==i)}),l=o,matchMedia("(min-width: 901px)").matches){const f=e.offsetHeight,b=28,k=w*.124,$=w-k;e.style.clipPath=`path('M0,0 C${k*.45},${b*.7} ${k*.8},${b} ${k},${b} H${$} C${$+k*.2},${b} ${$+k*.55},${b*.7} ${w},0 V${f} C${$+k*.55},${f-b*.7} ${$+k*.2},${f-b} ${$},${f-b} H${k} C${k*.8},${f-b} ${k*.45},${f-b*.7} 0,${f} Z')`}else e.style.clipPath=""},h=()=>{const c=I[i];_("[data-refs]",a).innerHTML=te(c).map((v,w)=>`<span class="uc__ref">${se[v]}<b>${w+1}</b></span>`).join("")+`<span class="uc__ref uc__ref--add">${d("photo")}</span>`,_("[data-text]",a).textContent=c.text,_("[data-out]",a).textContent=c.out},r=c=>{i=(c+t)%t,n.forEach((v,w)=>v.setAttribute("aria-selected",w===i));{const v=n[i],w=v.parentElement;w.scrollTo({left:w.scrollLeft+v.getBoundingClientRect().left-w.getBoundingClientRect().left-(w.clientWidth-v.offsetWidth)/2,behavior:"smooth"})}p(),h(),y.restart()};n.forEach(c=>c.addEventListener("click",()=>r(+c.dataset.i))),s.forEach(c=>c.addEventListener("click",()=>+c.dataset.i!==i&&r(+c.dataset.i))),S("[data-step]",a).forEach(c=>c.addEventListener("click",()=>r(i+ +c.dataset.step)));const u=()=>s[i].querySelector(".stage"),y=new Y(a,[async()=>{const c=u();H(c,null,1),z(c,{x:72,y:70},0),await x(700)},async()=>{const c=u();z(c,G(c),1100),await x(1200),fa(c),await x(250)},async()=>{const c=u();H(c,G(c),1.7),await x(2600)},async()=>{const c=u();H(c,null,1),await x(1500)}]);new ResizeObserver(()=>p(!1)).observe(e),p(!1),h()}function pa(a){return`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${a==="l"?"M12.5 4.5 7 10l5.5 5.5":"M7.5 4.5 13 10l-5.5 5.5"}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`}const ie=Object.freeze(Object.defineProperty({__proto__:null,mount:ne},Symbol.toStringTag,{value:"Module"})),N="/assets/icon/";let oe;const ce=()=>oe??=fetch(N+"manifest.json",{cache:"no-cache"}).then(a=>a.ok?a.json():null).catch(()=>null),re=matchMedia("(prefers-reduced-motion: reduce)"),le=matchMedia("(hover: hover) and (pointer: fine)");class de extends HTMLElement{connectedCallback(){const e=Number(this.getAttribute("size")||64);this.hasAttribute("fluid")||this.style.setProperty("--size",e+"px"),this.hasAttribute("decorative")&&this.setAttribute("aria-hidden","true"),this.#e(e)}disconnectedCallback(){this.io?.disconnect(),this.live?.destroy?.()}async#e(e){const s=await ce();if(this.getAttribute("variant")==="hero"&&s?.hero?.static)return this.#s(s,e);if(!s?.static)return this.#t(e);const n=e*Math.min(devicePixelRatio||1,2),t=Object.keys(s.static).map(Number).sort((p,h)=>p-h),i=t.find(p=>p>=n)??t.at(-1),l=new Image;l.src=N+s.static[i],l.alt=this.hasAttribute("decorative")?"":s.alt||"Yapcam app icon",l.width=l.height=e,l.decoding="async",e<96?l.loading="eager":l.loading="lazy",this.replaceChildren(l),s.interactive&&e>=96&&!this.hasAttribute("static")&&this.#a(s,e,l)}#s(e,s){const n=new Image;n.src=N+e.hero.static,n.alt=e.alt||"Yapcam app icon",n.decoding="async",n.fetchPriority="high",this.replaceChildren(n),e.hero.interactive&&!this.hasAttribute("static")&&this.#a({interactive:e.hero.interactive},Math.round(this.offsetWidth)||s,n)}#a(e,s,n){!le.matches||!("gpu"in navigator)||(this.io=new IntersectionObserver(async([t])=>{if(t.isIntersecting)if(this.live)this.live.resume?.();else try{const i=await import(N+e.interactive),l=document.createElement("div");l.style.cssText="position:absolute;inset:0",this.append(l),this.live=i.mount(l,{size:s,reducedMotion:re.matches}),n.style.visibility="hidden"}catch(i){console.warn("[yapcam-icon] interactive icon failed, keeping static image",i),this.io.disconnect()}else this.live?.pause?.()},{rootMargin:"100px"}),this.io.observe(this))}#t(e){const s=document.createElement("div");if(s.className="ph",s.title="App icon placeholder",this.replaceChildren(s),e>=96){const n=document.createElement("span");n.className="ph-label",n.textContent="App icon placeholder",this.append(n)}this.hasAttribute("decorative")||(this.setAttribute("role","img"),this.setAttribute("aria-label","Yapcam app icon (placeholder)"))}}customElements.define("yapcam-icon",de);const pe=[["photo","Background"],["cursor","Cursor"],["cam.layout","Camera layout"],["cam.style","Camera style"],["captions","Captions"],["quote","Edit by transcript"],["speaker","Audio"],["command","Keyboard shortcuts"],["anim","Animations"]];function he({chat:a=!0,win:e="web",wall:s="slate",title:n="Acme onboarding",dur:t="2:14.0"}={}){return`<div class="ed" data-chat="off">
    <div class="ed__top">
      <div class="ed__lights"><i></i><i></i><i></i></div>
      
      
      <span class="ed__title" data-title>${n}</span><span class="ed__dur" data-dur>${t}</span>
      <span class="ed__sp"></span>
      <span class="ib" title="Presets">${d("wand")}</span>
      <span class="ib" title="Undo">${d("undo")}</span>
      <span class="ib" title="Redo">${d("redo")}</span>
      <span class="ib" title="More">${d("ellipsis")}</span>
      <span class="ed__export">Export</span>
    </div>

    

    <div class="ed__stage">
      <div class="ed__ctl">
        <span class="fmt">${d("rect.dashed")}<span data-fmt>Wide 16:9</span></span>
        <span class="ib">${d("crop")}</span><span class="ib">${d("iphone")}</span>
        <span class="ed__sp"></span>
        <span class="fmt">${d("pq")}Full</span><span class="ib">${d("zoom.out")}</span><span class="ib">${d("zoom.in")}</span>
      </div>
      <div class="ed__pv">${T({win:e,wall:s,cam:0})}</div>
      
    </div>

    <nav class="ed__rail" aria-hidden="true">${pe.map(([i,l],p)=>`<span class="ib ${p===0?"on":""}" title="${l}">${d(i)}</span>`).join("")}</nav>

    <div class="ed__panel" aria-hidden="true">
      <div class="pn__h">Background</div>
      <div class="pn__g"><div class="pn__l">Type</div>
        <div class="pn__type"><span class="on">${d("photo")}Wallpaper</span><span>${d("split")}Gradient</span><span>${d("brush")}Color</span><span>${d("photo")}Image</span><span>${d("wave")}Blur</span></div>
      </div>
      <div class="pn__g">
        <div class="pn__cats"><span class="on">All</span><span>Favorites</span><span>Dusk</span><span>Glass</span><span>Rays</span></div>
        <div class="pn__opts" data-walls>${["slate","ember","sediment","hills","dawn","night"].map(i=>`<i data-w="${i}" style="--wall:var(--w-${i})" class="${i===s?"on":""}"></i>`).join("")}</div>
      </div>
      <div class="pn__g"><div class="pn__l">Look</div>
        <div class="pr"><span>Padding</span><span class="slider" style="--v:.35"></span><span class="v">9 %</span></div>
        <div class="pr"><span>Rounded corners</span><span class="slider" style="--v:.6"></span><span class="v">16</span></div>
        <div class="pr"><span>Shadow</span><span class="slider" style="--v:.7"></span><span class="v">70 %</span></div>
        <div class="pr"><span>Background blur</span><span class="sw"></span></div>
        <div class="pr"><span>Window frame</span><span class="sw on"></span></div>
      </div>
    </div>

    <div class="ed__bot">
      <div class="tp">
        <span class="ib">${d("back")}</span><span class="play">${d("play")}</span><span class="ib">${d("fwd")}</span>
        <span class="tc" data-tc>0:00.0 <i>/ <span data-total>${t}</span></i></span>
        <span class="ib">${d("scissors")}</span><span class="ib">${d("split")}</span><span class="ib">${d("zoom.in")}</span><span class="ib">${d("trash")}</span><span class="ib">${d("snap")}</span>
        <span class="sp"></span>
        <span class="x">1x</span><span class="ib">${d("speaker")}</span>
        <span class="ib">${d("zoom.out")}</span><span class="zs"></span><span class="ib">${d("zoom.in")}</span>
        <span class="segm"><span class="on">Timeline</span><span>Transcript</span></span>
      </div>
      <div class="tl">
        <div class="tl__ruler" data-ruler></div>
        <div class="tl__lanes">
          <div class="tl__lane tl__lane--video"><b>Video</b><div class="tl__track" data-lane="video"></div></div>
          <div class="tl__lane tl__lane--zoom"><b>Zoom</b><div class="tl__track" data-lane="zoom"><div class="tl__hint" data-hint>Click or drag to add zoom on cursor</div></div></div>
          <div class="tl__lane"><b>Camera</b><div class="tl__track" data-lane="cam"></div></div>
          <div class="tl__lane"><b>Captions</b><div class="tl__track" data-lane="cap"></div></div>
        </div>
        <div class="tl__head" data-head></div>
      </div>
    </div>
  </div>`}const ue=["linear-gradient(90deg,#000 0 6%,transparent 6% 9%,#000 9% 30%,transparent 30% 34%,#000 34% 70%,transparent 70% 73%,#000 73%)","linear-gradient(90deg,#000 0 18%,transparent 18% 22%,#000 22% 55%,transparent 55% 60%,#000 60%)","linear-gradient(90deg,#000 0 40%,transparent 40% 46%,#000 46% 88%,transparent 88%)","linear-gradient(90deg,#000 0 12%,transparent 12% 15%,#000 15% 63%,transparent 63% 68%,#000 68% 95%,transparent 95%)"],K=(a,e,s,n="",t="")=>`<div class="it ${a}" style="--l:${e}%;--w:${s}%" ${t}>${n}</div>`,V={demo:{win:"web",wall:"slate",title:"Acme onboarding",dur:"2:14.0",after:"1:58.6",saved:"15.4 s",ask:"Tighten the pauses and zoom in where I click.",reply:"Cut six pauses longer than a second and zoomed on the clicks that change the page."},tutorial:{win:"code",wall:"sediment",title:"Fix the checkout total",dur:"3:02.4",after:"2:41.0",saved:"21.4 s",ask:"Remove the ums and zoom on the line I fix.",reply:"Removed nine fillers, tightened the pauses around them and zoomed on line 6 while you edit it."},bug:{win:"term",wall:"night",title:"Totals test fails",dur:"0:48.2",after:"0:41.7",saved:"6.5 s",ask:"Make this short. Zoom on the failing value.",reply:"Trimmed the opening to your first word, cut two pauses and zoomed on “19.97”."},design:{win:"design",wall:"ember",title:"Onboarding review",dur:"1:36.8",after:"1:24.1",saved:"12.7 s",ask:"Zoom on the button and add captions.",reply:"Zoomed 1.8× on the Start button and generated captions from your voice."}},me=[[0,23],[26,47],[51,72],[76,100]];function ve(a,e){const s=e.split(":").reduce((i,l)=>i*60+parseFloat(l),0),n=s>120?20:s>60?10:5;let t="";for(let i=0;i<=s;i+=n)t+=`<span style="left:${i/s*100}%">${Math.floor(i/60)}:${String(i%60).padStart(2,"0")}</span>`;a.innerHTML=t}function ga(a,e){a.innerHTML=he({...V.demo,chat:!1});const n=_(".ed",a),t=_(".stage",n);_("[data-log]",n),_("[data-input]",n),_(".chat__in",n);const i=o=>_(`[data-lane="${o}"]`,n),l=_("[data-head]",n),p=_("[data-tc]",n);let h=V.demo;const r=o=>l.style.setProperty("--ph",o);function u(){i("video").innerHTML=me.map(([o,m],g)=>K("it--clip",o,m-o-.4,`<span class="lab">${Math.round((m-o)*1.34)}s · 1x</span>`)).join(""),S(".it--clip",i("video")).forEach((o,m)=>{o.style.setProperty("--wave",ue[m])}),i("zoom").innerHTML='<div class="tl__hint" data-hint>Click or drag to add zoom on cursor</div>',i("cam")&&(i("cam").innerHTML=K("it--cam",0,99.6,`${d("person")}Overlay`)),i("cap").innerHTML="",_("[data-title]",n).textContent=h.title,_("[data-dur]",n).textContent=h.dur,_("[data-total]",n).textContent=h.dur,ve(_("[data-ruler]",n),h.dur),r(4),p.firstChild.textContent="0:00.0 ",H(t,null,1),z(t,{x:30,y:78},0)}function y(o){h=o,t.dataset.wall=o.wall,Ra(t,o.win),S("[data-walls] i",n).forEach(m=>m.classList.toggle("on",m.dataset.w===o.wall)),u()}const c=[[14,12],[38,14],[60,13],[78,9]];async function v(o,m,g="",f="Manual"){{_("[data-hint]",n)?.remove();const[b,k]=c[m%c.length];i("zoom").insertAdjacentHTML("beforeend",K("it--zoom new",b,k,`${d("zoom.in")}${(g.match(/([\d.]+)×/)||[,"2"])[1]}x · ${f}`)),await x(30),S(".it--zoom.new",i("zoom")).forEach($=>$.classList.remove("new"))}}async function w(){const o=()=>G(t,.35,.5),m=[[4,1,null],[16,1,null],[22,1.9,!0],[36,1.9,!0],[44,1,null],[66,1,null]];let g=4;for(const[f,b,k]of m){const $=performance.now(),q=(f-g)*90;k&&z(t,o(),700),f===22?(await x(200),fa(t),H(t,o(),b)):b===1&&H(t,null,1),await new Promise(F=>{const O=C=>{const P=Math.min((C-$)/q,1),J=g+(f-g)*P;r(J);const aa=J/100*parseFloat((i("video").dataset.tight?h.after:h.dur).split(":").reduce((wa,xa)=>wa*60+parseFloat(xa),0));p.firstChild.textContent=`${Math.floor(aa/60)}:${(aa%60).toFixed(1).padStart(4,"0")} `,P<1?requestAnimationFrame(O):F()};requestAnimationFrame(O)}),g=f}}const L=[async()=>{u(),await x(900)},async()=>{z(t,G(t),900),await x(700);for(const[o,m]of["1.8","2","1.6"].entries())await v("zoom.in",o,`${m}×`,"Auto"),await x(550);await x(500)},async()=>{await w(),await x(1600)}],M=new Y(a,L,{threshold:.2});return y(V.demo),e?.addEventListener("click",o=>{const m=o.target.closest("button[data-key]");m&&(S("button",e).forEach(g=>g.setAttribute("aria-selected",String(g===m))),M.stop(),y(V[m.dataset.key]),M.restart())}),va.matches,{ed:n,loop:M}}function _e(){const a=_("[data-bar-ui]");if(!a)return;a.innerHTML=`
    <div class="rb" aria-hidden="true">
      <div class="tb rb__idle">
        <span class="tb__x">${d("xmark")}</span><hr>
        <span class="tb__slot on">${d("display")}<span>Display</span></span>
        <span class="tb__slot">${d("macwindow")}<span>Window</span></span>
        <span class="tb__slot">${d("rect.dashed")}<span>Area</span></span><hr>
        <span class="tb__slot">${d("video")}<span>FaceTime HD</span></span>
        <span class="tb__slot">${d("mic")}<span>MacBook Mic</span></span>
        <span class="tb__slot">${d("speaker")}<span>System audio</span></span><hr>
        <span class="tb__slot tb__opt"><i class="tb__thumb"></i><span>Edit</span></span>
        <span class="tb__slot tb__opt">${d("folder")}<span>Library</span></span>
        <span class="tb__slot">${d("gearshape")}<span>Settings</span></span>
      </div>
      <span class="tb__rec"><i></i></span>
    </div>`;const e=_(".rb",a);new ResizeObserver(([s])=>a.style.setProperty("--k",Math.min(1.1,s.contentRect.width*.94/e.offsetWidth).toFixed(3))).observe(a.parentElement)}function fe(){const a=_("[data-closeup]");if(!a)return;const e=_("[data-type]",a),s=async t=>{a.classList.add("is-typing");for(let i=1;i<=t.length;i++)e.textContent=t.slice(0,i),await x(70+Math.random()*70);a.classList.remove("is-typing")},n=async()=>{for(a.classList.add("is-typing");e.textContent;)e.textContent=e.textContent.slice(0,-1),await x(28);a.classList.remove("is-typing")};new Y(a,["github.com/kwzrl/yapcam","acme.app/invoices","localhost:3000/checkout"].flatMap(t=>[async()=>{await x(500),await s(t),await x(2200)},n]))}function ye(){fe(),_e()}const E=document.createElement("dialog");E.className="iv";E.setAttribute("aria-label","Yapcam app icon");E.innerHTML='<button class="iv__x" type="button" aria-label="Close">×</button><div class="iv__stage"></div>';document.body.append(E);const U=E.querySelector(".iv__stage");function ha(a){const e=Math.round(Math.min(640,innerWidth*.8,innerHeight*.72));U.innerHTML=`<yapcam-icon size="${e}"></yapcam-icon>`;const s=a.getBoundingClientRect(),n=s.left+s.width/2-innerWidth/2,t=s.top+s.height/2-innerHeight/2;U.style.setProperty("--from",`translate(${n}px, ${t}px) scale(${s.width/e})`),E.showModal(),requestAnimationFrame(()=>requestAnimationFrame(()=>E.classList.add("is-open")))}function ba(){E.classList.remove("is-open"),setTimeout(()=>{E.close(),U.innerHTML=""},380)}E.addEventListener("click",ba);E.addEventListener("cancel",a=>{a.preventDefault(),ba()});for(const a of document.querySelectorAll(".hero__icon yapcam-icon, .close yapcam-icon"))a.classList.add("iv-trigger"),a.tabIndex=0,a.setAttribute("role","button"),a.setAttribute("aria-label","Show the app icon large"),a.addEventListener("click",()=>ha(a)),a.addEventListener("keydown",e=>{(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),ha(a))});const ua="https://yapcam.app",ge=matchMedia("(pointer: coarse)").matches&&navigator.maxTouchPoints>0;function be(){if(ge){document.documentElement.classList.add("is-touch");for(const a of document.querySelectorAll("a[data-download]")){const e="Send to my Mac";a.textContent=e,a.removeAttribute("download"),a.addEventListener("click",async s=>{s.preventDefault();const n={title:"Yapcam",text:"Yapcam: free, open source screen recorder for Mac",url:ua};try{if(navigator.share){await navigator.share(n);return}}catch(t){if(t?.name==="AbortError")return}try{await navigator.clipboard.writeText(ua),a.textContent="Link copied"}catch{a.textContent="yapcam.app"}setTimeout(()=>{a.textContent=e},2200)})}}}const we=Object.assign({"./k/sections/compare.js":La,"./k/sections/faq.js":Ca,"./k/sections/headline.js":za,"./k/sections/hex-colors.js":Fa,"./k/sections/native-2k.js":Da,"./k/sections/pixel-diff.js":Za,"./k/sections/plugins.js":Xa,"./k/sections/references.js":Ja,"./k/sections/regional.js":ee,"./k/sections/use-cases.js":ie});for(const a of S("[data-k]"))we[`./k/sections/${a.dataset.k}.js`]?.mount?.(a);{const a=document.querySelector(".k-dock"),e=document.querySelector(".sv__btns a");if(a&&e){new IntersectionObserver(([l])=>a.classList.toggle("is-shown",!l.isIntersecting&&l.boundingClientRect.top<0)).observe(e);const s=[["features",["closeup","bar","regional","pixel-diff","references","hex-colors"]],["use-cases",["use-cases","native-2k","plugins"]],["price",["compare"]],["faq",["faq"]]],n=Object.fromEntries([...a.querySelectorAll("[data-dock]")].map(l=>[l.dataset.dock,l]));let t=!1;const i=()=>{t=!1;const l=scrollY+innerHeight/2,p=s.map(([,r])=>document.getElementById(r[0]).getBoundingClientRect().top+scrollY);let h=0;p.forEach((r,u)=>{l>=r&&(h=u)}),s.forEach(([r],u)=>n[r].classList.toggle("is-on",u===h))};addEventListener("scroll",()=>{t||(t=!0,requestAnimationFrame(i))},{passive:!0}),addEventListener("resize",i),i()}}Pa();be();const ma=_("[data-hero-editor]");ma?ga(ma,_("[data-hero-seg]")):matchMedia("(prefers-reduced-motion: reduce)").matches&&_(".sv__media")?.pause?.();_("[data-dsp-editor]")&&ga(_("[data-dsp-editor]"));ye();Ha();{const a=()=>{const e=location.hash&&document.getElementById(location.hash.slice(1));e?.tagName==="DETAILS"&&(e.open=!0)};addEventListener("hashchange",a),a()}if(location.hostname==="yapcam.app"){const a=document.createElement("script");a.defer=!0,a.src="/_vercel/insights/script.js",document.head.append(a)}{const a=_("[data-sv]");let e=!1;const s=()=>{e=!1,a.style.setProperty("--p",Math.min(1,Math.max(0,scrollY/1100)).toFixed(4))};addEventListener("scroll",()=>{e||(e=!0,requestAnimationFrame(s))},{passive:!0}),s()}{const a=_("[data-nav]");new IntersectionObserver(([e])=>a.classList.toggle("is-shown",!e.isIntersecting&&e.boundingClientRect.top<0)).observe(_(".hero .pill"))}{const a=new IntersectionObserver(e=>e.forEach(s=>{s.isIntersecting&&(s.target.classList.add("is-in"),a.unobserve(s.target))}),{rootMargin:"0px 0px -8% 0px"});S(".rv").forEach(e=>a.observe(e))}
