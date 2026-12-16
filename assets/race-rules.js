/* Pure domain rules; no DOM, animation, storage or networking. */
const RaceRules=(()=>{
function next(node,pending,finish){let n=Number(node);if(n===finish)pending.direction=-1;return String(n+(pending.direction||1));}
function resolve(tile,players,i,treasury){const p=players[i];let target=null,extra=false,win=false;function pay(n){const amount=Math.min(p.coins,n);p.coins-=amount;treasury+=amount;}for(const e of tile.events||[]){const n=e.value;switch(e.action){case 'moveBy':target=Number(tile.id)+n;break;case 'jump':target=n;break;case 'pay':pay(n);break;case 'receive':{const amount=Math.min(treasury,n);treasury-=amount;p.coins+=amount;break;}case 'skip':p.skip=(p.skip||0)+n;break;case 'extraRoll':extra=true;break;case 'share':{let short=p.coins<(players.length-1)*n;for(let j=0;j<players.length;j++){if(j===i)continue;const amount=Math.min(p.coins,n);p.coins-=amount;players[j].coins+=amount;}if(short)p.skip=(p.skip||0)+1;break;}case 'win':p.coins+=treasury;treasury=0;win=true;break;default:throw Error('Evento desconocido: '+e.action);}}return {target,extra,win,treasury};}
return {next,resolve};})();
if(typeof module!=='undefined')module.exports=RaceRules;
