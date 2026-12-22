'use strict';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
$('#year').textContent = String(new Date().getFullYear());
$('#menuToggle').addEventListener('click', () => {
  const menu = $('#mobileMenu');
  const opening = menu.hidden;
  menu.hidden = !opening;
  $('#menuToggle').setAttribute('aria-expanded', String(opening));
});
$$('#mobileMenu a').forEach((a) => a.addEventListener('click', () => {
  $('#mobileMenu').hidden = true;
  $('#menuToggle').setAttribute('aria-expanded', 'false');
}));
function filterGuides(category) {
  $$('.filter').forEach((button) => button.classList.toggle('active', button.dataset.filter === category));
  $$('.article').forEach((article) => { article.hidden = category !== 'all' && article.dataset.category !== category; });
}
$$('.filter').forEach((button) => button.addEventListener('click', () => filterGuides(button.dataset.filter)));
$$('[data-setfilter]').forEach((a) => a.addEventListener('click', () => filterGuides(a.dataset.setfilter)));
function computeCost() {
  const price = Number($('#price').value);
  const kg = Number($('#weight').value);
  const ration = Number($('#ration').value);
  const output = $('#costResult');
  if (![price,kg,ration].every(Number.isFinite) || price < 0 || kg <= 0 || ration <= 0) {
    output.textContent = 'Comprueba los valores'; return;
  }
  const monthly = price / (kg * 1000) * ration * 30;
  output.textContent = new Intl.NumberFormat('es-ES', {style:'currency',currency:'EUR'}).format(monthly);
}
$('#costForm').addEventListener('submit', (e) => { e.preventDefault(); computeCost(); });
computeCost();
const answers = {
  food: 'La comida seca y la húmeda tienen distinta cantidad de agua. Para comparar nutrientes es útil revisar la materia seca, las calorías y si el alimento es completo para la etapa de vida correspondiente. La elección concreta depende de tu mascota. Fuentes: WSAVA (wsava.org) y FEDIAF (europeanpetfood.org).',
  travel: 'Para viajar con perros o gatos entre países de la UE suelen requerirse microchip, vacunación antirrábica válida y pasaporte europeo. Algunos destinos y situaciones tienen requisitos adicionales. Verifica siempre la información actual con la Comisión Europea, la autoridad del destino y la empresa de transporte.',
  litter: 'No existe una arena perfecta para todos los gatos. Compara generación de polvo, textura, limpieza, control de olores y aceptación por el gato. Los cambios bruscos pueden causar rechazo. Si deja de usar el arenero de forma repentina, consulta a un veterinario para descartar problemas de salud.'
};
const prompts = {food:'¿Pienso seco o húmedo?', travel:'¿Cómo viajar dentro de la UE?', litter:'¿Qué arena elegir?'};
$$('[data-answer]').forEach((button) => button.addEventListener('click', () => {
  const key = button.dataset.answer;
  const holder = $('#chatMessages');
  const user = document.createElement('div'); user.className = 'chat-bubble user'; user.textContent = prompts[key];
  const bot = document.createElement('div'); bot.className = 'chat-bubble bot'; bot.textContent = answers[key];
  holder.append(user, bot); holder.scrollTop = holder.scrollHeight;
}));
const guides = {
  food: {title:'Comida seca o húmeda: ¿qué diferencias hay?',body:[
    'Ambas opciones pueden formar parte de una alimentación adecuada si el producto es completo y apropiado para la especie y etapa de vida. La comida húmeda normalmente contiene mucha más agua.',
    'Para comparar etiquetas, revisa la declaración de alimento completo o complementario, la energía, los ingredientes y la composición analítica. Los porcentajes de nutrientes de productos con distinta humedad no son directamente comparables sin ajuste.',
    'Una lista de ingredientes vistosa o un porcentaje alto de proteína no demuestra por sí solo mayor calidad. La elección depende también del estado corporal, las necesidades y la tolerancia de cada animal.'
  ],links:[['WSAVA — Global Nutrition Guidelines','https://wsava.org/global-guidelines/global-nutrition-guidelines/'],['FEDIAF — Nutritional Guidelines','https://europeanpetfood.org/self-regulation/nutritional-guidelines/']]},
  litter:{title:'Arena aglomerante, vegetal o de sílice',body:[
    'La arena aglomerante forma grumos que ayudan a retirar residuos; la vegetal puede estar fabricada con fibras o pellets; la sílice suele absorber humedad de otra forma. Las propiedades varían entre marcas.',
    'Valora la textura que acepta tu gato, polvo, perfume, limpieza y coste de uso real. Algunos gatos rechazan cambios bruscos: prueba cualquier transición de manera gradual.',
    'Si tu gato orina fuera del arenero o intenta orinar sin conseguirlo, no asumas que es solo la arena. La incapacidad de orinar requiere atención veterinaria inmediata.'
  ],links:[['International Cat Care','https://icatcare.org/']]},
  travel:{title:'Preparar un viaje con tu mascota',body:[
    'Antes de reservar, identifica países de origen, tránsito y destino, fecha y medio de transporte. La documentación y los plazos pueden variar.',
    'Para muchos desplazamientos no comerciales dentro de la Unión Europea se exigen microchip, vacunación antirrábica vigente y pasaporte europeo. Comprueba excepciones, edades mínimas y requisitos adicionales.',
    'En viajes hacia la UE desde terceros países puede ser necesaria documentación adicional e incluso prueba de anticuerpos de rabia según el origen. Consulta fuentes oficiales antes de viajar.'
  ],links:[['Your Europe — Viajar con mascotas','https://europa.eu/youreurope/citizens/travel/carry/animal-plant/index_es.htm'],['Ministerio de Agricultura de España','https://www.mapa.gob.es/']]}
};
$$('[data-guide]').forEach((button) => button.addEventListener('click', () => {
  const g = guides[button.dataset.guide];
  const content = $('#dialogContent');
  content.replaceChildren();
  const wrapper = document.createElement('div'); wrapper.className = 'guide-modal';
  const title = document.createElement('h2'); title.textContent = g.title; wrapper.append(title);
  g.body.forEach((s) => {const p = document.createElement('p'); p.textContent = s; wrapper.append(p);});
  const h3 = document.createElement('h3'); h3.textContent = 'Fuentes para ampliar información'; wrapper.append(h3);
  const ul = document.createElement('ul');
  g.links.forEach(([label,url]) => { const li=document.createElement('li');const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li);});
  wrapper.append(ul);
  const small = document.createElement('p');small.textContent='Información general en fase de revisión editorial; no sustituye una valoración veterinaria.';wrapper.append(small);
  content.append(wrapper);$('#guideDialog').showModal();
}));
$('#closeDialog').addEventListener('click', () => $('#guideDialog').close());
$('#guideDialog').addEventListener('click', (e) => {if(e.target === $('#guideDialog')) $('#guideDialog').close();});
