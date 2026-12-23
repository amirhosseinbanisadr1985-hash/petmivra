import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './supabase-config.js';
const $=s=>document.querySelector(s), msg=s=>{$('#globalMessage').textContent=s};
const ready=/^https:\/\/[\w-]+\.supabase\.co$/.test(SUPABASE_URL)&&SUPABASE_PUBLISHABLE_KEY.length>20;
let client=null,user=null;
if(ready){
 try{
 const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
 client=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 $('#setupNotice').classList.add('forum-hidden');$('#authSubmit').disabled=false;
 const {data,error}=await client.auth.getUser();
 if(!error)user=data.user; syncAuth();
 client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;syncAuth();loadThreads()});
 await loadThreads();
 }catch(e){msg('No se pudo inicializar la comunidad. Prueba de nuevo más tarde.');console.error('Forum initialization failed',e)}
}
function syncAuth(){
 $('#userState').textContent=user?'Sesión iniciada (correo privado)':'No has iniciado sesión';
 $('#authForm').classList.toggle('forum-hidden',!!user);
 $('#signOut').classList.toggle('forum-hidden',!user);
 $('#threadSubmit').disabled=!user;
}
$('#authForm').addEventListener('submit',async e=>{
 e.preventDefault();if(!client)return;
 const email=$('#authEmail').value.trim();if(!email)return;
 $('#authSubmit').disabled=true;
 const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/comunidad.html'}});
 msg(error?'No se pudo enviar el enlace. Comprueba el correo o inténtalo más tarde.':'Si el correo está permitido, recibirás un enlace de acceso.');
 $('#authSubmit').disabled=false;
});
$('#signOut').addEventListener('click',async()=>{if(client){await client.auth.signOut();user=null;syncAuth();msg('Sesión cerrada.')}});
$('#newThread').addEventListener('submit',async e=>{
 e.preventDefault();if(!client||!user)return;
 if(!$('#forumConsent').checked)return;
 const title=$('#threadTitle').value.trim(),body=$('#threadBody').value.trim(),category=$('#category').value;
 if(title.length<10||title.length>150||body.length<20||body.length>4000){msg('Comprueba las longitudes del título y de la pregunta.');return}
 $('#threadSubmit').disabled=true;
 const {error}=await client.from('pet_threads').insert({author_id:user.id,title,body,category});
 if(error){msg('No hemos podido guardar la pregunta. Verifica los permisos y vuelve a intentarlo.');}
 else{msg('Pregunta enviada. Se mostrará públicamente si el equipo la aprueba.');$('#newThread').reset();await loadThreads()}
 $('#threadSubmit').disabled=false;
});
function text(tag,value,className){const el=document.createElement(tag);el.textContent=value;if(className)el.className=className;return el}
let lastThreadsRequest = 0;
async function loadThreads(){
 if(!client)return;
 const requestId = ++lastThreadsRequest;
 const {data,error}=await client.from('pet_threads').select('id,title,body,category,status,created_at,author_id').order('created_at',{ascending:false}).limit(30);
 if(requestId !== lastThreadsRequest)return;
 if(error){msg('No se pudieron cargar las conversaciones.');return}
 const holder=$('#threads');
 const fragment=document.createDocumentFragment();
 if(!data?.length){fragment.append(text('p','Todavía no hay conversaciones públicas.','forum-muted'));holder.replaceChildren(fragment);return}
 const seenThreadIds=new Set();
 for(const thread of data){
  if(requestId !== lastThreadsRequest)return;
  if(seenThreadIds.has(thread.id))continue;
  seenThreadIds.add(thread.id);
  const card=text('article','','forum-thread');
  const label=text('span',thread.category+' · '+new Date(thread.created_at).toLocaleDateString('es-ES')+(thread.status==='pending'?' · Pendiente de revisión':''),'forum-chip');
  const title=text('h3',thread.title);const body=text('p',thread.body);
  card.append(label,title,body);
  if(thread.status==='approved'){
   const replies=text('div','','forum-replies');card.append(replies);
   const {data:items}=await client.from('pet_replies').select('id,body,status,created_at').eq('thread_id',thread.id).order('created_at',{ascending:true}).limit(30);
   for(const reply of items||[]){const node=text('div',reply.body+(reply.status==='pending'?' · [Pendiente de revisión]':''),'forum-reply');replies.append(node)}
   if(user){const form=document.createElement('form');const ta=document.createElement('textarea');ta.className='forum-input';ta.rows=2;ta.minLength=5;ta.maxLength=2000;ta.required=true;ta.placeholder='Escribe una respuesta respetuosa (pendiente de moderación)...';const btn=text('button','Responder','forum-action');btn.type='submit';form.append(ta,btn);form.addEventListener('submit',async e=>{e.preventDefault();if(!user)return;const body=ta.value.trim();if(body.length<5||body.length>2000)return;btn.disabled=true;const {error}=await client.from('pet_replies').insert({thread_id:thread.id,author_id:user.id,body});msg(error?'No se pudo enviar la respuesta.':'Respuesta enviada para revisión.');if(!error)ta.value='';btn.disabled=false;});card.append(form)}
  }
  fragment.append(card);
 }
 if(requestId === lastThreadsRequest)holder.replaceChildren(fragment);
}
