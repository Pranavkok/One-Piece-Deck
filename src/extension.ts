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
  Luffy:['Dressrosa'], Zoro:['Wano'], Sanji:['Whole Cake Island'],
  Nami:['Wano'], Robin:['Alabasta'], Usopp:['Enies Lobby']
};
function outfits(name:string) { return ['Classic',...(arcs[name] ?? [])]; }
type Member = {id:string,name:string,costume:string};
function member(name:string,costume='Classic'):Member {
  return {id:crypto.randomUUID(),name,costume};
}
async function chooseCostume(name:string,current?:string):Promise<string|undefined> {
  const costumes = outfits(name);
  if(costumes.length===1)return 'Classic';
  const choice = await vscode.window.showQuickPick([...costumes,'Random outfit'],{placeHolder:'Choose an outfit for '+name});
  if(choice !== 'Random outfit') return choice;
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
