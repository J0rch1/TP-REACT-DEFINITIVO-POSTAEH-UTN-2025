import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, useSearchParams } from "react-router-dom";

const ChatsContext = createContext(null);
const STORAGE_KEY = "tp_final_react_whatsapp_chats";
const YO = "Yo";
const AVATARS = { "Ana": "/ana.jpg", "Mateo": "/mateo.jpg", "Lucía": "/lucia.jpg", "Equipo TP (grupo)": "/fortnite.jpg" };

function useChats(){ const c = useContext(ChatsContext); if(!c) throw new Error("useChats fuera de provider"); return c; }

function ChatsProvider({ children }){
  const [chats, setChats] = useState(()=>{
    try{ const raw=localStorage.getItem(STORAGE_KEY); const parsed=raw?JSON.parse(raw):null; if(Array.isArray(parsed)&&parsed.length) return parsed; }catch{} return seed();
  });
  useEffect(()=>{ localStorage.setItem(STORAGE_KEY, JSON.stringify(chats)); }, [chats]);
  function sendMessage(id, payload){ if(!payload) return; setChats(prev=>prev.map(c=>c.id===id?{...c, messages:[...c.messages, norm(payload)]}:c)); }
  function reset(){ setChats(seed()); }
  return <ChatsContext.Provider value={{chats,sendMessage,reset}}>{children}</ChatsContext.Provider>;
}
function norm(p){ const b={id:uuidv4(),sender:YO,ts:new Date().toISOString()}; if(p.kind==='file')return{...b,kind:'file',fileName:p.fileName||'archivo',fileUrl:p.fileUrl}; if(p.kind==='audio')return{...b,kind:'audio',audioUrl:p.audioUrl}; if(typeof p==='string')return{...b,kind:'text',text:p}; return{...b,kind:'text',text:(p.text||'').toString()}; }
function seed(){ return [
  { id:uuidv4(), name:"Ana", isGroup:false, participants:[YO,"Ana"], messages:[] },
  { id:uuidv4(), name:"Mateo", isGroup:false, participants:[YO,"Mateo"], messages:[] },
  { id:uuidv4(), name:"Lucía", isGroup:false, participants:[YO,"Lucía"], messages:[] },
  { id:uuidv4(), name:"Equipo TP (grupo)", isGroup:true, participants:[YO,"Ana","Mateo","Lucía"], messages:[] },
]; }

export default function App(){
  return (<BrowserRouter><StyleDark/><ChatsProvider><div className="wa-shell"><Routes>
    <Route path="/" element={<ChatListPage/>}/>
    <Route path="/chat/:chatId" element={<ChatPage/>}/>
    <Route path="*" element={<NotFound/>}/>
  </Routes></div></ChatsProvider></BrowserRouter>);
}
function NotFound(){ return (<div className="notfound"><h2>Página no encontrada</h2><Link to="/">Volver</Link></div>); }

function MiniRail({ onOpenChats }){
  return (<div className="mini-rail" role="navigation" aria-label="Menú lateral">
    <div className="rail-top">
      <button className="rail-btn" onClick={onOpenChats} title="Chats" aria-label="Abrir chats"><img className="rail-icon" src="/rail-chat.png" alt=""/></button>
      <button className="rail-btn" onClick={()=>alert("Llamadas (placeholder)")} title="Llamadas" aria-label="Llamadas"><img className="rail-icon" src="/rail-phone.png" alt=""/></button>
    </div>
    <div className="rail-bottom">
      <button className="rail-btn" onClick={()=>alert("Favoritos (placeholder)")} title="Favoritos" aria-label="Favoritos"><img className="rail-icon" src="/rail-star.png" alt=""/></button>
      <button className="rail-btn" onClick={()=>alert("Archivados (placeholder)")} title="Archivados" aria-label="Archivados"><img className="rail-icon" src="/rail-archive.png" alt=""/></button>
    </div>
  </div>);
}

