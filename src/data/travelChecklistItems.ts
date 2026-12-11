/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from '../types';

export type ChecklistFilterKey =
  | 'nacional'
  | 'internacional'
  | 'aviao'
  | 'carro'
  | 'praia'
  | 'frio'
  | 'criancas';

export type ChecklistScope = 'nacional' | 'internacional';
export type ChecklistTransport = 'aviao' | 'carro';
export type ChecklistClimate = 'praia' | 'frio';

export interface TravelChecklistItem {
  id: string;
  categoryId: string;
  scopes?: ChecklistScope[];
  transports?: ChecklistTransport[];
  climates?: ChecklistClimate[];
  requiresKids?: boolean;
  label: Record<Language, string>;
  note?: Record<Language, string>;
}

export interface TravelChecklistCategory {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export const CHECKLIST_FILTER_OPTIONS: {
  key: ChecklistFilterKey;
  label: Record<Language, string>;
}[] = [
  {
    key: 'nacional',
    label: {
      pt: 'Viagem nacional',
      es: 'Viaje nacional',
      en: 'Domestic trip',
    },
  },
  {
    key: 'internacional',
    label: {
      pt: 'Viagem internacional',
      es: 'Viaje internacional',
      en: 'International trip',
    },
  },
  {
    key: 'aviao',
    label: {
      pt: 'Avião',
      es: 'Avión',
      en: 'Airplane',
    },
  },
  {
    key: 'carro',
    label: {
      pt: 'Carro',
      es: 'Auto',
      en: 'Road trip',
    },
  },
  {
    key: 'praia',
    label: {
      pt: 'Praia',
      es: 'Playa',
      en: 'Beach',
    },
  },
  {
    key: 'frio',
    label: {
      pt: 'Frio',
      es: 'Frío',
      en: 'Cold weather',
    },
  },
  {
    key: 'criancas',
    label: {
      pt: 'Viagem com crianças',
      es: 'Viaje con niños',
      en: 'With kids',
    },
  },
];

export const TRAVEL_CHECKLIST_CATEGORIES: TravelChecklistCategory[] = [
  {
    id: 'documentos-reservas',
    title: {
      pt: 'Documentos, autorizações e reservas',
      es: 'Documentos, autorizaciones y reservas',
      en: 'Documents, authorizations & bookings',
    },
    description: {
      pt: 'Identificação válida, comprovantes off-line e exigências de fronteira ou embarque.',
      es: 'Identificación vigente, comprobantes sin conexión y requisitos migratorios o de embarque.',
      en: 'Valid ID, offline confirmations, and boarding or entry requirements.',
    },
  },
  {
    id: 'financeiro-seguro',
    title: {
      pt: 'Financeiro, câmbio e proteção',
      es: 'Dinero, cambio y seguro de viaje',
      en: 'Money, exchange & travel protection',
    },
    description: {
      pt: 'Meios de pagamento redundantes, seguro-viagem e reserva de emergência.',
      es: 'Medios de pago alternativos, seguro médico y fondo para imprevistos.',
      en: 'Backup payment methods, travel insurance, and emergency funds.',
    },
  },
  {
    id: 'bagagem-mao-eletronicos',
    title: {
      pt: 'Bagagem de mão, eletrônicos e conectividade',
      es: 'Equipaje de mano, electrónica y conectividad',
      en: 'Carry-on, electronics & connectivity',
    },
    description: {
      pt: 'Itens essenciais que devem seguir sempre com você, incluindo baterias e adaptadores.',
      es: 'Artículos esenciales que deben viajar contigo, incluidas baterías y adaptadores.',
      en: 'Essentials that should always stay with you, including lithium batteries and adapters.',
    },
  },
  {
    id: 'vestuario-calcados',
    title: {
      pt: 'Roupas e calçados',
      es: 'Ropa y calzado',
      en: 'Clothing & footwear',
    },
    description: {
      pt: 'Peças versáteis combináveis em camadas e adaptadas ao clima do destino.',
      es: 'Prendas versátiles fáciles de combinar y adaptadas al clima del destino.',
      en: 'Mix-and-match layers tailored to your destination climate.',
    },
  },
  {
    id: 'higiene-saude',
    title: {
      pt: 'Higiene pessoal, farmacinha e saúde',
      es: 'Higiene personal, botiquín y salud',
      en: 'Toiletries, first aid & health',
    },
    description: {
      pt: 'Frascos adequados, medicamentos de uso contínuo com receita e itens preventivos.',
      es: 'Envases adecuados, medicamentos habituales con receta y prevención básica.',
      en: 'Compliant containers, prescription meds, and everyday preventive care.',
    },
  },
  {
    id: 'transporte-especifico',
    title: {
      pt: 'Logística de voo ou viagem de carro',
      es: 'Logística de vuelo o viaje en auto',
      en: 'Flight or road trip logistics',
    },
    description: {
      pt: 'Regras de cabine e despacho ou revisão mecânica, pedágios e segurança rodoviária.',
      es: 'Normas de cabina y equipaje o revisión vehicular, peajes y seguridad en ruta.',
      en: 'Cabin and baggage checks or vehicle inspection, tolls, and road safety.',
    },
  },
  {
    id: 'criancas-familia',
    title: {
      pt: 'Viagem com crianças',
      es: 'Viaje con niños',
      en: 'Traveling with children',
    },
    description: {
      pt: 'Documentação de menores, alimentação, trocas extras e entretenimento no trajeto.',
      es: 'Documentación de menores, alimentación, mudas extra y entretenimiento en ruta.',
      en: 'Minor documentation, snacks, spare outfits, and transit entertainment.',
    },
  },
  {
    id: 'casa-antes-sair',
    title: {
      pt: 'Cuidados com a casa antes de sair',
      es: 'Cuidados en casa antes de salir',
      en: 'Home prep before departure',
    },
    description: {
      pt: 'Verificações finais para viajar com tranquilidade e evitar imprevistos no retorno.',
      es: 'Verificaciones finales para viajar con tranquilidad y evitar contratiempos al regreso.',
      en: 'Final home checks for peace of mind while you are away.',
    },
  },
];

export const TRAVEL_CHECKLIST_ITEMS: TravelChecklistItem[] = [
  // 1. Documentos, autorizações e reservas
  {
    id: 'doc-id-civil',
    categoryId: 'documentos-reservas',
    label: {
      pt: 'Documento oficial com foto válido (RG/CIN ou passaporte em bom estado)',
      es: 'Documento oficial con foto vigente (DNI/cédula o pasaporte en buen estado)',
      en: 'Valid government photo ID or passport in good condition',
    },
    note: {
      pt: 'Para países do Mercosul e associados, o RG civil brasileiro costuma ser aceito se tiver foto recente e menos de 10 anos; CNH não vale para imigração internacional.',
      es: 'Para países del Mercosur y asociados suele exigirse cédula/DNI vigente con foto reconocible; la licencia de conducir no sirve para cruzar fronteras.',
      en: 'Check local ID validity rules; domestic driver’s licenses generally do not replace passports for international border entry.',
    },
  },
  {
    id: 'doc-passport-visa',
    categoryId: 'documentos-reservas',
    scopes: ['internacional'],
    label: {
      pt: 'Passaporte válido + visto ou autorização eletrônica exigida pelo destino',
      es: 'Pasaporte vigente + visa o autorización electrónica exigida por el destino',
      en: 'Valid passport + required visa or electronic travel authorization',
    },
    note: {
      pt: 'Muitos países exigem validade mínima de 6 meses além da data de saída.',
      es: 'Numerosos países exigen al menos 6 meses de vigencia posteriores al regreso.',
      en: 'Many countries require at least 6 months of validity beyond your return date.',
    },
  },
  {
    id: 'doc-civp-vacinas',
    categoryId: 'documentos-reservas',
    scopes: ['internacional'],
    label: {
      pt: 'Certificado Internacional de Vacinação (CIVP) e vacinas exigidas na rota',
      es: 'Certificado Internacional de Vacunación (CIVP) y vacunas requeridas en ruta',
      en: 'International vaccination certificate (yellow fever/CIVP) if required',
    },
    note: {
      pt: 'A vacina contra febre amarela deve ser tomada ao menos 10 dias antes do embarque.',
      es: 'La vacuna contra la fiebre amarilla debe aplicarse al menos 10 días antes de viajar.',
      en: 'Yellow fever vaccination typically becomes valid 10 days after administration.',
    },
  },
  {
    id: 'doc-cnh-pid',
    categoryId: 'documentos-reservas',
    transports: ['carro'],
    label: {
      pt: 'CNH válida (e Permissão Internacional para Dirigir — PID, se dirigir no exterior)',
      es: 'Licencia de conducir vigente (y permiso internacional si conduces en el extranjero)',
      en: 'Valid driver’s license (and International Driving Permit if driving abroad)',
    },
  },
  {
    id: 'doc-bookings-offline',
    categoryId: 'documentos-reservas',
    label: {
      pt: 'Comprovantes de passagens, hospedagem, aluguel e seguro salvos off-line no celular e impressos',
      es: 'Confirmaciones de vuelos, alojamiento, traslados y seguro guardadas sin conexión e impresas',
      en: 'Flight, hotel, rental, and insurance confirmations saved offline and printed',
    },
  },
  {
    id: 'doc-cloud-backup',
    categoryId: 'documentos-reservas',
    label: {
      pt: 'Cópias digitais de documentos importantes armazenadas em nuvem segura',
      es: 'Copias digitales de documentos clave guardadas en una carpeta segura en la nube',
      en: 'Encrypted cloud backup copies of passport, ID, cards, and bookings',
    },
  },

  // 2. Financeiro, câmbio e proteção
  {
    id: 'fin-cards-notice',
    categoryId: 'financeiro-seguro',
    label: {
      pt: 'Dois cartões distintos (crédito/débito ou conta global) habilitados para uso em viagem',
      es: 'Dos tarjetas distintas (débito/crédito o cuenta multidivisa) activadas para viaje',
      en: 'Two separate payment cards enabled for travel and stored apart',
    },
  },
  {
    id: 'fin-cash-small',
    categoryId: 'financeiro-seguro',
    label: {
      pt: 'Dinheiro em espécie em notas menores para gorjetas, pedágios ou emergências',
      es: 'Efectivo en billetes chicos para propinas, peajes o emergencias locales',
      en: 'Small-denomination cash for tips, tolls, transit, and emergencies',
    },
  },
  {
    id: 'fin-edbv-customs',
    categoryId: 'financeiro-seguro',
    scopes: ['internacional'],
    label: {
      pt: 'Conferir limites alfandegários e e-DBV (acima de US$ 10 mil em espécie ou cota de compras)',
      es: 'Verificar límites aduaneros y declaraciones (efectivo superior a US$ 10.000 o franquicia)',
      en: 'Check customs duty allowances and cash declaration thresholds (e.g., over USD 10,000)',
    },
  },
  {
    id: 'fin-travel-insurance',
    categoryId: 'financeiro-seguro',
    label: {
      pt: 'Seguro-viagem ativo com número da apólice e telefone 24h salvos no celular',
      es: 'Seguro de viaje vigente con póliza y teléfono de asistencia 24 h guardados',
      en: 'Active travel medical insurance with policy number and 24/7 hotline saved',
    },
    note: {
      pt: 'Obrigatório em diversos destinos (como o Espaço Schengen, com cobertura mínima de € 30 mil) e essencial em qualquer viagem internacional.',
      es: 'Obligatorio en destinos como el Espacio Schengen (mínimo € 30.000) y esencial fuera de tu país.',
      en: 'Mandatory for destinations such as the Schengen Area (€30,000 minimum) and strongly advised abroad.',
    },
  },
  {
    id: 'fin-budget-reserve',
    categoryId: 'financeiro-seguro',
    label: {
      pt: 'Reserva financeira separada para imprevistos (10% a 15% do orçamento total)',
      es: 'Fondo separado para imprevistos (entre 10 % y 15 % del presupuesto total)',
      en: 'Dedicated contingency buffer (10%–15% of total trip budget)',
    },
  },

  // 3. Bagagem de mão, eletrônicos e conectividade
  {
    id: 'bag-personal-pack',
    categoryId: 'bagagem-mao-eletronicos',
    label: {
      pt: 'Mochila ou bolsa de mão com documentos, dinheiro, óculos e troca básica de roupa',
      es: 'Mochila o bolso de mano con documentos, dinero, lentes y una muda básica',
      en: 'Personal daypack with documents, valuables, glasses, and one spare outfit',
    },
  },
  {
    id: 'bag-phone-chargers',
    categoryId: 'bagagem-mao-eletronicos',
    label: {
      pt: 'Celular, cabos USB e carregador de tomada na bagagem de mão',
      es: 'Teléfono, cables USB y cargador de pared en el equipaje de mano',
      en: 'Phone, charging cables, and wall adapter packed in carry-on',
    },
  },
  {
    id: 'bag-powerbank-cabin',
    categoryId: 'bagagem-mao-eletronicos',
    label: {
      pt: 'Power bank e baterias de lítio avulsas exclusivamente na bagagem de mão (nunca despachadas)',
      es: 'Batería portátil (power bank) y pilas de litio sueltas solo en cabina, nunca facturadas',
      en: 'Power bank and spare lithium batteries in carry-on only (never checked baggage)',
    },
    note: {
      pt: 'Regras da ANAC/OACI permitem até 2 power banks de até 100 Wh na cabine, com terminais protegidos e sem recarga a bordo.',
      es: 'Normas aeronáuticas limitan baterías portátiles a cabina (hasta 100 Wh sin permiso previo) y prohíben facturarlas.',
      en: 'Aviation rules strictly prohibit spare lithium power banks in checked bags; keep under 100 Wh in cabin.',
    },
  },
  {
    id: 'bag-adapter-international',
    categoryId: 'bagagem-mao-eletronicos',
    scopes: ['internacional'],
    label: {
      pt: 'Adaptador universal de tomada compatível com o padrão elétrico do destino',
      es: 'Adaptador universal de enchufe compatible con la corriente y clavijas del destino',
      en: 'Universal power plug adapter matching destination outlets and voltage',
    },
  },
  {
    id: 'bag-connectivity-esim',
    categoryId: 'bagagem-mao-eletronicos',
    scopes: ['internacional'],
    label: {
      pt: 'Chip internacional / eSIM configurado + mapas off-line baixados antes do embarque',
      es: 'eSIM o chip internacional activado + mapas sin conexión descargados antes de salir',
      en: 'International eSIM / roaming plan ready + offline maps downloaded',
    },
  },
  {
    id: 'bag-headphones-sleep',
    categoryId: 'bagagem-mao-eletronicos',
    label: {
      pt: 'Fones de ouvido, almofada de pescoço, tapa-olho e protetor auricular',
      es: 'Auriculares, almohada cervical, antifaz y tapones para los oídos',
      en: 'Headphones, travel neck pillow, sleep mask, and earplugs',
    },
  },
  {
    id: 'bag-tags-locks',
    categoryId: 'bagagem-mao-eletronicos',
    label: {
      pt: 'Etiqueta de identificação nas malas (e cadeado padrão TSA em viagens aéreas)',
      es: 'Etiqueta de identificación en valijas y candado aprobado (TSA en vuelos)',
      en: 'Luggage ID tags and TSA-compatible locks for checked bags',
    },
  },

  // 4. Roupas e calçados
  {
    id: 'cloth-daily-layers',
    categoryId: 'vestuario-calcados',
    label: {
      pt: 'Camisetas, calças/bermudas versáteis e roupa íntima para os dias do roteiro + 2 dias extras',
      es: 'Remeras, pantalones cómodos y ropa interior para los días de viaje + 2 mudas extra',
      en: 'Versatile tops, bottoms, and underwear for trip length plus 2 spare days',
    },
  },
  {
    id: 'cloth-walking-shoes',
    categoryId: 'vestuario-calcados',
    label: {
      pt: 'Calçado confortável já amaciado para caminhadas longas + chinelo ou sandália',
      es: 'Calzado cómodo ya adaptado para caminar + sandalias o ojotas de descanso',
      en: 'Broken-in walking shoes plus sandals or shower flip-flops',
    },
  },
  {
    id: 'cloth-rain-jacket',
    categoryId: 'vestuario-calcados',
    label: {
      pt: 'Capa de chuva leve ou corta-vento dobrável',
      es: 'Impermeable ligero o campera rompeviento plegable',
      en: 'Lightweight packable rain shell or windbreaker',
    },
  },
  {
    id: 'cloth-beach-kit',
    categoryId: 'vestuario-calcados',
    climates: ['praia'],
    label: {
      pt: 'Roupas de banho (2 a 3 peças), saída de praia, toalha de secagem rápida e canga',
      es: 'Trajes de baño (2 a 3), pareo, toalla de secado rápido y bolsa impermeable',
      en: '2–3 swimsuits, quick-dry beach towel, cover-up, and wet-dry pouch',
    },
  },
  {
    id: 'cloth-beach-sungear',
    categoryId: 'vestuario-calcados',
    climates: ['praia'],
    label: {
      pt: 'Chapéu ou boné, óculos escuros com proteção UV e camiseta com proteção solar',
      es: 'Sombrero o gorra, gafas con filtro UV y remera con protección solar',
      en: 'Wide-brim hat or cap, UV-rated sunglasses, and UPF sun shirt',
    },
  },
  {
    id: 'cloth-cold-layers',
    categoryId: 'vestuario-calcados',
    climates: ['frio'],
    label: {
      pt: 'Sistema em 3 camadas: segunda pele térmica, fleece/suéter e casaco corta-vento/impermeável',
      es: 'Sistema de 3 capas: camiseta térmica, abrigo polar/suéter y campera impermeable',
      en: '3-layer cold kit: thermal base layer, insulating fleece/wool, and windproof coat',
    },
  },
  {
    id: 'cloth-cold-accessories',
    categoryId: 'vestuario-calcados',
    climates: ['frio'],
    label: {
      pt: 'Meias térmicas ou de lã, gorro, luvas, cachecol e calçado com solado aderente',
      es: 'Medias térmicas o de lana, gorro, guantes, bufanda y calzado con suela antideslizante',
      en: 'Thermal wool socks, beanie, gloves, scarf, and slip-resistant boots',
    },
  },

  // 5. Higiene pessoal, farmacinha e saúde
  {
    id: 'hyg-basic-kit',
    categoryId: 'higiene-saude',
    label: {
      pt: 'Escova e pasta de dentes, fio dental, desodorante e itens básicos de higiene',
      es: 'Cepillo y pasta dental, hilo dental, desodorante y artículos básicos de aseo',
      en: 'Toothbrush, toothpaste, floss, deodorant, and daily grooming essentials',
    },
  },
  {
    id: 'hyg-sunscreen-repellent',
    categoryId: 'higiene-saude',
    label: {
      pt: 'Protetor solar facial/corporal, hidratante labial e repelente de insetos',
      es: 'Protector solar facial/corporal, bálsamo labial y repelente de insectos',
      en: 'Broad-spectrum sunscreen, lip balm with SPF, and insect repellent',
    },
  },
  {
    id: 'hyg-prescription-meds',
    categoryId: 'higiene-saude',
    label: {
      pt: 'Medicamentos de uso contínuo na bagagem de mão, em embalagem original e com receita médica',
      es: 'Medicación habitual en equipaje de mano, envase original y receta médica',
      en: 'Prescription medications in carry-on, original packaging, with doctor’s prescription',
    },
    note: {
      pt: 'Em voos internacionais, leve receita médica com princípio ativo (preferencialmente em inglês para substâncias controladas).',
      es: 'En viajes al exterior lleva receta con principio activo (en inglés si es medicación controlada).',
      en: 'For international travel, carry a translated prescription listing generic drug names.',
    },
  },
  {
    id: 'hyg-first-aid',
    categoryId: 'higiene-saude',
    label: {
      pt: 'Kit básico de saúde: analgésico, antitérmico, antiácido, curativos e termômetro',
      es: 'Botiquín básico: analgésico, antifebril, antiácido, curitas y termómetro',
      en: 'Basic first-aid pouch: pain reliever, antacid, bandages, antiseptic, thermometer',
    },
  },
  {
    id: 'hyg-cold-moisturizer',
    categoryId: 'higiene-saude',
    climates: ['frio'],
    label: {
      pt: 'Hidratante intenso para pele e soro fisiológico nasal para clima seco ou frio',
      es: 'Crema hidratante intensiva y solución salina nasal para clima frío y seco',
      en: 'Rich skin moisturizer and saline nasal spray for cold dry air',
    },
  },
  {
    id: 'hyg-sus-card',
    categoryId: 'higiene-saude',
    scopes: ['nacional'],
    label: {
      pt: 'Cartão do plano de saúde (ou Cartão Nacional de Saúde / Meu SUS Digital) acessível',
      es: 'Credencial de cobertura médica nacional o documento sanitario accesible',
      en: 'Domestic health plan card or national health ID accessible',
    },
  },

  // 6. Logística de voo ou viagem de carro
  {
    id: 'trans-air-liquids',
    categoryId: 'transporte-especifico',
    transports: ['aviao'],
    label: {
      pt: 'Líquidos, géis e aerossóis em frascos de até 100 ml dentro de saco transparente vedado (1 L)',
      es: 'Líquidos, geles y aerosoles en envases de hasta 100 ml en bolsa transparente de 1 L',
      en: 'Carry-on liquids/gels/aerosols in ≤100 ml (3.4 oz) bottles inside a clear 1 L zip bag',
    },
    note: {
      pt: 'Obrigatório na bagagem de mão em voos internacionais (ANAC/OACI); frascos maiores cheios pela metade são retidos.',
      es: 'Obligatorio en equipaje de mano en vuelos internacionales; envases mayores a 100 ml no pasan seguridad.',
      en: 'Enforced in international cabin security regardless of how little product remains inside.',
    },
  },
  {
    id: 'trans-air-weigh-checkin',
    categoryId: 'transporte-especifico',
    transports: ['aviao'],
    label: {
      pt: 'Conferir dimensões e peso da bagagem de mão (10 kg padrão no Brasil) e despachada + check-in antecipado',
      es: 'Verificar peso y medidas del equipaje de mano y facturado + realizar check-in anticipado',
      en: 'Verify cabin/checked bag weight and size limits + complete online check-in early',
    },
  },
  {
    id: 'trans-car-docs',
    categoryId: 'transporte-especifico',
    transports: ['carro'],
    label: {
      pt: 'CRLV-e (documento do veículo) salvo off-line, apólice de seguro auto e assistência 24h',
      es: 'Documentación del vehículo vigente, póliza de seguro automotor y auxilio 24 h',
      en: 'Vehicle registration, valid auto insurance card, and roadside assistance number',
    },
  },
  {
    id: 'trans-car-inspection',
    categoryId: 'transporte-especifico',
    transports: ['carro'],
    label: {
      pt: 'Revisão preventiva: pneus (inclusive estepe), freios, óleo, palhetas e itens de segurança obrigatórios',
      es: 'Revisión mecánica: neumáticos (incluido auxilio), frenos, fluidos, luces y kit de emergencia',
      en: 'Pre-trip vehicle check: tires (plus spare), brakes, fluids, wipers, triangle, and jack',
    },
  },
  {
    id: 'trans-car-tolls-snacks',
    categoryId: 'transporte-especifico',
    transports: ['carro'],
    label: {
      pt: 'Tag de pedágio ou dinheiro trocado, suporte veicular de celular, água e lanches de estrada',
      es: 'Telepeaje o efectivo chico, soporte para teléfono en el tablero, agua y snacks de ruta',
      en: 'Toll pass or change, dashboard phone mount, water bottles, and road snacks',
    },
  },

  // 7. Viagem com crianças
  {
    id: 'kids-docs-auth',
    categoryId: 'criancas-familia',
    requiresKids: true,
    label: {
      pt: 'Documento da criança (RG/passaporte/certidão conforme destino) + autorização de viagem se aplicável',
      es: 'Documento del menor vigente + autorización de viaje firmada si viaja con un solo progenitor o terceros',
      en: 'Child’s valid ID/passport + notarized parental consent letter if traveling with one parent or third party',
    },
    note: {
      pt: 'No Brasil, voos nacionais para menores de 16 anos com terceiros exigem autorização; viagens internacionais exigem autorização para menores de 18 anos se não estiverem com ambos os pais.',
      es: 'En viajes internacionales con un solo progenitor o terceros suele exigirse permiso notarial del otro responsable.',
      en: 'Check exact minor travel consent laws for both departure immigration and airline boarding.',
    },
  },
  {
    id: 'kids-extra-outfits',
    categoryId: 'criancas-familia',
    requiresKids: true,
    label: {
      pt: 'Mudas extras de roupa na bagagem de mão, lenços umedecidos e sacos para roupa suja',
      es: 'Mudas extra en el bolso de mano, toallitas húmedas y bolsas para ropa sucia',
      en: 'Spare outfits in carry-on, wet wipes, and sealed bags for soiled clothes',
    },
  },
  {
    id: 'kids-health-snacks',
    categoryId: 'criancas-familia',
    requiresKids: true,
    label: {
      pt: 'Lanches conhecidos pela criança, mamadeira/garrafinha e antitérmico pediátrico com prescrição',
      es: 'Snacks habituales, botella o mamadera y antitérmico pediátrico con indicación médica',
      en: 'Familiar snacks, sippy cup/bottle, and pediatric fever meds with dosing instructions',
    },
  },
  {
    id: 'kids-gear-entertainment',
    categoryId: 'criancas-familia',
    requiresKids: true,
    label: {
      pt: 'Carrinho dobrável ou canguru, cadeirinha automotiva (se necessário) e jogos/desenhos off-line',
      es: 'Cochecito plegable o portabebés, silla infantil para auto y juegos/videos sin conexión',
      en: 'Compact stroller/carrier, child car seat if needed, and offline books or games',
    },
  },

  // 8. Cuidados com a casa antes de sair
  {
    id: 'home-appliances-water',
    categoryId: 'casa-antes-sair',
    label: {
      pt: 'Desligar eletrônicos não essenciais da tomada, fechar registro de gás e checar torneiras',
      es: 'Desenchufar electrodomésticos no esenciales, cerrar llave de gas y revisar grifos',
      en: 'Unplug non-essential electronics, shut off gas valve, and check all faucets',
    },
  },
  {
    id: 'home-trash-fridge',
    categoryId: 'casa-antes-sair',
    label: {
      pt: 'Retirar o lixo orgânico e descartar ou consumir alimentos perecíveis da geladeira',
      es: 'Sacar la basura orgánica y consumir o retirar alimentos perecederos de la heladera',
      en: 'Empty trash bins and clear perishable food from the refrigerator',
    },
  },
  {
    id: 'home-locks-trusted',
    categoryId: 'casa-antes-sair',
    label: {
      pt: 'Trancar portas e janelas e deixar chave reserva e contato de emergência com pessoa de confiança',
      es: 'Asegurar puertas y ventanas y dejar llave de respaldo y contacto con alguien de confianza',
      en: 'Lock doors/windows and leave a spare key and itinerary contact with someone trusted',
    },
  },
];
