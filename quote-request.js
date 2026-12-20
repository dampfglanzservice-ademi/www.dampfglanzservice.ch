(function(){
 'use strict';
 const regionNames={"reinigungsfirma-st-gallen":"St. Gallen","reinigungsfirma-thurgau":"Thurgau","reinigungsfirma-zuerich":"Zürich","reinigungsfirma-goldach":"Goldach","reinigungsfirma-rorschacherberg":"Rorschacherberg","reinigungsfirma-arbon":"Arbon","reinigungsfirma-steinach":"Steinach","reinigungsfirma-horn":"Horn","reinigungsfirma-thal":"Thal","reinigungsfirma-staad":"Staad","reinigungsfirma-rheineck":"Rheineck","reinigungsfirma-st-margrethen":"St. Margrethen","reinigung-appenzell-ausserrhoden":"Appenzell Ausserrhoden","reinigung-appenzell-innerrhoden":"Appenzell Innerrhoden","reinigung-rheintal":"Rheintal","reinigung-toggenburg":"Toggenburg","reinigung-werdenberg-sarganserland":"Werdenberg & Sarganserland","reinigung-glarus":"Glarus","reinigung-graubuenden":"Graubünden","reinigung-schaffhausen":"Schaffhausen"};
 const cityRegions=['reinigungsfirma-goldach','reinigungsfirma-rorschacherberg','reinigungsfirma-arbon','reinigungsfirma-steinach','reinigungsfirma-horn','reinigungsfirma-thal','reinigungsfirma-staad','reinigungsfirma-rheineck','reinigungsfirma-st-margrethen'];
 // Reference road distances from Rorschach to locality centres, not to street addresses.
 // Sources: waysur.com/de/routen/rorschach, entfernungen.ch and Rome2Rio road itineraries.
 const localRoutes=[
  [0,'9400','Rorschach'],[3,'9404','Rorschacherberg'],[3,'9403','Goldach|Goldach SG'],
  [4,'9408','Untereggen'],[4,'9327','Tübach'],[3.3,'9326','Horn|Horn TG'],[4,'9422','Staad|Staad SG'],[7,'9323','Steinach|Steinach SG'],
  [7,'9402','Mörschwil'],[7,'9425','Thal|Thal SG'],[7.2,'9320','Arbon'],[8.2,'9424','Rheineck'],
  [9,'9325','Roggwil TG'],[9,'9426','Lutzenberg'],[10,'9410','Heiden'],
  [11,'9427','Wolfhalden'],[11,'9428','Walzenhausen'],[12,'9300','Wittenbach'],
  [12,'9034','Eggersriet'],[13,'9413','Oberegg'],[13,'9322','Egnach'],
  [13.2,'9430','St. Margrethen|Sankt Margrethen'],[14,'9038','Rehetobel'],
  [14,'9000 9006','St. Gallen|Sankt Gallen'],[15,'8599','Salmsach'],[16,'9411','Reute AR'],
  [16,'9312','Häggenschwil'],[16.4,'8590','Romanshorn'],[18.8,'8580','Amriswil'],
  [20.5,'9053','Teufen|Teufen AR'],[21.4,'9450','Altstätten|Altstätten SG'],
  [22.2,'9100','Herisau'],[22.9,'9200','Gossau SG'],[22.9,'9200','Gossau',true],[30.3,'9050','Appenzell'],[51.7,'9470','Buchs SG'],
  [52.1,'8500','Frauenfeld'],[70,'7320','Sargans'],[70.5,'8400 8404 8405 8406 8408 8409','Winterthur'],
  [92.3,'8200','Schaffhausen'],[96.8,'8001 8002 8003 8004 8005 8006 8008 8032 8037 8038 8041 8044 8045 8046 8047 8048 8049 8050 8051 8052 8053 8055 8057 8064','Zürich|Zürich Stadt']
 ];
 const placeKey=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\./g,'').replace(/\s+/g,' ').trim();
 function localityDistance(raw){
  const match=placeKey(raw).match(/^(?:(\d{4})(?:\s+|$))?(.*)$/);
  const [,postal,name]=match;
  const matchCity=localRoutes.find(([,codes,names,postalRequired])=>
   (!postal? !postalRequired:codes.split(' ').includes(postal))&&(!name||names.split('|').some(alias=>placeKey(alias)===name))&&(postal||name)
  );
  return matchCity?.[0]??null;
 }
 function localitySuggestions(raw){
  const query=placeKey(raw);
  if(!query||localityDistance(raw)!==null&&/^\d{4}\s/.test(query))return [];
  const [,postal,name]=query.match(/^(?:(\d{1,4})(?:\s+|$))?(.*)$/);
  if(!postal&&name.length<2)return [];
  const results=[];
  for(const [,codes,names,postalRequired] of localRoutes){
   if(postalRequired)continue;
   const aliases=names.split('|'),label=aliases[0];
   const matchesName=!name||aliases.some(alias=>
    placeKey(alias).startsWith(name)||placeKey(alias.replace(/[äöü]/gi,c=>({ä:'ae',ö:'oe',ü:'ue'}[c.toLowerCase()]))).startsWith(name)
   );
   if(!matchesName)continue;
   const choices=postal?codes.split(' ').filter(code=>code.startsWith(postal)):[codes.split(' ')[0]];
   for(const code of choices){
    results.push(code+' '+label);
    if(results.length===5)return results;
   }
  }
  return results;
 }
 const chfFormatter=new Intl.NumberFormat('de-CH',{style:'currency',currency:'CHF',minimumFractionDigits:0,maximumFractionDigits:2});
 function classifyContact(raw){
  const value=String(raw||'').trim();
  if(value.includes('@'))return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)&&value.length<=160?{email:value,phone:''}:null;
  const digits=value.replace(/\D/g,'');
  return /^[+0-9 ()/.-]+$/.test(value)&&digits.length>=6&&digits.length<=18&&value.length<=40?{email:'',phone:value}:null;
 }
 function contextFromQuery(search,catalog){
  const params=new URLSearchParams(search),candidate=params.get('leistung'),service=Object.hasOwn(catalog,candidate)?candidate:'';
  const requested=params.get('preis'),pkg=service&&(catalog[service]||[]).some(item=>item[0]===requested)?requested:'custom';
  const tier='';
  const region=Object.hasOwn(regionNames,params.get('region'))?params.get('region'):'';
  return {service,pkg,tier,region,zurichCity:params.get('einsatzort')==='stadt-zuerich',place:cityRegions.includes(region)?regionNames[region]:'',combination:service==='polsterreinigung'&&params.get('kombi')==='ja'};
 }
 function photoError(files,required=false){
  if(required&&!files.length)return 'Bitte laden Sie mindestens ein Foto Ihres Sofas hoch.';
  if(files.some(file=>{const type=String(file.type||'').toLowerCase();return !['image/jpeg','image/png','image/webp','image/heic','image/heif','image/heic-sequence','image/heif-sequence'].includes(type)&&!(type===''&&/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name||''));}))return 'Bitte ein JPG-, PNG-, WebP- oder HEIC/HEIF-Foto auswählen.';
  return files.reduce((sum,file)=>sum+file.size,0)>6*1024*1024?'Die Fotos dürfen zusammen höchstens 6 MB gross sein.':'';
 }
 function autoHandover(zone){
  const choices={self:{value:'bring',label:'Selbst bringen und abholen im Silberturm in St. Gallen.'},pickup15:{value:'pickup15',label:'Kostenlose Abholung und Rückgabe bis 15 km Fahrstrecke ab Silberturm in St. Gallen, nach Vereinbarung.'},outside15:{value:'outside15',label:'Abholung weiter als 15 km: Übergabe und Gesamtpreis persönlich klären.'}};
  return choices[zone]||{value:'discuss',label:'Übergabe noch gemeinsam klären; Gesamtpreis persönlich bestätigen.'};
 }
 function endScopeSelection(stores=true,cellar=true){return {stores,cellar,reduced:!stores||!cellar,scope:'Endreinigung der Wohnung mit Küche, Bad, Böden, Fenstern mit Rahmen und Geräten. Storen: '+(stores?'mitreinigen':'nicht gewünscht – nicht mitreinigen')+'. Keller: '+(cellar?'mitreinigen':'nicht gewünscht – nicht mitreinigen')+'. Abnahmegarantie inklusive: Reinigungsmängel an den beauftragten Flächen reinigen wir kostenlos nach. Der vollständige Gesamtpreis wird vor Auftrag bestätigt.'};}
 function requestSummary(m){
  return ['Onlineofferte – Dampfglanzservice-Ademi','Leistung: '+m.serviceLabel,'Gewünschter Leistungsumfang: '+m.scope,'Preisübersicht der Hauptleistung: '+String(m.orientation).split('\n').filter(line=>!['Ihre Übersicht','Preisübersicht'].includes(line)).join(' · '),'Ort: '+m.place,'Preis, Umfang und Termin werden vor der Buchung persönlich bestätigt.'].join('\n');
 }
 function submissionLocked(form){
  return ['sending','success'].includes(form.dataset.dgsSubmitState);
 }
 function renderSubmissionUI({state,test=false,form,status,button,document:doc}){
  if(!['sending','success','error'].includes(state)||!form||!button)return;
  form.dataset.dgsSubmitState=state;
  button.disabled=state!=='error';
  button.textContent=state==='success'?(test?'Testanfrage angenommen ✓':'Anfrage gesendet ✓'):state==='sending'?'Wird gesendet …':'Unverbindlich anfragen ↗';
  if(!status)return;
  status.dataset.state=state;
  if(state!=='success'){if(state==='error')button.textContent=doc.getElementById('quote-price-label')?.textContent==='Gesamtpreis'?'Onlineofferte zur Bestätigung senden ↗':'Persönliche Offerte anfragen ↗';status.removeAttribute('aria-labelledby');return;}
  const mark=doc.createElement('span');mark.className='sq-success-mark';mark.setAttribute('aria-hidden','true');mark.textContent='✓';
  const body=doc.createElement('div'),heading=doc.createElement('h3'),message=doc.createElement('p');
  heading.id='quote-success-heading';heading.className='sq-success-title';heading.textContent=test?'Testanfrage angenommen':'Ihre Anfrage wurde erfolgreich übermittelt';
  message.textContent=test?'Dieser Test zählt nicht als Kundenanfrage.':'Vielen Dank! Wir melden uns persönlich bei Ihnen.';
  body.append(heading,message);status.replaceChildren(mark,body);status.setAttribute('aria-labelledby',heading.id);
  status.focus({preventScroll:true});status.scrollIntoView({block:'center',behavior:'instant'});
 }
 if(typeof module==='object'&&module.exports)module.exports={localityDistance,localitySuggestions,endScopeSelection,classifyContact,contextFromQuery,photoError,requestSummary,autoHandover,submissionLocked,renderSubmissionUI};
 if(typeof document==='undefined')return;
 const form=document.getElementById('quote-form');
 if(!form||form.dataset.shortRequest!=='true'||!window.DGSPrice)return;
 const $=id=>document.getElementById(id),catalog=window.DGSPrice.packages,ctx=contextFromQuery(location.search,catalog),isTest=new URLSearchParams(location.search).get('dgs_test')==='1';
 const service=$('service'),pack=$('package'),tier=$('cleaning-tier'),condition=$('condition'),handover=$('auto-handover'),budget=$('budget'),contact=$('customer-phone'),place=$('customer-place'),send=$('send-offer'),panel=$('request-contact'),choice=$('service-choice');
 form.addEventListener('dgs:submission-ui',event=>renderSubmissionUI({...event.detail,form,status:$('quote-status'),button:send,document}));
 const fileInputs=Array.from(form.querySelectorAll('[data-photo]')),dates=[1,2,3].map(n=>$('date-'+n)),perService=new Map();let previousService='',objectURLs=[];
 const photoFieldset=$('photo-1').closest('fieldset'),photoAnchor=document.createComment('original-photo-position');
 photoFieldset.before(photoAnchor);
 const photoLegend=photoFieldset.querySelector('legend'),photoHelp=photoFieldset.querySelector('.fine-print');
 const originalPhotoLegend=photoLegend.textContent,originalPhotoHelp=photoHelp.textContent;
 const wishesGeneral=form.querySelector('.sq-wishes-general'),originalWishesGeneral=wishesGeneral.textContent;
 function syncPhotoRequirement(){
  const required=service.value==='polsterreinigung',consent=form.querySelector('.consent');
  if(required){if(photoFieldset.nextElementSibling!==consent)consent.before(photoFieldset);}
  else if(photoFieldset.previousSibling!==photoAnchor)photoAnchor.after(photoFieldset);
  photoLegend.textContent=required?'Mindestens ein Sofa-Foto *':originalPhotoLegend;
  photoHelp.textContent=required?'Ein Übersichtsbild Ihres Sofas genügt, damit wir Grösse, Material und Zustand einschätzen können. Bis zu drei Fotos: JPG, PNG, WebP oder HEIC/HEIF vom iPhone. Zusammen höchstens 6 MB.':originalPhotoHelp;
  wishesGeneral.textContent=required?'Hinweise oder Termin · freiwillig':originalWishesGeneral;
  $('clear-photos').textContent=required?'Ausgewählte Fotos entfernen':'Fotos weglassen';
  fileInputs[0].required=required&&!fileInputs.some(input=>input.files.length);
  validatePhotos(false);
 }
 const now=new Date(),today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);dates.forEach(input=>input.min=today);

 // Keep the selected service identifiable when the optional multi-step model cannot load.
 const serviceEntryCopy={
  polsterreinigung:{title:'Sofareinigung bei Ihnen zu Hause',intro:'Textilsofa: 2 Sitze CHF 200, 3 Sitze CHF 250 – inklusive Rückseite und Kissen. Vor Ort in der Ostschweiz und im Kanton Zürich, auch Winterthur. Mindestens ein Sofa-Foto hochladen; Gesamtpreis vor Auftrag.',scopeLabel:'Was sollen wir reinigen? *',scopeExample:'z. B. Ecksofa mit 5 Sitzplätzen, Stoff, Flecken auf der Sitzfläche'},
  'endreinigung-abnahmegarantie':{title:'Umzugsreinigung zur Wohnungsabgabe',intro:'Umzugsreinigung mit Abnahmegarantie: bis 40 m² ab CHF 650. Küche, Bad, Geräte, Böden und Fenster inklusive. Storen und Keller sind enthalten und abwählbar. Gesamtpreis vor Auftrag.',scopeLabel:'Wie gross ist die Wohnung? *',scopeExample:'z. B. 4,5 Zimmer, ca. 95 m² und 2 Bäder'}
 };
 const originalHeadingParts=Array.from($('request-heading').children).map(el=>({el,text:el.textContent}));
 const serviceIntro=document.createElement('p');serviceIntro.id='request-service-intro';serviceIntro.hidden=true;$('request-heading').after(serviceIntro);
 let fallbackScope=null,fallbackScopeService='';
 function syncServiceEntry(){
  const copy=serviceEntryCopy[service.value];
  document.querySelectorAll('[data-quote-service-info]').forEach(section=>{section.hidden=section.dataset.quoteServiceInfo!==service.value;});
  originalHeadingParts.forEach(({el,text})=>el.textContent=copy?.title||text);
  serviceIntro.textContent=copy?.intro||'';serviceIntro.hidden=!copy;
  if(!fallbackScope)return;
  if(fallbackScopeService!==service.value){fallbackScope.input.value='';fallbackScopeService=service.value;}
  const needsScope=Boolean(copy&&pack.value==='custom');
  fallbackScope.field.hidden=!needsScope;fallbackScope.input.disabled=!needsScope;fallbackScope.input.required=needsScope;
  fallbackScope.label.textContent=copy?.scopeLabel||'';fallbackScope.input.placeholder=copy?.scopeExample||'';
 }
 function enableScopeFallback(){
  if(window.DGSQuoteWizard)return;
  const field=document.createElement('div'),label=document.createElement('label'),input=document.createElement('input');
  field.className='field';label.htmlFor='fallback-custom-scope';input.id='fallback-custom-scope';input.name='Auftragsumfang';input.maxLength=300;
  field.append(label,input);$('package-field').after(field);fallbackScope={field,label,input};syncServiceEntry();
 }
 if(document.readyState==='complete')enableScopeFallback();else document.addEventListener('DOMContentLoaded',enableScopeFallback,{once:true});

 const label=()=>service.selectedOptions[0]?.text||'Reinigung';
 const setName=(control,name,enabled)=>{if(enabled)control.setAttribute('name',name);else control.removeAttribute('name');};
 function packageList(){
  pack.replaceChildren();for(const [value,text]of catalog[service.value]||[]){const option=document.createElement('option');option.value=value;const priceRow=window.DGSFixedPrice?.row(value);const showPrice=priceRow?.kind==='package'&&Number.isFinite(priceRow.grossCHF);option.textContent=showPrice?text+' · CHF '+priceRow.grossCHF:text;if(showPrice)option.dataset.scopeLabel=text;pack.append(option);}
  if(!pack.options.length){const option=document.createElement('option');option.value='custom';option.textContent='Noch gemeinsam klären';pack.append(option);}
 }
 function syncContact(){
  const digits=contact.value.replace(/\D/g,'');
  const valid=Boolean(classifyContact(contact.value)?.phone&&digits.length>=9&&digits.length<=15);
  contact.setCustomValidity(contact.value&&!valid?'Bitte geben Sie die vollständige Telefonnummer mit Vorwahl ein.':'');
  for(const id of ['customer-name','customer-place']){
   const field=$(id);
   field.setCustomValidity(field.required&&field.value&&!field.value.trim()?'Bitte füllen Sie dieses Feld aus.':'');
  }
  return valid;
 }
 const placeSuggestions=$('place-suggestions');
 const placeField=place.closest('.field');
 function closePlaceSuggestions(){placeSuggestions.hidden=true;}
 function showPlaceSuggestions(){
  const matches=localitySuggestions(place.value);
  placeSuggestions.replaceChildren(...matches.map(value=>{
   const item=document.createElement('li'),button=document.createElement('button');
   button.type='button';
   button.textContent=value;
   item.append(button);
   return item;
  }));
  placeSuggestions.hidden=!matches.length;
 }
 place.addEventListener('focus',showPlaceSuggestions);
 place.addEventListener('input',showPlaceSuggestions);
 placeField.addEventListener('focusout',event=>{
  if(event.relatedTarget&&!placeField.contains(event.relatedTarget))closePlaceSuggestions();
 });
 document.addEventListener('pointerdown',event=>{if(!placeField.contains(event.target))closePlaceSuggestions();});
 placeSuggestions.addEventListener('pointerdown',event=>{if(event.target.closest('button'))event.preventDefault();});
 placeSuggestions.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  place.value=button.textContent;
  place.focus();
  place.dispatchEvent(new Event('input',{bubbles:true}));
  closePlaceSuggestions();
 });
 placeField.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!placeSuggestions.hidden){event.preventDefault();place.focus();closePlaceSuggestions();}
 });
 let travelSelection=null;
 function syncPlaceTravel(){
  const message=$('place-distance-note'),zone=$('fixed-zone'),distance=$('fixed-distance');
  const key=placeKey(place.value),km=key?localityDistance(place.value):null;
  const vehicle=['auto','autopolsterreinigung'].includes(service.value);
  if(vehicle){
   travelSelection=null;
   // Only flag clearly distant localities. These are Rorschach references, not pickup distances from Silberturm.
   const clearlyOutside=km!==null&&km>=40;
   if(clearlyOutside&&zone?.value==='pickup15')zone.value='outside15';
   const pickupNeedsQuote=clearlyOutside&&zone?.value==='outside15';
   const detail=pickupNeedsQuote?'Dieser Ort ist ausserhalb der Gratisabholung. Wir bestätigen Abholung und Gesamtpreis persönlich.':'';
   if(message.textContent!==detail)message.textContent=detail;
   message.hidden=!pickupNeedsQuote;
   return;
  }
  if(!zone||!window.DGSFixedPrice.options(service.value).length){
   message.hidden=true;
   travelSelection=null;
   return;
  }
  const nextZone=km===null?'unknown':km<=15?'within15':distance?'fahrstrecke':'outside15';
  const nextDistance=nextZone==='fahrstrecke'?String(km):'';
  if(travelSelection?.key!==key||travelSelection?.zone!==zone){
   if(km!==null||travelSelection?.zone===zone){
    zone.value=nextZone;
    if(distance)distance.value=nextDistance;
   }
   travelSelection={key,zone};
  }
  let detail='';
  if(km!==null&&zone.value===nextZone&&(nextZone!=='fahrstrecke'||distance.value===nextDistance)){
   detail=km===0?'Anfahrt innerhalb von Rorschach inklusive.':'Ab Rorschach bis Ortsmitte: ca. '+new Intl.NumberFormat('de-CH').format(km)+' km. Bei abweichender Strecke bitte die Anfahrt anpassen.';
  }else if(key&&km===null&&zone.value==='unknown'){
   detail='Für diesen Ort bitte unten die Anfahrt auswählen.';
  }
  if(message.textContent!==detail)message.textContent=detail;
  message.hidden=!detail;
 }
 function syncRequiredScope(){
  const end=service.value==='endreinigung-abnahmegarantie';
  condition.options[1].textContent=end?'Wohnung leer, normal verschmutzt':'Normale Alltagsspuren';
  condition.options[2].textContent=end?'Wohnung bewohnt oder stark verschmutzt':'Sonderfall / starke Spuren';
  $('handover-date').disabled=!end;
  const distance=$('fixed-distance');
  if(distance){const active=$('fixed-zone').value==='fahrstrecke';distance.disabled=!active;distance.required=active;$('fixed-distance-field').hidden=!active;}
 }
 function validateDates(){
  for(const input of dates){input.setCustomValidity('');if(input.value&&input.value<today)input.setCustomValidity('Bitte einen zukünftigen Termin wählen.');else if(input.value&&dates.filter(other=>other.value===input.value).length>1)input.setCustomValidity('Bitte unterschiedliche Termine auswählen.');}
 }
 function validatePhotos(showError=true){
  const files=fileInputs.flatMap(input=>Array.from(input.files||[])),message=photoError(files,service.value==='polsterreinigung');
  fileInputs.forEach(input=>input.setCustomValidity(message));
  if(showError||!message)$('photo-error').textContent=message;
  $('clear-photos').hidden=files.length===0;return !message;
 }
 function selectedEndScope(){const choice=endScopeSelection($('fixed-end-stores')?.checked!==false,$('fixed-end-cellar')?.checked!==false);const stores=$('end-stores-value'),cellar=$('end-cellar-value');if(stores)stores.value=choice.stores?'Ja – mitreinigen':'Nein – ausdrücklich abgewählt';if(cellar)cellar.value=choice.cellar?'Ja – mitreinigen':'Nein – ausdrücklich abgewählt';return choice;}
 function customerPackageName(row){return row.group==='auto'?['Express','Intensiv','Premium'][row.index%3]+' · bis sieben Sitze':row.label;}
 function selectedScope(){const r=window.DGSFixedPrice.row(pack.value),e=fixedEstimate();const scope=r?$('selected-package-scope').textContent+' Ausgewähltes Paket: '+customerPackageName(r)+'. Menge gleicher Pakete: '+(e.quantity||1)+'.'+(e.additional?.length?' Zusätze: '+e.additional.join('; ')+'.':''):(service.value==='endreinigung-abnahmegarantie'?selectedEndScope().scope:'Gewünschte Reinigung und genauer Umfang werden persönlich geklärt; kein Paket angenommen.');return scope+(condition.value?' Zustand: '+condition.selectedOptions[0].textContent+'.':'')+($('fixed-zone')?.value&&$('fixed-zone').value!=='unknown'?' Anfahrt / Übergabe: '+$('fixed-zone').selectedOptions[0].textContent+'.':'');}
 function selectedInclusions(){const r=window.DGSFixedPrice.row(pack.value),box=$('selected-package-inclusions'),headboard=$('fixed-headboard');if(headboard){const eligible=r&&r.index>=10&&r.index<=14&&Number($('fixed-quantity')?.value||1)===1;headboard.closest('.field').hidden=!eligible;const stool=headboard.querySelector('option[value="fp-016"]');const zone=$('fixed-zone')?.value;const citySofa=eligible&&(zone==='zuerich-stadt'||zone==='fahrstrecke'&&$('fixed-distance')?.valueAsNumber>30);if(stool){stool.hidden=!citySofa;stool.disabled=!citySofa;}if(!eligible||headboard.value==='fp-016'&&!citySofa)headboard.value='';}if(!box)return;box.hidden=!r;if(!r)return;let scope=r.group==='end'?selectedEndScope().scope:window.DGSFixedPrice.data.groups[r.group].scope;if(r.group==='auto'){scope=['Innenraum saugen, Abfall entfernen, Innenscheiben reinigen und Armaturen wischen. Ohne Reinigung von Kofferraum und Sitzbezügen.','Saugen und zugängliche Oberflächen, Kofferraum und Innenscheiben.','Intensiv-Reinigung, zusätzlich Textilsitze schamponieren und extrahieren oder Leder reinigen und pflegen (nach Materialprüfung).'][r.index%3];if(r.index>=6)scope+=' Bis sieben Sitze.';}
  if(r.group==='polster'&&r.index>=15&&r.index<=20){
   const packageScopes={
    'fp-015':'Komplettreinigung eines Textilsessels.',
    'fp-016':'Reinigung eines Polsterhockers.',
    'fp-017':'Reinigung von Sitz und Rücken eines Polsterstuhls.',
    'fp-018':'Reinigung von vier Polsterstühlen.',
    'fp-019':'Reinigung eines Bettkopfteils bis 180 cm als Einzelbesuch.',
    'fp-020':'Reinigung eines Bettkopfteils und zweier Bettseiten als Einzelbesuch.'
   };
   // Only the first sentence describes the sofa. Keep the shared conditions below it.
   scope=scope.replace(/^[^.]*\./,packageScopes[r.id]+' Ausführung nach Materialprüfung.');
  }
  $('selected-package-scope').textContent=scope;
 }
 function fixedEstimate(){return window.DGSFixedPrice.quote({service:service.value,rowID:pack.value,quantity:Number($('fixed-quantity')?.value||1),condition:condition.value||'unknown',zone:$('fixed-zone')?.value||'unknown',distanceKm:$('fixed-distance')?.valueAsNumber,petHair:$('fixed-pets')?.checked||false,additionalRow:$('fixed-headboard')?.value||'',stores:Number($('fixed-stores')?.value||0),endStores:$('fixed-end-stores')?.checked!==false,endCellar:$('fixed-end-cellar')?.checked!==false});}
 function orientation(){const e=fixedEstimate(),r=window.DGSFixedPrice.row(pack.value);if(!e.available)return 'Preisübersicht\nGesamtpreis nach persönlicher Bestätigung.'+(service.value==='auto'?'\n'+autoHandover($('fixed-zone')?.value).label:'');const unit=r.unit==='je Termin'?' pro Reinigung':'';const lines=['Ihre Übersicht',r.label+(e.quantity>1?' · '+e.quantity+' Pakete':''),...e.additional];if(e.minimumApplied)lines.push('Mindestauftragswert: CHF '+e.minimum);if(e.total!==null&&service.value!=='teppichreinigung')lines.push('Gesamtpreis: CHF '+e.total+unit+' inkl. MwSt.');else {lines.push('Paket und Zusätze: CHF '+e.min+unit+' inkl. MwSt.');lines.push('Gesamtpreis nach persönlicher Bestätigung.');}if(service.value==='auto')lines.push(autoHandover($('fixed-zone')?.value).label);else if(service.value==='matratzenreinigung')lines.push('Eine Liegefläche und zugängliche Seiten.');else if(service.value==='teppichreinigung')lines.push('Material und Abholtermin noch bestätigen.');else if(!e.travelConfirmed)lines.push('Anfahrt noch klären.');return lines.join('\n');}
 function renderOverview(){
  if(!$('quote-price-label')){
   $('fixed-selection-summary').replaceChildren(...orientation().split('\n').flatMap((line,i)=>{const n=document.createElement(line==='Ihre Übersicht'||line.startsWith('Gesamtpreis:')?'strong':'span');n.textContent=line;return i?[document.createElement('br'),n]:[n];}));
   return;
  }
  const prices=window.DGSFixedPrice,estimate=fixedEstimate(),row=prices.row(pack.value),zone=$('fixed-zone')?.value;
  const auto=['auto','autopolsterreinigung'].includes(service.value),rug=service.value==='teppichreinigung';
  const extraRequest=Boolean($('combine-services').value.trim()||form.querySelector('[name="Guenstigere_Alternative"]:checked')||(!$('budget').disabled&&$('budget').value));
  const complete=estimate.available&&estimate.total!==null&&!extraRequest;
  const amount=estimate.available?(complete?estimate.total:estimate.min):null;
  const notes=[];
  if(estimate.available){
   const unit=row.unit==='je Termin'?'Pro Reinigung, inkl. MwSt.':'Inkl. MwSt.';
   notes.push(unit);
   if(!estimate.scopeConfirmed)notes.push('Zustand und Umfang noch klären.');
   if(service.value==='moebelreinigung')notes.push('Für die ausgewählten Textilpolster.');
   if(service.value==='autopolsterreinigung')notes.push('CHF 40 pro Sitz für Textiltiefenreinigung oder Lederpflege.');
   if(rug){
    notes.push('Für lose Synthetikteppiche. Eignung und Abholtermin bestätigen wir persönlich.');
    notes.push(estimate.travelConfirmed?'Gebündelte Abholung und Rückgabe bis 15 km ab Rorschach.':zone==='outside15'?'Abholung ausserhalb von 15 km persönlich klären.':'Abholung und Rückgabe noch klären.');
   }else if(!auto){
    if(estimate.longDistanceRate){
     if(row.group==='end')notes.push('Mit Abnahmegarantie und kostenloser Nachreinigung im beauftragten Umfang.');
     if(row.group!=='end'&&!estimate.minimumApplied)notes.push('Mindestauftragswert CHF 300 inklusive Anfahrt.');
    }else if(zone==='fahrstrecke'){
     notes.push(estimate.travelConfirmed?'Die ersten 15 km pro Weg sind inklusive.':$('fixed-distance')?.valueAsNumber>30?'Für diese Leistung bestätigen wir die Anfahrt über 30 km persönlich.':'Einfache Fahrstrecke ab Rorschach eingeben, damit wir die Anfahrt berechnen.');
    }else {
     notes.push(estimate.travelConfirmed?'Anfahrt bis 15 km ab Rorschach inklusive.':zone==='zuerich-stadt'?'Für dieses Paket bestätigen wir die Anfahrt in der Stadt Zürich persönlich.':zone==='outside15'?'Anfahrt über 15 km persönlich klären.':'Anfahrt noch klären.');
    }
   }
  }else if(estimate.reason&&form.dataset.quoteMetric!=='waiting'){
   notes.push(estimate.reason);
  }
  if(auto){
   const handover=autoHandover(zone);
   notes.push(handover.value==='discuss'?'Übergabe noch klären.':handover.value==='outside15'?'Abholung weiter als 15 km persönlich klären.':handover.label);
  }
  if(extraRequest)notes.push('Weitere Wünsche werden separat geprüft.');
  if(complete)notes.push('Wir bestätigen Preis, Umfang und Termin persönlich. Mit dem Absenden buchen Sie noch nicht.');
  else if(estimate.available)notes.push('Gesamtpreis folgt mit der Offerte.');
  $('print-quote').hidden=!complete;
  $('quote-pdf-actions').hidden=!complete;
  $('seat-material-field').hidden=service.value!=='autopolsterreinigung';
  $('seat-material').disabled=service.value!=='autopolsterreinigung';

  const setText=(id,value)=>{const element=$(id);if(element.textContent!==value)element.textContent=value;};
  $('fixed-selection-summary').hidden=service.value==='auto'&&!row&&form.dataset.autoNeedsCustom!=='true';
  const amountElement=$('quote-price-amount');
  setText('quote-price-label',complete?'Gesamtpreis':amount!==null?(estimate.priceItems.length>1?'Zwischenstand':'Paketpreis'):form.dataset.quoteMetric==='waiting'?'Grösse eingeben und Preis sehen':'Gesamtpreis folgt mit der Offerte');
  amountElement.hidden=amount===null;
  setText('quote-price-amount',amount===null?'':chfFormatter.format(amount));
  setText('quote-price-note',notes.join(' '));
  $('quote-online-price').value=amount===null?'':amountElement.textContent+(row?.unit==='je Termin'?' pro Reinigung':'')+' inkl. MwSt.';
  $('quote-price-status').value=complete?'Berechneter Gesamtpreis · Preis, Umfang und Termin zur Bestätigung':amount===null?'Persönliche Offerte nötig':'Paketpreis · Gesamtpreis noch offen';
  if(!submissionLocked(form))send.textContent=complete?'Onlineofferte zur Bestätigung senden ↗':'Persönliche Offerte anfragen ↗';

  $('quote-price-details').hidden=!row;
  setText('quote-price-package',row?customerPackageName(row)+(estimate.quantity>1?' · '+estimate.quantity+' Pakete':''):'');
  const breakdown=$('quote-price-breakdown'),items=estimate.priceItems||[];
  const details=items.length>1?items:[];
  const lines=details.map(({label,amount},index)=>{
   const value=chfFormatter.format(Math.abs(amount));
   const formatted=amount<0?'−'+value:index>0&&amount>0?'+'+value:value;
   return {label,value:formatted};
  });
  const breakdownText=lines.map(({label,value})=>label+': '+value).join(' · ');
  if(breakdown.dataset.summary!==breakdownText){
   breakdown.dataset.summary=breakdownText;
   breakdown.replaceChildren(...lines.map(({label,value})=>{
    const line=document.createElement('li'),name=document.createElement('span'),price=document.createElement('span');
    name.textContent=label;
    price.textContent=value;
    line.append(name,price);
    return line;
   }));
  }
  breakdown.hidden=!lines.length;
  setText('quote-price-scope',row?$('selected-package-scope').textContent:'');
  renderPrintSummary(complete?estimate:null,row);
 }
 function submittedMeasurements(){
  const rooms=$('metric-rooms'),size=$('metric-size'),baths=$('metric-baths');
  let dimension='';
  if(rooms&&!rooms.disabled&&rooms.value){
   dimension=rooms.selectedOptions[0].textContent;
  }else if(size&&!size.disabled&&size.value&&size.validity.valid){
   dimension=new Intl.NumberFormat('de-CH',{maximumFractionDigits:2}).format(size.valueAsNumber)+
    (size.name==='Anzahl_Fensterfluegel'?' Fensterflügel':' m²');
  }
  return dimension&&baths&&!baths.disabled?dimension+' · '+baths.selectedOptions[0].textContent:dimension;
 }
 function scopeDetails(){return window.DGSQuoteWizard?.scope()||((fallbackScope&&!fallbackScope.input.disabled)?fallbackScope.input.value.trim():'');}
 function summary(){const detail=scopeDetails(),measurements=submittedMeasurements();return requestSummary({serviceLabel:label(),scope:selectedScope()+(measurements?' Kundenangaben: '+measurements+'.':'')+(detail?' Auswahl: '+detail:''),orientation:[$('quote-price-status').value,$('quote-online-price').value,$('quote-price-breakdown').dataset.summary,$('quote-price-note').textContent].filter(Boolean).join('\n'),place:place.value.trim()});}
 function renderPrice(){const F=window.DGSFixedPrice;F.render(document.getElementById('price-orientation'),service.value,false);$('price-orientation-note').textContent=['polsterreinigung','endreinigung-abnahmegarantie'].includes(service.value)?'Paketpreise bei normalem Zustand. Gesamtpreis mit vereinbarter Anfahrt vor Auftrag.':'';$('price-options').hidden=false;$('package-field').hidden=F.options(service.value).length===0;$('cleaning-tier-field').hidden=true;$('auto-handover-field').hidden=true;$('price-scope').textContent='Vereinbarter Umfang zum Fixpreis. Extras nur nach Absprache.';$('price-travel').textContent=service.value==='auto'||service.value==='autopolsterreinigung'?'Stationäre Reinigung im Silberturm in St. Gallen. Abholung und Rückgabe bis 15 km nach Vereinbarung kostenlos; weitere Strecken persönlich klären.':'Anfahrt bis 15 km ab Rorschach inklusive. Für mobile Standardpakete sehen Sie weitere Fahrkosten direkt im Gesamtpreis.';window.DGSFixedPreviewForm?.sync(service.value);}
 function update(){
  syncPlaceTravel();syncRequiredScope();syncContact();validateDates();syncPhotoRequirement();syncServiceEntry();const auto=['auto','autopolsterreinigung'].includes(service.value),withScope=['auto','polsterreinigung','endreinigung-abnahmegarantie'].includes(service.value);
  if(auto)handover.value=autoHandover($('fixed-zone')?.value).value;
  setName(pack,'Paket',Object.hasOwn(catalog,service.value)&&pack.value!=='custom');setName(tier,'Autoreinigung_Umfang',auto&&['basis','intensiv'].includes(tier.value));setName(condition,'Zustand',['normal','special','unknown'].includes(condition.value));setName(handover,'Auto_Uebergabe',auto&&handover.value!=='discuss');
  $('quote-location').value=auto?'silberturm':'unknown';
  const limit=Boolean(form.querySelector('[data-budget-mode="limit"]:checked'));budget.disabled=!limit;$('budget-field').hidden=!limit;
  const parts=Object.hasOwn(catalog,service.value)?[label()]:[];if(pack.value!=='custom'&&pack.selectedOptions.length)parts.push(pack.selectedOptions[0].dataset.scopeLabel||pack.selectedOptions[0].text);if(auto&&tier.value)parts.push(tier.selectedOptions[0].text);
  const vehicleService = ['auto','autopolsterreinigung'].includes(service.value);
  const enteredPlace=place.value.trim();
  const regionalContext=(vehicleService?' Reinigung im Silberturm in St. Gallen.':'')+
   (enteredPlace?(vehicleService?' Meine PLZ / mein Ort: ':' Einsatzort: ')+enteredPlace+'.':
    ctx.region?' Region: '+regionNames[ctx.region]+'.':'');
  const measurements=submittedMeasurements();
  const customScope=pack.value==='custom'?($('guided-custom-scope')?.value.trim()||scopeDetails()).slice(0,500):'';
  const transfer=vehicleService?{
   bring:' Ich bringe das Fahrzeug zum Silberturm und hole es dort wieder ab.',
   pickup15:' Ich wünsche die kostenlose Abholung und Rückgabe bis 15 km ab Silberturm.',
   outside15:' Ich wünsche Abholung und Rückgabe ausserhalb des Gratisradius.'
  }[handover.value]||'':'';
  const messageStart=(parts.length?'Guten Tag, ich möchte '+parts.join(' · ')+' anfragen.':'Guten Tag, ich möchte eine Reinigung unverbindlich anfragen.')+regionalContext+transfer+(measurements?' Angaben: '+measurements+'.':'')+(customScope?' Gewünschte Reinigung: '+customScope.replace(/[.!?]$/,'')+'.':'')+(service.value==='endreinigung-abnahmegarantie'?' Storen: '+(selectedEndScope().stores?'mitreinigen':'nicht gewünscht')+'. Keller: '+(selectedEndScope().cellar?'mitreinigen':'nicht gewünscht')+'.':'');
  for(const id of ['fixed-end-stores','fixed-end-cellar','end-stores-value','end-cellar-value']){const el=$(id);if(el)el.disabled=service.value!=='endreinigung-abnahmegarantie';}if(service.value==='endreinigung-abnahmegarantie')selectedEndScope();selectedInclusions();$('quote-combination-note').hidden=!$('combine-services').value.trim();{const r=window.DGSFixedPrice.row(pack.value),caption=pack.selectedOptions[0]?.dataset.scopeLabel||pack.selectedOptions[0]?.textContent||'',detail=$('selected-package-detail');detail.textContent=r?.label||'';const norm=x=>x.toLowerCase().replace(/[^a-z0-9äöü]/g,'');detail.hidden=!r||norm(caption)===norm(r.label);}renderOverview();
  const completeOnlinePrice=$('quote-price-label').textContent==='Gesamtpreis'&&$('quote-online-price').value;
  const message=messageStart+(completeOnlinePrice
   ? ' Gesamtpreis laut Onlineofferte: '+completeOnlinePrice.replace(/\.$/,'')+'. Bitte bestätigen Sie Preis, Umfang und einen möglichen Termin.'
   : ' Bitte nennen Sie mir den Gesamtpreis und einen möglichen Termin.');
  document.querySelectorAll('[data-quote-whatsapp]').forEach(link=>{link.href='https://wa.me/41765024998?text='+encodeURIComponent(message);link.setAttribute('aria-label',parts.length?parts.join(' · ')+' per WhatsApp anfragen':'Per WhatsApp anfragen');});
  $('quote-summary').value=summary();send.disabled=submissionLocked(form)||!Object.hasOwn(catalog,service.value);
 }
 function reportContact(){if(!isTest&&!panel.hidden){try{window.DGSMeasurement?.step('quote','contact',false);}catch{}}}
 function showService(value,focus=true){
  if(!Object.hasOwn(catalog,value))return;
  closePlaceSuggestions();
  if(previousService)perService.set(previousService,{pkg:pack.value,tier:tier.value,condition:condition.value,handover:handover.value});
  service.value=value;packageList();const stored=perService.get(value)||{pkg:'custom',tier:'',condition:'normal',handover:'discuss'};
  if(Array.from(pack.options).some(option=>option.value===stored.pkg))pack.value=stored.pkg;tier.value=stored.tier;condition.value=stored.condition;handover.value=stored.handover;previousService=value;
  $('selected-service').textContent=label();$('selected-service-row').hidden=false;choice.hidden=true;panel.hidden=false;
  const auto=['auto','autopolsterreinigung'].includes(value);$('customer-place-label').textContent=auto?'Ihre PLZ / Ihr Ort *':'PLZ / Ort der Reinigung *';
  if(ctx.region) $('regional-request-context').textContent = 'Ihre Anfrage für '+regionNames[ctx.region]+'. '+(auto
    ? 'Bitte geben Sie Ihre eigene PLZ oder Ihren Wohnort an.'
    : 'Bitte ergänzen oder korrigieren Sie bei Bedarf den genauen Einsatzort.');
  renderPrice();
  const zone=$('fixed-zone');
  if(ctx.zurichCity&&value===ctx.service&&!form.dataset.initialZurich&&zone?.querySelector('option[value="zuerich-stadt"]')){if(!place.value)place.value='Zürich';form.dataset.initialZurich='true';}
  update();if(!form.dataset.choiceWizard)reportContact();if(focus&&!form.dataset.choiceWizard){place.focus({preventScroll:true});panel.scrollIntoView({block:'start',behavior:'auto'});}
 }
 form.querySelectorAll('[data-service]').forEach(button=>button.addEventListener('click',()=>showService(button.dataset.service)));
 $('change-service').addEventListener('click',()=>{panel.hidden=true;choice.hidden=false;const previous=Array.from(form.querySelectorAll('[data-service]')).find(button=>button.dataset.service===service.value);if(previous){previous.focus({preventScroll:true});previous.scrollIntoView({block:'nearest',behavior:'auto'});}});
 service.addEventListener('change',()=>showService(service.value));form.addEventListener('input',update);
 form.addEventListener('change',event=>{if(event.target.matches('[data-photo]')){
  objectURLs.forEach(URL.revokeObjectURL);objectURLs=[];$('photo-preview').replaceChildren();
  if(validatePhotos())for(const input of fileInputs){if(!input.files.length)continue;const file=input.files[0],url=URL.createObjectURL(file),figure=document.createElement('figure'),image=document.createElement('img'),caption=document.createElement('figcaption'),remove=document.createElement('button');objectURLs.push(url);image.src=url;image.alt='Foto-Vorschau';image.addEventListener('error',()=>{image.remove();caption.textContent=file.name+' – ausgewählt; für dieses Format ist hier keine Vorschau verfügbar.';},{once:true});caption.textContent=file.name;remove.type='button';remove.textContent='Foto entfernen';remove.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('change',{bubbles:true}));});figure.append(image,caption,remove);$('photo-preview').append(figure);}
  if(!isTest&&fileInputs.some(input=>input.files.length)){try{window.DGSMeasurement?.step('quote','photos',false);}catch{}}
 }update();});
 $('clear-photos').addEventListener('click',()=>{fileInputs.forEach(input=>{input.value='';input.setCustomValidity('');});objectURLs.forEach(URL.revokeObjectURL);objectURLs=[];$('photo-preview').replaceChildren();validatePhotos();});
 form.addEventListener('invalid',event=>{const details=event.target.closest('details');if(details)details.open=true;if(panel.hidden&&Object.hasOwn(catalog,service.value)){choice.hidden=true;panel.hidden=false;}},true);
 // Validation only. The one existing Basin handler remains the sole sender.
 form.addEventListener('submit',event=>{update();if(!Object.hasOwn(catalog,service.value)||!syncContact()||!validatePhotos()||!form.checkValidity()){event.preventDefault();form.reportValidity();return;}$('quote-summary').value=summary();});
 function renderPrintSummary(estimate,row){
  const printSection=$('print-summary');
  if(!estimate||!row){delete printSection.dataset.ready;return;}
  const put=(id,value)=>{$(id).textContent=value;};
  const vehicle=['auto','autopolsterreinigung'].includes(service.value);
  const date=new Intl.DateTimeFormat('de-CH',{dateStyle:'long',timeZone:'Europe/Zurich'}).format(new Date());
  const name=$('customer-name').value.trim(),town=place.value.trim();
  const packageName=customerPackageName(row);
  put('pdf-quote-date',date);
  put('pdf-quote-title',service.value==='endreinigung-abnahmegarantie'?'Endreinigung mit Abnahmegarantie':vehicle?(service.value==='auto'?'Auto-Innenreinigung':'Autositze reinigen und pflegen'):label());
  put('pdf-quote-package',packageName+(estimate.quantity>1?' · '+estimate.quantity+' gleiche Pakete':''));
  const measurements=submittedMeasurements();
  put('pdf-quote-measures',measurements);
  $('pdf-quote-measures-box').hidden=!measurements;
  put('pdf-quote-place',town||'Wird vor dem Auftrag bestätigt');
  put('pdf-quote-place-label',vehicle?'PLZ / Ort':'Einsatzort');
  put('pdf-quote-name',name);
  $('pdf-quote-name-box').hidden=!name;
  put('pdf-quote-scope',$('selected-package-scope').textContent);
  const zone=$('fixed-zone').value;
  const delivery=vehicle?autoHandover(zone).label:row.group==='teppich'?
   'Gebündelte Abholung und Rückgabe; Termin und Material werden persönlich bestätigt.':'';
  put('pdf-quote-delivery',delivery);
  $('pdf-quote-delivery').hidden=!delivery;
  const rows=estimate.priceItems.map(({label,amount},index)=>{
   const line=document.createElement('tr'),heading=document.createElement('th'),price=document.createElement('td');
   heading.scope='row';
   heading.textContent=label;
   price.textContent=(amount<0?'−':index>0&&amount>0?'+':'')+chfFormatter.format(Math.abs(amount));
   line.append(heading,price);
   return line;
  });
  $('pdf-quote-items').replaceChildren(...rows);
  put('pdf-quote-total',chfFormatter.format(estimate.total));
  put('pdf-quote-vat',row.unit==='je Termin'?'Pro Reinigungstermin, inkl. MwSt.':'Inkl. MwSt.');
  printSection.dataset.ready='true';
 }
 $('print-quote').addEventListener('click',()=>{
  update();
  if($('print-summary').dataset.ready==='true')window.print();
 });
 window.addEventListener('pagehide',()=>objectURLs.forEach(URL.revokeObjectURL));document.addEventListener('dgs:measurement-ready',reportContact);
 if(ctx.region){const text=$('regional-request-context');text.textContent='Ihre Anfrage für '+regionNames[ctx.region]+'. Bitte ergänzen oder korrigieren Sie bei Bedarf den genauen Einsatzort.';text.hidden=false;const hidden=document.createElement('input');hidden.type='hidden';hidden.name='DGS_Anfrageregion';hidden.value=regionNames[ctx.region];form.append(hidden);if(ctx.place&&!place.value)place.value=ctx.place;}
 if(ctx.combination)$('combine-services').value='Zusätzlich Matratzenreinigung. Grösse, Material und Zustand gemeinsam klären.';
 $('service-fallback').hidden=true;service.required=false;choice.hidden=false;panel.hidden=true;
 if(ctx.service){perService.set(ctx.service,{pkg:ctx.pkg,tier:ctx.tier,condition:'normal',handover:'discuss'});showService(ctx.service,false);if(ctx.pkg!=='custom'||ctx.tier)$('request-price').open=true;}
 else{packageList();update();}
})();


