declare function acquireVsCodeApi(): {postMessage(message:unknown):void};
const api = acquireVsCodeApi();
const stage = document.querySelector('main')!;
const speech = document.querySelector<HTMLElement>('#speech')!;
const phrases:Record<string,string[]> = {
  Luffy:["I'm gonna be King of the Pirates!","Did someone say meat?","That island looks fun!","Come on, let's set sail!"],
  Zoro:["Which way was the deck again?","One more set before breakfast.","Wake me when we land.","I swear that staircase moved."],
  Sanji:["Who's hungry?","Hands off the tart, Luffy!","Soup's ready in the galley.","A pinch of salt. Perfect."],
  Nami:["Keep an eye on the weather!","That cloud means trouble.","I'll draw this island myself.","Who's paying for those repairs?"],
  Robin:["An interesting discovery.","These carvings tell a story.","A quiet deck and a good book.","I wonder who wrote this inscription."],
  Usopp:["Captain Usopp reporting!","I meant to do that!","Leave the lookout to me!","I've faced waves twice that size!"],
  "Tony Tony Chopper": [
    "Let me check your pulse!",
    "Where's my medical bag?",
    "Is that cotton candy?",
    "Hold still for the bandage!"
  ],
  "Franky": [
    "Now that's a super upgrade!",
    "Pass me a cola!",
    "The hull sounds solid.",
    "I built that myself!"
  ],
  "Brook": [
    "One more verse?",
    "A song for the midnight watch!",
    "My bones know the beat.",
    "Shall we play a duet?"
  ],
  "Shanks": [
    "Keep that hat safe.",
    "Let's share a toast.",
    "Easy there, rookie.",
    "The tide looks good."
  ],
  "Jimbei": [
    "Steady at the helm.",
    "Feel the current turn.",
    "A calm hand guides the ship.",
    "Give the reef some room."
  ],
  "Trafalgar Law": [
    "Room!",
    "Keep still, patient.",
    "That was not the plan.",
    "Where's Bepo?"
  ],
  "Buggy the Clown": [
    "Now for the flashy entrance!",
    "Who's laughing at my nose?",
    "Someone catch my foot!",
    "Bring up the spotlight!"
  ],
  "Kin'emon": [
    "Mind the folds of that kimono.",
    "Wano awaits.",
    "My blade knows fire.",
    "Keep close, my friends."
  ],
  "Nefertari Vivi": [
    "Karoo, this way!",
    "My people are waiting.",
    "Alabasta needs rain.",
    "Let's talk before we fight."
  ],
  "Big Mom": [
    "I smell cake!",
    "Set the tea table.",
    "Where are my sweets?",
    "Sing along, my homies!"
  ],
  "Crocodile": [
    "Sand gets everywhere.",
    "Keep the operation quiet.",
    "A desert keeps its secrets.",
    "Fetch my coat."
  ],
  "Donquixote Doflamingo": [
    "Pull just one string.",
    "Quite the spectacle!",
    "I like this view.",
    "The stage is set."
  ],
  "Portgas D. Ace": [
    "Save a seat for my brother.",
    "Anyone got a light?",
    "That stew smells great.",
    "Watch the sparks!"
  ],
  "Carrot": [
    "Can I take the lookout?",
    "The moon is so bright!",
    "Race you to the mast!",
    "Did someone pack carrots?"
  ],
  "Kozuki Momonosuke": [
    "I must be brave.",
    "Wano is my home.",
    "Flying takes practice!",
    "A shogun keeps his word."
  ],
  "Smoker": [
    "Clear the smoke.",
    "Stay on their trail.",
    "Tashigi, the charts.",
    "The wind just changed."
  ],
  "Rob Lucci": [
    "Hattori, stay close.",
    "Observe in silence.",
    "I have my orders.",
    "That step gave you away."
  ],
  "Blackbeard": [
    "Dreams carry far!",
    "Pass the cherry pie.",
    "What a prize!",
    "The night is young."
  ],
  "Hattori": [
    "Coo!",
    "Coo-coo!",
    "Prrroo!",
    "Rrr-coo!"
  ],
  "Eustass Kid": [
    "Hear that metal rattle?",
    "Killer, check the rigging.",
    "That's my kind of scrap.",
    "More iron!"
  ],
  "Kaku": [
    "Look at that joinery.",
    "A ship tells its own story.",
    "What a long way down.",
    "Time to stretch my neck."
  ],
  "Bartholomew Kuma": [
    "Where would you travel?",
    "A gentle push is enough.",
    "I'll carry that burden.",
    "Keep the book safe."
  ],
  "Kuzan": [
    "Time for a nap.",
    "Mind the ice.",
    "I could cycle from here.",
    "The sea looks still."
  ],
  "Monkey D. Garp": [
    "Pass the rice crackers!",
    "Training starts at dawn.",
    "That boy's at it again.",
    "One more lap!"
  ]
};
type Actor = {id:string,name:string,costume:string,lines:string[],button:HTMLButtonElement,x:number,velocity:number,phase:number,jump:number};
const crew:Actor[] = [];
let selected:Actor|undefined;
let greetingTimer:number;
function select(actor:Actor) {
  selected?.button.setAttribute('aria-pressed','false');
  selected = actor;
  actor.button.setAttribute('aria-pressed','true');
  actor.jump = performance.now();
  clearTimeout(greetingTimer);
  greetingTimer = window.setTimeout(()=>speech.textContent='',3400);
  if(!actor.lines.length) actor.lines = [...phrases[actor.name]];
  const index = Math.floor(Math.random()*actor.lines.length);
  speech.textContent = actor.lines.splice(index,1)[0];
}
function sprite(name:string,costume:string) {
  const suffix = costume==='Classic'?'':'-'+costume;
  return document.body.dataset.assets+'/'+name+suffix+'.png';
}
const heights:Record<string,number> = {'Hattori':48,'Tony Tony Chopper':62,'Kozuki Momonosuke':68,'Big Mom':100,'Bartholomew Kuma':100,'Franky':98,'Jimbei':96};
const flashbackHeights:Record<string,number> = {
  'Arlong Park - Oykot Rescue': 38,
  'Arlong Park - Childhood Hand-Me-Downs': 58,
  'Ohara - Childhood': 58,
  'Enies Lobby - Fugitive Flashback': 58,
  'Enies Lobby - Runaway at Sixteen': 79
};
function showOutfit(button:HTMLButtonElement, img:HTMLImageElement, name:string, costume:string) {
  const height = flashbackHeights[costume] ?? heights[name];
  if(height) button.style.setProperty('--actor-height',height+'px');
  else button.style.removeProperty('--actor-height');
  img.src = sprite(name,costume);
}
function add(id:string,name:string,costume:string) {
  const button = document.createElement('button');
  button.className = 'actor';
  button.title = name;
  button.setAttribute('aria-label','Greet '+name);
  button.setAttribute('aria-pressed','false');
  const img = document.createElement('img');
  showOutfit(button,img,name,costume);
  img.alt = '';
  button.append(img);
  document.querySelector('#actors')!.append(button);
  const actor:Actor = {id,name,costume,lines:[],button,x:Math.random()*Math.max(0,stage.clientWidth-button.offsetWidth),velocity:(Math.random()<0.5?-1:1)*(16+Math.random()*18),phase:Math.random()*6,jump:-1000};
  crew.push(actor);
  button.onclick = ()=>select(actor);
  return actor;
}
window.addEventListener('message',({data})=>{
  if(!Array.isArray(data.crew))return;
  const remaining = crew.slice();
  crew.length = 0;
  for(const {id,name,costume} of data.crew) {
    const index = remaining.findIndex(actor=>actor.id===id);
    if(index>=0) {
      const actor = remaining.splice(index,1)[0];
      if(actor.costume!==costume) {
        showOutfit(actor.button,actor.button.querySelector('img')!,name,costume);
        actor.costume = costume;
      }
      crew.push(actor);
    }
    else if(Object.hasOwn(phrases,name)) add(id,name,costume);
  }
  for(const actor of remaining) {
    actor.button.remove();
    if(selected===actor) {selected=undefined;speech.textContent=''}
  }
});
api.postMessage({type:'ready'});
let last = performance.now();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function frame(now:number) {
  const dt = Math.min((now-last)/1000,0.05);
  last = now;
  const stageWidth = stage.clientWidth;
  for(const a of crew) {
    const edge = Math.max(0,stageWidth-a.button.offsetWidth);
    if(!reduced.matches)a.x += a.velocity*dt;
    if(a.x>=edge)a.velocity = -Math.abs(a.velocity);
    if(a.x<=0)a.velocity = Math.abs(a.velocity);
    a.x = Math.min(edge,Math.max(0,a.x));
    const hop = Math.sin(Math.PI*Math.min(1,(now-a.jump)/440))*13;
    const y = reduced.matches?0:hop+Math.abs(Math.sin(now/145+a.phase))*2;
    if(a===selected && speech.textContent) {
      const head = a.x + a.button.offsetWidth/2;
      const width = speech.offsetWidth;
      const left = Math.max(3,Math.min(head-width/2,stage.clientWidth-width-3));
      speech.style.left = left+'px';
      speech.style.bottom = Math.max(0,Math.min(a.button.offsetHeight+5+y,stage.clientHeight-speech.offsetHeight-2))+'px';
      speech.style.setProperty('--tail',Math.max(10,Math.min(width-14,head-left))+'px');
    }
    a.button.style.transform = 'translate('+Math.round(a.x)+'px,'+Math.round(-y)+'px) scaleX('+(a.velocity<0?-1:1)+')';
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
