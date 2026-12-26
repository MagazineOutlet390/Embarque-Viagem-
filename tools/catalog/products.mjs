export const categories = {
  pacotes: 'Pacote', passagens: 'Passagem aérea', hospedagem: 'Hospedagem',
  seguro: 'Seguro viagem', veiculos: 'Locação de veículo', cruzeiros: 'Cruzeiro',
  passeios: 'Passeio', transfers: 'Traslado', esim: 'eSIM'
};
export function product(input) {
  const p = {};
  for (const field of ['id','category','language','market','title','destination','origin','theme','departure','until','currency','amount','basis','supplier','commission','hotel','airline','photo','includes','terms','status']) {
    const v = input[field] ?? '';
    if (typeof v !== 'string' || v.length > 3000) throw Error('Campo inválido: '+field);
    p[field] = v.trim();
  }
  if (!/^[a-z0-9-]{1,80}$/i.test(p.id) || !Object.hasOwn(categories,p.category)
    || !['pt','es','en'].includes(p.language) || !['BR','LATAM','US'].includes(p.market)
    || !['draft','review','archived'].includes(p.status)
    || !['BRL','USD','EUR'].includes(p.currency) || !['person','group'].includes(p.basis))
    throw Error('Revise a identificação e as opções do produto.');
  if (!p.title || !p.destination) throw Error('Informe o título e o destino.');
  for (const d of [p.departure,p.until].filter(Boolean)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !Number.isFinite(Date.parse(d)) ||
        new Date(d).toISOString().slice(0,10)!==d) throw Error('Data inválida.');
  }
  if (p.until && p.departure && p.until>p.departure) throw Error('A oferta deve vencer até o embarque.');
  if (p.photo && !/^https:\/\//i.test(p.photo)) throw Error('Use uma foto com endereço HTTPS.');
  if (p.photo) new URL(p.photo);
  for (const key of ['amount','commission']) {
    p[key]=p[key].replace(',','.');
    if (p[key] && !/^\d{1,9}(\.\d{1,2})?$/.test(p[key])) throw Error('Use até duas casas decimais, sem separador de milhar.');
  }
  if (Number(p.commission)>100 || (p.amount && Number(p.amount)<=0)) throw Error('Confira preço e comissão.');
  if (p.status==='review' && (!p.supplier || !p.terms || !p.until || !p.includes))
    throw Error('Para revisão, preencha fornecedor, condições, validade e serviços incluídos.');
  return p;
}

// A preview is never a publication authorization. Keep private fields out by construction.
export function preview(input) {
  const {title,destination,origin,category,language,market,theme,departure,until,currency,amount,basis,hotel,airline,photo,includes,terms}=product(input);
  return {title,destination,origin,category,language,market,theme,departure,until,currency,
    priceMinor:amount ? Math.round(Number(amount)*100) : null,basis,hotel,airline,photo,includes,terms};
}
export function restore(raw) {
  const data=JSON.parse(raw);
  if (data?.schema!=='ev-catalog-1' || !Array.isArray(data.items)) throw Error('Backup incompatível.');
  const items=data.items.map(product);
  if (new Set(items.map(p=>p.id)).size!==items.length) throw Error('Há códigos repetidos no backup.');
  return items;
}
