import {PRODUCTS,CATEGORIES} from './catalogo.js';
import {AFFILIATE_LINKS} from './affiliate-links.js';
const $=sel=>document.querySelector(sel);
const grid=$('#storeGrid'), filters=$('#storeFilters'), counter=$('#storeCount');
let category='all', search='';
function el(tag,content,cls){
 const node=document.createElement(tag);if(cls)node.className=cls;
 if(content!==undefined&&content!==null)node.textContent=content;return node;
}
function marketplaceUrl(marketplace,query){
 // Search links only: direct destinations with no affiliate ID, user data or redirect service.
 const q=encodeURIComponent(query);
 return marketplace==='amazon'?'https://www.amazon.es/s?k='+q:'https://www.ebay.es/sch/i.html?_nkw='+q;
}
function officialAffiliateLink(market,productId) {
 const raw=AFFILIATE_LINKS[market]?.[productId];
 if(typeof raw!=='string'||!raw)return null;
 try{
  const url=new URL(raw);
  if(url.protocol!=='https:')return null;
  const host=url.hostname.toLowerCase();
  // Only accept Amazon Spain official domains and eBay Spain / official EPN links.
  if(market==='amazon' && !(host==='www.amazon.es'||host==='amazon.es'||host==='amzn.to'))return null;
  if(market==='ebay' && !(host==='www.ebay.es'||host==='ebay.es'||host==='rover.ebay.com'))return null;
  return raw;
 }catch{return null}
}
function renderFilters(){
 filters.replaceChildren();
 for(const cat of CATEGORIES){
  const button=el('button',cat.name,cat.id===category?'active':'');
  button.type='button';button.setAttribute('aria-pressed',String(cat.id===category));
  button.addEventListener('click',()=>{category=cat.id;renderFilters();renderProducts()});
  filters.append(button);
 }
}
function renderProducts(){
 const visible=PRODUCTS.filter(p=>(category==='all'||category===p.category)&&
  (p.title+' '+p.subtitle+' '+p.keywords.join(' ')+' '+p.criteria.join(' ')).toLocaleLowerCase('es-ES').includes(search));
 const fragment=document.createDocumentFragment();
 for(const product of visible){
  const card=el('article',undefined,'store-card');
  const media=el('div',product.icon,'media');media.setAttribute('aria-hidden','true');
  const details=el('div',undefined,'details');
  const tag=el('span','GUÍA DE ELECCIÓN','tag');
  const name=el('h2',product.title);
  const subtitle=el('p',product.subtitle);
  const ul=el('ul');
  product.criteria.forEach(c=>{const li=el('li',c);ul.append(li)});
  const actions=el('div',undefined,'store-actions');
  [['amazon','Buscar en Amazon.es'],['ebay','Buscar en eBay']].forEach(([market,label])=>{
    const aff=officialAffiliateLink(market,product.id);
    const a=el('a',aff?(market==='amazon'?'Ver opción en Amazon':'Ver opción en eBay'):label);
    a.href=aff||marketplaceUrl(market,product.keywords[market==='amazon'?0:1]);
    a.target='_blank';a.rel='noopener noreferrer nofollow sponsored';
    a.setAttribute('aria-label',label+': '+product.title+' (sitio externo)');
    actions.append(a);
    if(aff){const disclosure=el('div','Enlace publicitario de afiliación: Petmivra puede recibir una comisión por compras elegibles.','note-mini');actions.append(disclosure)}
  });
  const hasAffiliate=!!officialAffiliateLink('amazon',product.id)||!!officialAffiliateLink('ebay',product.id);
  const note=el('div',hasAffiliate?'Puede haber enlaces de afiliación · consulta el aviso · sin precio verificado':'Búsquedas externas · sin precio verificado · todavía sin enlace de afiliación','note-mini');
  details.append(tag,name,subtitle,ul,actions,note);card.append(media,details);fragment.append(card);
 }
 if(!visible.length)fragment.append(el('div','No hay resultados. Prueba otra palabra o categoría.','store-empty'));
 grid.replaceChildren(fragment);
 counter.textContent=visible.length+' de '+PRODUCTS.length+' categorías de compra';
}
const disclosure=$('#affiliateDisclosure');
const amazonActive=PRODUCTS.some(p=>officialAffiliateLink('amazon',p.id));
const ebayActive=PRODUCTS.some(p=>officialAffiliateLink('ebay',p.id));
if(amazonActive||ebayActive){
  disclosure.replaceChildren();
  const strong=document.createElement('strong'); strong.textContent='Aviso publicitario: ';disclosure.append(strong);
  const statement=document.createElement('span');
  statement.textContent=amazonActive
    ? 'En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables. '
    : '';
  disclosure.append(statement,document.createTextNode('Algunos enlaces identificados son de afiliación: podríamos recibir una comisión por compras elegibles. La compra se realiza en la tienda externa.'));
}
$('#storeSearch').addEventListener('input',e=>{search=e.target.value.trim().toLocaleLowerCase('es-ES').slice(0,100);renderProducts()});
renderFilters();renderProducts();
