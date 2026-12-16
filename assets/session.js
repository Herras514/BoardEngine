const APP_VERSION='0.13.1';
function gameDate(value){if(value==null)return '—';const d=new Date(value);if(!Number.isFinite(d.getTime()))return '—';const pad=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;}

function createGameId(){const b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`}
const GameApi={
 user(){return JSON.parse(localStorage.getItem('board.user.v4')||'null')},
 login(name){let u=this.user();if(!u||u.name!==name)u={id:createGameId(),name};localStorage.setItem('board.user.v4',JSON.stringify(u));return u},
 logout(){localStorage.removeItem('board.user.v4')},
 rooms(){return Object.keys(localStorage).filter(k=>k.startsWith('board.room.v5.')).map(k=>JSON.parse(localStorage.getItem(k))).filter(r=>r.ownerId===this.user()?.id).map(r=>{for(const c of r.characters||[])if(c?.src?.startsWith("characters/"))c.src="assets/"+c.src;return r})},
 room(id=new URLSearchParams(location.search).get('room')){return this.rooms().find(r=>r.id===id)||null},
 save(r){localStorage.setItem('board.room.v5.'+r.id,JSON.stringify(r))},
 getState(id){return this.room(id)?.state||null},
 commit(state,action){let r=this.room(state.roomId);if(!r)throw Error('Sala inexistente');if(r.archived||this.isOnline(r))throw Error('Read-only game');r.state=state;r.lastPlayedAt=Date.now();if(action)r.actions.push({...action,at:Date.now(),sequence:r.actions.length+1});this.save(r)},
};

GameApi.ready = r => !!r && (r.characters||[]).length === (r.playerCount||4) && r.characters.every(c=>c && c.src && c.variant!==undefined);
GameApi.createTeam = function(mapId,mode,playerCount){const m=MAPS.find(m=>m.id===mapId);if(!m||!m.modes.includes(mode)||!Number.isInteger(playerCount)||playerCount<m.minPlayers||playerCount>m.maxPlayers||playerCount>CHARACTERS.length)throw Error('Configuración inválida');const r={id:createGameId(),ownerId:this.user().id,mapId,mode,playerCount,storageType:'local',playType:'solo',participants:Array.from({length:playerCount},(_,i)=>({id:createGameId(),name:i?'CPU '+i:this.user().name,type:i?'bot':'human'})),phase:'selecting',characters:Array(playerCount).fill(null),createdAt:Date.now(),lastAccessAt:Date.now(),actions:[{type:'roomCreated',at:Date.now(),sequence:1}],state:null};this.save(r);return r};
GameApi.selectCharacter=function(id,slot,character,variant){const r=this.room(id),c=CHARACTERS.find(c=>c.id===character);if(!r||this.ready(r)||!c||!c.sprites.includes(variant)||slot<0||slot>=r.playerCount||r.characters.some((x,i)=>i!==slot&&x?.id===character))throw Error('Selección inválida');r.characters[slot]=characterSprite(c,variant);r.actions.push({type:'characterSelected',player:slot,character,variant,at:Date.now(),sequence:r.actions.length+1});if(this.ready(r))r.phase='ready';this.save(r);return r};

// Server boundary: one persisted initiative roll per request; only tied groups reroll.
GameApi.initiative=function(id,slot){const r=this.room(id);if(!this.ready(r)||r.order)throw Error('Orden no disponible');const q=r.initiative||{groups:[r.characters.map((_,i)=>i)],rolls:{},history:[]};const group=q.groups.find(g=>g.length>1);if(!group||!group.includes(slot)||q.rolls[slot]!==undefined)throw Error('Tirada inválida');const value=1+Math.floor(Math.random()*6);q.rolls[slot]=value;const event={type:'initiativeRoll',player:slot,value};r.actions.push({...event,at:Date.now(),sequence:r.actions.length+1});if(group.every(i=>q.rolls[i]!==undefined)){const sorted=[...group].sort((a,b)=>q.rolls[b]-q.rolls[a]);const buckets=[];for(const i of sorted){const last=buckets[buckets.length-1];if(last&&q.rolls[last[0]]===q.rolls[i])last.push(i);else buckets.push([i])}q.history.push({...q.rolls});q.groups.splice(q.groups.indexOf(group),1,...buckets);q.rolls={};}r.initiative=q;if(q.groups.every(g=>g.length===1)){r.order=q.groups.flat();r.actions.push({type:'initiativeComplete',order:r.order,at:Date.now(),sequence:r.actions.length+1});}this.save(r);return r};
GameApi.ensureOrder=function(id){const r=this.room(id);if(r&&!r.order&&r.state){r.order=r.characters.map((_,i)=>i);this.save(r)}return r};

// Local persistence and future authoritative online transport boundary.
GameApi.isOnline=r=>r?.storageType==='online'||r?.playType==='online'||r?.online===true;
GameApi.playerName=function(r,i){return r.participants?.[i]?.name|| (i?'CPU '+i:this.user()?.name||'Player 1')};
GameApi.archiveRoom=function(id){const r=this.room(id);if(!r)throw Error('Game not found');r.archived=true;r.archivedAt=Date.now();this.save(r)};
GameApi.restoreRoom=function(id){const r=this.room(id);if(!r||this.isOnline(r))throw Error('Only local games can be restored');delete r.archived;delete r.archivedAt;this.save(r)};
GameApi.deleteRoom=function(id){const r=this.room(id);if(!r||this.isOnline(r))throw Error('Only local games can be deleted');localStorage.removeItem('board.room.v5.'+id)};
GameApi.reconnectOnline=async function(id){const r=this.room(id);if(!r||!this.isOnline(r))throw Error('Online game not found');/* TODO: authenticated server request; return missing/finished only after authoritative response. */return {status:'unavailable'}};
GameApi.convertOnline=function(id){const r=this.room(id);if(!r||!this.isOnline(r)||!r.state||!this.ready(r))throw Error('Complete online snapshot required');const copy=JSON.parse(JSON.stringify(r));copy.id=createGameId();copy.storageType='local';copy.playType='solo';delete copy.online;delete copy.remoteId;delete copy.serverId;delete copy.archived;delete copy.archivedAt;copy.ownerId=this.user().id;copy.createdAt=Date.now();copy.lastAccessAt=copy.createdAt;delete copy.lastPlayedAt;copy.participants=copy.characters.map((_,i)=>({id:createGameId(),name:i?'CPU '+i:'Player 1',type:i?'bot':'human'}));copy.state.roomId=copy.id;copy.state.players.forEach((p,i)=>{delete p.id;delete p.userId;delete p.playerId;delete p.name;});copy.actions=[];delete copy.initiative;this.save(copy);this.archiveRoom(id);return copy};

GameApi.touchRoom=function(id){const r=this.room(id);if(r){r.lastAccessAt=Date.now();this.save(r)}return r};
// Record actual room page visits, not list rendering.
if(/\/(play|newgame|initiative|victory|results)\/(?:index\.html)?$/.test(location.pathname)){const id=new URLSearchParams(location.search).get("room");if(id&&GameApi.user())GameApi.touchRoom(id);}
