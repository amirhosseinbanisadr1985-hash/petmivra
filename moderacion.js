import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './supabase-config.js';

const $ = selector => document.querySelector(selector);
const stateBox = $('#moderatorStatus');
const setState = (message,error=false) => {
  stateBox.textContent=message;
  stateBox.classList.toggle('error',error);
};
const ready=/^https:\/\/[\w-]+\.supabase\.co$/.test(SUPABASE_URL) && SUPABASE_PUBLISHABLE_KEY.length>20;
let supabase;
let refreshSequence=0;
function element(tag,value,cls){
  const node=document.createElement(tag);
  if(value!==undefined) node.textContent=value;
  if(cls) node.className=cls;
  return node;
}
async function initialize(){
  if(!ready){setState('La base de datos no está configurada.',true);return}
  try{
    const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    const {data:sessionInfo,error:userError}=await supabase.auth.getUser();
    if(userError || !sessionInfo?.user){
      setState('Inicia sesión primero desde la Comunidad y vuelve aquí. No se requiere otro registro.',true);
      return;
    }
    const {data:isModerator,error:roleError}=await supabase.rpc('pet_is_moderator');
    if(roleError){setState('El panel necesita activar las políticas de moderación en Supabase.',true);return}
    if(isModerator!==true){setState('Acceso denegado: tu cuenta no tiene permisos de moderador.',true);return}
    $('#moderatorApp').hidden=false;
    await loadQueue();
  }catch(error){
    console.error('Moderator setup failed',error);
    setState('No se pudo conectar al panel. Revisa la conexión e inténtalo más tarde.',true);
  }
}
function createActions(table,recordId){
  const actions=element('div',undefined,'mod-buttons');
  for(const [status,label,style] of [['approved','Aprobar','approve'],['rejected','Rechazar','reject']]){
    const button=element('button',label,style);
    button.type='button';
    button.addEventListener('click',async()=>{
      if(status==='rejected'&&!window.confirm('¿Rechazar esta publicación?'))return;
      actions.querySelectorAll('button').forEach(b=>b.disabled=true);
      const {data,error}=await supabase.from(table)
        .update({status}).eq('id',recordId).eq('status','pending').select('id');
      if(error||!data?.length){
        setState('No se pudo actualizar la publicación. Comprueba los permisos y vuelve a cargar.',true);
        actions.querySelectorAll('button').forEach(b=>b.disabled=false);
        return;
      }
      setState(status==='approved'?'Publicación aprobada.':'Publicación rechazada.');
      await loadQueue();
    });
    actions.append(button);
  }
  return actions;
}
function renderThreads(target,records){
  target.replaceChildren();
  if(!records.length){target.append(element('p','No hay preguntas pendientes.','mod-empty'));return}
  for(const item of records){
    const card=element('article',undefined,'mod-item');
    const meta=element('div',item.category+' · '+new Date(item.created_at).toLocaleString('es-ES'),'mod-meta');
    const title=element('h3',item.title);
    const body=element('p',item.body);
    card.append(meta,title,body,createActions('pet_threads',item.id));target.append(card);
  }
}
function renderReplies(target,records,titleMap){
  target.replaceChildren();
  if(!records.length){target.append(element('p','No hay respuestas pendientes.','mod-empty'));return}
  for(const item of records){
    const card=element('article',undefined,'mod-item');
    const meta=element('div','En: '+(titleMap.get(item.thread_id)||'Pregunta no disponible')+' · '+new Date(item.created_at).toLocaleString('es-ES'),'mod-meta');
    const body=element('p',item.body);
    card.append(meta,body,createActions('pet_replies',item.id));target.append(card);
  }
}
async function loadQueue(){
  if(!supabase)return;
  const sequence=++refreshSequence;
  $('#refreshQueue').disabled=true;
  const [threadsResult,repliesResult]=await Promise.all([
    supabase.from('pet_threads').select('id,title,body,category,created_at,status').eq('status','pending').order('created_at',{ascending:true}).limit(100),
    supabase.from('pet_replies').select('id,thread_id,body,created_at,status').eq('status','pending').order('created_at',{ascending:true}).limit(100)
  ]);
  if(sequence!==refreshSequence)return;
  $('#refreshQueue').disabled=false;
  if(threadsResult.error||repliesResult.error){
    setState('No se pudieron leer las publicaciones pendientes. Comprueba las políticas RLS.',true);
    return;
  }
  const threads=threadsResult.data||[],replies=repliesResult.data||[];
  const ids=[...new Set(replies.map(r=>r.thread_id))];
  const titleMap=new Map();
  if(ids.length){
    const {data,error}=await supabase.from('pet_threads').select('id,title').in('id',ids);
    if(sequence!==refreshSequence)return;
    if(error){setState('Se cargaron respuestas pero no los títulos relacionados.',true)}
    else for(const row of data||[])titleMap.set(row.id,row.title);
  }
  renderThreads($('#pendingThreads'),threads);
  renderReplies($('#pendingReplies'),replies,titleMap);
  $('#queueTotals').textContent=threads.length+' preguntas y '+replies.length+' respuestas pendientes (máx. 100 de cada tipo)';
  setState('Moderador autorizado · cola actualizada');
}
$('#refreshQueue').addEventListener('click',loadQueue);
initialize();