function ChatListPage(){
  const {chats, reset} = useChats();
  const [params,setParams] = useSearchParams();
  const [open,setOpen] = useState(false);
  const q = params.get("q")||"";
  const filtered = React.useMemo(()=>{
    const query=q.trim().toLowerCase();
    if(!query) return chats;
    return chats.filter(c=>c.name.toLowerCase().includes(query) || (c.messages.at(-1)?.text||"").toLowerCase().includes(query));
  },[chats,q]);
  function onChange(e){ const val=e.target.value; const next=new URLSearchParams(params); if(val) next.set("q",val); else next.delete("q"); setParams(next,{replace:true}); }
  return (<div className="layout-full">
    <MiniRail onOpenChats={()=>setOpen(true)}/>
    <aside className={`sidebar drawer ${open?"open":""}`}>
      <div className="sidebar-top"><div className="brand">Mini WhatsApp</div><div className="drawer-actions"><button className="btn small ghost" onClick={reset}>Limpiar</button><button className="btn small" onClick={()=>setOpen(false)}>Cerrar</button></div></div>
      <div className="sidebar-search"><label htmlFor="search" className="sr-only">Buscar chats</label><input id="search" value={q} onChange={onChange} placeholder="Buscar chats..." className="input w-full"/></div>
      <ChatList chats={filtered}/>
    </aside>
    <aside className="sidebar hide-mobile">
      <div className="sidebar-top"><div className="brand">Mini WhatsApp</div><button className="btn small ghost" onClick={reset}>Limpiar</button></div>
      <div className="sidebar-search"><label htmlFor="search" className="sr-only">Buscar chats</label><input id="search" value={q} onChange={onChange} placeholder="Buscar chats..." className="input w-full"/></div>
      <ChatList chats={filtered}/>
    </aside>
    <div className="chat-placeholder"><div className="placeholder-card"><div className="title">WhatsApp Web – TP React</div><div className="subtitle">Elegí un chat para empezar</div></div></div>
  </div>);
}

function ChatPage(){
  const {chats, sendMessage, reset} = useChats();
  const {chatId} = useParams();
  const [open,setOpen]=useState(false);
  const chat = chats.find(c=>c.id===chatId);
  const nav = useNavigate(); useEffect(()=>{ if(!chat) nav("/",{replace:true}); },[chat,nav]);
  if(!chat) return null;
  return (<div className="layout-full">
    <MiniRail onOpenChats={()=>setOpen(true)}/>
    <aside className={`sidebar drawer ${open?"open":""} hide-desktop`}>
      <div className="sidebar-top"><div className="brand">Mini WhatsApp</div><div className="drawer-actions"><button className="btn small ghost" onClick={reset}>Limpiar</button><button className="btn small" onClick={()=>setOpen(false)}>Cerrar</button></div></div>
      <div className="sidebar-search"><input placeholder="Buscar chats..." className="input w-full" aria-label="Buscar"/></div>
      <ChatList chats={chats} activeId={chatId}/>
    </aside>
    <aside className="sidebar hide-mobile">
      <div className="sidebar-top"><div className="brand">Mini WhatsApp</div><button className="btn small ghost" onClick={reset}>Limpiar</button></div>
      <div className="sidebar-search"><input placeholder="Buscar chats..." className="input w-full" aria-label="Buscar"/></div>
      <ChatList chats={chats} activeId={chatId}/>
    </aside>
    <ChatWindow chat={chat} onSend={sendMessage}/>
  </div>);
}

function ChatList({chats, activeId}){
  return (<ul className="list" role="list">
    {chats.map(c=>(<li key={c.id} className={`list-item ${activeId===c.id?"active":""}`}>
      <Link to={`/chat/${c.id}`} className="list-link">
        <Avatar name={c.name}/>
        <div className="list-meta">
          <div className="list-row"><p className="name">{c.name}</p><span className="time">{c.messages.length?new Date(c.messages.at(-1)?.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):""}</span></div>
          <p className="last">{c.messages.length?(c.messages.at(-1)?.text||"Archivo/Audio"):"Sin mensajes"}</p>
        </div>
      </Link>
    </li>))}
  </ul>);
}

