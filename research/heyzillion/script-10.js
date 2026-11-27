
/* =============================================
   TALK TO ZILLION AI — voice assistant
   Ported from heyzillion/index.html's "VAI v7":
   • Recognition runs alongside TTS (true interrupt)
   • Voice-first contact collection (no typed form)
   • Auto-submits to the same Google Sheet/email as
     the "Start Your Project" modal above
   • Safari/iOS hardened
   ============================================= */
(function(){

var PROXY_URL  = 'https://shy-firefly-e3e0zillion-ai.dawn-sun-29b7.workers.dev/';
var ANTH_KEY   = '';
var MODEL      = 'claude-sonnet-4-5';
var MAX_TOKENS = 600;
var APPS_URL   = 'https://script.google.com/macros/s/AKfycbwaYaIOZhgwiOAE2OiZJqo5Kw9Mg0Ua6bzAths8Uu9gIFY-cTBvo0Z0JZLY5IjKZmjc/exec';

var isIOS    = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
var isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
var iosMode  = isIOS || isSafari;

var SYS = 'You are Zillion AI, the voice assistant on the Zillion website. Sound like a warm, sharp senior consultant. Conversational. Never robotic. Vary phrasing each reply.\n\nZILLION: AI-native digital transformation agency, India, 8 years, 54+ projects, 50+ brands.\n\nSERVICES: Visual Identity, UX/Product Design, Web/App Development, Performance Marketing, SEO, Content Strategy, AI Strategy, AI Agents, AI Automation.\n\nPROCESS:\n1. Free Discovery Call (20 min)\n2. Strategic Audit\n3. Transformation Roadmap\n4. Execution Sprints (2 weeks)\n5. Launch and Optimise\n6. Scale Together\n\nCLIENTS: Click&Pay, ProcureX, Smot.in, Snapwelt, Knoh.ai\n\nCONTACT: hello@heyzillion.com | https://calendar.app.google/N1YeLe2ErKJxe9tL9\n\nRULES:\n- 2-3 sentences for simple questions\n- Strategy: 1 insight + 2-3 numbered points + follow-up question\n- Always end with a question\n- When user wants to connect, get in touch, pricing or next steps: reply with exactly COLLECT_CONTACT\n- Never repeat phrasing';

/* State */
var phase         = 'idle';
var isSpeaking    = false;
var isListening   = false;
var active        = false;
var recognition   = null;
var transcript    = '';
var synth         = window.speechSynthesis;
var voice         = null;
var history       = [];
var turnCount     = 0;
var ttsGen        = 0;
var processing    = false;
var audioUnlocked = false;

/* Contact collection state */
var collectMode = false;
var collectStep = 0;
var contactData = {name:'',email:'',mobile:'',req:''};
var COLLECT_Q   = [
  "Let's get your details. First, what's your full name?",
  "Got it. What's the best email to reach you at?",
  "And your phone or WhatsApp number? Say skip if you prefer.",
  "Last one — what's your main requirement or what are you looking to build?"
];
var COLLECT_K = ['name','email','mobile','req'];

/* DOM */
var $orb      = document.getElementById('vai-orb');
var $sphere   = document.getElementById('vai-orb-sphere');
var $overlay  = document.getElementById('vai-modal-overlay');
var $close    = document.getElementById('vai-modal-close');
var $chat     = document.getElementById('vai-chat');
var $chips    = document.getElementById('vai-chips');
var $dot      = document.getElementById('vai-status-dot');
var $stxt     = document.getElementById('vai-status-text');
var $wave     = document.getElementById('vai-waveform');
var $textIn   = document.getElementById('vai-text-input');
var $sendBtn  = document.getElementById('vai-send-btn');
var $micBtn   = document.getElementById('vai-mic-toggle');
var $listenSt = document.getElementById('vai-listen-status');

/* Voices */
function loadVoice(){
  if(!synth) return;
  var vs=synth.getVoices(); if(!vs.length) return;
  var p=[/Samantha/i,/Karen/i,/Moira/i,/Siri/i,/com\.apple/i,/Google UK English Female/i,/Google US English/i,/Microsoft Aria/i,/Microsoft Jenny/i];
  for(var i=0;i<p.length;i++){var v=vs.find(function(x){return p[i].test(x.name);});if(v){voice=v;return;}}
  voice=vs.find(function(x){return /en/i.test(x.lang);})||null;
}
if(synth&&synth.onvoiceschanged!==undefined) synth.onvoiceschanged=loadVoice;
loadVoice(); setTimeout(loadVoice,500); setTimeout(loadVoice,1500);

function unlockAudio(){
  if(audioUnlocked||!synth) return; audioUnlocked=true;
  var u=new SpeechSynthesisUtterance(''); u.volume=0; synth.speak(u);
}

/* UI */
function setUI(p){
  phase=p;
  if($orb){$orb.classList.remove('listening','processing','speaking');if(p==='listening'||p==='speaking'||p==='processing')$orb.classList.add(p);}
  if($sphere){$sphere.className=(p==='idle')?'':p;}
  if($dot){$dot.className=(p==='idle')?'':p;}
  if($wave){p==='listening'?$wave.classList.add('active'):$wave.classList.remove('active');}
  var M={idle:'Ready',listening:'Listening',processing:'Thinking…',speaking:'Speaking'};
  if($stxt)$stxt.textContent=M[p]||'';
}

/* Input bar gating — keeps the mic + send buttons in sync with whatever
   is currently in the text box, whether typed or dictated. */
function syncSend(){
  var has=$textIn.value.trim().length>0;
  $sendBtn.disabled=$textIn.disabled||!has;
  $sendBtn.classList.toggle('ready',has&&!$sendBtn.disabled);
}
function setInput(enabled,placeholder){
  $textIn.disabled=!enabled;
  $micBtn.disabled=!enabled;
  if(placeholder!=null)$textIn.placeholder=placeholder;
  if(enabled)$textIn.focus();
  syncSend();
}

/* Modal */
function openModal(){unlockAudio();$overlay.classList.add('open');document.body.style.overflow='hidden';if(!active)startSession();}
function closeModal(){$overlay.classList.remove('open');document.body.style.overflow='';endSession();$chat.innerHTML='';$chips.classList.remove('hidden');history=[];turnCount=0;collectMode=false;collectStep=0;}
document.getElementById('vai-orb-wrap').addEventListener('click',openModal);
document.getElementById('vai-orb-wrap').addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openModal();}});
$close.addEventListener('click',closeModal);
$overlay.addEventListener('click',function(e){if(e.target===$overlay)closeModal();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$overlay.classList.contains('open'))closeModal();});

