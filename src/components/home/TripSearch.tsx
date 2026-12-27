import React, { useRef, useState } from 'react';
import { Compass, Plane, Briefcase, Search, X } from 'lucide-react';
import { articlesData } from '../../data/articles';
import { destinationsData } from '../../data/destinations';
import { getPathForRoute } from '../../lib/seo';
import type { Language } from '../../types';

const copy = {
  pt: ['Destinos','Pacotes','Passagens','Buscar','Cidade, região ou país','Guias de viagem','Nenhum guia encontrado. Tente outro destino.','Origem','Destino','Ida','Volta','Somente ida','Adultos','Crianças','Classe','Econômica','Executiva','Primeira','Voo direto','Datas flexíveis','Preparar resumo','Planejamento pessoal. Sem consulta de tarifas, reservas ou envio de dados.','Informe cidades diferentes.','Confira as datas e os viajantes.','Copiar resumo','Copiado','Calcular orçamento','Fechar','Selecione o texto para copiar.','Nome da cidade ou aeroporto','Editar','Ida e volta'],
  es: ['Destinos','Paquetes','Vuelos','Buscar','Ciudad, región o país','Guías de viaje','No encontramos guías. Prueba otro destino.','Origen','Destino','Ida','Vuelta','Solo ida','Adultos','Niños','Clase','Económica','Ejecutiva','Primera','Vuelo directo','Fechas flexibles','Preparar resumen','Planificación personal. Sin consulta de tarifas, reservas ni envío de datos.','Indica ciudades distintas.','Revisa las fechas y los viajeros.','Copiar resumen','Copiado','Calcular presupuesto','Cerrar','Selecciona el texto para copiar.','Ciudad o aeropuerto','Editar','Ida y vuelta'],
  en: ['Destinations','Packages','Flights','Search','City, region or country','Travel guides','No guides found. Try another destination.','From','To','Departure','Return','One way','Adults','Children','Cabin','Economy','Business','First','Nonstop','Flexible dates','Prepare summary','Personal planning only. No live fares, bookings or data submission.','Enter different cities.','Check dates and travelers.','Copy summary','Copied','Plan your budget','Close','Select the text to copy it.','City or airport','Edit','Round trip']
};
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const field='block w-full min-w-0 rounded-lg border border-slate-300 bg-white p-2 mt-1 text-base text-slate-900';
const primary='rounded-lg bg-[#16283F] text-white px-4 py-3 font-semibold cursor-pointer';
type Mode = 0|1|2;
export function TripSearch({lang,onSearch}:{lang:Language,onSearch:(q:string)=>void}){
  const t=copy[lang];
  const modal=useRef<HTMLDialogElement>(null);
  const [mode,setMode]=useState<Mode>(0);
  const [q,setQuery]=useState('');
  const [one,setOne]=useState(false);
  const [date,setDate]=useState('');
  const [summary,setSummary]=useState('');
  const [notice,setNotice]=useState('');
  const [start,setStart]=useState('');
  const places=destinationsData.map(d=>({title:d.name,keywords:[d.name,d.state,d.region,d.country,d.country==='Brasil'?'Brazil':'',d.state==='SC'?'Santa Catarina':d.state==='RJ'?'Rio de Janeiro':''].join(' '),url:getPathForRoute('destination',d.slug,lang)}));
  const guides=articlesData.filter(a=>!['legacy_review','draft'].includes(a.editorialStatus||'') && (!a.availableLanguages||a.availableLanguages.includes(lang))).map(a=>({title:a.title[lang],keywords:[a.title[lang],a.destinationSlug||'',a.subtitle[lang]].join(' '),url:getPathForRoute('article',a.slug,lang,a)}));
  const results=[...places,...guides].filter(d=>normalize(q).split(' ').every(word=>normalize(d.keywords).includes(word)));
  const open=(m:Mode)=>{modal.current?.querySelector('form')?.reset();setMode(m);setNotice('');setSummary('');setOne(false);setDate('');setStart(today());if(!modal.current?.open)modal.current?.showModal()};
  const format=(v:string)=>new Date(v+'T12:00:00').toLocaleDateString({pt:'pt-BR',en:'en-US',es:'es-AR'}[lang]);
  function prepare(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const value=(k:string)=>String(data.get(k)||'').trim();
    const from=value('origin'),to=value('destination'),back=value('back');
    if(!from||!to||normalize(from)===normalize(to))return setNotice(t[22]);
    if(date<today()||(!one&&back<date))return setNotice(t[23]);
    setNotice('');
    setSummary([t[mode]+' · '+(one?t[11]:t[31]),from+' → '+to,format(date)+(one?'':' — '+format(back)),
      t[12]+' '+value('adults')+' · '+t[13]+' '+value('children'),value('cabin'),data.has('direct')&&t[18],data.has('flex')&&t[19]].filter(Boolean).join('\n'));
    modal.current?.scrollTo(0,0);
  }
  const input=(key:string,label:string,initial='')=><label>{label}<input className={field} name={key} required maxLength={100} placeholder={t[29]} defaultValue={initial} list="ev-places"/></label>;
  const search=(autoFocus=false)=><input type="search" aria-label={t[4]} placeholder={t[4]} value={q} maxLength={100} onChange={e=>setQuery(e.target.value)} autoFocus={autoFocus} className="min-w-0 flex-1 text-base text-slate-900 placeholder:text-slate-500 px-2 py-2 bg-white"/>;
  return <div className="mb-6 max-w-lg text-left">
    <div className="flex gap-1 text-white text-xs sm:text-sm font-semibold mb-2">
      {([Compass,Briefcase,Plane] as const).map((Icon,i)=><button type="button" key={i} onClick={()=>open(i as Mode)} aria-haspopup="dialog" className="flex items-center justify-center gap-1 flex-1 py-2 rounded-lg bg-[#16283F]/85 hover:bg-[#16283F] cursor-pointer" ><Icon size={15} aria-hidden/>{t[i]}</button>)}
    </div>
    <form onSubmit={e=>{e.preventDefault();open(0)}} className="bg-white rounded-xl flex items-center p-1.5 shadow-lg">
      <Search className="ml-2 text-slate-500" size={18}/>{search()}
      <button className="bg-[#e4bf70] px-4 py-2.5 rounded-lg text-[#16283F] font-bold text-sm cursor-pointer">{t[3]}</button>
    </form>
    <dialog ref={modal} aria-labelledby="trip-heading" className="m-auto w-[min(94vw,36rem)] max-h-[88dvh] rounded-2xl bg-white p-5 text-left text-slate-900 shadow-xl backdrop:bg-slate-950/65 overscroll-contain">
      <div className="flex items-center justify-between mb-4"><h2 id="trip-heading" className="font-serif text-2xl font-semibold">{mode?t[mode]:t[5]}</h2><button type="button" className="p-2 cursor-pointer" aria-label={t[27]} onClick={()=>modal.current?.close()}><X/></button></div>
      {mode===0?<><div className="flex border rounded-lg px-1 mb-3">{search(true)}</div>
        <div aria-live="polite">{!results.length&&<div><p>{t[6]}</p><div className="flex gap-2 my-3">{([1,2] as const).map(i=><button className={primary} key={i} onClick={()=>open(i)}>{t[i]}</button>)}</div></div>}{results.map(d=><a key={d.url} href={d.url} className="block border-b border-slate-200 py-3 font-medium hover:underline">{d.title}</a>)}</div>
        <button className="underline mt-4 cursor-pointer" onClick={()=>{modal.current?.close();onSearch('')}}>{{pt:'Ver todos os destinos',es:'Ver todos los destinos',en:'Explore all destinations'}[lang]}</button></>:
      <><p className="text-sm text-slate-600 mb-4">{t[21]}</p>
        <form key={mode} autoComplete="off" onSubmit={prepare} className={summary?'hidden':'grid grid-cols-2 gap-3 text-sm font-medium [&>label]:min-w-0'}>
          <datalist id="ev-places">{places.map(d=><option key={d.url} value={d.title}/>)}</datalist>
          {input('origin',t[7])}{input('destination',t[8],q)}
          {mode===2&&<label className="col-span-2"><input type="checkbox" checked={one} onChange={e=>setOne(e.target.checked)}/> {t[11]}</label>}
          <label>{t[9]}<input className={field} type="date" name="out" required min={start} value={date} onChange={e=>setDate(e.target.value)}/></label>
          {!one&&<label>{t[10]}<input className={field} type="date" required name="back" min={date||start}/></label>}
          {['adults','children'].map((name,i)=><label key={name}>{t[12+i]}<input className={field} type="number" name={name} defaultValue={1-i} required min={1-i} max={99}/></label>)}
          {mode===2&&<><label className="col-span-2">{t[14]}<select className={field} name="cabin">{t.slice(15,18).map(v=><option key={v}>{v}</option>)}</select></label><label><input type="checkbox" name="direct"/> {t[18]}</label></>}
          <label><input type="checkbox" name="flex"/> {t[19]}</label>
          <button className={primary+' col-span-2'}>{t[20]}</button>
        </form>
        {summary&&<div className="grid gap-3">
          <p className="whitespace-pre-line break-words rounded-xl bg-slate-100 p-4 select-text">{summary}</p>
          <button className={primary} onClick={async()=>{try{await navigator.clipboard.writeText(summary);setNotice(t[25])}catch{setNotice(t[28])}}}>{t[24]}</button>
          <button onClick={()=>{setNotice('');setSummary('')}}>{t[30]}</button>
          <a className="underline text-center" href={getPathForRoute('calculator',undefined,lang)}>{t[26]}</a>
        </div>}
        <p role="status" className="mt-2 text-sm">{notice}</p></>}
    </dialog>
  </div>
}