function ChatWindow({ chat, onSend }){
  const { id, name, isGroup, participants, messages } = chat;
  const [text, setText] = useState(""); const [showEmoji,setShowEmoji] = useState(false);
  const fileRef = useRef(null); const listRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false); const mediaRecorderRef = useRef(null); const audioChunksRef = useRef([]);
  useEffect(()=>{ const el=listRef.current; if(el) el.scrollTop=el.scrollHeight; },[messages,id]);
  async function startRecording(){ try{ const stream=await navigator.mediaDevices.getUserMedia({audio:true}); const mr=new MediaRecorder(stream); audioChunksRef.current=[]; mr.ondataavailable=e=>{ if(e.data.size>0) audioChunksRef.current.push(e.data); }; mr.onstop=()=>{ const blob=new Blob(audioChunksRef.current,{type:'audio/webm'}); const url=URL.createObjectURL(blob); onSend(id,{kind:'audio',audioUrl:url}); stream.getTracks().forEach(t=>t.stop()); }; mr.start(); mediaRecorderRef.current=mr; setIsRecording(true);}catch(err){ alert('Permiso de micrófono denegado o no disponible.'); } }
  function stopRecording(){ const mr=mediaRecorderRef.current; if(mr && mr.state!=='inactive') mr.stop(); setIsRecording(false); }
  function handleSubmit(e){ e.preventDefault(); if(!text.trim()) return; onSend(id,{kind:'text',text}); setText(""); setShowEmoji(false); }
  function handleKeyDown(e){ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); (e.currentTarget.form)?.requestSubmit(); } }
  function onEmojiPick(em){ setText(p=>p+em); }
  function openFileDialog(){ fileRef.current?.click(); }
  function onFileChange(e){ const file=e.target.files?.[0]; if(!file) return; const url=URL.createObjectURL(file); onSend(id,{kind:'file',fileName:file.name,fileUrl:url}); e.target.value=""; }
  return (<section className="chat-pane">
    <div className="chat-header">
      <Avatar name={name}/>
      <div className="header-meta"><div className="title">{name}</div><div className="subtitle">{isGroup?`${participants.length} participantes`:participants.find(p=>p!=="Yo")}</div></div>
    </div>
    <div ref={listRef} className="chat-messages" role="log" aria-live="polite" aria-relevant="additions"><div className="messages-inner">
      {messages.map(m=>(<MessageBubble key={m.id} msg={m} isGroup={isGroup}/>))}
    </div></div>
    {showEmoji && (<div className="emoji-popover" role="dialog" aria-label="Elegir emoji">
      {["😀","😂","😍","😎","😉","🤩","🤔","😭","👍","👏","❤️","🔥","✨","🤝","🙏","🎉","⚽","🏆","🧉","🇦🇷"].map(em=>(<button key={em} type="button" className="emoji-btn" onClick={()=>onEmojiPick(em)} aria-label={`Insertar ${em}`}>{em}</button>))}
    </div>)}
    <form onSubmit={handleSubmit} className="chat-form" aria-label="Enviar mensaje">
      <input ref={fileRef} type="file" hidden onChange={onFileChange}/>
      <button type="button" className="icon-btn" title="Emoji" aria-label="Abrir emojis" onClick={()=>setShowEmoji(v=>!v)}><img src="/emoji.png" alt="" className="icon"/></button>
      <button type="button" className="icon-btn" title="Adjuntar archivo" aria-label="Adjuntar archivo" onClick={openFileDialog}><img src="/attach.png" alt="" className="icon"/></button>
      <label className="sr-only" htmlFor="message">Mensaje</label>
      <textarea id="message" rows={1} value={text} onChange={e=>setText(e.target.value)} onKeyDown={handleKeyDown} placeholder="Escribe un mensaje" className="input textarea flex-1" aria-label="Campo para escribir el mensaje"/>
      <button type="submit" className="btn send" aria-label="Enviar texto">Enviar</button>
      {!isRecording ? (<button type="button" className="icon-btn" title="Grabar audio" aria-label="Grabar audio" onClick={startRecording}><img src="/mic.png" alt="" className="icon"/></button>) : (<button type="button" className="icon-btn recording" title="Detener" aria-label="Detener grabación" onClick={stopRecording}>⏹</button>)}
    </form>
  </section>);
}