/* Session */
function startSession(){
  active=true;processing=false;isSpeaking=false;collectMode=false;
  $chips.classList.add('hidden');
  history=[];turnCount=0;
  var g="Hello! I'm Zillion AI — your strategy partner. I'm here to help you figure out how Zillion can accelerate your business. What are you working on?";
  aiBubble(g);
  speak(g);
}

function endSession(){
  active=false;isSpeaking=false;processing=false;collectMode=false;
  stopListening();killTTS();
  setUI('idle');setInput(false,'Tap the orb to start a new conversation');
}

$chips.querySelectorAll('.vai-chip').forEach(function(c){
  c.addEventListener('click',function(){
    var text=c.textContent.trim();$chips.classList.add('hidden');
    if(!active){active=true;history=[];turnCount=0;}
    else{killTTS();stopListening();isSpeaking=false;}
    submitText(text);
  });
});

/* ════════════════════════════════════
   VOICE INPUT — tap to dictate into the text box
   Not a separate mode: the transcript just fills the
   same field a typed answer would, and still needs an
   explicit Send (button or Enter) to go anywhere.
════════════════════════════════════ */
function toggleMic(){
  if(isListening){stopListening();return;}
  if(!active||processing)return;
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){aiBubble("Voice input isn't supported in this browser — please type your message instead.");return;}
  if(isSpeaking){killTTS();isSpeaking=false;if(active&&!processing)setUI('idle');}

  transcript='';
  recognition=new SR();
  recognition.lang='en-US';recognition.interimResults=true;recognition.continuous=true;

  recognition.onstart=function(){
    isListening=true;
    $micBtn.classList.add('active');$micBtn.title='Tap to stop';
    $listenSt.classList.add('visible');
    setUI('listening');
    $textIn.value='';$textIn.placeholder='Listening… speak now';
    syncSend();
  };

  recognition.onresult=function(e){
    var fin='',interim='';
    for(var i=e.resultIndex;i<e.results.length;i++){
      if(e.results[i].isFinal)fin+=e.results[i][0].transcript;else interim+=e.results[i][0].transcript;
    }
    transcript+=fin;
    $textIn.value=(transcript+interim).trim();
    syncSend();
  };

  recognition.onend=function(){
    isListening=false;
    $micBtn.classList.remove('active');$micBtn.title='Tap to speak';
    $listenSt.classList.remove('visible');
    if(active&&!processing&&!isSpeaking)setUI('idle');
    var t=$textIn.value.trim();
    $textIn.placeholder=t?'Edit if needed, then press Enter to send':'Type your message, or tap the mic to speak…';
    syncSend();
  };

  recognition.onerror=function(ev){
    isListening=false;
    $micBtn.classList.remove('active');$micBtn.title='Tap to speak';
    $listenSt.classList.remove('visible');
    if(active&&!processing&&!isSpeaking)setUI('idle');
    $textIn.placeholder='Type your message, or tap the mic to speak…';
    if(ev.error==='not-allowed'){aiBubble('Mic blocked — please enable it in your browser settings, or just type instead.');}
    else if(ev.error!=='no-speech'&&ev.error!=='aborted'){aiBubble("Couldn't catch that — please try again or type your message.");}
    syncSend();
  };

  try{recognition.start();}catch(ex){isListening=false;}
}

