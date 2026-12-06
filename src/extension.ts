import type {ExtensionContext,WebviewView} from 'vscode';
const vscode = require('vscode');
const crypto = require('node:crypto');
const names = ['Luffy','Zoro','Sanji','Nami','Robin','Usopp',
  "Tony Tony Chopper",
  "Franky",
  "Brook",
  "Shanks",
  "Jimbei",
  "Trafalgar Law",
  "Buggy the Clown",
  "Kin'emon",
  "Nefertari Vivi",
  "Big Mom",
  "Crocodile",
  "Donquixote Doflamingo",
  "Portgas D. Ace",
  "Carrot",
  "Kozuki Momonosuke",
  "Smoker",
  "Rob Lucci",
  "Blackbeard",
  "Hattori",
  "Eustass Kid",
  "Kaku",
  "Bartholomew Kuma",
  "Kuzan",
  "Monkey D. Garp"
];

const arcs:Record<string,string[]> = {
  Luffy: ['Dressrosa', 'Egghead', 'Wano', 'Whole Cake Island', 'Drum Island'],
  Zoro: ['Wano', 'Egghead', 'Dressrosa', 'Enies Lobby', 'Skypiea'],
  Sanji: ['Whole Cake Island', 'Egghead', 'Skypiea', 'Water 7', 'Wano'],
  Nami: [
    "Orange Town - Pirate Thief",
    "Baratie - WB Jersey",
    "Arlong Park - Cocoyasi",
    "Arlong Park - Borrowed Straw Hat",
    "Arlong Park - Tattoo Removal",
    "Arlong Park - Farewell",
    "Arlong Park - Oykot Rescue",
    "Arlong Park - Childhood Hand-Me-Downs",
    "Loguetown - Navigator",
    "Loguetown - Boutique Coat",
    "Loguetown - Boutique Gown",
    "Reverse Mountain - Rain Cape",
    "Reverse Mountain - Heart Top",
    "Whisky Peak - Sailing",
    "Little Garden - Landing",
    "Little Garden - After the Fire",
    "Little Garden - Borrowed Jacket",
    "Little Garden - Departure",
    "Drum Island - Sickbay",
    "Drum Island - Checkered Parka",
    "Drum Island - Infirmary",
    "Drum Island - Castle Hall",
    "Drum Island - Kureha's Coat",
    "Alabasta - Voyage",
    "Alabasta - Approach",
    "Alabasta - Desert Cloak",
    "Alabasta - Dancer",
    "Alabasta - Battle Skirt",
    "Alabasta - Palace",
    "Alabasta - Farewell",
    "Jaya - Mock Town",
    "Skypiea - Angel Beach",
    "Skypiea - Upper Yard",
    "Skypiea - Celebration",
    "Skypiea - Departure",
    "Long Ring Long Land - Davy Back Fight",
    "Water 7 - Voyage",
    "Water 7 - Shipyard",
    "Water 7",
    "Enies Lobby - Rocketman",
    "Enies Lobby - Tower Battle",
    "Post-Enies Lobby - Galley-La",
    "Post-Enies Lobby - Pool",
    "Post-Enies Lobby - Sunny Departure",
    "Thriller Bark - Landing",
    "Thriller Bark - Mansion",
    "Thriller Bark",
    "Thriller Bark - Perona's Clothes",
    "Thriller Bark - Banquet",
    "Thriller Bark - Departure",
    "Sabaody - Archipelago",
    "Weatheria - Arrival",
    "Weatheria - Weather Study",
    "Post-War - Moody Shirt",
    "Fish-Man Island - Departure",
    "Fish-Man Island - Ascent",
    "Punk Hazard - Storm",
    "Punk Hazard - Landing",
    "Punk Hazard - Winter Coat",
    "Punk Hazard - Farewell",
    "Punk Hazard - Heat Shirt",
    "Dressrosa - Sunny Watch",
    "Dressrosa - Shogun Game",
    "Zou - Arrival",
    "Zou - Mink Dress",
    "Zou - Rescue Voyage",
    "Zou - Cold Weather Voyage",
    "Whole Cake Island - Voyage",
    "Whole Cake Island - Chocolat Town",
    "Whole Cake Island - Sea Ant Armor",
    "Whole Cake Island - Prison Escape",
    "Whole Cake Island",
    "Whole Cake Island - Escape",
    "Levely - Back at Sea",
    "Wano - Voyage",
    "Wano",
    "Wano - Bathhouse Kimono",
    "Wano - Armored Kunoichi",
    "Wano - Beast Pirates Disguise",
    "Wano - Festival",
    "Wano - Samurai Farewell",
    "Wano - Departure",
    "Egghead - Winter Sea",
    "Egghead - Island Landing",
    "Egghead",
    "Egghead - Departure",
    "Elbaph - Viking"
  ],
  Robin: [
    "Ohara - Childhood",
    "Whisky Peak - Miss All Sunday",
    "Alabasta",
    "Alabasta - Joining the Crew",
    "Skypiea",
    "Skypiea - Departure",
    "Long Ring Long Land - Davy Back Fight",
    "Long Ring Long Land - Aokiji",
    "Long Ring Long Land - Recovery",
    "Water 7 - CP9 Cloak",
    "Enies Lobby - Tower of Justice",
    "Enies Lobby - Fugitive Flashback",
    "Enies Lobby - Runaway at Sixteen",
    "Post-Enies Lobby - Galley-La",
    "Post-Enies Lobby - Departure",
    "Thriller Bark",
    "Thriller Bark - Banquet",
    "Thriller Bark - Departure",
    "Sabaody - Archipelago",
    "Tequila Wolf - Prisoner",
    "Tequila Wolf - Liberation",
    "Punk Hazard - Sunny",
    "Punk Hazard - Burning Lands",
    "Punk Hazard - Frozen Lands",
    "Punk Hazard - Farewell",
    "Punk Hazard - Departure",
    "Dressrosa - Voyage",
    "Dressrosa - Green Bit",
    "Dressrosa - Operation SOP",
    "Dressrosa - Cavendish's Coat",
    "Dressrosa - Corrida",
    "Zou - Arrival",
    "Wano - Arrival",
    "Wano",
    "Wano - Bathhouse Kimono",
    "Wano - Raid Kunoichi",
    "Wano - Revolutionary Training Flashback",
    "Wano - Beast Pirates Disguise",
    "Wano - Festival",
    "Wano - Palace",
    "Wano - Departure",
    "Egghead - Winter Sea",
    "Egghead - Landing",
    "Egghead",
    "Egghead - Departure",
    "Elbaph - Arrival",
    "Elbaph - Saul Reunion",
    "Elbaph - Viking"
  ],
  Usopp: ['Enies Lobby', 'Egghead', 'Skypiea', 'Wano', 'Alabasta']
};
function outfits(name:string) { return ['Classic',...(arcs[name] ?? [])]; }
type Member = {id:string,name:string,costume:string};
function member(name:string,costume='Classic'):Member {
  return {id:crypto.randomUUID(),name,costume};
}
// Keep saved costume IDs while making recurring looks searchable by all their arcs.
const outfitNotes:Record<string,Record<string,string>> = {
  Nami: {
    Classic: 'Return to Sabaody / Fish-Man Island · striped top and jeans',
    'Orange Town - Pirate Thief': 'Also worn in Syrup Village',
    'Reverse Mountain - Heart Top': 'Also worn at Whisky Peak',
    'Water 7': 'Number 3 camisole',
    'Thriller Bark': 'Wedding dress',
    'Whole Cake Island': 'Tea party dress',
    Wano: 'Onami · blue kunoichi',
    Egghead: 'SSG · lab outfit'
  },
  Robin: {
    Classic: 'Return to Sabaody / Fish-Man Island · floral sarong',
    'Alabasta - Joining the Crew': 'Going Merry / Jaya',
    'Enies Lobby - Tower of Justice': 'Also worn in Water 7',
    'Punk Hazard - Sunny': 'Also worn leaving Fish-Man Island',
    Alabasta: 'Miss All Sunday · desert coat',
    Skypiea: 'Angel Beach · cowboy hat',
    'Thriller Bark': 'Purple lace dress',
    Wano: 'O-Robi · geisha',
    Egghead: 'SSG · lab outfit'
  }
};
async function chooseCostume(name:string,current?:string):Promise<string|undefined> {
  const costumes = outfits(name);
  if(costumes.length===1)return 'Classic';
  const options = costumes.map(label=>({label,description:outfitNotes[name]?.[label] ?? ''}));
  options.push({label:'Random outfit',description:''});
  const choice = await vscode.window.showQuickPick(options,{
    placeHolder:'Search '+name+' outfits by arc or look',
    matchOnDescription:true
  });
  if(choice?.label !== 'Random outfit') return choice?.label;
  const pool = costumes.filter(name=>name!==current);
  return pool[Math.floor(Math.random()*pool.length)];
}