function MessageBubble({msg,isGroup}){
  const own = msg.sender==="Yo";
  return (<div className={`bubble ${own?"own":"other"}`} role="article" aria-label={`Mensaje de ${own?"vos":msg.sender}`}>
    {isGroup && !own && msg.kind!=='audio' && (<div className="sender">{msg.sender}</div>)}
    {(!msg.kind || msg.kind==='text') && (<div className="bubble-text">{msg.text}</div>)}
    {msg.kind==='file' && (<div className="attachment"><div className="attachment-name">{msg.fileName||"Archivo"}</div>{msg.fileUrl && <a className="attachment-link" href={msg.fileUrl} download target="_blank" rel="noreferrer">Descargar</a>}</div>)}
    {msg.kind==='audio' && (<div className="audio-wrap"><audio controls src={msg.audioUrl} preload="metadata"/></div>)}
    <div className="bubble-time">{new Date(msg.ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
  </div>);
}

function Avatar({ name }){
  const src = AVATARS[name];
  if (src) return <img className="avatar avatar-img" src={src} alt={name}/>;
  const initials = name.split(" ").map(p=>p[0]).join("").slice(0,2).toUpperCase();
  return <div className="avatar" aria-hidden="true">{initials}</div>;
}

function StyleDark(){
  useEffect(()=>{
    const css=`
    :root{ --bg:#0b141a; --bg-2:#111b21; --bg-3:#202c33; --text:#e9edef; --muted:#aebac1; --brand:#00a884; --own:#005c4b; --other:#1f2c34; --border:#233138; --ring:rgba(0,168,132,.35); }
    *{box-sizing:border-box;} html,body,#root{height:100%;} body{margin:0;background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;} a{color:inherit;text-decoration:none;}
    .wa-shell{width:100vw;height:100vh;overflow:hidden;background:linear-gradient(180deg,#0b141a 0%,#111b21 60%);}
    .layout-full{display:grid;grid-template-columns:1fr;width:100%;height:100vh;}
    @media(min-width:960px){.layout-full{grid-template-columns:minmax(300px,420px) 1fr;}}
    .sidebar{background:var(--bg-2);border-right:1px solid var(--border);display:flex;flex-direction:column;min-height:100%;}
    .hide-mobile{display:none;} @media(min-width:960px){.hide-mobile{display:flex;}}
    .sidebar-top{display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--bg-3);border-bottom:1px solid var(--border);}
    .brand{font-weight:700;letter-spacing:.2px;}
    .btn{height:40px;padding:0 14px;border-radius:12px;background:var(--brand);color:#001d16;border:none;cursor:pointer;font-weight:600;}
    .btn.small{height:32px;padding:0 10px;font-weight:700;} .btn:hover{filter:brightness(1.05);} .btn.ghost{background:transparent;color:var(--text);border:1px solid var(--border);}
    .sidebar-search{padding:12px;border-bottom:1px solid var(--border);background:var(--bg-2);position:sticky;top:0;z-index:5;}
    .input{height:40px;padding:0 12px;border-radius:12px;border:1px solid var(--border);background:var(--bg-3);color:var(--text);width:100%;}
    .input:focus{outline:none;box-shadow:0 0 0 3px var(--ring);border-color:var(--brand);} .input.textarea{min-height:42px;max-height:220px;padding-top:8px;padding-bottom:8px;resize:none;}
    .list{list-style:none;margin:0;padding:0;overflow-y:auto;} .list-item{border-bottom:1px solid var(--border);} .list-link{display:flex;gap:12px;align-items:center;padding:12px;} .list-item:hover{background:#101a20;} .list-item.active{background:#122229;}
    .list-meta{min-width:0;flex:1;} .list-row{display:flex;align-items:center;justify-content:space-between;gap:8px;} .name{font-weight:600;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;} .time{font-size:11px;color:var(--muted);} .last{margin:2px 0 0;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .avatar{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#0d4448;color:#a7ffeb;font-weight:700;border:1px solid var(--border);} .avatar-img{object-fit:cover;display:block;}
    .chat-placeholder{display:flex;align-items:center;justify-content:center;background:var(--bg-2);} .placeholder-card{text-align:center;color:var(--muted);} .placeholder-card .title{font-size:20px;font-weight:700;margin-bottom:6px;} .placeholder-card .subtitle{font-size:14px;}
    .chat-pane{display:flex;flex-direction:column;height:100vh;background:var(--bg-2);} .chat-header{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--border);background:var(--bg-3);} .header-meta .title{font-weight:600;} .header-meta .subtitle{font-size:12px;color:var(--muted);}
    .chat-messages{flex:1;overflow-y:auto;background:radial-gradient(ellipse at top left,#0b141a 0%,#0e171d 100%);padding:12px;} .messages-inner{max-width:920px;margin:0 auto;display:grid;gap:6px;}
    .bubble{max-width:80%;border-radius:14px;padding:8px 10px;box-shadow:0 1px 0 rgba(0,0,0,.3);font-size:14px;line-height:1.4;word-break:break-word;} @media(min-width:960px){.bubble{max-width:60%;}}
    .bubble.other{background:var(--other);color:var(--text);margin-right:auto;border:1px solid rgba(255,255,255,0.02);} .bubble.own{background:var(--own);color:#eafff8;margin-left:auto;}
    .sender{font-size:11px;font-weight:600;color:#7de2cf;margin-bottom:2px;} .bubble-time{margin-top:2px;font-size:10px;opacity:.8;text-align:right;} .bubble-text{white-space:pre-wrap;}
    .chat-form{display:flex;align-items:center;gap:8px;padding:10px;border-top:1px solid var(--border);background:var(--bg-3);} .icon-btn{width:40px;height:40px;display:grid;place-items:center;background:transparent;border:1px solid var(--border);border-radius:12px;cursor:pointer;} .icon-btn:hover{background:#1a242b;} .icon{width:20px;height:20px;filter:invert(1) contrast(.9) brightness(.95);} .btn.send{background:var(--brand);color:#001d16;} .icon-btn.recording{border-color:#ff4444;color:#ffb3b3;}
    .emoji-popover{position:absolute;bottom:64px;left:56px;background:#0f1a1f;border:1px solid var(--border);border-radius:12px;padding:8px;display:grid;grid-template-columns:repeat(10,28px);gap:4px;box-shadow:0 6px 24px rgba(0,0,0,.4);} .emoji-btn{width:28px;height:28px;border-radius:8px;background:transparent;border:1px solid transparent;cursor:pointer;font-size:18px;} .emoji-btn:hover{background:#122229;border-color:var(--border);}
    .attachment{display:grid;gap:6px;} .attachment-name{font-weight:600;font-size:13px;} .attachment-link{color:#7de2cf;text-decoration:underline;font-size:12px;} .audio-wrap audio{width:220px;max-width:100%;}
    .mini-rail{position:fixed;left:0;top:0;bottom:0;width:56px;background:#1b242a;border-right:1px solid var(--border);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:12px 0;z-index:30;} .rail-top,.rail-bottom{display:grid;gap:16px;} .rail-btn{width:40px;height:40px;border-radius:12px;background:transparent;border:1px solid var(--border);display:grid;place-items:center;cursor:pointer;} .rail-btn:hover{background:#223039;} .rail-icon{width:22px;height:22px;filter:invert(1) contrast(.9) brightness(.95);}
    .drawer{position:fixed;top:0;bottom:0;left:0;transform:translateX(-110%);transition:transform .25s ease;z-index:40;width:80vw;max-width:420px;box-shadow:0 10px 40px rgba(0,0,0,.5);background:var(--bg-2);} .drawer.open{transform:translateX(56px);} .hide-desktop{display:block;}
    .notfound{padding:40px;text-align:center;color:var(--text);} .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,1px,1px);white-space:nowrap;border:0;}
    @media(min-width:960px){.mini-rail{display:none;} .drawer{display:none;} .hide-desktop{display:none;}}
    @media(max-width:959px){.layout-full{grid-template-columns:1fr;margin-left:56px;} .chat-placeholder{display:flex;}}
    `; const style=document.createElement("style"); style.innerHTML=css; document.head.appendChild(style); return ()=>document.head.removeChild(style);
  },[]); return null;
}