function stopListening(){
  if(recognition){try{recognition.stop();}catch(e){}}
  isListening=false;
  $micBtn.classList.remove('active');$micBtn.title='Tap to speak';
  $listenSt.classList.remove('visible');
}

$micBtn.addEventListener('click',toggleMic);

/* ════════════════════════════════════
   TEXT INPUT — type and submit directly
════════════════════════════════════ */
$textIn.addEventListener('input',function(){
  if(isSpeaking){killTTS();isSpeaking=false;if(active&&!processing)setUI('idle');}
  syncSend();
});
$textIn.addEventListener('keydown',function(e){
  if(e.key==='Enter'){e.preventDefault();handleSend();}
});
$sendBtn.addEventListener('click',handleSend);

function handleSend(){
  if($sendBtn.disabled)return;
  var text=$textIn.value.trim();
  if(!text||!active||processing)return;
  stopListening();
  $textIn.value='';syncSend();

  if(collectMode&&collectStep<4)handleCollectAnswer(text);
  else if(collectMode&&collectStep===4)handleCollectConfirm(text);
  else submitText(text);
}
/* ════════════════════════════════════
   TTS — sentence by sentence
   Generation counter prevents stale callbacks
════════════════════════════════════ */
function ttsSpeak(text,onDone){
  killTTS();
  var myGen=++ttsGen;
  setTimeout(function(){
    if(ttsGen!==myGen){if(onDone)onDone();return;}
    var clean=text.replace(/[-￿]/g,' ').replace(/\*+/g,'').replace(/^\d+\.\s/gm,'').replace(/\n+/g,'. ').replace(/[-–—]/g,', ').replace(/\s+/g,' ').trim();
    if(!clean){if(onDone)onDone();return;}

    var raw=clean.match(/[^.!?]+[.!?]+/g)||[clean];
    var sentences=[];
    raw.forEach(function(s){s=s.trim();if(s.length>160){s.split(/,\s*/).forEach(function(p){if(p.trim())sentences.push(p.trim()+'.');});}else if(s)sentences.push(s);});

    var idx=0;
    function next(){
      if(ttsGen!==myGen){if(onDone)onDone();return;}
      if(idx>=sentences.length){isSpeaking=false;if(onDone)onDone();return;}
      var txt=sentences[idx];
      var u=new SpeechSynthesisUtterance(txt);
      u.rate=iosMode?0.9:0.93; u.pitch=iosMode?1.0:0.95; u.volume=1;
      if(voice&&!iosMode) u.voice=voice;
      var wd=setTimeout(function(){if(ttsGen!==myGen)return;idx++;next();},Math.max(2500,txt.length*75)+800);
      u.onend=function(){if(ttsGen!==myGen)return;clearTimeout(wd);idx++;setTimeout(next,iosMode?80:50);};
      u.onerror=function(ev){clearTimeout(wd);if(ev.error==='interrupted'){isSpeaking=false;if(onDone)onDone();return;}if(ttsGen!==myGen)return;idx++;next();};
      if(synth.paused)synth.resume();
      synth.speak(u);
    }
    next();
  },iosMode?120:25);
}

