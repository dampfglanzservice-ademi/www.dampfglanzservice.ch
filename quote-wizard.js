'use strict';
(() => {
const M=window.QuoteWizardModel, form=document.getElementById('quote-form');if(!M||!form)return;const model=M.blank();let stage=0,directContact=false;
const app=document.createElement('section');app.id='quote-wizard';app.className='qw';document.getElementById('short-request').prepend(app);
const panel=document.getElementById('request-contact'),legacyChoice=document.getElementById('service-choice'),send=document.getElementById('send-offer'),status=document.getElementById('quote-status');
const sendSlot=document.createElement('div');sendSlot.id='wizard-send-slot';sendSlot.append(send,status);document.getElementById('short-request').append(sendSlot);
const contactNav=document.createElement('nav');contactNav.className='nav qw-contact-nav';contactNav.setAttribute('aria-label','Formularschritte');contactNav.innerHTML='<button type="button" class="secondary" id="wizard-contact-back">Zurück</button><button type="button" class="primary" id="wizard-review">Anfrage prüfen</button>';panel.querySelector('.consent').after(contactNav);
const packagePart=document.createElement('section');packagePart.id='guided-package';
const overviewPart=document.createElement('section');overviewPart.id='guided-overview';
const priceBlock=document.getElementById('request-price'),priceJump=panel.querySelector('a[href="#fixed-selection-summary"]');
priceJump?.remove();
const selectedRow=document.getElementById('selected-service-row'),oldHeading=document.getElementById('request-contact-heading');
for(const child of [...panel.children])if(![selectedRow,oldHeading,priceBlock,contactNav].includes(child))overviewPart.append(child);
packagePart.append(priceBlock,contactNav);panel.append(packagePart,overviewPart);
const vehicleLocation = document.createElement('p');
vehicleLocation.className = 'fine-print';
vehicleLocation.textContent = 'Die Reinigung findet im Silberturm in St. Gallen statt. Abholung und Rückgabe sind bis 15 km Fahrstrecke ab Silberturm nach Vereinbarung kostenlos. Weitere Strecken klären wir persönlich.';
vehicleLocation.hidden = true;
selectedRow.after(vehicleLocation);
const overviewBack=document.createElement('nav');overviewBack.className='nav guided-overview-nav';overviewBack.innerHTML='<button type="button" class="secondary" id="guided-back">Zurück</button>';
overviewPart.append(overviewBack,sendSlot);
const sofaServiceInfo = document.createElement('aside');
sofaServiceInfo.className = 'quote-confidence';
sofaServiceInfo.setAttribute('aria-label', 'Ihr persönlicher Ansprechpartner');
sofaServiceInfo.hidden = true;
const confidenceOwner = document.createElement('div');
confidenceOwner.className = 'quote-confidence-owner';
confidenceOwner.innerHTML = '<img src="/assets/ferki-ademi-weiss-480.webp" width="48" height="52" loading="lazy" decoding="async" alt="Ferki Ademi"><p><a href="/ueber-uns/" target="_blank" rel="noopener"><strong>Ferki Ademi · Inhaber</strong></a><br>Ihr persönlicher Ansprechpartner.<br><span class="fine-print">Betriebshaftpflicht bei AXA vorhanden.</span></p>';
const sofaServiceLink = document.createElement('a');
sofaServiceLink.href = '/polsterreinigung/';
sofaServiceLink.target = '_blank';
sofaServiceLink.rel = 'noopener';
sofaServiceLink.textContent = 'Leistung und Arbeitsbeispiel ansehen ↗';
sofaServiceLink.setAttribute('aria-label', 'Sofareinigung: Leistung und Arbeitsbeispiel ansehen (neuer Tab)');
const endServiceLink = document.createElement('a');
endServiceLink.href = '/endreinigung-abnahmegarantie/';
endServiceLink.target = '_blank';
endServiceLink.rel = 'noopener';
endServiceLink.textContent = 'Leistungsumfang und Abnahmegarantie ansehen';
const sofaCustomerVoice = document.createElement('details');
sofaCustomerVoice.className = 'quote-confidence-review';
sofaCustomerVoice.innerHTML = '<summary>Kundenstimme zur Sofareinigung</summary><blockquote>„Er war sehr gründlich und hat sich sogar um die kleinsten Flecken gekümmert.“</blockquote><p class="fine-print">Galina Salima · Google-Bewertung zur Sofareinigung · Auszug, geprüft am 28.10.2026.</p><a href="https://www.google.com/maps/contrib/102387221085006909757/reviews?hl=de-CH" target="_blank" rel="noopener">Originalbewertung lesen</a>';
sofaServiceInfo.append(confidenceOwner, sofaServiceLink, endServiceLink, sofaCustomerVoice);
overviewPart.querySelector('h3').before(sofaServiceInfo);
const customerPlaceInput = document.getElementById('customer-place');
const originalPlacePlaceholder = customerPlaceInput.placeholder;

const directContactLinks = [];
const originalContact = document.querySelector('.sq-direct nav');
if (originalContact) {
  for (const section of [packagePart, overviewPart]) {
    const contact = originalContact.cloneNode(true);
    contact.classList.add('sofa-quote-contact');
    contact.setAttribute('aria-label', 'Reinigung direkt anfragen');
    contact.hidden = true;
    directContactLinks.push(contact);
    if (section === packagePart) section.prepend(contact);
    else sendSlot.before(contact);
  }
}
// Keep Sofa and end-cleaning scope and contact together; retain all original controls.
const sofaOptional = document.createElement('details');
sofaOptional.className = 'sq-option sofa-extra-details';
const sofaOptionalSummary = document.createElement('summary');
sofaOptionalSummary.textContent = 'Zusätze und Anfahrt ergänzen · freiwillig';
sofaOptional.append(sofaOptionalSummary);
const existingExtras = document.getElementById('fixed-extra-options');
existingExtras.before(sofaOptional);
sofaOptional.append(existingExtras);
const priceContinue = contactNav.querySelector('#wizard-review');
const priceSummary = priceBlock.querySelector('summary strong');
const scopeExamples = {
  auto: 'z. B. VW Golf, Innenraum mit Sitzen und Kofferraum',
  autopolsterreinigung: 'z. B. Kombi, fünf Stoffsitze, Flecken auf der Rückbank',
  wohnungsreinigung: 'z. B. 3,5 Zimmer, 80 m², alle zwei Wochen',
  fensterreinigung: 'z. B. acht Fensterflügel, innen und aussen, mit Rahmen',
  bueroreinigung: 'z. B. 120 m², sechs Arbeitsplätze, WC und Teeküche, wöchentlich',
  grundreinigung: 'z. B. 80 m², Küche, Bad und Böden gründlich reinigen',
  matratzenreinigung: 'z. B. zwei Matratzen, 90 × 200 cm, beidseitig',
  teppichreinigung: 'z. B. zwei lose Synthetikteppiche, je 2 × 3 m',
  fruehlingsreinigung: 'z. B. 4 Zimmer, 100 m², Küche, Bad und Fenster',
  wintergartenreinigung: 'z. B. 15 m², Seitenfenster, Rahmen und Glasdach',
  praxisreinigung: 'z. B. 90 m², zwei Behandlungsräume, Empfang und WC',
  ladenreinigung: 'z. B. 75 m² Verkaufsfläche, Boden und Schaufenster',
  kalkentfernung: 'z. B. eine Glasdusche und zwei Armaturen mit starken Kalkspuren',
  terrassenreinigung: 'z. B. 25 m² Steinplatten mit Grünbelag',
  balkonreinigung: 'z. B. 8 m² Fliesen, Boden und Geländer',
  hochdruckreinigung: 'z. B. 20 m² gepflasterter Weg mit Moos',
  kuechenreinigung: 'z. B. Küchenzeile, Backofen und Schränke innen',
  badreinigung: 'z. B. ein Bad mit Dusche, WC und Lavabo',
  moebelreinigung: 'z. B. Tisch und zwei Schränke, betroffene Flächen beschreiben',
};
const priceEntryCopy = {
  auto: {title:'Auto-Innenreinigung im Silberturm',brief:'Auto auf P1 beim Eingang abgeben und im Silberturm einkaufen. Express CHF 50, ungefähr 20 Minuten je nach Zustand.',summary:'Auto-Paket und Zusatzleistungen'},
  polsterreinigung: {
    title: 'Sofareinigung bei Ihnen zu Hause',
    intro: 'Textilsofa: 2 Sitze CHF 200, 3 Sitze CHF 250 – inklusive Rückseite und Kissen. Vor Ort in der Ostschweiz und im Kanton Zürich, auch Winterthur. Mindestens ein Sofa-Foto hochladen; Gesamtpreis vor Auftrag.',
    brief: 'Textilsofa: 2 Sitze CHF 200, 3 Sitze CHF 250 – inklusive Rückseite und Kissen.',
    detail: 'Vor Ort in der Ostschweiz und im Kanton Zürich, auch Winterthur. Mindestens ein Sofa-Foto hochladen; Gesamtpreis vor Auftrag.',
    summary: 'Sofa oder Polster angeben',
    scopeLabel: 'Was sollen wir reinigen? *',
    scopeExample: 'z. B. Ecksofa mit 5 Sitzplätzen, Stoff, Flecken auf der Sitzfläche',
  },
  'endreinigung-abnahmegarantie': {
    title: 'Umzugsreinigung zur Wohnungsabgabe',
    intro: 'Umzugsreinigung mit Abnahmegarantie: bis 40 m² ab CHF 650. Küche, Bad, Geräte, Böden und Fenster inklusive. Storen und Keller sind enthalten und abwählbar. Gesamtpreis vor Auftrag.',
    brief: 'Umzugsreinigung mit Abnahmegarantie: bis 40 m² ab CHF 650.',
    detail: 'Küche, Bad, Geräte, Böden und Fenster inklusive. Storen und Keller sind enthalten und abwählbar. Gesamtpreis vor Auftrag.',
    summary: 'Wohnungsgrösse und Umfang angeben',
    scopeLabel: 'Wie gross ist die Wohnung? *',
    scopeExample: 'z. B. 4,5 Zimmer, ca. 95 m² und 2 Bäder',
  },
};
const scopePackage = document.getElementById('package');
const scopePackageField = document.getElementById('package-field');
const scopePackageLabel = scopePackageField.querySelector('label');
const scopePackageDefaultLabel = scopePackageLabel.textContent;
const customScope = document.createElement('div');
customScope.className = 'field';
customScope.hidden = true;
const scopeLabel = document.createElement('label');
scopeLabel.htmlFor = 'guided-custom-scope';
const scopeInput = document.createElement('input');
scopeInput.id = 'guided-custom-scope';
scopeInput.name = 'Auftragsumfang';
scopeInput.maxLength = 300;
scopeInput.disabled = true;
customScope.append(scopeLabel, scopeInput);
scopePackageField.after(customScope);
const serviceEntryDetail = document.createElement('p');
serviceEntryDetail.className = 'fine-print direct-service-detail';
serviceEntryDetail.hidden = true;
customScope.after(serviceEntryDetail);
const orientationNote = document.getElementById('price-orientation-note');
let scopeService = null;

const quoteMetricRules = {
  wohnungsreinigung: {label:'Wohnfläche in m²', bounds:[[65,1,44],[85,1,45],[110,1,46],[135,2,47]], baths:true},
  grundreinigung: {label:'Wohnfläche in m²', bounds:[[65,1,48],[85,1,49],[110,1,50],[135,2,51]], baths:true},
  fruehlingsreinigung: {label:'Wohnfläche in m²', bounds:[[65,1,48],[85,1,49],[110,1,50],[135,2,51]], baths:true},
  'endreinigung-abnahmegarantie': {label:'Wohnfläche in m²', bounds:[[40,1,52],[65,1,53],[85,1,54],[110,1,55],[135,2,56]], baths:true},
  fensterreinigung: {label:'Anzahl Fensterflügel', bounds:[[6,1,57],[10,1,58],[14,1,59]], integer:true, help:'Ein Fenster mit zwei Flügeln zählt als zwei. Standardflügel sind höchstens 1,5 m² gross.'},
  teppichreinigung: {label:'Fläche des losen Synthetikteppichs in m²', bounds:[[2,1,30],[4,1,31],[6,1,32],[8,1,33],[10,1,34],[12,1,35]], help:'Länge mal Breite. Der Tarif gilt für lose Synthetikteppiche mit gebündelter Abholung und Rückgabe.'},
  wintergartenreinigung: {label:'Glasfläche in m²', bounds:[[20,1,61],[40,1,62]], help:'Für sicher erreichbare Glasflächen. Glasdach und Beschattung sind separat.'},
  balkonreinigung: {label:'Balkonfläche in m²', bounds:[[10,1,63],[20,1,64]]},
  terrassenreinigung: {label:'Terrassenfläche in m²', bounds:[[20,1,65],[40,1,66]]},
  hochdruckreinigung: {label:'Reinigungsfläche in m²', bounds:[[20,1,75],[40,1,76]]},
  bueroreinigung: {label:'Bürofläche in m²', bounds:[[100,1,67],[200,1,68]]},
  praxisreinigung: {label:'Praxisfläche in m²', bounds:[[100,1,69],[200,1,70]]},
  ladenreinigung: {label:'Verkaufsfläche in m²', bounds:[[100,1,71],[200,1,72]]},
};
function metricRule(){
  if(service()?.id==='bueroreinigung'&&/treppenhaus|unterhaltsreinigung/i.test(document.getElementById('service').selectedOptions[0]?.textContent||''))return null;
  return quoteMetricRules[service()?.id]||null;
}
const metricEditor=document.createElement('fieldset');
metricEditor.className='field';
metricEditor.hidden=true;
metricEditor.innerHTML='<legend>Damit berechnen wir Ihren Preis</legend><label class="check" id="metric-room-switch" hidden><input id="metric-room-mode" type="checkbox" disabled><span>Wohnfläche unbekannt – Zimmerzahl verwenden</span></label><div id="metric-size-field" class="field"><label for="metric-size"></label><input id="metric-size" type="number" min="0.1" step="any" inputmode="decimal" max="100000" disabled></div><div class="field" id="metric-room-field" hidden><label for="metric-rooms">Anzahl Zimmer</label><select id="metric-rooms" name="Anzahl_Zimmer" disabled><option value="">Bitte wählen</option><option value="1.5">Bis 1,5 Zimmer</option><option value="2.5">2 bis 2,5 Zimmer</option><option value="3.5">3 bis 3,5 Zimmer</option><option value="4.5">4 bis 4,5 Zimmer</option><option value="5.5">5 bis 5,5 Zimmer</option><option value="6">6 oder mehr Zimmer</option></select></div><div class="field" id="metric-bath-field" hidden><label for="metric-baths">Anzahl Bäder</label><select id="metric-baths" name="Anzahl_Baeder" disabled><option value="1">Bis 1 Bad</option><option value="2">2 Bäder</option><option value="3">3 oder mehr Bäder</option></select></div><p class="fine-print" id="metric-help"></p>';
scopePackageField.before(metricEditor);
const sizeInput=metricEditor.querySelector('#metric-size');
const bathInput=metricEditor.querySelector('#metric-baths');
const roomMode=metricEditor.querySelector('#metric-room-mode');
const rooms=metricEditor.querySelector('#metric-rooms');
const useRooms=rule=>Boolean(rule?.baths&&roomMode.checked);
const metricHelp=metricEditor.querySelector('#metric-help');
function validMetricSize(rule){
  return useRooms(rule)?Boolean(rooms.value):Boolean(sizeInput.value&&sizeInput.validity.valid&&(!rule.integer||Number.isInteger(sizeInput.valueAsNumber)));
}
function fittingMetricPackages(rule){
  const roomBounds={1.5:service()?.id==='endreinigung-abnahmegarantie'?40:65,2.5:65,3.5:85,4.5:110,5.5:135};
  const byRooms=useRooms(rule),valid=validMetricSize(rule);
  const hasInput=byRooms?Boolean(rooms.value):Boolean(sizeInput.value||sizeInput.validity.badInput);
  if(hasInput&&!valid)return [];
  const size=valid?(byRooms?roomBounds[rooms.value]:sizeInput.valueAsNumber):0;
  const baths=Number(bathInput.value);
  return rule.bounds.filter(([max,maxBaths])=>size<=max&&(!rule.baths||baths<=maxBaths))
   .map(([, ,index])=>'fp-'+String(index).padStart(3,'0'));
}
function updateMetricPackage(){
  const rule=metricRule();
  if(!rule)return;
  scopePackage.value=(validMetricSize(rule)&&fittingMetricPackages(rule)[0])||'custom';
  scopePackage.dispatchEvent(new Event('change',{bubbles:true}));
}
metricEditor.addEventListener('input',()=>{sizeInput.setCustomValidity('');rooms.setCustomValidity('');updateMetricPackage();});
function missingMetricSize(){
  const rule=metricRule();
  return Boolean(rule&&scopePackage.value==='custom'&&!validMetricSize(rule));
}

function syncPriceScope() {
  const id = service()?.id;
  const copy = priceEntryCopy[id];
  if (scopeService !== id) {
    scopeInput.value = '';
    sizeInput.value = '';
    bathInput.value = '1';
    roomMode.checked = false;
    rooms.value = '';
    scopeService = id;
  }
  const rule=metricRule();
  metricEditor.hidden=!rule;
  const byRooms=useRooms(rule);
  roomMode.disabled=!rule?.baths;
  metricEditor.querySelector('#metric-room-switch').hidden=!rule?.baths;
  sizeInput.disabled=!rule||byRooms;
  metricEditor.querySelector('#metric-size-field').hidden=byRooms;
  rooms.disabled=!byRooms;
  metricEditor.querySelector('#metric-room-field').hidden=!byRooms;
  bathInput.disabled=!rule?.baths;
  metricEditor.querySelector('#metric-bath-field').hidden=!rule?.baths;
  const validSize=rule&&validMetricSize(rule);
  if(rule){
    const matching=fittingMetricPackages(rule);
    for(const option of scopePackage.options){
      if(option.value!=='custom')option.disabled=!matching.includes(option.value);
    }
    if(scopePackage.value!=='custom'&&!matching.includes(scopePackage.value)){
      scopePackage.value=(validSize&&matching[0])||'custom';
    }
  }
  const hasPackage = Boolean(id && window.DGSFixedPrice.options(id).some(row => row.id === scopePackage.value));
  if(rule){
    metricEditor.querySelector('label[for="metric-size"]').textContent=rule.label;
    sizeInput.name=rule.integer?'Anzahl_Fensterfluegel':'Flaeche_m2';
    sizeInput.step=rule.integer?'1':'any';
    sizeInput.min=rule.integer?'1':'0.1';
    sizeInput.inputMode=rule.integer?'numeric':'decimal';
    metricHelp.textContent=(!hasPackage&&validSize?'Für diese Grösse gibt es kein Standardpaket. Sie können eine persönliche Offerte anfragen. ':validSize&&hasPackage?'Es stehen nur Pakete zur Auswahl, die Ihre Angaben abdecken. ' : '')+(rule.help||'');
    scopePackageField.hidden=!hasPackage;
  }
  form.dataset.quoteMetric=rule&&!hasPackage&&!validSize?'waiting':'';
  const describe = Boolean(id && !hasPackage && (!rule||validSize));
  scopePackageLabel.textContent = id ? 'Paket oder Umfang *' : scopePackageDefaultLabel;
  const customOption = scopePackage.querySelector('option[value="custom"]');
  if (customOption) customOption.textContent = 'Umfang selbst beschreiben';
  scopeLabel.textContent = copy?.scopeLabel || 'Was soll gereinigt werden und wie viel? *';
  scopeInput.placeholder = id === 'bueroreinigung' && new URLSearchParams(location.search).get('bereich') === 'treppenhausreinigung'
    ? 'z. B. Treppenhaus mit 4 Etagen, Eingang und Geländer'
    : copy?.scopeExample || scopeExamples[id] || 'z. B. welche Reinigungen, welche Räume und ungefähr wie viel';
  customScope.hidden = !describe;
  scopeInput.disabled = !describe;
  scopeInput.required = describe;
  scopeInput.setCustomValidity('');
}

function priceScopeReady() {
  if(service()?.id==='auto'&&scopePackage.value==='custom'&&form.dataset.autoNeedsCustom!=='true'){
    const error=document.getElementById('auto-package-error');
    error.textContent='Bitte wählen Sie ein Auto-Paket.';
    error.hidden=false;
    autoCards.querySelector('.auto-package-card')?.focus();
    return false;
  }
  if (missingMetricSize()) {
    const rule=metricRule();
    const input=useRooms(rule)?rooms:sizeInput;
    input.setCustomValidity(useRooms(rule)?'Bitte Zimmerzahl wählen.':'Bitte '+(rule.integer?'die Anzahl Fensterflügel':'die Fläche in m²')+' eingeben.');
    input.reportValidity();
    return false;
  }
  if (scopeInput.disabled || scopeInput.value.trim()) return true;
  priceBlock.open = true;
  scopeInput.setCustomValidity('Bitte wählen Sie ein Paket oder beschreiben Sie den Umfang kurz.');
  scopeInput.reportValidity();
  return false;
}

scopePackage.addEventListener('input', syncPriceScope);
scopePackage.addEventListener('change', syncPriceScope);
scopeInput.addEventListener('input', () => scopeInput.setCustomValidity(''));
document.body.classList.add('guided-quote-active');
overviewBack.addEventListener('click',e=>{if(e.target.closest('#guided-back')&&!lock()){stage=service().groups.length+1;render();}});


const autoPackages=document.createElement('fieldset');
autoPackages.className='auto-quote-packages';
autoPackages.hidden=true;
autoPackages.innerHTML='<legend>Welche Reinigung passt zu Ihrem Auto?</legend><p class="auto-quote-location">Silberturm St. Gallen · P1 beim Eingang · bis 7 Sitze</p><div id="auto-package-choices"></div><p id="auto-package-error" class="form-status" role="alert" hidden></p>';
packagePart.prepend(autoPackages);
const autoCards=autoPackages.querySelector('#auto-package-choices');
const carOptions=[
 {name:'Express',purpose:'Für den Alltag',description:'Staubsaugen, Abfall entfernen, Innenscheiben und Armaturen wischen.'},
 {name:'Intensiv',purpose:'Mit Kofferraum',description:'Gründliche Reinigung des gesamten Innenraums inklusive Kofferraum.'},
 {name:'Premium',purpose:'Mit Sitzreinigung',description:'Intensiv plus Textilsitze tiefenreinigen oder Ledersitze reinigen und pflegen.'},
];
function markAutoPackage(){
 for(const button of autoCards.querySelectorAll('[data-auto-package]'))button.setAttribute('aria-pressed',String(button.dataset.autoPackage===scopePackage.value));
}
function syncAutoPackages(){
 const auto=model.service==='auto';
 autoPackages.hidden=!auto;
 scopePackage.hidden=auto;
 scopePackageLabel.hidden=auto;
 if(!auto)return;
 const prices=window.DGSFixedPrice,current=prices.row(scopePackage.value);
 const group=current?.group==='auto'?Math.floor(current.index/3):2;
 const selected=current?.group==='auto'?current.id:'custom';
 scopePackage.replaceChildren(new Option('Umfang selbst beschreiben','custom'));
 autoCards.replaceChildren();
 for(const [index,option] of carOptions.entries()){
  const row=prices.options('auto').find(price=>price.index===3*group+index);
  if(!row)continue;
  scopePackage.add(new Option(option.name,row.id));
  const button=document.createElement('button');
  button.type='button';
  button.className='auto-package-card';
  button.dataset.autoPackage=row.id;
  const heading=document.createElement('span'),name=document.createElement('strong'),price=document.createElement('span');
  heading.className='auto-package-heading';
  price.className='auto-package-price';
  name.textContent=option.name;
  price.textContent='CHF '+row.grossCHF;
  heading.append(name,price);
  const purpose=document.createElement('span'),detail=document.createElement('span');
  purpose.className='auto-package-purpose';
  detail.className='auto-package-description';
  purpose.textContent=option.purpose;
  detail.textContent=option.description;
  button.append(heading,purpose,detail);
  autoCards.append(button);
 }
 const custom=document.createElement('button');
 custom.type='button';custom.className='auto-package-custom';custom.dataset.autoPackage='custom';custom.textContent='Sonderwunsch oder mehr als 7 Sitze';
 autoCards.append(custom);
 scopePackage.value=selected;
 markAutoPackage();
}
autoCards.addEventListener('click',event=>{
 const button=event.target.closest('[data-auto-package]');
 if(!button||lock())return;
 scopePackage.value=button.dataset.autoPackage;
 form.dataset.autoNeedsCustom=String(scopePackage.value==='custom');
 const error=document.getElementById('auto-package-error');
 error.hidden=true;
 if(scopePackage.value==='custom')priceBlock.open=true;
 markAutoPackage();
 scopePackage.dispatchEvent(new Event('change',{bubbles:true}));
});
const regionalIntro = document.createElement('p');
regionalIntro.className = 'fine-print';
regionalIntro.hidden = true;
app.before(regionalIntro);
const offerTitle = document.createElement('h1');
offerTitle.className = 'guided-offer-title';
offerTitle.hidden = true;
const guideBenefit = document.createElement('p');
guideBenefit.className = 'guided-benefit';
app.before(offerTitle, guideBenefit);
const extraFields=document.createElement('div');extraFields.hidden=true;form.append(extraFields);
const lock=()=>['sending','success'].includes(form.dataset.dgsSubmitState);
function detailRows(){return M.summary(model).slice(2).filter(([label])=>service()?.groups.some(g=>g.questions.some(q=>q.label===label)));}
function syncFields(){extraFields.replaceChildren();for(const [label,value]of detailRows()){const input=document.createElement('input');input.type='hidden';input.name='Auswahl – '+label;input.value=value;extraFields.append(input);}}
window.DGSQuoteWizard={scope:()=>[
  ...detailRows().map(([label,value])=>label+' '+value),
  scopeInput.disabled ? '' : scopeInput.value.trim(),
].filter(Boolean).join('; ')};
function chooseService(id, specificLabel){directContact=false;if(!M.services.some(s=>s.id===id))return;model.service=id;const select=document.getElementById('service');select.value=id;select.selectedOptions[0].textContent=specificLabel||service().label;select.dispatchEvent(new Event('change',{bubbles:true}));
// The wizard owns scope choices; stale URL packages must not contradict them.
const oldPackage=document.getElementById('package'),oldTier=document.getElementById('cleaning-tier');
if(oldPackage){const price=new URLSearchParams(location.search).get('preis');oldPackage.value=window.DGSFixedPrice?.options(id).some(r=>r.id===price)?price:window.DGSFixedPrice?.options(id).some(r=>r.id===oldPackage.value)?oldPackage.value:'custom';}if(oldTier)oldTier.value='';
priceBlock.open=id!=='auto';
form.dataset.autoNeedsCustom='false';
legacyChoice.hidden=true;panel.hidden=true;syncFields();form.dispatchEvent(new Event('input',{bubbles:true}));}
function actualSummary(){const rows=M.summary(model).slice(0,2).concat(detailRows());const selected=document.getElementById('service');for(const control of form.querySelectorAll('input[name],select[name],textarea[name]')){if(control.disabled||['hidden','submit'].includes(control.type)||control.name.startsWith('_')||control.closest('#quote-wizard')||control.parentElement===extraFields||control===selected||['email','Telefon'].includes(control.name)||(['checkbox','radio'].includes(control.type)&&!control.checked))continue;if(control.type==='file'){for(const file of control.files||[])rows.push(['Foto',file.name]);}else if(control.value.trim())rows.push([control.labels?.[0]?.textContent.trim()||control.name,control.tagName==='SELECT'?control.selectedOptions[0]?.textContent:control.value]);}return rows;}
function validContact(){syncFields();form.dispatchEvent(new Event('input',{bubbles:true}));return form.reportValidity();}
const advanceGate=M.createAdvanceGate({setTimer:(fn,ms)=>window.setTimeout(fn,ms),clearTimer:id=>window.clearTimeout(id)});
function cancelAdvance(){advanceGate.cancel();const status=document.getElementById('auto-status');if(status)status.textContent='';}
function planAdvance(questionID){const selectedService=model.service,selectedStage=stage,plan=M.nextSelectionAction(model,stage,questionID);if(!['step','question'].includes(plan.kind))return;const status=document.getElementById('auto-status');if(status)status.textContent=plan.kind==='question'?'Ausgewählt. Weiter zur nächsten offenen Frage.':'Ausgewählt. Weiter zum nächsten Schritt.';advanceGate.schedule(()=>{const current=M.nextSelectionAction(model,stage,questionID);if(lock())return;if(current.kind==='question'){const field=document.getElementById('question-'+current.id);field?.querySelector('legend')?.focus({preventScroll:true});field?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});if(status)status.textContent='';}else if(current.kind==='step'&&(stage===0||!validate())){stage=current.to;render();}},()=>model.service===selectedService&&stage===selectedStage);}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const service=()=>M.services.find(s=>s.id===model.service);
let serviceSearch='';
const serviceAliases={polsterreinigung:'Sofa Couch Sessel Polster',auto:'Auto Autoreinigung Innenreinigung Innenaufbereitung Fahrzeug',autopolsterreinigung:'Autositze Sitzreinigung Autopolster', 'endreinigung-abnahmegarantie':'Umzug Umzugsreinigung Abgabe Abnahme Endreinigung Abnahmegarantie Garantie',wohnungsreinigung:'Wohnung Haushalt Wohnungsputz',bueroreinigung:'Büro Buero Office Treppenhaus Treppenhausreinigung Unterhalt Unterhaltsreinigung',fensterreinigung:'Fenster Glas Scheiben',grundreinigung:'Grundreinigung intensiv Tiefenreinigung',matratzenreinigung:'Matratze Bett',fruehlingsreinigung:'Frühling Frühjahrsputz',wintergartenreinigung:'Wintergarten Glasdach',praxisreinigung:'Praxis',ladenreinigung:'Laden Geschäft Verkauf',kalkentfernung:'Kalk entkalken',terrassenreinigung:'Terrasse Sitzplatz',balkonreinigung:'Balkon',hochdruckreinigung:'Hochdruck Weg Mauer',teppichreinigung:'Teppich Teppichboden',kuechenreinigung:'Küche Kueche Backofen',badreinigung:'Bad Dusche WC Toilette',moebelreinigung:'Möbel Moebel Schrank Tisch',other:'Andere mehrere Leistungen Kombination Kombireinigung Kombi'};
function normaliseSearch(value){return String(value).toLowerCase().replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
const searchActionWords = new Set(['reinigen', 'putzen', 'lassen']);
function matchingServices(query){
  const terms = normaliseSearch(query).split(' ').filter(term => term && !searchActionWords.has(term));
  if (!terms.length && query.trim()) return [];
  const direct = servicesMatchingTerms(terms);
  if (direct.length || !terms.length) return direct;

  const serviceTerms = withoutSearchPlace(terms);
  return serviceTerms.length && serviceTerms.length < terms.length ? servicesMatchingTerms(serviceTerms) : [];
}

function servicesMatchingTerms(terms){
  return M.services.filter(s => {
    const text = normaliseSearch(s.label+' '+s.id+' '+(serviceAliases[s.id]||''));
    return terms.every(term => text.includes(term));
  });
}

// A place can help the search without setting the address or promising coverage.
const searchPlaces = [
  'Kanton St. Gallen', 'Kanton Zürich', 'St. Gallen', 'Sankt Gallen', 'St. Margrethen',
  'Appenzell Ausserrhoden', 'Appenzell Innerrhoden', 'Wil SG', 'Werdenberg Sarganserland',
  'Rorschacherberg', 'Rorschach', 'Wil', 'Winterthur', 'Zürich', 'Herisau', 'Widnau',
  'Heerbrugg', 'Goldach', 'Arbon', 'Steinach', 'Horn', 'Thal', 'Staad', 'Rheineck',
  'Thurgau', 'Rheintal', 'Toggenburg', 'Werdenberg', 'Sarganserland', 'Glarus',
  'Graubünden', 'Schaffhausen', 'Ostschweiz', 'Appenzell', 'Sennwald', 'Amriswil',
  'Gossau', 'Altstätten', 'Buchs', 'Sargans', 'Rapperswil-Jona'
].map(place => normaliseSearch(place).split(' ')).sort((a, b) => b.length - a.length);

function withoutSearchPlace(terms){
  for (const place of searchPlaces) {
    if (place.every((word, i) => terms[terms.length - place.length + i] === word)) {
      const remaining = terms.slice(0, -place.length);
      if (/^\d{4}$/.test(remaining.at(-1))) remaining.pop();
      if (remaining.at(-1) === 'in') remaining.pop();
      return remaining;
    }
    const start = /^\d{4}$/.test(terms[0]) ? 1 : 0;
    if (place.every((word, i) => terms[start + i] === word)) return terms.slice(start + place.length);
  }
  return terms;
}
function requestedServiceLabel(id, query){
  if (id !== 'bueroreinigung') return '';
  const words = normaliseSearch(query).split(' ');
  const staircase = words.some(word => word === 'treppenhaus' || word === 'treppenhausreinigung');
  const maintenance = words.some(word => word === 'unterhalt' || word === 'unterhaltsreinigung');
  if (staircase && maintenance) return 'Treppenhaus- und Unterhaltsreinigung';
  if (staircase) return 'Treppenhausreinigung';
  if (maintenance) return 'Unterhaltsreinigung';
  return '';
}
function searchMarkup(){return '<div class="field service-search"><label for="service-search">Reinigung suchen</label><div class="service-search-row"><svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input id="service-search" type="search" maxlength="100" autocomplete="off" aria-controls="service-results" aria-describedby="search-count" placeholder="Sofa, Auto, Fenster …" value="'+esc(serviceSearch)+'"><button type="button" class="quiet" id="clear-search" aria-label="Suche löschen und alle Leistungen anzeigen" title="Alle Leistungen anzeigen">×</button></div><p id="search-count" class="hint" role="status" aria-live="polite" aria-atomic="true"></p></div><div id="service-results"></div>';}
function updateServiceResults(){const results=matchingServices(serviceSearch),active=Boolean(serviceSearch.trim()),box=document.getElementById('service-results');if(!box)return;document.getElementById('clear-search').hidden=!active;document.getElementById('search-count').textContent=results.length+' '+(results.length===1?'passende Leistung':'passende Leistungen');box.innerHTML=active?(results.length?'<div class="tiles">'+results.map(tile).join('')+'</div>':'<p>Keine passende Leistung gefunden. Versuchen Sie einen anderen Begriff oder wählen Sie:</p><div class="tiles">'+tile(M.services.find(s=>s.id==='other'))+'</div>'):'<div class="tiles">'+M.services.slice(0,6).map(tile).join('')+'</div><details><summary>Weitere Reinigung oder mehrere Leistungen</summary><div class="tiles">'+M.services.slice(6).map(tile).join('')+'</div></details>';}
function steps(){const s=service();return ['Reinigung',...(s?s.groups.map(g=>g.title):[]),'Wünsche & Kontakt','Übersicht'];}
function vehicleOption(option,index){
 const cars=[{"title":"Kleinwagen","examples":"z. B. VW Polo · Toyota Yaris","svg":"<svg class=\"vehicle-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 145\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"paint-kleinwagen\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#657780\"/><stop offset=\".52\" stop-color=\"#40535e\"/><stop offset=\"1\" stop-color=\"#2a3a44\"/></linearGradient><linearGradient id=\"glass-kleinwagen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dce9ed\"/><stop offset=\"1\" stop-color=\"#8faeb9\"/></linearGradient></defs><ellipse cx=\"178\" cy=\"132\" rx=\"156\" ry=\"5\" fill=\"#dbe3e6\" opacity=\".65\"/><path d=\"M42 98 43 55Q44 44 56 40L79 29Q85 26 101 26H175Q198 27 218 49L241 69 272 73Q290 76 301 90L306 99V109H288Q284 84 261 84T234 109H111Q107 84 84 84T57 109H47Q41 108 42 98Z\" fill=\"url(#paint-kleinwagen)\" stroke=\"#273943\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M57 65 62 46 84 33H136V66ZM143 33H174Q195 34 208 52L224 66H143Z\" fill=\"url(#glass-kleinwagen)\" stroke=\"#344852\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M47 48 79 30Q87 27 101 27H175Q198 28 217 50L240 70\" fill=\"none\" stroke=\"#a3b3ba\" stroke-width=\"1.3\" opacity=\".8\"/><path d=\"M140 66V100M61 67 64 91\" fill=\"none\" stroke=\"#233640\" stroke-width=\"1.3\"/><path d=\"M111 73H124M161 73H175\" fill=\"none\" stroke=\"#a9b8bf\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M115 103H242\" stroke=\"#8598a2\" stroke-width=\"1\" opacity=\".6\"/><path d=\"M44 79H51V91H43\" fill=\"#ac5557\"/><path d=\"M291 85 300 91 303 97H290Z\" fill=\"#edf2e9\"/><circle cx=\"84\" cy=\"109\" r=\"20\" fill=\"#1d2930\"/><circle cx=\"84\" cy=\"109\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"84\" cy=\"109\" r=\"8\" fill=\"#485c67\"/><circle cx=\"84\" cy=\"109\" r=\"3\" fill=\"#d8e1e5\"/><circle cx=\"261\" cy=\"109\" r=\"20\" fill=\"#1d2930\"/><circle cx=\"261\" cy=\"109\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"261\" cy=\"109\" r=\"8\" fill=\"#485c67\"/><circle cx=\"261\" cy=\"109\" r=\"3\" fill=\"#d8e1e5\"/></svg>"},{"title":"Mittelklasse / Kombi","examples":"z. B. VW Golf · Škoda Octavia","svg":"<svg class=\"vehicle-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 145\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"paint-mittelklasse\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#657780\"/><stop offset=\".52\" stop-color=\"#40535e\"/><stop offset=\"1\" stop-color=\"#2a3a44\"/></linearGradient><linearGradient id=\"glass-mittelklasse\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dce9ed\"/><stop offset=\"1\" stop-color=\"#8faeb9\"/></linearGradient></defs><ellipse cx=\"178\" cy=\"132\" rx=\"156\" ry=\"5\" fill=\"#dbe3e6\" opacity=\".65\"/><path d=\"M21 95 25 57Q27 47 40 44L76 35H183Q204 36 217 49L241 69 296 75Q319 78 334 96L337 109H305Q301 85 279 85T253 111H105Q101 85 79 85T53 111H27Q20 108 21 95Z\" fill=\"url(#paint-mittelklasse)\" stroke=\"#273943\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M36 59 39 49 76 42H110V66H35ZM117 42H153V66H117ZM160 42H180Q197 43 210 54L222 66H160Z\" fill=\"url(#glass-mittelklasse)\" stroke=\"#344852\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M31 48 76 36H183Q203 37 216 50L240 70\" fill=\"none\" stroke=\"#a3b3ba\" stroke-width=\"1.3\" opacity=\".8\"/><path d=\"M113 69V100M228 73 231 101\" fill=\"none\" stroke=\"#233640\" stroke-width=\"1.3\"/><path d=\"M125 75H140M192 75H206\" fill=\"none\" stroke=\"#a9b8bf\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M115 103H242\" stroke=\"#8598a2\" stroke-width=\"1\" opacity=\".6\"/><path d=\"M29 81H37V92H27\" fill=\"#ac5557\"/><path d=\"M309 85 323 90 327 96H309Z\" fill=\"#edf2e9\"/><circle cx=\"79\" cy=\"109\" r=\"20\" fill=\"#1d2930\"/><circle cx=\"79\" cy=\"109\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"79\" cy=\"109\" r=\"8\" fill=\"#485c67\"/><circle cx=\"79\" cy=\"109\" r=\"3\" fill=\"#d8e1e5\"/><circle cx=\"279\" cy=\"109\" r=\"20\" fill=\"#1d2930\"/><circle cx=\"279\" cy=\"109\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"279\" cy=\"109\" r=\"8\" fill=\"#485c67\"/><circle cx=\"279\" cy=\"109\" r=\"3\" fill=\"#d8e1e5\"/></svg>"},{"title":"SUV / Van bis 7 Sitze","examples":"","svg":"<svg class=\"vehicle-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 145\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"paint-suv\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#657780\"/><stop offset=\".52\" stop-color=\"#40535e\"/><stop offset=\"1\" stop-color=\"#2a3a44\"/></linearGradient><linearGradient id=\"glass-suv\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dce9ed\"/><stop offset=\"1\" stop-color=\"#8faeb9\"/></linearGradient></defs><ellipse cx=\"178\" cy=\"132\" rx=\"156\" ry=\"5\" fill=\"#dbe3e6\" opacity=\".65\"/><path d=\"M22 94 26 42Q29 31 45 26L72 16H209Q227 18 237 38L260 65 301 72Q323 77 334 92L337 109H306Q302 80 279 80T251 109H112Q108 80 85 80T57 109H29Q21 108 22 94Z\" fill=\"url(#paint-suv)\" stroke=\"#273943\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M38 58 43 35 78 24H122V63H38ZM129 24H169V63H129ZM176 24H208Q219 26 227 41L243 63H176Z\" fill=\"url(#glass-suv)\" stroke=\"#344852\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M39 29 72 17H209Q227 19 237 39L259 66\" fill=\"none\" stroke=\"#a3b3ba\" stroke-width=\"1.3\" opacity=\".8\"/><path d=\"M125 67V99M248 68 251 99\" fill=\"none\" stroke=\"#233640\" stroke-width=\"1.3\"/><path d=\"M131 72H146M198 72H213\" fill=\"none\" stroke=\"#a9b8bf\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M115 103H242\" stroke=\"#8598a2\" stroke-width=\"1\" opacity=\".6\"/><path d=\"M29 81H37V92H27\" fill=\"#ac5557\"/><path d=\"M309 85 323 90 327 96H309Z\" fill=\"#edf2e9\"/><circle cx=\"85\" cy=\"107\" r=\"22\" fill=\"#1d2930\"/><circle cx=\"85\" cy=\"107\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"85\" cy=\"107\" r=\"8\" fill=\"#485c67\"/><circle cx=\"85\" cy=\"107\" r=\"3\" fill=\"#d8e1e5\"/><circle cx=\"279\" cy=\"107\" r=\"22\" fill=\"#1d2930\"/><circle cx=\"279\" cy=\"107\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"279\" cy=\"107\" r=\"8\" fill=\"#485c67\"/><circle cx=\"279\" cy=\"107\" r=\"3\" fill=\"#d8e1e5\"/></svg>"}];
 const car=cars[index];if(!car)return esc(option);
 return '<strong class="vehicle-title">'+car.title+'</strong>'+car.svg+'<span class="vehicle-examples">'+car.examples+'</span>';
}
const objectIllustrations={"sofa":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"29\" y=\"25\" width=\"122\" height=\"35\" rx=\"9\" fill=\"#ccdfe2\"/><rect x=\"30\" y=\"52\" width=\"120\" height=\"31\" rx=\"6\" fill=\"#9dbbc2\"/><rect x=\"20\" y=\"40\" width=\"18\" height=\"45\" rx=\"6\" fill=\"#bdd2d7\"/><rect x=\"142\" y=\"40\" width=\"18\" height=\"45\" rx=\"6\" fill=\"#bdd2d7\"/><path d=\"M43 63H137M89 53V77M34 86V94M147 86V94\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","sofaL":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"28\" y=\"15\" width=\"125\" height=\"23\" rx=\"7\" fill=\"#c8dce0\"/><rect x=\"29\" y=\"34\" width=\"123\" height=\"31\" rx=\"5\" fill=\"#a2bec6\"/><rect x=\"29\" y=\"60\" width=\"42\" height=\"34\" rx=\"5\" fill=\"#a2bec6\"/><rect x=\"18\" y=\"28\" width=\"16\" height=\"66\" rx=\"5\" fill=\"#bdd2d7\"/><rect x=\"148\" y=\"28\" width=\"16\" height=\"37\" rx=\"5\" fill=\"#bdd2d7\"/><path d=\"M72 34V64M111 34V64M34 62H66M36 92V97M149 65V72\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","sofaU":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"28\" y=\"13\" width=\"125\" height=\"23\" rx=\"7\" fill=\"#c8dce0\"/><rect x=\"29\" y=\"33\" width=\"123\" height=\"30\" rx=\"4\" fill=\"#a2bec6\"/><rect x=\"29\" y=\"59\" width=\"35\" height=\"35\" rx=\"5\" fill=\"#a2bec6\"/><rect x=\"119\" y=\"59\" width=\"34\" height=\"35\" rx=\"5\" fill=\"#a2bec6\"/><rect x=\"17\" y=\"27\" width=\"16\" height=\"66\" rx=\"5\" fill=\"#bdd2d7\"/><rect x=\"149\" y=\"27\" width=\"16\" height=\"66\" rx=\"5\" fill=\"#bdd2d7\"/><path d=\"M69 34V62M111 34V62M33 61H61M122 61H149\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","armchair":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"22\" y=\"24\" width=\"66\" height=\"41\" rx=\"9\" fill=\"#c8dce0\"/><rect x=\"22\" y=\"59\" width=\"67\" height=\"25\" rx=\"5\" fill=\"#9dbbc2\"/><rect x=\"14\" y=\"45\" width=\"15\" height=\"40\" rx=\"5\" fill=\"#bdd2d7\"/><rect x=\"82\" y=\"45\" width=\"15\" height=\"40\" rx=\"5\" fill=\"#bdd2d7\"/><path d=\"M27 85V95M83 85V95\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"122\" y=\"20\" width=\"35\" height=\"36\" rx=\"6\" fill=\"#c8dce0\"/><rect x=\"117\" y=\"60\" width=\"45\" height=\"11\" rx=\"3\" fill=\"#a2bec6\"/><path d=\"M123 54V61M156 54V61M123 72 119 96M157 72 162 96\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","headboard":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"31\" y=\"20\" width=\"118\" height=\"63\" rx=\"9\" fill=\"#b8d0d6\"/><path d=\"M70 24V80M110 24V80M36 51H144M42 84V96M138 84V96\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><g fill=\"#526b76\" stroke=\"none\"><circle cx=\"51\" cy=\"36\" r=\"2\"/><circle cx=\"90\" cy=\"36\" r=\"2\"/><circle cx=\"129\" cy=\"36\" r=\"2\"/><circle cx=\"51\" cy=\"67\" r=\"2\"/><circle cx=\"90\" cy=\"67\" r=\"2\"/><circle cx=\"129\" cy=\"67\" r=\"2\"/></g></g></svg>","apartmentSmall":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"31\" y=\"17\" width=\"118\" height=\"78\" rx=\"2\" fill=\"#f1f6f6\"/><path d=\"M31 68H88M89 18V63M89 80V95M116 68H149\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","apartmentMedium":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"31\" y=\"17\" width=\"118\" height=\"78\" rx=\"2\" fill=\"#f1f6f6\"/><path d=\"M31 68H88M89 18V63M89 80V95M116 68H149\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M89 47H149M61 18V44M61 57V67\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","apartmentLarge":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"31\" y=\"17\" width=\"118\" height=\"78\" rx=\"2\" fill=\"#f1f6f6\"/><path d=\"M31 68H88M89 18V63M89 80V95M116 68H149\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M89 47H149M61 18V44M61 57V67\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M31 43H61M118 18V47\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","house":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 47 90 14 151 47V96H29Z\" fill=\"#e4eeee\"/><path d=\"M18 50 90 10 162 50M30 66H150\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"45\" y=\"43\" width=\"20\" height=\"16\" rx=\"2\" fill=\"#bfd5dc\"/><rect x=\"111\" y=\"43\" width=\"20\" height=\"16\" rx=\"2\" fill=\"#bfd5dc\"/><rect x=\"45\" y=\"76\" width=\"20\" height=\"16\" rx=\"2\" fill=\"#bfd5dc\"/><rect x=\"81\" y=\"73\" width=\"22\" height=\"23\" rx=\"2\" fill=\"#b0c9d0\"/><rect x=\"113\" y=\"76\" width=\"20\" height=\"16\" rx=\"2\" fill=\"#bfd5dc\"/></g></svg>","windowInside":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"42\" y=\"13\" width=\"96\" height=\"84\" rx=\"1\" fill=\"#c3dce2\"/><rect x=\"49\" y=\"20\" width=\"82\" height=\"69\" rx=\"1\" fill=\"#e9f3f5\"/><path d=\"M90 20V89M50 55H130\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M20 96V38H36M144 38H160V96\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","windowOutside":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"42\" y=\"13\" width=\"96\" height=\"84\" rx=\"1\" fill=\"#c3dce2\"/><rect x=\"49\" y=\"20\" width=\"82\" height=\"69\" rx=\"1\" fill=\"#e9f3f5\"/><path d=\"M90 20V89M50 55H130\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M150 24H165M157 16V32M145 48H166M145 70H166M14 48H35M14 70H35\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","windowFrame":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"42\" y=\"13\" width=\"96\" height=\"84\" rx=\"1\" fill=\"#c3dce2\"/><rect x=\"49\" y=\"20\" width=\"82\" height=\"69\" rx=\"1\" fill=\"#e9f3f5\"/><path d=\"M90 20V89M50 55H130\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"42\" y=\"13\" width=\"96\" height=\"84\" rx=\"1\" fill=\"none\" stroke=\"#236f76\" stroke-width=\"7\"/></g></svg>","blinds":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"42\" y=\"13\" width=\"96\" height=\"84\" rx=\"1\" fill=\"#c3dce2\"/><rect x=\"49\" y=\"20\" width=\"82\" height=\"69\" rx=\"1\" fill=\"#e9f3f5\"/><path d=\"M90 20V89M50 55H130\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M44 21H136\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M44 30H136\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M44 39H136\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M44 48H136\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M44 57H136\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M44 66H136\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M44 75H136\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M44 84H136\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","office":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"26\" y=\"53\" width=\"128\" height=\"10\" rx=\"3\" fill=\"#a9c5ce\"/><path d=\"M35 64V96M146 64V96\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"68\" y=\"18\" width=\"49\" height=\"30\" rx=\"3\" fill=\"#c4dce3\"/><path d=\"M92 49V54M81 54H103\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"33\" y=\"69\" width=\"35\" height=\"12\" rx=\"4\" fill=\"#c3d7dc\"/><path d=\"M49 82V97M34 98H64\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","floor":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M29 44H137L164 93H12Z\" fill=\"#e0ecee\"/><path d=\"M52 44 44 93M80 44V93M108 44 120 93M139 60H23M152 77H19\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M29 43V18M137 43V18\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","stairs":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M27 91H155V30H124V49H93V69H60V91Z\" fill=\"#c2d9df\"/><path d=\"M27 91H60V69H93V49H124V30H155M27 63 135 11M44 57V83M83 38V63M124 18V45\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","toilet":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"64\" y=\"18\" width=\"51\" height=\"35\" rx=\"5\" fill=\"#dae7eb\"/><path d=\"M49 53H125Q137 66 120 77L112 82V96H70V79Q49 74 49 53Z\" fill=\"#e4eef0\"/><path d=\"M57 59H122M86 29H96\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","faucet":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M43 79H139Q141 94 128 96H56Q43 95 43 79Z\" fill=\"#d9e8ec\"/><path d=\"M89 79V41Q89 28 104 28H130V39H106V55M104 49H120M116 44V54\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","kitchen":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"21\" y=\"48\" width=\"139\" height=\"46\" rx=\"2\" fill=\"#d3e3e8\"/><rect x=\"21\" y=\"44\" width=\"139\" height=\"7\" rx=\"1\" fill=\"#9abcc7\"/><path d=\"M65 51V94M112 51V94M25 70H61\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"76\" y=\"59\" width=\"26\" height=\"28\" rx=\"2\" fill=\"#bdd4dc\"/><path d=\"M34 58H47M124 58H142M85 28V44M85 28Q85 18 100 22V30\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"24\" y=\"14\" width=\"37\" height=\"24\" rx=\"3\" fill=\"#e1edef\"/><rect x=\"122\" y=\"14\" width=\"38\" height=\"24\" rx=\"3\" fill=\"#e1edef\"/></g></svg>","kitchenSmall":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"36\" y=\"46\" width=\"110\" height=\"47\" rx=\"2\" fill=\"#d3e3e8\"/><rect x=\"32\" y=\"42\" width=\"118\" height=\"8\" rx=\"2\" fill=\"#9abcc7\"/><path d=\"M74 51V93M111 51V93M45 61H58M120 61H135\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"39\" y=\"15\" width=\"39\" height=\"22\" rx=\"3\" fill=\"#e2edef\"/><rect x=\"104\" y=\"15\" width=\"39\" height=\"22\" rx=\"3\" fill=\"#e2edef\"/><path d=\"M88 30V42Q88 22 101 24V31\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","kitchenLarge":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"17\" y=\"48\" width=\"145\" height=\"43\" rx=\"2\" fill=\"#d3e3e8\"/><rect x=\"17\" y=\"43\" width=\"145\" height=\"8\" rx=\"2\" fill=\"#9abcc7\"/><path d=\"M52 51V91M91 51V91M128 51V91\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"35\" y=\"15\" width=\"111\" height=\"20\" rx=\"2\" fill=\"#e2edef\"/><path d=\"M73 16V34M109 16V34\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"52\" y=\"74\" width=\"77\" height=\"23\" rx=\"3\" fill=\"#a9c5ce\"/></g></svg>","shower":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"36\" y=\"15\" width=\"83\" height=\"78\" rx=\"2\" fill=\"#e5f1f3\"/><path d=\"M78 16V93M42 95H126M112 20H132V47M122 27 133 35M68 51V61\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M128 45H145\" fill=\"none\"/><path d=\"M137 50V54M144 50V55M130 50V54\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","bath":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M30 59H153L143 86Q139 93 127 93H57Q44 93 39 82Z\" fill=\"#d8e7ec\"/><path d=\"M25 59H157M50 94V99M132 94V99M48 58V33Q48 22 62 25V33\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","mirror":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"47\" y=\"10\" width=\"87\" height=\"60\" rx=\"5\" fill=\"#d3e7ee\"/><path d=\"M59 22 81 14M65 38 111 13\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"39\" y=\"80\" width=\"107\" height=\"16\" rx=\"4\" fill=\"#dce9eb\"/><path d=\"M91 79V64Q91 58 102 60V67\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","tiles":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"28\" y=\"16\" width=\"124\" height=\"78\" rx=\"2\" fill=\"#e0ecee\"/><path d=\"M69 16V94M110 16V94M28 42H152M28 68H152\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","mattressSingle":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><ellipse cx=\"91\" cy=\"99\" rx=\"70\" ry=\"4\" fill=\"#e8eeee\"/><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M43 42 109 19 143 68 77 91Z\" fill=\"#e5eff2\"/><path d=\"M43 42V55L77 103V91M77 91 143 68V81L77 103\" fill=\"#c6dce4\"/><path d=\"M58 46 111 28M67 61 122 42M77 76 133 57\" fill=\"none\" stroke=\"#a7c1cd\" stroke-width=\"1.4\"/></g></svg>","mattressDouble":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><ellipse cx=\"91\" cy=\"99\" rx=\"70\" ry=\"4\" fill=\"#e8eeee\"/><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 39 110 13 159 67 71 94Z\" fill=\"#e5eff2\"/><path d=\"M22 39V51L71 106V94M71 94 159 67V79L71 106\" fill=\"#c6dce4\"/><path d=\"M66 26 115 81M35 46 123 20M49 62 137 36M62 78 151 52\" fill=\"none\" stroke=\"#a7c1cd\" stroke-width=\"1.3\"/></g></svg>","mattressMixed":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"26\" y=\"30\" width=\"51\" height=\"61\" rx=\"5\" fill=\"#e1edef\"/><rect x=\"90\" y=\"14\" width=\"63\" height=\"77\" rx=\"5\" fill=\"#c4dce3\"/><path d=\"M32 49H71M32 68H71M99 34H144M99 57H144M99 78H144\" fill=\"none\" stroke=\"#8caab5\" stroke-width=\"1.5\"/></g></svg>","winterInside":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M27 44 74 16 150 39V94H27Z\" fill=\"#edf4f5\"/><path d=\"M27 44 108 48 150 39M74 16 108 48V94M66 46V94M128 44V94M27 70H150\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","winterOutside":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M27 44 74 16 150 39V94H27Z\" fill=\"#edf4f5\"/><path d=\"M27 44 108 48 150 39M74 16 108 48V94M66 46V94M128 44V94M27 70H150\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M158 18V34M151 26H166\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","winterRoof":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M27 44 74 16 150 39V94H27Z\" fill=\"#edf4f5\"/><path d=\"M27 44 108 48 150 39M74 16 108 48V94M66 46V94M128 44V94M27 70H150\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M27 44 74 16 150 39 108 48Z\" fill=\"#9cbfc9\" opacity=\".7\"/></g></svg>","winterFrame":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M27 44 74 16 150 39V94H27Z\" fill=\"#edf4f5\"/><path d=\"M27 44 108 48 150 39M74 16 108 48V94M66 46V94M128 44V94M27 70H150\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M27 44V94M66 46V94M108 48V94M128 44V94\" fill=\"none\" stroke=\"#2e737b\" stroke-width=\"4\"/></g></svg>","winterBlind":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M27 44 74 16 150 39V94H27Z\" fill=\"#edf4f5\"/><path d=\"M27 44 108 48 150 39M74 16 108 48V94M66 46V94M128 44V94M27 70H150\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M32 53H102M32 60H102M32 67H102M32 74H102\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","reception":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"28\" y=\"48\" width=\"125\" height=\"45\" rx=\"3\" fill=\"#b4cfd7\"/><rect x=\"23\" y=\"43\" width=\"135\" height=\"9\" rx=\"2\" fill=\"#8eafb9\"/><path d=\"M47 61H132M46 71H132\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"107\" y=\"21\" width=\"35\" height=\"22\" rx=\"2\" fill=\"#dae9ed\"/><path d=\"M121 43V35\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","treatment":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M30 57 67 42 150 54 112 69Z\" fill=\"#bfd7df\"/><path d=\"M30 57V68L111 80 150 64V54M111 69V80\" fill=\"#e4eff1\"/><path d=\"M45 70V95M134 69V95\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"40\" y=\"49\" width=\"25\" height=\"8\" rx=\"3\" fill=\"#e9f2f3\"/></g></svg>","shop":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"29\" y=\"31\" width=\"123\" height=\"64\" rx=\"2\" fill=\"#e6eff1\"/><path d=\"M27 31 36 14H145L154 31Z\" fill=\"#b6d0d8\"/><path d=\"M51 14 48 31M73 14 72 31M96 14V31M120 14 122 31M82 39V95\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"39\" y=\"42\" width=\"32\" height=\"35\" rx=\"2\" fill=\"#c3dde5\"/><rect x=\"97\" y=\"43\" width=\"40\" height=\"37\" rx=\"2\" fill=\"#c3dde5\"/><path d=\"M106 62H108\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","shopwindow":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"27\" y=\"16\" width=\"127\" height=\"79\" rx=\"2\" fill=\"#b7d0d9\"/><rect x=\"34\" y=\"23\" width=\"113\" height=\"65\" rx=\"1\" fill=\"#e6f0f3\"/><path d=\"M91 23V88M42 76H140M46 42 67 29\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","storage":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 12V96M151 12V96M28 47H151M28 88H151\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"38\" y=\"21\" width=\"36\" height=\"24\" rx=\"1\" fill=\"#c0d8df\"/><rect x=\"88\" y=\"17\" width=\"46\" height=\"28\" rx=\"1\" fill=\"#d9e7eb\"/><rect x=\"41\" y=\"61\" width=\"43\" height=\"25\" rx=\"1\" fill=\"#d9e7eb\"/><rect x=\"100\" y=\"58\" width=\"35\" height=\"28\" rx=\"1\" fill=\"#c0d8df\"/><path d=\"M55 22V31M108 18V29M60 62V72M116 59V69\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","terraceStone":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 36H132L158 91H12Z\" fill=\"#dce9eb\"/><path d=\"M51 36 42 91M80 36V91M108 36 121 91M20 62H145\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M134 22V36M141 18V36M148 25V36\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","terraceTile":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 36H132L158 91H12Z\" fill=\"#dce9eb\"/><path d=\"M51 36 42 91M80 36V91M108 36 121 91M20 62H145\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M134 22V36M141 18V36M148 25V36\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","terraceWood":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 36H132L158 91H12Z\" fill=\"#dce9eb\"/><path d=\"M32 40 20 88M53 38 45 90M75 38V90M97 38 106 90M119 38 138 90\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M134 22V36M141 18V36M148 25V36\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","terraceMixed":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 36H132L158 91H12Z\" fill=\"#dce9eb\"/><path d=\"M51 36 42 91M80 36V91M108 36 121 91M20 62H145\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M134 22V36M141 18V36M148 25V36\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","balconyStone":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 36H132L158 91H12Z\" fill=\"#dce9eb\"/><path d=\"M51 36 42 91M80 36V91M108 36 121 91M20 62H145\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M18 49 155 49M20 49V88M47 49V89M74 49V89M101 49V89M128 49V89M154 49V88\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","balconyTile":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 36H132L158 91H12Z\" fill=\"#dce9eb\"/><path d=\"M51 36 42 91M80 36V91M108 36 121 91M20 62H145\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M18 49 155 49M20 49V88M47 49V89M74 49V89M101 49V89M128 49V89M154 49V88\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","balconyWood":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 36H132L158 91H12Z\" fill=\"#dce9eb\"/><path d=\"M32 40 20 88M53 38 45 90M75 38V90M97 38 106 90M119 38 138 90\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M18 49 155 49M20 49V88M47 49V89M74 49V89M101 49V89M128 49V89M154 49V88\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","balconyMixed":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M28 36H132L158 91H12Z\" fill=\"#dce9eb\"/><path d=\"M51 36 42 91M80 36V91M108 36 121 91M20 62H145\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M18 49 155 49M20 49V88M47 49V89M74 49V89M101 49V89M128 49V89M154 49V88\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","path":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M69 15H111L159 97H20Z\" fill=\"#d8e8eb\"/><path d=\"M84 15 72 97M100 15 113 97M61 32H120M49 54H132M36 77H146\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M24 22V43M17 31H31M148 17V38M141 28H155\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","wall":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"28\" y=\"17\" width=\"124\" height=\"78\" rx=\"2\" fill=\"#e0ecee\"/><path d=\"M28 42H152M28 68H152M69 17V42M111 17V42M48 42V68M89 42V68M130 42V68M69 68V95M111 68V95\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","rug":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M30 29H135L154 87H49Z\" fill=\"#bdd5dd\"/><path d=\"M41 38H128L141 78H55Z\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><path d=\"M29 29 22 25M35 29 28 24M42 29 35 24M49 88 48 94M58 88 57 94M69 88 68 94M80 88 79 94M91 88 90 94M102 88 101 94M113 88 112 94M124 88 123 94M135 88 134 94M146 88 145 94\" fill=\"none\" stroke=\"#8daab6\" stroke-width=\"1.5\"/></g></svg>","carpet":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M30 42H140L161 96H13Z\" fill=\"#b7cfd7\"/><path d=\"M30 42V14M140 42V14M30 42H140M51 53H133M57 67H143M65 83H151\" fill=\"none\" stroke=\"#6f909f\" stroke-width=\"1.5\"/></g></svg>","rugs":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"28\" y=\"16\" width=\"94\" height=\"63\" rx=\"2\" fill=\"#d5e5e9\"/><rect x=\"49\" y=\"31\" width=\"103\" height=\"64\" rx=\"2\" fill=\"#b1cdd6\"/><path d=\"M58 40H142V85H58Z\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","cabinet":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"41\" y=\"15\" width=\"99\" height=\"77\" rx=\"3\" fill=\"#c5dce2\"/><path d=\"M89 16V91M47 94V99M133 94V99M80 48V61M100 48V61\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","table":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M23 43 88 21 144 43 79 65Z\" fill=\"#b6d0d9\"/><path d=\"M27 45V90M137 46V90M79 66V98\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/><rect x=\"139\" y=\"58\" width=\"23\" height=\"10\" rx=\"2\" fill=\"#d2e4e9\"/><path d=\"M142 69V97M159 69V97M161 58V33H141V58\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","bedframe":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><path d=\"M27 47 101 25 153 64 79 88Z\" fill=\"#e5eff1\"/><path d=\"M27 47V25L53 17V40M27 47V69L79 100 153 78V64M79 88V100\" fill=\"#bcd4dd\"/><path d=\"M39 48 87 82M57 42 105 76M76 37 124 70M95 31 143 64M30 70V93M148 79V95\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","other":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 110\" aria-hidden=\"true\" focusable=\"false\"><g stroke=\"#526b76\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"90\" cy=\"99\" rx=\"72\" ry=\"4\" fill=\"#e8eeee\" stroke=\"none\"/><rect x=\"25\" y=\"46\" width=\"46\" height=\"46\" rx=\"5\" fill=\"#cedfe5\"/><rect x=\"83\" y=\"15\" width=\"64\" height=\"77\" rx=\"8\" fill=\"#e2edf0\"/><path d=\"M38 60H58M38 70H58M103 36H128M103 48H128M103 60H120\" fill=\"none\" stroke=\"#526b76\" stroke-width=\"2\"/></g></svg>","vehicle:kleinwagen":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 145\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"paint-kleinwagen\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#657780\"/><stop offset=\".52\" stop-color=\"#40535e\"/><stop offset=\"1\" stop-color=\"#2a3a44\"/></linearGradient><linearGradient id=\"glass-kleinwagen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dce9ed\"/><stop offset=\"1\" stop-color=\"#8faeb9\"/></linearGradient></defs><ellipse cx=\"178\" cy=\"132\" rx=\"156\" ry=\"5\" fill=\"#dbe3e6\" opacity=\".65\"/><path d=\"M42 98 43 55Q44 44 56 40L79 29Q85 26 101 26H175Q198 27 218 49L241 69 272 73Q290 76 301 90L306 99V109H288Q284 84 261 84T234 109H111Q107 84 84 84T57 109H47Q41 108 42 98Z\" fill=\"url(#paint-kleinwagen)\" stroke=\"#273943\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M57 65 62 46 84 33H136V66ZM143 33H174Q195 34 208 52L224 66H143Z\" fill=\"url(#glass-kleinwagen)\" stroke=\"#344852\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M47 48 79 30Q87 27 101 27H175Q198 28 217 50L240 70\" fill=\"none\" stroke=\"#a3b3ba\" stroke-width=\"1.3\" opacity=\".8\"/><path d=\"M140 66V100M61 67 64 91\" fill=\"none\" stroke=\"#233640\" stroke-width=\"1.3\"/><path d=\"M111 73H124M161 73H175\" fill=\"none\" stroke=\"#a9b8bf\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M115 103H242\" stroke=\"#8598a2\" stroke-width=\"1\" opacity=\".6\"/><path d=\"M44 79H51V91H43\" fill=\"#ac5557\"/><path d=\"M291 85 300 91 303 97H290Z\" fill=\"#edf2e9\"/><circle cx=\"84\" cy=\"109\" r=\"20\" fill=\"#1d2930\"/><circle cx=\"84\" cy=\"109\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"84\" cy=\"109\" r=\"8\" fill=\"#485c67\"/><circle cx=\"84\" cy=\"109\" r=\"3\" fill=\"#d8e1e5\"/><circle cx=\"261\" cy=\"109\" r=\"20\" fill=\"#1d2930\"/><circle cx=\"261\" cy=\"109\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"261\" cy=\"109\" r=\"8\" fill=\"#485c67\"/><circle cx=\"261\" cy=\"109\" r=\"3\" fill=\"#d8e1e5\"/></svg>","vehicle:mittelklasse":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 145\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"paint-mittelklasse\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#657780\"/><stop offset=\".52\" stop-color=\"#40535e\"/><stop offset=\"1\" stop-color=\"#2a3a44\"/></linearGradient><linearGradient id=\"glass-mittelklasse\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dce9ed\"/><stop offset=\"1\" stop-color=\"#8faeb9\"/></linearGradient></defs><ellipse cx=\"178\" cy=\"132\" rx=\"156\" ry=\"5\" fill=\"#dbe3e6\" opacity=\".65\"/><path d=\"M21 95 25 57Q27 47 40 44L76 35H183Q204 36 217 49L241 69 296 75Q319 78 334 96L337 109H305Q301 85 279 85T253 111H105Q101 85 79 85T53 111H27Q20 108 21 95Z\" fill=\"url(#paint-mittelklasse)\" stroke=\"#273943\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M36 59 39 49 76 42H110V66H35ZM117 42H153V66H117ZM160 42H180Q197 43 210 54L222 66H160Z\" fill=\"url(#glass-mittelklasse)\" stroke=\"#344852\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M31 48 76 36H183Q203 37 216 50L240 70\" fill=\"none\" stroke=\"#a3b3ba\" stroke-width=\"1.3\" opacity=\".8\"/><path d=\"M113 69V100M228 73 231 101\" fill=\"none\" stroke=\"#233640\" stroke-width=\"1.3\"/><path d=\"M125 75H140M192 75H206\" fill=\"none\" stroke=\"#a9b8bf\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M115 103H242\" stroke=\"#8598a2\" stroke-width=\"1\" opacity=\".6\"/><path d=\"M29 81H37V92H27\" fill=\"#ac5557\"/><path d=\"M309 85 323 90 327 96H309Z\" fill=\"#edf2e9\"/><circle cx=\"79\" cy=\"109\" r=\"20\" fill=\"#1d2930\"/><circle cx=\"79\" cy=\"109\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"79\" cy=\"109\" r=\"8\" fill=\"#485c67\"/><circle cx=\"79\" cy=\"109\" r=\"3\" fill=\"#d8e1e5\"/><circle cx=\"279\" cy=\"109\" r=\"20\" fill=\"#1d2930\"/><circle cx=\"279\" cy=\"109\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"279\" cy=\"109\" r=\"8\" fill=\"#485c67\"/><circle cx=\"279\" cy=\"109\" r=\"3\" fill=\"#d8e1e5\"/></svg>","vehicle:suv":"<svg class=\"object-shape\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 360 145\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"paint-suv\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#657780\"/><stop offset=\".52\" stop-color=\"#40535e\"/><stop offset=\"1\" stop-color=\"#2a3a44\"/></linearGradient><linearGradient id=\"glass-suv\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#dce9ed\"/><stop offset=\"1\" stop-color=\"#8faeb9\"/></linearGradient></defs><ellipse cx=\"178\" cy=\"132\" rx=\"156\" ry=\"5\" fill=\"#dbe3e6\" opacity=\".65\"/><path d=\"M22 94 26 42Q29 31 45 26L72 16H209Q227 18 237 38L260 65 301 72Q323 77 334 92L337 109H306Q302 80 279 80T251 109H112Q108 80 85 80T57 109H29Q21 108 22 94Z\" fill=\"url(#paint-suv)\" stroke=\"#273943\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M38 58 43 35 78 24H122V63H38ZM129 24H169V63H129ZM176 24H208Q219 26 227 41L243 63H176Z\" fill=\"url(#glass-suv)\" stroke=\"#344852\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M39 29 72 17H209Q227 19 237 39L259 66\" fill=\"none\" stroke=\"#a3b3ba\" stroke-width=\"1.3\" opacity=\".8\"/><path d=\"M125 67V99M248 68 251 99\" fill=\"none\" stroke=\"#233640\" stroke-width=\"1.3\"/><path d=\"M131 72H146M198 72H213\" fill=\"none\" stroke=\"#a9b8bf\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M115 103H242\" stroke=\"#8598a2\" stroke-width=\"1\" opacity=\".6\"/><path d=\"M29 81H37V92H27\" fill=\"#ac5557\"/><path d=\"M309 85 323 90 327 96H309Z\" fill=\"#edf2e9\"/><circle cx=\"85\" cy=\"107\" r=\"22\" fill=\"#1d2930\"/><circle cx=\"85\" cy=\"107\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"85\" cy=\"107\" r=\"8\" fill=\"#485c67\"/><circle cx=\"85\" cy=\"107\" r=\"3\" fill=\"#d8e1e5\"/><circle cx=\"279\" cy=\"107\" r=\"22\" fill=\"#1d2930\"/><circle cx=\"279\" cy=\"107\" r=\"13\" fill=\"#8b9da6\" stroke=\"#c7d3d9\" stroke-width=\"1\"/><circle cx=\"279\" cy=\"107\" r=\"8\" fill=\"#485c67\"/><circle cx=\"279\" cy=\"107\" r=\"3\" fill=\"#d8e1e5\"/></svg>"};
const illustratedQuestions={"wohnungsreinigung":{"question":"rooms","icons":["apartmentSmall","apartmentMedium","apartmentLarge","house"],"why":"Ungefähre Objektgrösse als schematische Raumform; keine genaue Grundrisszusage."},"endreinigung-abnahmegarantie":{"question":"rooms","icons":["apartmentSmall","apartmentMedium","apartmentLarge","house"],"why":"Wohnungs- gegenüber mehrgeschossiger Hausform ohne Zusatzleistung vorzuwählen."},"polsterreinigung":{"question":"object","icons":["sofa","sofaL","sofaU","armchair","headboard"],"why":"Gerade/L/U, Sessel/Stuhl und alleinstehendes Bettkopfteil unterscheiden; keine Matratze einschliessen."},"auto":{"question":"vehicle","icons":["vehicle:kleinwagen","vehicle:mittelklasse","vehicle:suv"],"why":"Drei ausdrücklich gewünschte Fahrzeugklassen, keine Preiszuordnung."},"fensterreinigung":{"question":"scope","icons":["windowInside","windowOutside","windowFrame","blinds"],"why":"Glas innen/aussen, Rahmen und Storen sichtbar unterscheiden."},"bueroreinigung":{"question":"scope","icons":["office","floor","toilet","kitchenSmall","stairs"],"why":"Arbeitsplätze, Böden, Sanitär, Teeküche und Treppenhaus als auswählbare Bereiche."},"grundreinigung":{"question":"scope","icons":["house","kitchen","bath","floor","office"],"why":"Betroffene Bereiche veranschaulichen statt Verfahren oder Ergebnis zu versprechen."},"matratzenreinigung":{"question":"size","icons":["mattressSingle","mattressDouble","mattressDouble","mattressMixed"],"why":"Breitenbereiche und verschiedene Matratzen anschaulich, genaue Grössen stehen weiter im Text."},"fruehlingsreinigung":{"question":"rooms","icons":["apartmentSmall","apartmentMedium","apartmentLarge","house"],"why":"Objektgrösse schematisch; Umfang bleibt separat frei wählbar."},"wintergartenreinigung":{"question":"scope","icons":["winterInside","winterOutside","winterRoof","winterFrame","winterBlind"],"why":"Die angefragten Teile des Wintergartens unterscheiden; keine Dachbegehung zusagen."},"autopolsterreinigung":{"question":"vehicle","icons":["vehicle:kleinwagen","vehicle:mittelklasse","vehicle:suv"],"why":"Gleicher dreiteiliger Fahrzeugbaustein wie Auto; Sitzmaterial und Umfang unverändert."},"praxisreinigung":{"question":"scope","icons":["reception","treatment","floor","toilet","kitchenSmall"],"why":"Raumarten verständlich zeigen, kein medizinisches Ergebnis oder ausgeführter Auftrag behauptet."},"ladenreinigung":{"question":"scope","icons":["shop","floor","shopwindow","storage","toilet"],"why":"Verkaufsfläche, Boden, Schaufenster, Lager, Personalbereich erkennen."},"kalkentfernung":{"question":"scope","icons":["shower","faucet","tiles","toilet","other"],"why":"Betroffene Gegenstände zeigen; Behandlungseignung bleibt persönlich zu prüfen."},"terrassenreinigung":{"question":"material","icons":["terraceStone","terraceTile","terraceWood","terraceMixed"],"why":"Flächenbelag schematisch; keine Methode voreinstellen."},"balkonreinigung":{"question":"material","icons":["balconyStone","balconyTile","balconyWood","balconyMixed"],"why":"Balkonform mit Geländer und unterschiedliche Belagsmuster, keine Materialgarantie."},"hochdruckreinigung":{"question":"object","icons":["terraceStone","path","wall"],"why":"Terrasse/Balkon, Weg und Mauer als unterschiedliche Objekte; Eignung bleibt offen."},"teppichreinigung":{"question":"object","icons":["rug","carpet","rugs"],"why":"Loser Teppich, fest verlegter Teppichboden und mehrere Teppiche unterscheiden."},"kuechenreinigung":{"question":"size","icons":["kitchenSmall","kitchen","kitchenLarge"],"why":"Küchenzeile, normale und grössere Küche veranschaulichen ohne Ausstattung zu unterstellen."},"badreinigung":{"question":"scope","icons":["shower","toilet","faucet","tiles","mirror"],"why":"Die einzelnen gewünschten Sanitärbereiche zeigen; keine Sanierung enthalten."},"moebelreinigung":{"question":"object","icons":["cabinet","table","bedframe","sofa","other"],"why":"Möbeltypen einschliesslich Bettgestell gegenüber Polster und Matratze unterscheiden."},"other":{"question":"scope","icons":["house","sofa","vehicle:suv","windowInside","office","kitchen","terraceStone","other"],"why":"Familien verwandter Leistungen sichtbar bündeln, keine falsche Hauptleistung vorwählen."}};
function objectOption(option,key){const hints={"sofa":"z. B. 2- oder 3-Sitzer","sofaL":"Eine Ecke / eine lange Seite","sofaU":"Zwei lange Seiten","armchair":"Einzelsessel oder gepolsterter Stuhl","headboard":"Gepolstertes Kopfteil oder Bettseiten"};return '<strong class="object-title">'+esc(option)+'</strong>'+objectIllustrations[key]+ (hints[key]?'<span class="object-example">'+esc(hints[key])+'</span>':'');}
function questionMarkup(q){const value=(model.answers[model.service]||{})[q.id],vehicle=q.id==='vehicle'&&['auto','autopolsterreinigung'].includes(model.service),mapping=illustratedQuestions[model.service],illustrated=!vehicle&&mapping?.question===q.id;return `<fieldset id="question-${q.id}"><legend tabindex="-1">${esc(q.label)}</legend><p class="hint">${esc(q.multi?(q.hint||'').replace(/^Mehrfachwahl[.;]?\s*/,''):q.hint||'')}${q.multi?' Mehrfachauswahl; danach «Weiter».':''}</p><div class="options${vehicle?' vehicle-options':illustrated?' object-options':''}">${q.options.map((o,index)=>{const imageKey=illustrated?mapping.icons[index]:null;return `<button type="button" class="option${vehicle&&index<3?' vehicle-option':imageKey?' object-option':''}" data-question="${q.id}" data-value="${esc(o)}" ${vehicle||imageKey?`aria-label="${esc(o)}"`:''} aria-pressed="${Array.isArray(value)?value.includes(o):value===o}">${vehicle?vehicleOption(o,index):imageKey?objectOption(o,imageKey):esc(o)}</button>`;}).join('')}</div></fieldset>`;}
function render(focus=true){cancelAdvance();if(lock())return;overviewPart.append(sendSlot);const headerHeight=document.querySelector('.header')?.getBoundingClientRect().height||72;form.style.setProperty('--qw-header',Math.max(0,Math.ceil(headerHeight)+16-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0))+'px');legacyChoice.hidden=true;const s=service(),last=s?s.groups.length+2:0,contactStage=s?s.groups.length+1:-1;
const singlePageInquiry = ['polsterreinigung', 'endreinigung-abnahmegarantie'].includes(s?.id) && stage > 0;
document.body.classList.toggle('direct-service-inquiry', singlePageInquiry);
if (singlePageInquiry) customScope.after(serviceEntryDetail, orientationNote);
else priceBlock.querySelector('.sq-option-body').prepend(orientationNote);
sofaOptionalSummary.textContent = 'Zusätze ergänzen · freiwillig';
if (singlePageInquiry) stage = last;
sofaOptional.open = !singlePageInquiry;
sofaOptionalSummary.hidden = !singlePageInquiry;
sofaOptional.hidden = s?.id === 'endreinigung-abnahmegarantie';
sofaOptional.style.display = singlePageInquiry ? '' : 'contents';
vehicleLocation.hidden = s?.id !== 'autopolsterreinigung';
sofaServiceInfo.hidden = !singlePageInquiry;
sofaServiceLink.hidden = s?.id !== 'polsterreinigung';
sofaCustomerVoice.hidden = s?.id !== 'polsterreinigung';
endServiceLink.hidden = s?.id !== 'endreinigung-abnahmegarantie';
customerPlaceInput.placeholder = s?.id === 'polsterreinigung' ? 'PLZ und Ort' : originalPlacePlaceholder;
for (const contact of directContactLinks) contact.hidden = !s || (s.id==='auto'&&contact.parentElement===packagePart) || (singlePageInquiry && contact.parentElement === overviewPart);
const priceCopy = stage > 0 ? priceEntryCopy[s?.id] : undefined;
serviceEntryDetail.textContent = priceCopy?.detail || '';
serviceEntryDetail.hidden = !singlePageInquiry || !priceCopy?.detail;
offerTitle.textContent = priceCopy?.title || '';
offerTitle.hidden = !priceCopy || (stage === last && !singlePageInquiry);
const hasPackages = Boolean(s && window.DGSFixedPrice.options(s.id).length);
guideBenefit.textContent = stage === 0 ? 'Was kostet Ihre Reinigung? Standardpaket wählen, Einsatzort eingeben und den Gesamtpreis inklusive berechneter Anfahrt ansehen. Passt der Preis, senden Sie die Offerte zur Bestätigung.' : priceCopy?.brief || priceCopy?.intro || (hasPackages ? 'Wählen Sie ein Paket oder geben Sie die Grösse ein. Ihr Preis erscheint direkt darunter.' : 'Beschreiben Sie kurz, was und wie viel wir reinigen sollen. Ungefähre Angaben genügen.');
priceSummary.textContent = s?.id==='auto' ? 'Zustand und Extras' : priceCopy?.summary || 'Reinigungsumfang angeben';
priceContinue.textContent = 'Weiter zu den Kontaktdaten';
guideBenefit.hidden=!!s&&stage===last&&stage>0&&!singlePageInquiry;panel.hidden=!s||stage===0||(stage!==contactStage&&stage!==last);packagePart.hidden=!s||stage===0||stage!==contactStage;overviewPart.hidden=!s||stage===0||stage!==last;sendSlot.hidden=stage!==last||stage===0;let body='';
const regionField = form.elements.namedItem('DGS_Anfrageregion');
const regionName = regionField?.value;
regionalIntro.hidden = stage !== 0 || !regionName;
regionalIntro.textContent = regionName ? 'Ihre Offerte für die Region ' + regionName + '. Wählen Sie die gewünschte Reinigung.' : '';
if(stage===0){body='<h2 id="stage-heading" tabindex="-1">Was soll wieder sauber werden?</h2>'+searchMarkup();}
else if(stage<=s.groups.length){const g=s.groups[stage-1];body='<p class="service-label">'+esc(s.label)+'</p><h2 id="stage-heading" tabindex="-1">'+esc(g.title)+'</h2><p class="note">'+esc(s.note)+'</p>'+g.questions.filter(q=>M.questionVisible(s,q,model.answers[s.id]||{})).map(questionMarkup).join('');}
else if(stage===last){body='';}
if(stage===last){try{window.DGSMeasurement?.step('quote','contact',new URLSearchParams(location.search).get('dgs_test')==='1');}catch{}}app.hidden=!!s&&stage>0&&(stage===contactStage||stage===last);app.innerHTML=body+'<p id="auto-status" class="hint" role="status" aria-live="polite"></p><p class="error" id="error" role="alert"></p>'+(stage&&stage!==contactStage?'<nav class="nav" aria-label="Formularschritte">'+(stage<=s.groups.length?'<button type="button" class="secondary" id="direct-contact">Details später klären · direkt zum Kontakt</button>':'')+'<button type="button" class="secondary" id="back">Zurück</button>'+(stage<last?'<button type="button" class="primary" id="next">Weiter</button>':'')+'</nav>':'');
syncFields();syncAutoPackages();syncPriceScope();
form.dispatchEvent(new Event('input',{bubbles:true}));
const priceCard=document.getElementById('fixed-selection-summary');
const zone=document.getElementById('fixed-zone')?.closest('.field');
const placeField=customerPlaceInput.closest('.field');
const showPlaceWithTravel=hasPackages&&!['auto','autopolsterreinigung'].includes(s?.id);
if(stage===contactStage&&!singlePageInquiry&&!priceBlock.hidden){
 if(zone){contactNav.before(zone);zone.hidden=!hasPackages;}
 contactNav.before(priceCard);
 if(showPlaceWithTravel&&zone)zone.before(placeField);
}else{
 const contactHeading=overviewPart.querySelector('h3');
 if(zone){contactHeading.before(zone);zone.hidden=!hasPackages;}
 contactHeading.before(priceCard);
 if(showPlaceWithTravel&&zone)zone.before(placeField);
 else contactHeading.after(placeField);
}
overviewBack.hidden=singlePageInquiry;if(singlePageInquiry){packagePart.hidden=false;overviewPart.hidden=false;contactNav.hidden=true;}if(stage===0)updateServiceResults();if(s&&stage>0&&stage===last){overviewPart.append(sendSlot);send.disabled=false;}
if(focus){const heading=singlePageInquiry?packagePart:stage===last?overviewPart:stage===contactStage?packagePart:document.getElementById('stage-heading');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});}}
}
function tile(s){return `<button type="button" class="tile" data-service="${s.id}" aria-pressed="${model.service===s.id}"><strong>${esc(s.label)}</strong><small>${s.id==='auto'||s.id==='autopolsterreinigung'?'Stationär im Silberturm St. Gallen':s.id==='bueroreinigung'?'Auch Treppenhaus und Unterhaltsreinigung':s.id==='other'?'Kombireinigung und weitere Wünsche':'Vor Ort nach Vereinbarung'}</small></button>`;}
function validate(){const s=service();if(!s)return 'Bitte eine Reinigung wählen.';if(stage>=1&&stage<=s.groups.length){for(const q of s.groups[stage-1].questions){if(!M.questionVisible(s,q,model.answers[s.id]||{}))continue;const value=(model.answers[s.id]||{})[q.id];if(!value||Array.isArray(value)&&!value.length)return 'Bitte wählen Sie eine Antwort – «Ich bin unsicher» genügt.';}}return '';}
app.addEventListener('click',e=>{cancelAdvance();if(lock())return;const button=e.target.closest('button');if(!button)return;if(button.id==='clear-search'){serviceSearch='';document.getElementById('service-search').value='';updateServiceResults();document.getElementById('service-search').focus();}else if(button.dataset.service){chooseService(button.dataset.service, requestedServiceLabel(button.dataset.service, serviceSearch));directContact=true;stage=service().groups.length+1;render();}else if(button.dataset.question){const q=service().groups.flatMap(g=>g.questions).find(q=>q.id===button.dataset.question);M.selectAnswer(model,model.service,q.id,button.dataset.value,q.multi);syncFields();const field=button.closest('fieldset');for(const option of field.querySelectorAll('button')){const value=model.answers[model.service][q.id];option.setAttribute('aria-pressed',String(Array.isArray(value)?value.includes(option.dataset.value):value===option.dataset.value));}document.getElementById('error').textContent='';if(!q.multi)planAdvance(q.id);}else if(button.id==='direct-contact'){directContact=true;stage=service().groups.length+1;render();}else if(button.id==='back'){stage--;render();}else if(button.id==='next'){const error=validate();if(error){document.getElementById('error').textContent=error;}else{stage++;render();}}});
app.addEventListener('input',e=>{cancelAdvance();if(e.target.id==='service-search'){serviceSearch=e.target.value;updateServiceResults();}});
contactNav.addEventListener('click',e=>{cancelAdvance();if(lock())return;const b=e.target.closest('button');if(b?.id==='wizard-contact-back'){stage=directContact?0:stage-1;render();}else if(b?.id==='wizard-review'&&priceScopeReady()){stage++;render();}});
document.getElementById('change-service').addEventListener('click',()=>{cancelAdvance();if(!lock()){stage=0;render();}});
form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();cancelAdvance();}});
form.addEventListener('submit',e=>{cancelAdvance();const s=service();if(!s||stage!==s.groups.length+2||lock()){e.preventDefault();return;}if(missingMetricSize()||!scopeInput.disabled&&!scopeInput.value.trim()){e.preventDefault();stage=s.groups.length+1;render();priceScopeReady();return;}for(let page=1;!directContact&&page<=s.groups.length;page++){const old=stage;stage=page;const error=validate();stage=old;if(error){e.preventDefault();stage=page;render();return;}}syncFields();});
form.addEventListener('dgs:submission-ui',e=>{cancelAdvance();const locked=['sending','success'].includes(e.detail.state);for(const b of form.querySelectorAll('button:not([type=submit])'))b.disabled=locked;});
// Cancel pending navigation on fresh interaction or leaving the page. Never schedule from focus, input, render or arrow keys.
app.addEventListener('pointerdown',cancelAdvance);
app.addEventListener('touchmove',cancelAdvance,{passive:true});
app.addEventListener('wheel',cancelAdvance,{passive:true});
document.addEventListener('keydown',e=>{if(['Tab','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))cancelAdvance();});
window.addEventListener('blur',cancelAdvance);
window.addEventListener('pagehide',cancelAdvance);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAdvance();});
app.addEventListener('keydown',e=>{if(e.target.id==='service-search'&&e.key==='Enter'){e.preventDefault();cancelAdvance();}});
// Existing inquiry-tracking.js remains the sole sender. No fetch or submit trigger here.
const initial=document.getElementById('service').value;
if(initial&&M.services.some(s=>s.id===initial)){
 const params = new URLSearchParams(location.search);
 const detail = params.get('bereich');
 const officeDetails = ['treppenhausreinigung', 'unterhaltsreinigung'];
 const officeDetail = officeDetails.includes(detail) ? detail : '';
 chooseService(initial, requestedServiceLabel(initial, officeDetail));
 directContact=true;
 stage=service().groups.length+1;
}
render(false);
})();

