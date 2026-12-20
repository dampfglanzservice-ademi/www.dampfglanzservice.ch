(()=>{
 'use strict';
 // Correlation only, never an authentication token. Older browsers may lack randomUUID.
 function inquiryId(){
  const c=window.crypto;
  try{if(typeof c?.randomUUID==='function')return c.randomUUID();}catch{}
  const bytes=new Uint8Array(16);
  try{c.getRandomValues(bytes);}catch{for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);}
  bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
  const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
 }
 // Keep notification fields readable without sending the quote summary twice.
 function notificationData(form){
  const original=new FormData(form),ordered=new FormData();
  const text=name=>String(original.get(name)||'').trim();
  const selected=name=>{
   if(!original.has(name))return ''; // Disabled or deliberately unspecified choices are not customer input.
   const control=form.elements.namedItem(name);
   return control?.tagName==='SELECT'&&control.selectedOptions?.length?control.selectedOptions[0].text.trim():text(name);
  };
  const add=(name,value)=>{if(value)ordered.append(name,value);};
  const summary=text('Angebotsübersicht').split('\n');
  const summaryValue=label=>summary.find(line=>line.startsWith(label+': '))?.slice(label.length+2).trim()||'';
  const priceSummary=()=>{
   let start=-1;
   for(const label of ['Ausgewähltes Fixpreis-Paket','Angezeigter Preisrahmen der Hauptleistung']){start=summary.findIndex(line=>line.startsWith(label+': '));if(start>=0)break;}
   if(start<0)return '';
   const lines=[summary[start].slice(summary[start].indexOf(': ')+2).trim()];
   for(let i=start+1;i<summary.length;i++){
    if(/^(?:Ort: |Leistung: |Gewünschter Leistungsumfang: |Keine Buchung\.)/.test(summary[i]))break;
    if(summary[i].trim())lines.push(summary[i].trim());
   }
   return lines.filter(Boolean).join('\n');
  };

  if(form.id==='quote-form'&&text('Preisstatus')){
   const service=text('Leistung');
   const value=id=>form.querySelector('#'+id)?.textContent.trim()||'';
   const chosen=id=>form.querySelector('#'+id)?.selectedOptions[0]?.textContent.trim()||'';
   const date=name=>{const v=text(name);return /^\d{4}-\d{2}-\d{2}$/.test(v)?v.split('-').reverse().join('.'):v;};
   add('Leistung',selected('Leistung'));
   add('Onlinepreis',text('Onlinepreis'));
   add('Preisstatus',text('Preisstatus'));
   for(const name of ['Telefon','Name','email','Ort'])add(name,text(name));
   add('Paket',value('quote-price-package')||selected('Paket'));
   const breakdown=form.querySelector('#quote-price-breakdown');
   if(breakdown&&!breakdown.hidden){
    const items=Array.from(breakdown.querySelectorAll('li'),line=>{
     const [name,amount]=line.children;
     return name&&amount?name.textContent.trim()+': '+amount.textContent.trim():'';
    }).filter(Boolean);
    add('Preisaufschlüsselung',items.join('\n'));
   }else if(!breakdown){
    add('Zusätze',value('quote-price-extras'));
   }
   add('Leistungsumfang',value('selected-package-scope'));
   add('Gewünschter Umfang',text('Auftragsumfang'));
   add('Fläche',text('Flaeche_m2')?text('Flaeche_m2')+' m²':'');
   add('Fensterflügel',text('Anzahl_Fensterfluegel'));
   add('Zimmer',selected('Anzahl_Zimmer'));
   add('Bäder',selected('Anzahl_Baeder'));
   add('Zustand',selected('Zustand'));
   add('Bezug der Autositze',selected('Autositzbezug'));
   add('Anfahrt oder Übergabe',chosen('fixed-zone'));
   add('Fahrstrecke ab Rorschach',text('Fahrstrecke_km')?text('Fahrstrecke_km')+' km einfach':'');
   if(service==='endreinigung-abnahmegarantie'){
    add('Storen',text('Endreinigung_Storen'));
    add('Keller',text('Endreinigung_Keller'));
    add('Wohnungsabgabe',date('Wohnungsabgabe'));
   }
   add('Reinigungstermine',['Terminvorschlag_1','Terminvorschlag_2','Terminvorschlag_3'].map(date).filter(Boolean).join(' · '));
   add('Zeitfenster',text('Zeitfenster'));
   add('Hinweise',text('Auftragsdetails'));
   add('Weitere Reinigungswünsche',text('Weitere_Reinigungswuensche'));
   add('Preiswunsch',text('Preisvorschlag_CHF')?'CHF '+text('Preisvorschlag_CHF'):'');
   add('Alternative gewünscht',text('Guenstigere_Alternative'));
   for(const [name,v] of original){
    if(typeof v!=='string'){if(v.size>0)ordered.append(name,v);continue;}
    if(name.startsWith('Auswahl – ')&&v.trim()&&!/^(Noch offen|Ich bin unsicher)$/i.test(v.trim()))ordered.append(name,v);
   }
   add('Datenschutz',text('Datenschutz'));
   add('DGS_Anfrageregion',text('DGS_Anfrageregion'));
   return ordered;
  }

  for(const name of ['Name','email','Telefon','Ort'])add(name,text(name));
  add('Leistung',selected('Leistung'));
  const service=text('Leistung');
  if(text('Paket'))add('Paket',selected('Paket'));
  if(service==='auto')add('Autoreinigung_Umfang',selected('Autoreinigung_Umfang'));
  add('Leistungsumfang',summaryValue('Gewünschter Leistungsumfang'));
  add('Zustand',selected('Zustand'));
  add('Preisrahmen',priceSummary());
  add('Auftragsdetails',text('Auftragsdetails')||text('Nachricht'));
  add('Weitere_Reinigungswuensche',text('Weitere_Reinigungswuensche'));
  add('Guenstigere_Alternative',text('Guenstigere_Alternative'));
  add('Preisvorschlag_CHF',text('Preisvorschlag_CHF'));
  for(const name of ['Terminvorschlag_1','Terminvorschlag_2','Terminvorschlag_3']){
   const value=text(name);add(name,/^\d{4}-\d{2}-\d{2}$/.test(value)?value.split('-').reverse().join('.'):value);
  }
  add('Zeitfenster',text('Zeitfenster'));
  if(service==='auto')add('Auto_Uebergabe',selected('Auto_Uebergabe'));
  add('Datenschutz',text('Datenschutz'));
  const handled=new Set(['Angebotsübersicht','Anfahrt_Pruefung','Name','email','Telefon','Ort','Leistung','Paket','Autoreinigung_Umfang','Zustand','Auftragsdetails','Nachricht','Weitere_Reinigungswuensche','Guenstigere_Alternative','Preisvorschlag_CHF','Terminvorschlag_1','Terminvorschlag_2','Terminvorschlag_3','Zeitfenster','Auto_Uebergabe','Datenschutz']);
  // Preserve attachments and any additional fields; do not drop future inputs.
  for(const [name,value] of original){
   if(handled.has(name))continue;
   if(typeof value==='string'){if(value.trim())ordered.append(name,value);}
   else if(value.size>0)ordered.append(name,value);
  }
  return ordered;
 }
 // Activate only on forms explicitly connected to the verified Basin endpoint.
 document.querySelectorAll('form[data-dgs-backend="basin"]').forEach(form=>{
  let busy=false,completed=false;
  form.addEventListener('submit',async e=>{
   if(e.defaultPrevented)return; // Existing quote validation runs first.
   e.preventDefault();
   if(busy||completed||!form.reportValidity())return;
   const status=form.querySelector('.form-status')||form.querySelector('#quote-status');
   const say=message=>{if(status)status.textContent=message;};
   // Presentation only; never let a UI listener change the transport outcome.
   const uiState=(state,test=false)=>{
    if(form.id!=='quote-form'||form.dataset.shortRequest!=='true')return;
    try{form.dispatchEvent(new CustomEvent('dgs:submission-ui',{detail:{state,test}}));}catch{}
   };
   const fail=message=>{
    say(message);
    uiState('error');
    if(!status)return;
    for(const [label,href] of [['Jetzt anrufen','tel:+41765024998'],['E-Mail schreiben','mailto:info@dampfglanzservice-ademi.ch'],['Per WhatsApp schreiben','https://wa.me/41765024998']]){
     status.append(document.createTextNode(' · '));
     const link=document.createElement('a');link.href=href;link.textContent=label;status.append(link);
    }
    status.tabIndex=-1;status.focus({preventScroll:true});status.scrollIntoView({block:'center',behavior:'auto'});
   };
   if(form.elements.namedItem('_honey')?.value){fail('Die Anfrage konnte nicht angenommen werden. Bitte kontaktieren Sie uns direkt.');return;}
   const endpoint=new URL(form.action);
   if(endpoint.origin!=='https://usebasin.com'||!/^\/f\/[a-zA-Z0-9-]+$/.test(endpoint.pathname)){fail('Der Formularversand ist derzeit nicht eingerichtet. Bitte kontaktieren Sie uns direkt.');return;}
   busy=true;
   const button=form.querySelector('[type="submit"]');if(button)button.disabled=true;
   const id=inquiryId(),kind=form.id==='quote-form'?'quote':'contact';
   const test=new URL(location.href).searchParams.get('dgs_test')==='1';
   const data=notificationData(form);
   for(const name of ['_subject','_next','_autoresponse','_template','_honey'])data.delete(name);
   data.set('DGS_Anfragekennung',id);data.set('DGS_Formular',kind);
   if(test)data.set('DGS_Funktionstest','Ja – nicht als Kundenanfrage zählen');
   // This is a first-party campaign reference, not a Google-confirmed conversion.
   for(const name of ['DGS_Herkunft','DGS_Kampagne_ID','DGS_Kampagne','DGS_Keyword_ID','DGS_Zuordnung','DGS_Einstiegsseite','DGS_GCLID','DGS_GBRAID','DGS_WBRAID','DGS_Klickkennung_Typ','DGS_Klick_erfasst_am','DGS_Offline_Einwilligung_am','DGS_Offline_Einwilligung_Version'])data.delete(name);
   if(!test){
    const origin=window.DGSCampaignAttribution?.get();
    if(origin){
     data.set('DGS_Herkunft','Google Ads – Kampagnenparameter');
     data.set('DGS_Kampagne_ID',origin.campaignId);
     data.set('DGS_Kampagne',origin.campaignName);
     if(origin.keywordId)data.set('DGS_Keyword_ID',origin.keywordId);
     if(origin.entryPath)data.set('DGS_Einstiegsseite',origin.entryPath);
     data.set('DGS_Zuordnung','Kampagnenparameter dieser Sitzung; Google-Conversion nicht bestätigt');
     const offline=window.DGSOfflineAttribution?.get();
     if(offline&&offline.campaignId===origin.campaignId&&['gclid','gbraid','wbraid'].includes(offline.clickType)&&/^[A-Za-z0-9._~-]{1,512}$/.test(offline.clickId||'')){
      const fields={gclid:'DGS_GCLID',gbraid:'DGS_GBRAID',wbraid:'DGS_WBRAID'};
      data.set(fields[offline.clickType],offline.clickId);
      data.set('DGS_Klickkennung_Typ',offline.clickType);
      data.set('DGS_Klick_erfasst_am',offline.capturedAt);
      data.set('DGS_Offline_Einwilligung_am',offline.consentAt);
      data.set('DGS_Offline_Einwilligung_Version',offline.consentVersion);
     }
    }
   }
   const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);
   // Count only validated dispatch attempts; never a conversion or a customer enquiry.
   try{window.DGSMeasurement?.attempted(kind,test);}catch{};
   say('Ihre Anfrage wird übermittelt. Bitte warten Sie auf die Bestätigung.');
   uiState('sending',test);
   try{
    const response=await fetch(endpoint.href,{method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal});
    const result=await response.json();
    // Never count a button click, an opaque response, a rejected request or an error page.
    if(!response.ok||result?.success!==true)throw new Error('not-confirmed');
    completed=true;
    say(test?'Testanfrage vom Formulardienst angenommen. Dieser Test zählt nicht als Kundenanfrage.':'Vielen Dank. Ihre Anfrage wurde übermittelt. Wir melden uns persönlich bei Ihnen.');
    uiState('success',test);
    // A blocked measurement tag must never overwrite an accepted enquiry with a send error.
    try{window.DGSMeasurement?.completed(kind,id,test);}catch{};
    // No customer details are passed to measurement. Server acceptance does not prove inbox delivery.
   }catch{
    try{window.DGSMeasurement?.failed(kind,test);}catch{};
    fail('Die Übermittlung konnte nicht bestätigt werden. Ihre Eingaben bleiben erhalten. Bitte kontaktieren Sie uns unter info@dampfglanzservice-ademi.ch oder +41 76 502 49 98, bevor Sie nochmals senden.');
   }finally{
    clearTimeout(timer);busy=false;if(button)button.disabled=completed;
   }
  });
 });
})();