function killTTS(){ttsGen++;if(synth)synth.cancel();}

/* Speak an AI turn while immediately handing control back to the user —
   the input bar enables right away rather than waiting for playback to
   finish, so a reply can always be interrupted by typing or tapping mic. */
function speak(text){
  setUI('speaking'); isSpeaking=true;
  setInput(true,'Type your answer, or tap the mic to speak…');
  ttsSpeak(text,function(){
    isSpeaking=false;
    if(active&&!processing) setUI('idle');
  });
}

/* ════════════════════════════════════
   SUBMIT TEXT → API → SPEAK
════════════════════════════════════ */
function submitText(text){
  if(!text||!active||processing) return;
  killTTS(); stopListening(); isSpeaking=false; processing=true;

  if(turnCount>=15){aiBubble("We've covered so much ground! Let me connect you with the Zillion team.");startVoiceCollection();processing=false;return;}
  turnCount++;
  userBubble(text);
  history.push({role:'user',content:text});
  setUI('processing');setInput(false,'Zillion AI is thinking…');

  callAPI(text,function(reply){
    processing=false;
    if(!active) return;
    if(reply==='COLLECT_CONTACT'){startVoiceCollection();return;}
    history.push({role:'assistant',content:reply});
    renderBubble(reply);
    speak(reply);
  });
}

function callAPI(text,cb){
  var useProxy=PROXY_URL&&PROXY_URL.indexOf('YOUR-SUBDOMAIN')===-1;
  var useKey=!useProxy&&ANTH_KEY&&ANTH_KEY.length>10;
  if(!useProxy&&!useKey){setTimeout(function(){cb(demoReply(text));},500);return;}
  var ep=useProxy?PROXY_URL:'https://api.anthropic.com/v1/messages';
  var hdr={'Content-Type':'application/json'};
  if(useKey){hdr['x-api-key']=ANTH_KEY;hdr['anthropic-version']='2023-06-01';hdr['anthropic-dangerous-direct-browser-access']='true';}
  fetch(ep,{method:'POST',headers:hdr,body:JSON.stringify({model:MODEL,max_tokens:MAX_TOKENS,system:SYS,messages:history})})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
    .then(function(d){cb((d.content&&d.content[0]&&d.content[0].text)||'Could you say that again?');})
    .catch(function(){cb('Sorry, connection issue. Please try again or email hello@heyzillion.com.');});
}

/* ════════════════════════════════════
   CONTACT COLLECTION — same type-or-speak input
   AI asks each field, user answers by typing or
   dictating, AI confirms, then auto-submits to Sheet.
════════════════════════════════════ */
function startVoiceCollection(){
  collectMode=true; collectStep=0;
  contactData={name:'',email:'',mobile:'',req:''};

  var card=document.createElement('div');
  card.className='vai-bubble ai';
  card.innerHTML='<div class="vai-bubble-who">Zillion AI</div><div class="vai-collect-card" id="vai-collect-card"><div class="vai-collect-title">Getting your details</div>'+
    '<div class="vai-collect-row"><span class="vcc-label">Name</span><span class="vcc-val" id="vcc-name">&mdash;</span></div>'+
    '<div class="vai-collect-row"><span class="vcc-label">Email</span><span class="vcc-val" id="vcc-email">&mdash;</span></div>'+
    '<div class="vai-collect-row"><span class="vcc-label">Phone</span><span class="vcc-val" id="vcc-mobile">&mdash;</span></div>'+
    '<div class="vai-collect-row"><span class="vcc-label">Needs</span><span class="vcc-val" id="vcc-req">&mdash;</span></div></div>';
  $chat.appendChild(card); scrollDown();

  askCollectQ();
}