exports.activate = function(context: ExtensionContext) {
  const open = () => vscode.commands.executeCommand('onePieceDeck.crew.focus');
  let crew = context.globalState.get<(string|Member)[]>('crew',['Luffy']).flatMap(entry=>{
    if(typeof entry==='string') return names.includes(entry)?[member(entry)]:[];
    if(!entry || !names.includes(entry.name))return [];
    return [{...entry,costume:outfits(entry.name).includes(entry.costume)?entry.costume:'Classic'}];
  });
  let activeView:WebviewView|undefined;
  function update(next:Member[]) {
    crew = next;
    void activeView?.webview.postMessage({crew});
    return context.globalState.update('crew',crew);
  }
  async function pickMember(placeHolder:string):Promise<Member|undefined> {
    if(!crew.length) {
      void vscode.window.showInformationMessage('Your crew is empty.');
      return;
    }
    const items = crew.map((actor,index)=>({label:actor.name,description:actor.costume+' · #'+(index+1),actor}));
    return (await vscode.window.showQuickPick(items,{placeHolder}))?.actor;
  }
  context.subscriptions.push(
    vscode.commands.registerCommand('onePieceDeck.add',async () => {
      const name = await vscode.window.showQuickPick(names,{placeHolder:'Search One Piece characters'});
      if(!name)return;
      const costume = await chooseCostume(name);
      if(costume) { await update([...crew,member(name,costume)]); await open(); }
    }),
    vscode.commands.registerCommand('onePieceDeck.random',async () => {
      const name = names[Math.floor(Math.random()*names.length)];
      const choices = outfits(name);
      await update([...crew,member(name,choices[Math.floor(Math.random()*choices.length)])]);
      await open();
    }),
    vscode.commands.registerCommand('onePieceDeck.costume',async () => {
      const pick = await pickMember('Change which crewmate’s costume?');
      if(!pick)return;
      if(!arcs[pick.name])return vscode.window.showInformationMessage(pick.name+' currently has only the Classic look.');
      const costume = await chooseCostume(pick.name,pick.costume);
      if(costume) await update(crew.map(actor=>actor.id===pick.id?{...actor,costume}:actor));
    }),
    vscode.commands.registerCommand('onePieceDeck.removeAll', () => update([])),
    vscode.commands.registerCommand('onePieceDeck.remove',async () => {
      const pick = await pickMember('Remove a crewmate');
      if(pick) await update(crew.filter(actor=>actor.id!==pick.id));
    })
  );
  const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 1);
  status.text = '$(compass) One Piece Deck';
  status.command = 'onePieceDeck.open';
  status.show();
  context.subscriptions.push(status,vscode.commands.registerCommand('onePieceDeck.open',open),
    vscode.window.registerWebviewViewProvider('onePieceDeck.crew',{
      resolveWebviewView(view: WebviewView) {
        const web = view.webview;
        const uri = (file:string) => web.asWebviewUri(vscode.Uri.joinPath(context.extensionUri,file));
        web.options = {enableScripts:true,localResourceRoots:['media','dist'].map(dir=>vscode.Uri.joinPath(context.extensionUri,dir))};
        const nonce = crypto.randomBytes(20).toString('hex');
        activeView = view;
        view.onDidDispose(()=>{if(activeView===view)activeView=undefined});
        web.onDidReceiveMessage(message=>{
          if(message.type==='ready') void web.postMessage({crew});
        });
        web.html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${web.cspSource}; style-src ${web.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'"><link rel="stylesheet" href="${uri('media/deck.css')}"></head><body data-assets="${uri('media')}"><main aria-label="Roaming One Piece crew"><div id="actors"></div><div id="speech" role="status" aria-live="polite"></div></main><script nonce="${nonce}" src="${uri('dist/deck.js')}"></script></body></html>`;
      }
    }));
};