function askCollectQ(){
  var q=COLLECT_Q[collectStep];
  aiBubble(q); speak(q);
}

function updateCard(key,val){
  var el=document.getElementById('vcc-'+key);
  if(el){el.textContent=val;el.style.color='rgba(255,255,255,0.92)';}
}

function handleCollectAnswer(text){
  var key=COLLECT_K[collectStep];

  if(key==='mobile'&&/skip|no|next|don.?t|pass/i.test(text)){
    contactData.mobile=''; updateCard('mobile','Skipped');
    collectStep++;
    if(collectStep<4) askCollectQ(); else confirmCollect();
    return;
  }

  if(key==='email'){
    var cleaned=text.toLowerCase()
      .replace(/\s+at\s+/g,'@').replace(/\s+dot\s+/g,'.')
      .replace(/\s+underscore\s+/g,'_').replace(/\s+dash\s+/g,'-')
      .replace(/\s+/g,'');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)){
      var emsg="I didn't quite catch a valid email. Could you type or say it again, like 'name at company dot com'?";
      aiBubble(emsg); speak(emsg);
      return;
    }
    contactData.email=cleaned; updateCard('email',cleaned);
    collectStep++;
    if(collectStep<4) askCollectQ(); else confirmCollect();
    return;
  }

  contactData[key]=text; updateCard(key==='req'?'req':key,text);
  collectStep++;
  if(collectStep<4) askCollectQ(); else confirmCollect();
}

function confirmCollect(){
  var summary="Let me confirm — "+contactData.name+", "+contactData.email+
    (contactData.mobile?", "+contactData.mobile:"")+
    ", looking for help with: "+contactData.req+". Did I get that right?";
  aiBubble(summary); speak(summary);
}

function handleCollectConfirm(text){
  if(/^(yes|yeah|yep|correct|right|sounds good|that.?s right|good|perfect|confirm)/i.test(text)){
    submitContactData();
  } else if(/^(no|nope|not|wrong|incorrect)/i.test(text)){
    aiBubble("No problem, let's redo it.");
    collectStep=0; contactData={name:'',email:'',mobile:'',req:''};
    var oldCard=document.getElementById('vai-collect-card');
    if(oldCard) oldCard.closest('.vai-bubble').remove();
    startVoiceCollection();
  } else {
    var cmsg="Sorry, was that a yes or a no?";
    aiBubble(cmsg); speak(cmsg);
  }
}

function submitContactData(){
  collectMode=false;
  setInput(false,'Saving your details…');
  var card=document.getElementById('vai-collect-card');
  if(card){var t=card.querySelector('.vai-collect-title');if(t)t.textContent='⏳ Saving…';}
  var p=new URLSearchParams();
  p.append('fullName',    contactData.name);
  p.append('email',       contactData.email);
  p.append('mobile',      contactData.mobile||'');
  p.append('comments',    contactData.req||'Via Zillion AI Voice Agent');
  p.append('timestamp',   new Date().toISOString());
  p.append('notifyEmail', 'hello@heyzillion.com');
  p.append('source',      'Voice Agent');
  fetch(APPS_URL,{method:'POST',mode:'no-cors',body:p})
    .then(function(){
      if(card){var t=card.querySelector('.vai-collect-title');if(t)t.textContent='✅ Details saved!';}
      var thanks="Done! "+contactData.name+", your details are saved. Our team will email you at "+contactData.email+" within 24 hours. Is there anything else I can help you with?";
      history.push({role:'assistant',content:thanks});
      aiBubble(thanks); speak(thanks);
    })
    .catch(function(){
      if(card){var t=card.querySelector('.vai-collect-title');if(t)t.textContent='⚠️ Save failed';}
      aiBubble('Sorry, I had trouble saving. Please email hello@heyzillion.com and our team will reach out.');
      setInput(true,'Type your message, or tap the mic to speak…');
    });
}

/* ════════════════════════════════════
   BUBBLE HELPERS
════════════════════════════════════ */
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function aiBubble(t){mkB('ai','Zillion AI',t);}
function userBubble(t){mkB('user','You',t);}
function sysBubble(t){mkB('system','System',t);}
function mkB(cls,who,t){var d=document.createElement('div');d.className='vai-bubble '+cls;d.innerHTML='<div class="vai-bubble-who">'+esc(who)+'</div><div class="vai-bubble-body">'+esc(t).replace(/\n/g,'<br>')+'</div>';$chat.appendChild(d);scrollDown();}
function renderBubble(text){
  var lines=text.split('\n').filter(function(l){return l.trim();});
  var nums=lines.filter(function(l){return /^\d+\./.test(l.trim());});
  var intro=lines.find(function(l){return !/^\d+\./.test(l.trim());});
  if(nums.length>=2){
    var d=document.createElement('div'); d.className='vai-bubble ai';
    var h='<div class="vai-bubble-who">Zillion AI</div>';
    if(intro) h+='<div class="vai-bubble-body">'+esc(intro)+'</div>';
    h+='<ul class="vai-bubble-steps">';
    nums.slice(0,3).forEach(function(l,i){h+='<li data-n="'+(i+1)+'">'+esc(l.replace(/^\d+\.\s*/,''))+'</li>';});
    h+='</ul><a href="https://calendar.app.google/N1YeLe2ErKJxe9tL9" target="_blank" class="vai-cta-pill">Book a Strategy Call →</a>';
    d.innerHTML=h; $chat.appendChild(d);
  } else {aiBubble(text);}
  scrollDown();
}
function scrollDown(){requestAnimationFrame(function(){$chat.scrollTop=$chat.scrollHeight;});}

/* Demo replies — used only if the proxy/API is unreachable and no key is set */
function demoReply(q){
  var t=q.toLowerCase();
  if(/contact|get in touch|send.*detail|reach.*out|connect|pricing|next step/i.test(t)) return 'COLLECT_CONTACT';
  if(/automate|automation/i.test(t)) return "Automation gives fastest ROI on the right friction points.\n1. Identify your most repetitive workflow\n2. Deploy AI agents for lead follow-up or content\n3. Measure time saved and reinvest strategically\nWhich workflow feels most painful today?";
  if(/service|offer|what.*do/i.test(t)) return "Zillion covers the full spectrum of digital transformation.\n1. Design and brand\n2. Engineering — web, mobile and AI\n3. Growth — marketing, SEO and automation\nWhat challenge are you trying to crack?";
  if(/\bai\b/i.test(t)) return "AI delivers edge when matched to the right problem.\n1. Automate one high-friction workflow first\n2. Build AI agents for sales, support or content\n3. Use data to surface decisions you are missing\nWhat part of your business would benefit most?";
  if(/price|cost|budget/i.test(t)) return "We scope everything to your goals — no fixed packages. Want me to take your details so we can set up a discovery call?";
  if(/process|how.*work/i.test(t)) return "We run in focused sprints so you see progress every week.\n1. Free discovery call — we listen, no pitch\n2. Strategic audit — map gaps and opportunities\n3. Roadmap with quick wins first\nWhere are you in your journey?";
  var fb=["Great question.\n1. Audit what is working and what creates friction\n2. Map AI to your highest pain points\n3. Prioritise quick wins then build compounding systems\nWhat is the one thing you wish you could fix immediately?","Exactly the kind of challenge Zillion helps with.\n1. Clarify the core problem first\n2. Find the highest-leverage opportunity\n3. Build a phased plan so you see wins fast\nWhat does success look like in six months?"];
  return fb[Math.floor(Math.random()*fb.length)];
}

/* Init */
setUI('idle');
setInput(false,'Tap the orb to start');

})();
