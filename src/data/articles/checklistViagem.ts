/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Article } from '../../types';
import { WESLEY_VIEIRA } from '../authors';

/**
 * Artigo 15/15 — Checklist de viagem completo: o que levar e como se organizar antes de viajar
 * Encerra o primeiro ciclo editorial do Embarque antes da conexão do domínio definitivo.
 * Integrado diretamente ao TravelChecklistWidget interativo e às calculadoras do portal.
 */
export const checklistDeViagemArticle: Article = {
  id: 'checklist-de-viagem',
  slug: 'checklist-de-viagem',
  slugs: {
    pt: 'checklist-de-viagem',
    es: 'checklist-de-viaje',
    en: 'travel-checklist',
  },
  editorialStatus: 'verified',
  embeddedWidget: 'travel-checklist',
  showNewsletterInvite: true,
  category: 'dicas',
  coverImage: '/images/blog/checklist-de-viagem-capa.webp',
  coverImageWidth: 1600,
  coverImageHeight: 900,
  coverImageAlt: {
    pt: 'Mala aberta organizada com cubos compactadores de roupas, câmera fotográfica, caderno de anotações e cintas de bagagem antes da viagem',
    es: 'Maleta abierta organizada con cubos de equipaje, cámara fotográfica, libreta de viaje y correas de identificación antes de partir',
    en: 'Open suitcase packed neatly with clothing packing cubes, camera, notebook, and luggage straps before a trip',
  },
  coverImageCaption: {
    pt: 'Organizar roupas em módulos, conferir documentos e separar o que segue na bagagem de mão evita excesso de peso e esquecimentos de última hora.',
    es: 'Organizar la ropa en módulos, revisar documentos y separar el equipaje de mano evita sobrepeso y olvidos de último momento.',
    en: 'Packing clothes in modular cubes, verifying documents, and separating carry-on essentials prevents overweight bags and last-minute stress.',
  },
  featured: false,
  publishedAt: '2026-12-11',
  updatedAt: '2026-12-11',
  readTimeMinutes: 24,
  availableLanguages: ['pt', 'es', 'en'],
  author: WESLEY_VIEIRA,
  reviewer: WESLEY_VIEIRA,
  publisherName: 'Embarque',
  seo: {
    primaryKeyword: 'checklist de viagem',
    title: {
      pt: 'Checklist de Viagem Completo: O Que Levar e Como Organizar | Embarque',
      es: 'Checklist de Viaje Completo: Qué Llevar y Cómo Organizarte | Embarque',
      en: 'Complete Travel Checklist: Packing & Pre-Trip Guide | Embarque',
    },
    description: {
      pt: 'Use nosso checklist de viagem interativo com filtros para voo, carro, praia, frio e crianças. Veja cronograma, documentos obrigatórios e o que levar na mala.',
      es: 'Usa nuestro checklist de viaje interactivo con filtros para avión, auto, playa, frío y niños. Consulta cronograma, documentos y qué llevar en tu maleta.',
      en: 'Use our interactive travel checklist with filters for flights, road trips, beach, cold weather, and kids. Includes timeline, document rules, and packing tips.',
    },
  },
  transparencyNote: {
    pt: 'Transparência editorial: este guia e a ferramenta interativa integrada foram elaborados com apoio de ferramentas digitais e checagem factual em 11 de dezembro de 2026 em órgãos oficiais brasileiros e referências internacionais de aviação — ANAC (bagagem de mão, líquidos em voos internacionais e transporte de baterias de lítio/power banks alinhado à OACI), Polícia Federal (emissão de passaporte e regras de viagem de menores no Brasil), Ministério das Relações Exteriores / Portal Consular (documentação no Mercosul e seguro-viagem), Anvisa (CIVP de febre amarela e porte de medicamentos) e Receita Federal (cotas de bagagem e declaração e-DBV acima de US$ 10.000 em espécie) — sob revisão editorial humana de Wesley Vieira. Exigências migratórias e sanitárias variam conforme o destino e devem ser reconfirmadas junto ao consulado ou companhia aérea antes do embarque.',
    es: 'Transparencia editorial: esta guía y su checklist interactivo fueron elaborados con apoyo de herramientas digitales y verificación factual al 11 de diciembre de 2026 en organismos oficiales y estándares aeronáuticos — ANAC, Policía Federal y Portal Consular de Brasil (como referencia para viajeros sudamericanos), Anvisa (CIVP y medicamentos), Receita Federal (límites aduaneros y efectivo) y normativa OACI/IATA sobre líquidos y baterías — bajo revisión humana de Wesley Vieira. Los requisitos migratorios cambian según nacionalidad y destino; confírmalos siempre con el consulado y la aerolínea.',
    en: 'Editorial transparency: this guide and its interactive checklist were prepared with digital research tools and fact-checked on December 11, 2026 against public regulatory agencies and international aviation standards—ANAC and ICAO/IATA cabin rules (100 ml liquids and lithium battery limits), Brazilian Federal Police and Consular Portal (passport, Mercosur ID, and minor travel rules as reference), Anvisa (CIVP yellow fever certificate and prescription travel guidance), and Receita Federal (customs duty and cash declaration thresholds)—human-reviewed by Wesley Vieira. Entry, visa, and customs rules depend on nationality and destination; always confirm directly with official consulates and your carrier before departure.',
  },
  title: {
    pt: 'Checklist de viagem completo: o que levar e como se organizar antes de viajar',
    es: 'Checklist de viaje completo: qué llevar y cómo organizarte antes de viajar',
    en: 'Complete Travel Checklist: What to Pack and How to Prepare Before Any Trip',
  },
  subtitle: {
    pt: 'Lista interativa com filtros por perfil de roteiro, cronograma de preparação passo a passo, regras atualizadas de documentos e bagagem de mão e orientação prática para embarcar sem esquecimentos.',
    es: 'Lista interactiva con filtros según tu tipo de viaje, cronograma paso a paso, normas vigentes de documentos y equipaje de mano y guía práctica para viajar sin olvidos.',
    en: 'Interactive filterable checklist, step-by-step preparation timeline, current document and carry-on rules, and practical packing strategy so nothing essential stays behind.',
  },
  excerpt: {
    pt: 'Organize documentos, mala, farmacinha, eletrônicos e cuidados com a casa em um checklist de viagem interativo adaptável para viagens nacionais, internacionais, de avião, de carro, praia, frio ou em família.',
    es: 'Organiza documentos, equipaje, botiquín, electrónica y casa con un checklist de viaje interactivo adaptable a vuelos, rutas en auto, playa, frío y viajes con niños.',
    en: 'Organize documents, luggage, toiletries, electronics, and home prep with an interactive travel checklist built for domestic, international, flight, road, beach, cold, and family trips.',
  },
  sections: [
    {
      id: 'introducao-checklist-viagem',
      title: {
        pt: 'Como usar este checklist de viagem sem esquecer o essencial nem carregar peso à toa',
        es: 'Cómo usar este checklist de viaje sin olvidar lo esencial ni cargar peso extra',
        en: 'How to use this travel checklist without forgetting essentials or overpacking',
      },
      content: {
        pt: [
          'Esquecer um adaptador, deixar a receita médica fora da bagagem de mão ou descobrir na véspera que um documento perdeu a validade costuma custar caro e gerar estresse desnecessário logo no início do roteiro. Ao mesmo tempo, encher a mala com peças que nunca serão usadas encarece despachos, dificulta deslocamentos e reduz a praticidade durante toda a viagem.',
          'Um bom checklist de viagem resolve esses dois extremos ao transformar decisões de última hora em etapas previsíveis. Em vez de tentar memorizar dezenas de detalhes na noite anterior ao embarque, você divide o preparo por horizonte de tempo, adapta os itens ao clima e ao meio de transporte e garante que documentos, finanças, saúde e eletrônicos estejam protegidos antes de fechar a porta de casa.',
          'Logo após o índice abaixo, reunimos uma ferramenta interativa que permite marcar cada item concluído, combinar filtros conforme o perfil da sua viagem, copiar o resumo ou imprimir uma cópia em PDF. Ao longo dos capítulos seguintes, detalhamos o porquê de cada etapa e as normas oficiais que exigem atenção redobrada.',
        ],
        es: [
          'Olvidar un adaptador de corriente, dejar una receta médica en la maleta facturada o descubrir a último momento que un documento está vencido suele generar gastos imprevistos y tensión innecesaria antes de salir. Al mismo tiempo, llenar el equipaje con prendas que nunca usarás encarece tasas aéreas y complica los traslados.',
          'Un buen checklist de viaje resuelve ambos problemas porque convierte las prisas de última hora en pasos ordenados. En lugar de confiar en la memoria la noche previa al vuelo o a la salida por carretera, separas cada tarea por fechas y adaptas lo que llevas al clima, al transporte y a quienes viajan contigo.',
          'Debajo del índice encontrarás una herramienta interactiva para marcar lo que ya tienes listo, combinar filtros según tu perfil de viaje, copiar la lista o imprimirla en PDF. Luego repasamos cada bloque en profundidad junto con las normas oficiales que conviene verificar con anticipación.',
        ],
        en: [
          'Forgetting a power adapter, packing prescription medication in a checked bag, or realizing days before departure that a passport lacks six months of validity creates avoidable expense and stress. On the flip side, packing “just in case” outfits leads to overweight bag fees and bulky transfers from station to hotel.',
          'A structured travel checklist solves both extremes by turning last-minute guesswork into predictable milestones. Instead of relying on memory the night before departure, you separate long-lead formalities from final 48-hour packing and adapt every item to your destination climate, transport mode, and travel companions.',
          'Right below the table of contents, you can use the interactive checklist tool to check off completed items, filter by trip profile, copy your list, or print/save a PDF copy. The guide below walks through each stage, explaining key official regulations and practical packing trade-offs.',
        ],
      },
    },
    {
      id: 'cronograma-preparacao',
      title: {
        pt: 'Cronograma de preparação: o que fazer 60 dias, 15 dias, 48 horas antes e no dia',
        es: 'Cronograma de preparación: qué hacer 60 días, 15 días, 48 horas antes y el día de salida',
        en: 'Preparation timeline: what to handle 60 days, 15 days, 48 hours before, and on departure day',
      },
      content: {
        pt: [
          'Separar a organização da viagem em quatro janelas de tempo evita o acúmulo de pendências burocráticas na semana do embarque. Prazos de passaporte, vistos, vacinas com carência e manutenção do carro exigem antecedência; já conferência de previsão do tempo, check-in e montagem da mala funcionam melhor perto da data de saída.',
        ],
        es: [
          'Dividir la preparación en cuatro ventanas temporales evita que los trámites burocráticos se acumulen en la última semana. Renovar documentos, gestionar visas, aplicar vacunas con plazo mínimo o revisar el vehículo requiere semanas de margen, mientras que el pronóstico del clima, el check-in y el armado final de la maleta corresponden a los días previos.',
        ],
        en: [
          'Splitting trip prep into four distinct time windows keeps slow paperwork from colliding with final packing. Passport renewals, visa approvals, vaccines with waiting periods, and vehicle servicing need lead time, whereas weather checks, seat assignments, and packing belong in the final days.',
        ],
      },
      timeline: {
        pt: [
          {
            period: '30 a 60 dias antes',
            title: 'Documentação, vacinas e reservas centrais',
            summary: 'Resolva tudo o que depende de terceiros, prazos legais ou variação tarifária.',
            items: [
              'Conferir validade de RG/CIN, passaporte, CNH e exigência de visto ou autorização eletrônica.',
              'Aplicar vacinas obrigatórias na rota (febre amarela exige ao menos 10 dias antes para o CIVP).',
              'Emitir passagens, confirmar hospedagem, seguro-viagem e aluguel de carro com política clara.',
              'Estruturar o orçamento da viagem e providenciar cartões internacionais ou reserva em moeda.',
            ],
          },
          {
            period: '7 a 15 dias antes',
            title: 'Ajustes de roteiro, saúde e logística',
            summary: 'Momento de consolidar consultas médicas, conectividade e manutenção.',
            items: [
              'Solicitar receitas médicas atualizadas e comprar medicamentos de uso contínuo para todo o roteiro.',
              'Verificar previsão do tempo estendida para definir a lista real de roupas e calçados.',
              'Em viagens de carro, agendar revisão mecânica preventiva e checar pedágios da rota.',
              'Providenciar chip internacional/eSIM e confirmar autorizações de viagem de menores, se aplicável.',
            ],
          },
          {
            period: '48 horas antes',
            title: 'Montagem da mala, check-in e backup digital',
            summary: 'Feche a bagagem com calma e deixe comprovantes acessíveis sem depender de internet.',
            items: [
              'Fazer check-in on-line da companhia aérea, conferir restrições de peso e pesar a mala.',
              'Separar bagagem de mão com documentos, remédios, troca de roupa, líquidos (até 100 ml) e power bank.',
              'Salvar cópias off-line de reservas, passagens, apólice de seguro e mapas do destino.',
              'Confirmar avisos de viagem nos bancos e deixar cópia dos documentos com pessoa de confiança.',
            ],
          },
          {
            period: 'No dia da viagem',
            title: 'Conferência final da casa e embarque',
            summary: 'Checklist rápido antes de trancar a porta para sair sem dúvidas.',
            items: [
              'Desligar aparelhos não essenciais, fechar registro de gás, tirar o lixo e trancar janelas.',
              'Checar carteira, documentos físicos originais, chaves, celular carregado e fones.',
              'Conferir portão, terminal e horário atualizado de voo ou condições da rodovia antes de sair.',
              'Sair com margem extra para trânsito, despacho de bagagem e controle de segurança.',
            ],
          },
        ],
        es: [
          {
            period: '30 a 60 días antes',
            title: 'Documentación, vacunas y reservas principales',
            summary: 'Resuelve todo lo que depende de plazos legales, embajadas o disponibilidad.',
            items: [
              'Revisar vigencia del documento de identidad, pasaporte, licencia y requisitos de visa o autorización electrónica.',
              'Aplicar vacunas exigidas en destino o escalas (la fiebre amarilla requiere al menos 10 días de antelación).',
              'Emitir pasajes, confirmar alojamiento, seguro médico de viaje y alquiler de vehículo.',
              'Definir presupuesto total, tarjetas habilitadas para el exterior y fondo de imprevistos.',
            ],
          },
          {
            period: '7 a 15 días antes',
            title: 'Salud, conectividad y revisión del vehículo',
            summary: 'Etapa clave para recetas médicas, pronóstico climático y mantenimiento.',
            items: [
              'Conseguir recetas médicas vigentes y medicación habitual suficiente para toda la estancia.',
              'Consultar el pronóstico del tiempo para ajustar capas de abrigo, lluvia o traje de baño.',
              'En viajes por carretera, realizar control mecánico preventivo y verificar peajes o documentación.',
              'Contratar eSIM internacional y formalizar autorizaciones notariales si viajan menores.',
            ],
          },
          {
            period: '48 horas antes',
            title: 'Armado de maleta, check-in y respaldos',
            summary: 'Prepara el equipaje sin prisas y descarga tus comprobantes sin conexión.',
            items: [
              'Completar el check-in en línea y pesar tanto la maleta de cabina como la facturada.',
              'Armar el bolso de mano con documentos, fármacos, mudas de emergencia, líquidos (≤100 ml) y power bank.',
              'Guardar copias sin conexión de reservas, póliza de seguro y mapas descargados.',
              'Confirmar avisos bancarios de viaje y compartir itinerario básico con un familiar.',
            ],
          },
          {
            period: 'El día del viaje',
            title: 'Revisión de la casa y salida puntual',
            summary: 'Repaso breve antes de cerrar la puerta para salir con tranquilidad.',
            items: [
              'Desconectar equipos prescindibles, cerrar llave de gas, sacar residuos y verificar cerraduras.',
              'Comprobar billetera, documentos originales físicos, llaves y teléfono al 100 %.',
              'Revisar estado actualizado del vuelo o tránsito vial antes de salir hacia la terminal.',
              'Partir con margen holgado para filas de equipaje y controles de seguridad.',
            ],
          },
        ],
        en: [
          {
            period: '30–60 days before',
            title: 'Documents, vaccines & core bookings',
            summary: 'Clear anything bound by legal processing times, entry rules, or peak inventory.',
            items: [
              'Verify ID, passport validity (6-month rule where required), and visa/eTA authorizations.',
              'Schedule required travel vaccines early (yellow fever takes 10 days to become valid).',
              'Lock in flights, lodging, travel insurance, and rental vehicles with transparent terms.',
              'Map out total trip budget, payment cards, and initial currency planning.',
            ],
          },
          {
            period: '7–15 days before',
            title: 'Prescriptions, connectivity & vehicle checks',
            summary: 'Confirm health paperwork, extended forecasts, and transit logistics.',
            items: [
              'Refill regular medications and request signed prescriptions with generic drug names.',
              'Check 10–14 day weather forecasts to finalize layers, rainwear, or swimwear.',
              'For road trips, complete a preventive vehicle inspection and check toll tags.',
              'Set up an international eSIM/roaming plan and finalize minor travel consent letters if needed.',
            ],
          },
          {
            period: '48 hours before',
            title: 'Packing, online check-in & offline backups',
            summary: 'Pack methodically and store all travel confirmations offline.',
            items: [
              'Complete airline check-in, confirm terminal details, and weigh cabin/checked luggage.',
              'Pack carry-on with IDs, prescriptions, spare outfit, ≤100 ml liquids bag, and power bank.',
              'Save offline PDFs of bookings, insurance policy, emergency contacts, and downloaded maps.',
              'Notify banks if needed and share basic itinerary details with a trusted contact.',
            ],
          },
          {
            period: 'Departure day',
            title: 'Final home check & smooth departure',
            summary: 'Run one calm door-check before stepping out.',
            items: [
              'Unplug non-essential appliances, check taps and gas valve, empty trash, lock windows.',
              'Verify physical wallet, original ID/passport, keys, charged phone, and headphones.',
              'Check live flight status or highway traffic before heading to the airport or road.',
              'Leave early enough to absorb security queues, drop-off delays, or bad weather.',
            ],
          },
        ],
      },
    },
    {
      id: 'planejamento-e-reservas',
      title: {
        pt: 'Planejamento antecipado, reservas e comprovantes: a base da viagem tranquila',
        es: 'Planificación anticipada, reservas y comprobantes: la base de un viaje sin sobresaltos',
        en: 'Advance planning, bookings & confirmations: building a stress-free baseline',
      },
      content: {
        pt: [
          'Antes de abrir a mala no quarto, o checklist começa na verificação do roteiro e das políticas de cada reserva. Confira datas de entrada e saída nos hotéis, horários de check-in e check-out, regras de cancelamento, franquia exata de bagagem incluída na tarifa aérea e se há taxas locais pagas presencialmente no destino.',
          'Em viagens com múltiplos trechos ou escalas curtas, deixe um intervalo seguro entre voos comprados separadamente ou entre chegada de avião e retirada de carro alugado. Quando você viaja de ônibus ou pretende combinar voos econômicos com hospedagem, vale revisar também nosso guia sobre [como comprar passagens aéreas baratas](/blog/como-comprar-passagens-aereas-baratas) e entender quando compensa avaliar [pacotes de viagem baratos](/blog/pacotes-de-viagem-baratos).',
          'Reúna todas as confirmações — passagens, reservas de hospedagem, voucher de locadora, ingressos antecipados, traslado e apólice do seguro-viagem — em uma única pasta acessível sem internet no celular (em PDF) e em nuvem segura. Leve também uma cópia impressa simples dos comprovantes principais, especialmente em viagens internacionais nas quais a imigração pode pedir comprovação de hospedagem e passagem de volta antes mesmo de você conectar ao Wi-Fi do aeroporto.',
        ],
        es: [
          'Antes de abrir la maleta, el checklist empieza revisando las condiciones de cada reserva. Comprueba fechas exactas de entrada y salida, horarios de check-in, políticas de cancelación, equipaje incluido en tu tarifa aérea y posibles tasas municipales que se cobran en destino.',
          'Si tienes conexiones o traslados combinados, deja margen real entre vuelos emitidos por separado o entre aterrizaje y retiro de vehículo. Si aún estás comparando vuelos o paquetes, revisa también nuestras guías sobre [cómo comprar vuelos baratos](/es/blog/como-comprar-vuelos-baratos) y [paquetes de viaje baratos](/es/blog/paquetes-de-viaje-baratos).',
          'Reúne billetes, reservas de alojamiento, alquiler de auto, entradas y póliza de seguro en una carpeta sin conexión en tu teléfono y en la nube. En viajes internacionales conviene llevar además una copia impresa sencilla de la reserva de hotel y del vuelo de regreso por si migraciones los solicita al llegar.',
        ],
        en: [
          'Before a single shirt goes into your suitcase, confirm the fine print on every booking. Double-check check-in and check-out dates, baggage allowances tied to your fare class, cancellation windows, and any local resort or city taxes payable at arrival.',
          'For multi-leg itineraries, build realistic buffer times between separate tickets or airport transfers. If you are still comparing flights or bundled stays, see our guides on [how to find cheap flights](/en/blog/how-to-find-cheap-flights) and [evaluating vacation packages](/en/blog/cheap-vacation-packages).',
          'Keep flights, hotel confirmations, rental vouchers, attraction tickets, and insurance certificates in one offline-ready folder on your phone plus encrypted cloud storage. For international trips, carrying printed copies of lodging and return-flight confirmations remains smart practice at border control.',
        ],
      },
    },
    {
      id: 'documentos-passaporte-autorizacoes',
      title: {
        pt: 'Documentos pessoais, passaporte, vistos e autorizações de viagem',
        es: 'Documentos personales, pasaporte, visas y autorizaciones de viaje',
        en: 'Personal IDs, passports, visas & travel authorizations',
      },
      content: {
        pt: [
          'As exigências documentais mudam conforme o país de origem do viajante, o destino escolhido e a faixa etária de quem embarca. Em viagens domésticas no Brasil, adultos precisam portar documento oficial de identificação com foto válido e em bom estado — como RG, Carteira de Identidade Nacional (CIN), CNH ou passaporte.',
          'Para brasileiros que viajam a países do Mercosul e Estados associados (como Argentina, Uruguai, Paraguai, Chile, Peru, Colômbia, Bolívia e Equador), é aceito o passaporte válido ou o RG civil original em ótimo estado e com foto recente que permita identificação clara (geralmente emitido há menos de 10 anos). Atenção importante: a CNH e carteiras profissionais não substituem o RG nem o passaporte na imigração internacional.',
          'Já para destinos fora do Mercosul, o passaporte é obrigatório — e muitos países exigem pelo menos seis meses de validade restante na data de entrada ou de saída. Verifique ainda se há necessidade de visto consular prévio ou autorização eletrônica de viagem antes do embarque e jamais assuma que regras brasileiras se aplicam automaticamente em fronteiras estrangeiras.',
        ],
        es: [
          'Los requisitos documentales dependen de la nacionalidad del viajero, el país de destino y la edad de cada pasajero. En trayectos domésticos basta un documento nacional de identidad vigente y legible (o pasaporte), aunque las aerolíneas pueden rechazar credenciales deterioradas donde la fotografía no sea clara.',
          'Para viajes entre países del Mercosur y asociados (por ejemplo, de Brasil hacia Argentina, Uruguay, Paraguay o Chile), suele aceptarse la cédula/RG civil vigente en buen estado y con fotografía reciente además del pasaporte; sin embargo, la licencia de conducir nunca reemplaza al documento de viaje en controles migratorios.',
          'Para destinos fuera de acuerdos regionales, el pasaporte vigente es indispensable —con al menos seis meses de vigencia restante en muchos países— junto con visas o autorizaciones electrónicas previas cuando correspondan. Verifica siempre los requisitos oficiales para tu pasaporte concreto antes de emitir vuelos no reembolsables.',
        ],
        en: [
          'Identification rules vary depending on citizenship, destination border agreements, and passenger age. On domestic flights, adults must present a valid government-issued photo ID in good condition; on international trips, an unexpired passport is the universal standard—often required to remain valid for at least six months beyond your return date.',
          'Regional agreements occasionally allow national identity cards in place of passports (for example, Brazilian citizens entering Mercosur and associated South American states with a recent civil RG card), whereas driver’s licenses do not grant international border entry.',
          'Check visa rules, electronic travel authorizations, and entry requirements tied specifically to your passport nationality well before buying non-refundable fares. Do not assume rules from one country carry over elsewhere.',
        ],
      },
      subsections: {
        pt: [
          {
            title: 'Menores de idade: regras brasileiras de embarque nacional e internacional',
            paragraphs: [
              'Para viajantes que saem do Brasil com crianças ou adolescentes, as exigências seguem o Estatuto da Criança e do Adolescente (ECA), o CNJ e a fiscalização da Polícia Federal. Em viagens nacionais dentro do Brasil, menores de 16 anos acompanhados por ambos ou apenas um dos pais, ou por parentes até o 3º grau maiores de idade (como avós e tios, com comprovação documental do parentesco), não precisam de autorização escrita; já desacompanhados ou com terceiros sem parentesco exigem autorização formal dos responsáveis ou Autorização Eletrônica de Viagem (AEV). A partir dos 16 anos, o adolescente viaja pelo território nacional sem autorização, portando documento oficial com foto.',
              'Em viagens internacionais saindo do Brasil, a regra é mais rigorosa e vale para todos os menores de 18 anos: se viajar com ambos os pais, basta o documento válido do menor; se viajar com apenas um dos genitores, é obrigatória autorização expressa do outro genitor (em duas vias com firma reconhecida ou anotação prévia impressa no passaporte); se viajar sozinho ou com terceiros, exige autorização de ambos os pais. Crianças não embarcam para o exterior apenas com certidão de nascimento — mesmo no Mercosul é exigido RG ou passaporte.',
            ],
          },
          {
            title: 'Cópias de segurança e contatos consulares',
            paragraphs: [
              'Digitalize passaporte, RG, CNH, carteira de vacinação e cartões, salvando em nuvem protegida por senha. Em roteiros internacionais, anote também o endereço e o telefone de plantão do consulado ou embaixada do seu país no destino para eventual perda de passaporte.',
            ],
          },
        ],
        es: [
          {
            title: 'Viaje con menores de edad y permisos obligatorios',
            paragraphs: [
              'Cada país impone controles estrictos para prevenir traslados no autorizados de menores. En el caso de Brasil como referencia regional, dentro del territorio nacional los menores de 16 años que viajan sin padres ni familiares directos acreditados requieren autorización formal; en salidas internacionales, la exigencia alcanza a todos los menores de 18 años que no viajen con ambos progenitores.',
              'Ten en cuenta que la partida de nacimiento suele aceptarse solo en vuelos domésticos de niños pequeños, nunca para cruzar fronteras internacionales. Verifica con tiempo si necesitas permiso notarial, autorización electrónica o registro expreso en el pasaporte.',
            ],
          },
          {
            title: 'Respaldos digitales y contactos consulares',
            paragraphs: [
              'Guarda copias escaneadas de pasaportes, documentos y tarjetas en una carpeta cifrada en la nube y lleva anotado el contacto de emergencia del consulado correspondiente por si sufres un extravío durante el viaje.',
            ],
          },
        ],
        en: [
          {
            title: 'Traveling with minors and notarized parental consent',
            paragraphs: [
              'Border and aviation authorities enforce strict rules when minors travel without both parents. Under Brazilian rules, for example, domestic travel requires written authorization when children under 16 travel unaccompanied or with non-relatives, while international departures require signed authorization for anyone under 18 traveling with only one parent or third parties (unless expressly printed inside the passport).',
              'Birth certificates alone do not authorize international border crossings. Always confirm both your departure country’s exit rules and your destination’s minor entry requirements in advance.',
            ],
          },
          {
            title: 'Digital backups and embassy emergency numbers',
            paragraphs: [
              'Keep password-protected digital scans of passports, IDs, vaccination records, and insurance cards in cloud storage, and save your embassy or consulate emergency line in case a passport is lost or stolen.',
            ],
          },
        ],
      },
    },
    {
      id: 'organizacao-financeira',
      title: {
        pt: 'Organização financeira, câmbio, limites alfandegários e seguro-viagem',
        es: 'Organización financiera, cambio, límites aduaneros y seguro de viaje',
        en: 'Financial prep, currency, customs rules & travel insurance',
      },
      content: {
        pt: [
          'Definir como você vai pagar cada despesa antes de viajar evita bloqueios de cartão por suspeita de fraude, taxas excessivas na hora de converter moeda e surpresas no orçamento. Leve sempre pelo menos dois meios de pagamento independentes — guardados em lugares separados — combinando cartão internacional ou conta multimoeda, cartão reserva e uma quantia moderada em dinheiro em espécie para gorjetas, pequenos transportes ou locais sem maquininha.',
          'Em viagens internacionais envolvendo saída ou entrada no Brasil, lembre-se das normas da Receita Federal: portar valores em espécie acima de US$ 10.000 (ou equivalente em qualquer moeda) exige preenchimento obrigatório da Declaração Eletrônica de Bens do Viajante (e-DBV). No retorno ao Brasil, a cota geral de isenção para compras novas é de US$ 1.000 por via aérea ou marítima e de US$ 500 por via terrestre, fluvial ou lacustre (além da cota extra específica de US$ 1.000 em lojas francas/Free Shop na chegada aérea/marítima).',
          'Também vale contratar um seguro-viagem compatível com a duração e as atividades do roteiro — obrigatório para entrada em regiões como o Espaço Schengen na Europa (cobertura médica mínima de 30 mil euros) e indispensável fora do país, já que atendimentos médicos no exterior podem custar alto e governos não cobrem despesas hospitalares de turistas. Se você ainda está dimensionando quanto custará cada categoria da viagem, consulte nosso guia dedicado sobre [como calcular os custos de uma viagem](/blog/como-calcular-custos-de-uma-viagem) ou simule seus números diretamente na ferramenta abaixo.',
        ],
        es: [
          'Definir tus medios de pago antes de viajar evita bloqueos bancarios inesperados, comisiones abusivas al cambiar efectivo y desajustes en el presupuesto. Lleva siempre al menos dos alternativas independientes —guardadas por separado— combinando tarjeta habilitada o cuenta multidivisa, una tarjeta de respaldo y algo de efectivo en billetes pequeños para propinas y traslados cortos.',
          'En viajes internacionales recuerda revisar las normas aduaneras de tu país de origen y destino: por ejemplo, en Brasil portar más de US$ 10.000 en efectivo exige declaración electrónica previa (e-DBV), y la franquicia libre de impuestos al regreso aéreo/marítimo es de US$ 1.000 (o US$ 500 por vía terrestre).',
          'Contrata además un seguro de viaje acorde con tus actividades —obligatorio en zonas como el Espacio Schengen europeo con cobertura mínima de 30.000 euros e indispensable en cualquier país extranjero ante gastos médicos elevados—. Para profundizar en cifras por día, revisa nuestra guía sobre [cómo calcular el costo de un viaje](/es/blog/como-calcular-el-costo-de-un-viaje) o prueba la calculadora interactiva.',
        ],
        en: [
          'Planning how you will pay before departure protects you against sudden fraud freezes, unfavorable airport exchange booths, and budget drift. Always carry at least two independent payment methods stored separately—typically a travel-friendly debit/credit or multi-currency card, a backup card, and modest local cash in small bills for tips or cash-only vendors.',
          'When crossing international borders, review customs duty allowances and cash-declaration thresholds in both departure and arrival countries (for instance, carrying over USD 10,000 in cash into or out of Brazil requires an electronic e-DBV customs declaration, and returning duty-free shopping allowances are USD 1,000 by air/sea or USD 500 overland).',
          'Secure active travel medical insurance matching your destination and planned activities—mandatory in regions like Europe’s Schengen Area (minimum €30,000 coverage) and critical anywhere abroad where medical care must be paid out of pocket. To build out daily spending figures without guesswork, read our full guide on [how to calculate travel costs](/en/blog/how-to-calculate-travel-costs) or launch the calculator below.',
        ],
      },
      toolCallout: {
        view: 'calculator',
        kicker: {
          pt: 'Ferramenta financeira integrada',
          es: 'Herramienta financiera integrada',
          en: 'Integrated budget tool',
        },
        title: {
          pt: 'Calculadora de Orçamento de Viagem',
          es: 'Calculadora de Presupuesto de Viaje',
          en: 'Travel Budget Calculator',
        },
        description: {
          pt: 'Estime hospedagem, transporte, alimentação, passeios e reserva para imprevistos conforme o número de viajantes e dias do roteiro.',
          es: 'Estima alojamiento, transporte, comidas, excursiones y margen para imprevistos según cantidad de viajeros y días.',
          en: 'Estimate lodging, transport, dining, activities, and contingency buffer by trip duration and group size.',
        },
        ctaLabel: {
          pt: 'Abrir calculadora de orçamento',
          es: 'Abrir calculadora de presupuesto',
          en: 'Open budget calculator',
        },
      },
    },
    {
      id: 'roupas-calcados-e-organizacao',
      title: {
        pt: 'Roupas, calçados e organização inteligente da mala',
        es: 'Ropa, calzado y organización inteligente del equipaje',
        en: 'Clothing, footwear & smart luggage packing',
      },
      content: {
        pt: [
          'O método mais eficiente para não exagerar no volume de bagagem é montar uma paleta neutra em que todas as partes de cima combinem com todas as calças, bermudas ou saias. Em viagens de até sete dias, raramente faz sentido carregar um conjunto diferente por dia sem reaproveitamento; planeje combinações por camadas e inclua apenas uma ou duas peças extras de margem.',
          'Organizadores de mala em cubos (packing cubes), saquinhos para calçados e sacos específicos para roupa suja economizam espaço e evitam que você precise desfazer a bagagem inteira para achar uma camiseta. Dê prioridade absoluta a pelo menos um par de calçados já amaciado para caminhar longas distâncias — estrear tênis ou bota durante a viagem é uma das causas mais comuns de bolhas que comprometem passeios inteiros.',
          'Se o roteiro for longo ou combinar trabalho com lazer, vale verificar antes se a hospedagem oferece lavanderia ou serviço de passar roupas: lavar peças básicas no meio da viagem reduz drasticamente o peso da bagagem e facilita viajar apenas com mala de mão.',
        ],
        es: [
          'La manera más práctica de evitar el exceso de peso es armar un guardarropa cápsula donde casi todas las prendas superiores combinen con los pantalones o faldas. Para viajes de una semana no hace falta llevar ropa sin repetir: apuesta por prendas versátiles en capas y deja solo uno o dos cambios de margen.',
          'Los organizadores de equipaje (packing cubes), bolsas independientes para calzado y una funda para ropa usada mantienen el orden y evitan desarmar toda la valija cada mañana. Prioriza siempre un par de zapatillas o zapatos ya probados y cómodos para caminar varios kilómetros; estrenar calzado en destino suele arruinar jornadas enteras por ampollas.',
          'En viajes largos conviene comprobar si el hotel o departamento dispone de lavandería: lavar algunas prendas a mitad de ruta permite viajar ligero e incluso prescindir de facturar equipaje en bodega.',
        ],
        en: [
          'The fastest way to cut bag weight is packing a mix-and-match capsule wardrobe where every top pairs cleanly with every bottom. For trips up to a week, repeating core pieces across days with one or two spares beats overpacking bulky single-use outfits.',
          'Modular packing cubes, shoe bags, and a lightweight laundry pouch keep your suitcase organized so you never have to unpack everything to grab one shirt. Always pack at least one pair of well-broken-in walking shoes—breaking in new footwear mid-trip is the quickest route to painful blisters.',
          'For trips longer than a week, check whether your hotel or apartment offers laundry access. Doing one quick wash mid-trip often lets you travel carry-on only and avoid checked baggage fees.',
        ],
      },
    },
    {
      id: 'higiene-medicamentos-saude',
      title: {
        pt: 'Higiene pessoal, medicamentos e cuidados com a saúde em viagem',
        es: 'Higiene personal, medicamentos y cuidados de salud en viaje',
        en: 'Toiletries, prescription medications & travel health care',
      },
      content: {
        pt: [
          'Na nécessaire de higiene pessoal, transfira shampoos, cremes e protetor solar para frascos pequenos ou versões sólidas sempre que for viajar com pouca bagagem, lembrando de embalar líquidos em saquinhos vedados para evitar vazamentos por diferença de pressão no avião ou sacolejos na estrada. Confira ainda se o hotel já oferece secador e itens básicos de banho para não duplicar volume.',
          'Com medicamentos, a regra de ouro é dupla: leve sempre os remédios de uso contínuo na bagagem de mão (nunca na mala despachada, sujeita a extravios ou atrasos) e mantenha tudo dentro das embalagens originais, acompanhado da respectiva receita médica.',
          'Em viagens internacionais, a atenção deve ser ainda maior: muitos países controlam rigorosamente substâncias psicotrópicas, estimulantes ou analgésicos fortes. Peça ao médico uma receita com o nome genérico (princípio ativo) e, se possível, tradução em inglês ou no idioma do destino; confirme antes junto ao consulado se há restrição específica. Por fim, verifique na Anvisa se o país de destino ou escala exige o Certificado Internacional de Vacinação ou Profilaxia (CIVP) contra febre amarela — emitido gratuitamente pelo Meu SUS Digital ou portal Gov.br após vacinação feita com pelo menos 10 dias de antecedência.',
        ],
        es: [
          'En el neceser de aseo conviene utilizar envases compactos o productos sólidos para ahorrar peso y espacio, colocando los líquidos dentro de bolsas herméticas para evitar derrames por cambios de presión en vuelo o vibración en carretera. Comprueba además qué amenidades provee tu alojamiento.',
          'Con los medicamentos aplican dos reglas básicas: lleva siempre tus tratamientos continuos dentro del equipaje de mano (nunca en la maleta facturada) y consérvalos en sus cajas o blísters originales junto con la receta médica.',
          'En viajes al exterior, ciertos analgésicos, ansiolíticos o medicamentos para déficit de atención están sujetos a restricciones aduaneras estrictas. Lleva prescripción médica con el principio activo genérico (idealmente traducida al inglés) y consulta requisitos sanitarios previos, como el Certificado Internacional de Vacunación (CIVP) contra la fiebre amarilla exigido por varios países y emitido en Brasil por Anvisa con al menos 10 días de antelación tras la vacuna.',
        ],
        en: [
          'For toiletries, decant liquids into leak-proof travel bottles or opt for solid bars where practical, and seal bottles inside zip bags so altitude pressure changes do not ruin your clothes. Check ahead to see whether your accommodation provides hair dryers and basic bath items.',
          'When packing medications, keep two rules non-negotiable: carry all essential and daily prescriptions in your carry-on bag (never in checked luggage that could be delayed), and leave pills in their original labeled packaging with your doctor’s prescription.',
          'International rules on controlled substances—including certain sleep aids, ADHD medications, and strong painkillers—can be strict. Carry a signed prescription listing generic active ingredients (translated into English or the destination language) and verify import rules with the destination embassy. Also confirm yellow fever CIVP or other vaccination requirements well ahead of departure (yellow fever certification generally requires vaccination at least 10 days before travel).',
        ],
      },
    },
    {
      id: 'bagagem-mao-eletronicos-conectividade',
      title: {
        pt: 'Bagagem de mão, eletrônicos, energia e conectividade',
        es: 'Equipaje de mano, electrónica, adaptadores y conectividad',
        en: 'Carry-on essentials, electronics, power & connectivity',
      },
      content: {
        pt: [
          'Pense na bagagem de mão como seu kit de autonomia para sobreviver às primeiras 24 ou 48 horas caso uma mala despachada atrase: documentos originais, dinheiro, cartões, óculos extras, carregadores, medicamentos essenciais, itens básicos de higiene e ao menos uma muda completa de roupa íntima e camiseta devem ir sempre com você.',
          'Atenção crítica de segurança aérea para eletrônicos: segundo normas da ANAC e da OACI adotadas mundialmente, carregadores portáteis (power banks) e baterias de lítio avulsas são estritamente proibidos na bagagem despachada e devem viajar exclusivamente na bagagem de mão, com terminais protegidos contra curto-circuito. No Brasil, o padrão permite até dois power banks de até 100 Wh por passageiro na cabine (entre 100 Wh e 160 Wh exige autorização prévia da empresa aérea; acima de 160 Wh é proibido), sem recarregar o power bank nas tomadas da aeronave.',
          'Antes de embarcar, confira também o padrão de tomada elétrica e voltagem do país visitado para levar o adaptador correto e pense na conectividade desde o pouso: baixar mapas off-line do destino, salvar tradutores básicos e configurar um eSIM ou plano de roaming internacional antes de sair de casa evita ficar desconectado ao chamar transporte ou localizar a hospedagem.',
        ],
        es: [
          'Diseña tu equipaje de mano como un kit de autonomía para las primeras 24 a 48 horas en caso de que la maleta facturada sufra retrasos: documentos originales, dinero, tarjetas, gafas de repuesto, cargadores, medicación crítica, aseo básico y al menos una muda completa deben ir siempre contigo en cabina.',
          'Nota crítica de seguridad aérea: conforme a la normativa OACI/ANAC, las baterías de litio sueltas y cargadores portátiles (power banks) están estrictamente prohibidos en el equipaje facturado en bodega y deben transportarse únicamente en el equipaje de mano con polos protegidos (por lo general hasta dos unidades de hasta 100 Wh sin autorización previa, y nunca recargándolos a bordo).',
          'Verifica el tipo de enchufe y voltaje del destino para incluir un adaptador universal confiable, descarga mapas sin conexión y deja configurado un eSIM internacional o plan de datos antes de despegar para moverte conectado desde el aterrizaje.',
        ],
        en: [
          'Treat your carry-on bag as a 24-to-48-hour self-sufficiency kit in case checked luggage is delayed: keep passports, cash, cards, spare glasses, chargers, prescription medicine, essential toiletries, and at least one fresh change of clothes in the cabin with you.',
          'Critical aviation safety rule: under international ICAO and ANAC regulations, spare lithium batteries and portable power banks are strictly banned from checked baggage and must stay inside your carry-on with terminals protected against short-circuiting. Most carriers permit up to two spare power banks under 100 Wh per passenger without prior approval (100–160 Wh requires airline clearance; above 160 Wh is prohibited) and prohibit charging power banks onboard.',
          'Verify destination outlet shapes and voltage so you pack the right universal adapter, download offline city maps before leaving home Wi-Fi, and activate an international eSIM or roaming pass prior to boarding so navigation and ride-hailing work the moment you land.',
        ],
      },
    },
    {
      id: 'viagens-internacionais-vs-nacionais',
      title: {
        pt: 'Diferenças práticas entre checklists de viagens internacionais e nacionais',
        es: 'Diferencias prácticas entre checklists de viajes internacionales y nacionales',
        en: 'Key differences between international and domestic travel checklists',
      },
      content: {
        pt: [
          'Embora roupas e higiene tenham base semelhante, o nível de exigência formal muda bastante quando você cruza uma fronteira internacional. Em viagens dentro do Brasil — seja para o litoral catarinense em [Bombinhas](/blog/o-que-fazer-em-bombinhas) e [Florianópolis](/blog/o-que-fazer-em-florianopolis), para o litoral fluminense em [Búzios](/blog/o-que-fazer-em-buzios) e [Angra dos Reis e Ilha Grande](/blog/o-que-fazer-em-angra-dos-reis-e-ilha-grande) ou para a Serra Gaúcha em [Gramado](/blog/o-que-fazer-em-gramado) e [Canela](/blog/o-que-fazer-em-canela) — o planejamento foca em documento válido com foto, carteira do plano de saúde ou Meu SUS Digital, meios de pagamento habituais e logística de clima e transporte.',
          'Em viagens internacionais — como roteiros para [Buenos Aires](/blog/o-que-fazer-em-buenos-aires), [Santiago do Chile](/blog/o-que-fazer-em-santiago-chile) ou destinos fora da América do Sul — somam-se camadas decisivas: passaporte ou RG dentro da validade aceita pelo país, eventuais vistos/autorizações eletrônicas, seguro-viagem ativo, adaptador de tomada, conectividade internacional (eSIM ou roaming), receitas traduzidas e atenção às regras de alfândega e líquidos de 100 ml no embarque.',
        ],
        es: [
          'Aunque la base de vestimenta e higiene sea similar, cruzar una frontera internacional añade requisitos formales clave. En desplazamientos nacionales dentro de Brasil —como rutas costeras por [Bombinhas](/es/blog/que-hacer-en-bombinhas), [Florianópolis](/es/blog/que-hacer-en-florianopolis), [Búzios](/es/blog/que-hacer-en-buzios) o [Angra dos Reis e Ilha Grande](/es/blog/que-hacer-en-angra-dos-reis-e-ilha-grande), o escapadas de sierra a [Gramado](/es/blog/que-hacer-en-gramado) y [Canela](/es/blog/que-hacer-en-canela)— la logística gira en torno al documento vigente, cobertura médica nacional y adaptación climática.',
          'En viajes internacionales —como [Buenos Aires](/es/blog/que-hacer-en-buenos-aires), [Santiago de Chile](/es/blog/que-hacer-en-santiago-de-chile) o destinos fuera de Sudamérica— se suman pasaporte o cédula aceptada, visados o autorizaciones electrónicas, seguro de viaje obligatorio o recomendado, adaptadores eléctricos, eSIM internacional, recetas traducidas y límites de líquidos en cabina y aduanas.',
        ],
        en: [
          'While clothing and basic toiletries overlap, crossing international borders adds strict regulatory checkpoints. Domestic trips—whether coastal escapes like [Bombinhas](/en/blog/things-to-do-in-bombinhas), [Florianópolis](/en/blog/things-to-do-in-florianopolis), [Búzios](/en/blog/things-to-do-in-buzios), and [Angra dos Reis & Ilha Grande](/en/blog/things-to-do-in-angra-dos-reis-and-ilha-grande) or mountain retreats in [Gramado](/en/blog/things-to-do-in-gramado) and [Canela](/en/blog/things-to-do-in-canela)—focus on domestic photo ID, local health coverage, everyday payment cards, and weather gear.',
          'International journeys—such as visiting [Buenos Aires](/en/blog/things-to-do-in-buenos-aires), [Santiago](/en/blog/things-to-do-in-santiago-chile), or overseas destinations—add passport validity checks, visas/eTAs, active travel insurance, plug adapters, international eSIM data, translated prescriptions, 100 ml cabin liquid limits, and customs allowance checks.',
        ],
      },
    },
    {
      id: 'aviao-vs-carro',
      title: {
        pt: 'Viagens de avião x viagens de carro (e cruzeiros): ajustes específicos no checklist',
        es: 'Viajes en avión vs. viajes en auto (y cruceros): ajustes específicos al checklist',
        en: 'Air travel vs. road trips (and cruises): transport-specific adjustments',
      },
      content: {
        pt: [
          'Em viagens de avião, cada centímetro e quilo importa: confira previamente as dimensões e o limite da mala de mão (no Brasil, a referência padrão mais adotada para cabine é até 10 kg em dimensões aproximadas de 55 × 35 × 25 cm, além de um item pessoal sob o assento, variando conforme tarifa e companhia) e se a sua passagem inclui bagagem despachada. Em voos internacionais, todos os líquidos, géis e aerossóis levados na cabine devem estar em frascos de no máximo 100 ml dentro de um único saco plástico transparente vedado de até 1 litro — frascos maiores parcialmente cheios costumam ser retidos na inspeção de raio-X. Vai embarcar em navio? Confira também as particularidades de embarque e bagagem em [como funciona um cruzeiro](/blog/como-funciona-um-cruzeiro).',
          'Já nas viagens de carro, a flexibilidade de bagagem é maior, mas o checklist ganha um bloco mecânico e documental obrigatório: CNH válida, CRLV-e do veículo salvo off-line, apólice de seguro auto com telefone de assistência 24h, revisão preventiva de pneus (inclusive estepe), freios, fluidos e luzes, além de tag de pedágio ou dinheiro trocado, suporte veicular de celular, água e lanches para a estrada. Use a calculadora abaixo para estimar distância, consumo e pedágios antes de pegar a rodovia.',
        ],
        es: [
          'En viajes en avión mandan el peso, las medidas y la seguridad de cabina: verifica con antelación el límite de tu tarifa (en aerolíneas brasileñas y sudamericanas el estándar de cabina suele rondar los 10 kg y 55 × 35 × 25 cm más un artículo personal) y confirma si incluye maleta en bodega. En vuelos internacionales, líquidos, geles y aerosoles en cabina deben ir en envases de hasta 100 ml dentro de una sola bolsa transparente de 1 litro. Si tu viaje incluye navegación marítima, repasa también [cómo funciona un crucero](/es/blog/como-funciona-un-crucero).',
          'En viajes en auto ganas flexibilidad de carga, pero debes incorporar un bloque mecánico y legal específico: licencia de conducir vigente, documentación del vehículo disponible sin conexión, seguro automotor y auxilio en ruta, control preventivo de neumáticos (incluido el auxilio), frenos y fluidos, además de telepeaje o efectivo, soporte de teléfono, agua y provisiones. Calcula distancia, combustible y peajes con nuestra herramienta antes de salir a la ruta.',
        ],
        en: [
          'On flights, weight limits and cabin security drive your packing decisions: check your fare’s exact carry-on dimensions and weight allowance (commonly 10 kg / 55 × 35 × 25 cm in Brazil plus one under-seat personal item, though budget fares vary globally) and confirm whether checked luggage is included. For international flights, keep all cabin liquids, gels, and aerosols in ≤100 ml (3.4 oz) containers inside one clear 1-liter zip bag. Planning a voyage at sea? Check our companion guide on [how a cruise works](/en/blog/how-a-cruise-works).',
          'On road trips, cargo room is more forgiving, so your checklist shifts toward mechanical readiness and roadside documents: valid driver’s license, offline vehicle registration, auto insurance and 24/7 roadside assistance numbers, tire/spare pressure and brake fluid checks, toll tags or cash, phone dashboard mount, drinking water, and road snacks. Use the calculator below to estimate distance, fuel, and tolls before hitting the highway.',
        ],
      },
      toolCallout: {
        view: 'route-calculator',
        kicker: {
          pt: 'Planejamento rodoviário',
          es: 'Planificación en ruta',
          en: 'Road trip planning',
        },
        title: {
          pt: 'Calculadora de Rota, Combustível e Pedágios',
          es: 'Calculadora de Ruta, Combustible y Peajes',
          en: 'Route, Fuel & Toll Calculator',
        },
        description: {
          pt: 'Calcule distância, tempo estimado de direção, litros de combustível, pedágios e divisão dos custos por passageiro antes de viajar de carro.',
          es: 'Calcula distancia, tiempo de conducción, litros de combustible, peajes y reparto de gastos por pasajero antes de salir en auto.',
          en: 'Calculate driving distance, estimated hours, fuel consumption, tolls, and per-passenger cost splits before your road trip.',
        },
        ctaLabel: {
          pt: 'Calcular rota e combustível',
          es: 'Calcular ruta y combustible',
          en: 'Calculate route & fuel',
        },
      },
    },
    {
      id: 'praia-frio-e-criancas',
      title: {
        pt: 'Adaptações do checklist para praia, frio e viagens com crianças',
        es: 'Adaptaciones del checklist para playa, frío y viajes con niños',
        en: 'Checklist adjustments for beach, cold weather & family travel with kids',
      },
      content: {
        pt: [
          'O clima e a composição do grupo alteram drasticamente o que merece espaço na mala. Ativar os filtros no checklist interativo no topo deste guia já filtra esses itens automaticamente, mas vale entender a lógica de prioridade em cada cenário:',
        ],
        es: [
          'El clima del destino y quiénes integran el grupo cambian por completo la lista prioritaria. Activar los filtros del checklist interactivo al inicio de esta guía ajusta los ítems automáticamente, y aquí tienes la lógica práctica detrás de cada escenario:',
        ],
        en: [
          'Destination climate and travel companions fundamentally reshape what belongs in your bag. Toggling the filters in the interactive checklist above adapts your list automatically, and here is the reasoning behind each profile:',
        ],
      },
      subsections: {
        pt: [
          {
            title: 'Destinos de praia e litoral',
            paragraphs: [
              'Priorize tecidos leves e respiráveis, duas a três mudas de roupa de banho (para dar tempo de secar entre mergulhos), toalha de microfibra ou canga compacta, bolsa estanque ou saco impermeável para proteger celular e peças molhadas, óculos escuros com proteção UV real, chapéu, camiseta com proteção solar e protetor solar adequado — em áreas de preservação marinha e recifes, dê preferência a protetores minerais biodegradáveis.',
            ],
          },
          {
            title: 'Destinos de frio e serra',
            paragraphs: [
              'Em vez de levar vários casacos pesados que lotam a mala, adote o sistema de três camadas: primeira camada térmica justa ao corpo para reter calor, segunda camada isolante (fleece ou lã) e terceira camada corta-vento e impermeável. Não subestime extremidades — meias térmicas, gorro, luvas, cachecol e calçado com solado antiderrapante fazem mais diferença no conforto térmico do que um suéter extra, além de protetor labial e hidratante para o ar seco.',
            ],
          },
          {
            title: 'Viagens com crianças',
            paragraphs: [
              'Na bagagem de mão, concentre pelo menos duas mudas extras de roupa para imprevistos, lenços umedecidos, sacos vedados para peças sujas, lanches familiares à criança, garrafinha/mamadeira, antitérmico pediátrico com orientação médica e passatempos sem depender de Wi-Fi. Nunca deixe documentação da criança e autorizações de viagem para a última semana.',
            ],
          },
        ],
        es: [
          {
            title: 'Destinos de playa y costa',
            paragraphs: [
              'Elige telas frescas y de secado rápido, dos o tres trajes de baño para alternar mientras se secan, toalla de microfibra, bolsa estanca para proteger teléfono y ropa húmeda, sombrero, gafas con filtro UV real y protector solar (preferentemente mineral biodegradable si visitas reservas marinas o arrecifes).',
            ],
          },
          {
            title: 'Destinos de frío y montaña',
            paragraphs: [
              'En lugar de llenar la maleta con múltiples abrigos gruesos, viste por tres capas: camiseta térmica pegada al cuerpo, capa intermedia aislante (polar o lana) y chaqueta exterior cortaviento e impermeable. Protege bien extremidades con medias térmicas, gorro, guantes, bufanda y calzado antideslizante, además de bálsamo labial y crema hidratante.',
            ],
          },
          {
            title: 'Viajes con niños',
            paragraphs: [
              'En el bolso de cabina o mochila del trayecto lleva mudas completas extra, toallitas húmedas, bolsas para ropa sucia, snacks conocidos, botella o mamadera, medicación pediátrica con receta y juegos o descargas sin conexión. Revisa con varias semanas de antelación la documentación del menor y cualquier permiso necesario.',
            ],
          },
        ],
        en: [
          {
            title: 'Beach & coastal getaways',
            paragraphs: [
              'Focus on breathable fabrics, two to three swimsuits so each dries between swims, a compact microfiber towel, a wet-dry pouch for wet gear and electronics, UV-protective sunglasses, a sun hat, UPF sun shirt, and reef-conscious sunscreen when snorkeling or visiting coastal reserves.',
            ],
          },
          {
            title: 'Cold weather & mountain trips',
            paragraphs: [
              'Skip packing multiple heavy coats and rely on a three-layer system instead: a moisture-wicking thermal base layer, an insulating fleece or wool mid-layer, and a wind- and water-resistant outer shell. Extremities lose heat fastest—thermal socks, gloves, beanie, scarf, and grippy boots do more for warmth than extra sweaters, alongside lip balm and rich moisturizer.',
            ],
          },
          {
            title: 'Traveling with children',
            paragraphs: [
              'Keep spare outfits, wet wipes, sealed bags for messy clothes, familiar snacks, refillable cups or bottles, pediatric fever medication with dosing notes, and offline entertainment inside your carry-on. Confirm child IDs and notarized consent requirements weeks before departure.',
            ],
          },
        ],
      },
    },
    {
      id: 'cuidados-casa-e-erros-comuns',
      title: {
        pt: 'Cuidados antes de sair de casa e principais erros de organização',
        es: 'Cuidados antes de salir de casa y errores más frecuentes al organizar un viaje',
        en: 'Home checks before leaving & common packing mistakes to avoid',
      },
      content: {
        pt: [
          'Nos minutos que antecedem a saída, a pressa costuma fazer com que detalhes domésticos simples passem despercebidos. Retire o lixo orgânico e esvazie alimentos perecíveis da geladeira, feche registros de água que não precisem ficar abertos (observando aparelhos essenciais), feche o gás, tire equipamentos eletrônicos não essenciais da tomada contra oscilações elétricas e deixe chave reserva e contato do roteiro com alguém de confiança.',
          'Ao mesmo tempo, evitar seis erros recorrentes de preparação economiza dinheiro, filas e contratempos no aeroporto ou na estrada:',
        ],
        es: [
          'En los últimos minutos antes de salir, las prisas hacen olvidar tareas domésticas elementales. Saca la basura orgánica, retira perecederos de la heladera, cierra llaves de paso de gas o agua innecesarias, desenchufa electrodomésticos prescindibles ante posibles picos eléctricos y deja una copia de llaves junto con tu itinerario básico a alguien de confianza.',
          'Evitar además seis errores habituales de organización ahorra tasas inesperadas, demoras y contratiempos:',
        ],
        en: [
          'In the rush out the door, simple household checks are easy to skip. Empty organic trash and clear perishables from the fridge, shut off non-essential water or gas valves, unplug vulnerable electronics against power surges, lock windows cleanly, and leave a spare key plus itinerary info with someone you trust.',
          'Steering clear of six frequent planning mistakes also prevents extra fees and airport headaches:',
        ],
      },
      table: {
        pt: {
          caption: 'Principais erros de preparação e como evitá-los',
          headers: ['Erro comum', 'Impacto prático', 'Como prevenir no checklist'],
          rows: [
            [
              'Deixar remédios ou power bank na mala despachada',
              'Risco de ficar sem medicação no extravio e retenção da bateria de lítio no raio-X',
              'Manter medicamentos contínuos (com receita) e até 2 power banks (≤100 Wh) sempre na bagagem de mão',
            ],
            [
              'Não conferir regras de documento de menores ou Mercosul',
              'Impedimento de embarque no balcão ou guichê da Polícia Federal',
              'Checar validade de RG/passaporte (6 meses quando exigido) e autorizações 30–60 dias antes',
            ],
            [
              'Levar frascos acima de 100 ml na cabine em voo internacional',
              'Descarte obrigatório no controle de segurança do aeroporto',
              'Transferir líquidos/géis para frascos ≤100 ml dentro de 1 saco transparente de 1 litro',
            ],
            [
              'Fazer a mala sem checar previsão do tempo e franquia da tarifa',
              'Cobrança cara de excesso de bagagem no aeroporto ou roupas inadequadas',
              'Pesar a mala pronta 48 h antes e montar peças combináveis em camadas',
            ],
            [
              'Depender de um único cartão e não salvar reservas off-line',
              'Bloqueio inesperado deixa o viajante sem meio de pagamento ou comprovantes na chegada',
              'Levar 2 cartões distintos, dinheiro trocado e PDFs salvos off-line no celular',
            ],
            [
              'Ignorar seguro-viagem ou revisão prévia do carro',
              'Gastos médicos elevados no exterior ou pane mecânica no meio da rodovia',
              'Contratar apólice adequada ao destino e revisar pneus, estepe e freios 15 dias antes',
            ],
          ],
        },
        es: {
          caption: 'Errores frecuentes de organización y cómo prevenirlos',
          headers: ['Error frecuente', 'Consecuencia práctica', 'Cómo evitarlo en el checklist'],
          rows: [
            [
              'Guardar medicamentos o power bank en la maleta facturada',
              'Pérdida temporal de fármacos si se demora la maleta y retención de baterías de litio',
              'Llevar siempre medicación con receta y baterías de litio (≤100 Wh) en cabina',
            ],
            [
              'No revisar vigencia documental o permisos de menores',
              'Imposibilidad de abordar o cruzar frontera el mismo día de salida',
              'Validar vigencia de cédula/pasaporte y permisos notariales con 30–60 días de margen',
            ],
            [
              'Llevar envases mayores a 100 ml en cabina internacional',
              'Decomiso inmediato en el control de seguridad aeroportuario',
              'Pasar líquidos y geles a frascos ≤100 ml dentro de una bolsa transparente de 1 L',
            ],
            [
              'Empacar sin verificar clima real ni franquicia de tarifa aérea',
              'Pagos elevados por sobrepeso en mostrador o vestimenta inadecuada',
              'Pesar la maleta 48 h antes y armar prendas versátiles por capas',
            ],
            [
              'Depender de una sola tarjeta y de Wi-Fi para ver reservas',
              'Bloqueo bancario o falta de datos al presentar reservas en migraciones',
              'Separar 2 tarjetas distintas, efectivo chico y carpeta sin conexión en el móvil',
            ],
            [
              'Viajar sin seguro médico o sin revisión mecánica en ruta',
              'Facturas médicas impagables en el exterior o avería en carretera',
              'Emitir póliza acorde al destino y revisar neumáticos, auxilio y frenos 15 días antes',
            ],
          ],
        },
        en: {
          caption: 'Common packing mistakes and how to prevent them',
          headers: ['Common mistake', 'Real-world consequence', 'Checklist safeguard'],
          rows: [
            [
              'Packing prescriptions or power banks in checked bags',
              'Delayed access to medicine or lithium battery removal at security',
              'Keep prescription meds and spare lithium power banks (≤100 Wh) in carry-on only',
            ],
            [
              'Overlooking passport validity or minor consent letters',
              'Denied boarding at check-in or exit control before the trip even starts',
              'Verify 6-month passport validity, visas, and minor letters 30–60 days ahead',
            ],
            [
              'Bringing >100 ml containers in international carry-on',
              'Confiscation and disposal at airport security screening',
              'Pack liquids/gels in ≤100 ml (3.4 oz) bottles inside one 1 L clear zip bag',
            ],
            [
              'Packing without checking forecasts or fare bag limits',
              'Costly overweight airport fees or missing cold/rain gear',
              'Weigh bags 48 hours ahead and pack mix-and-match layers',
            ],
            [
              'Relying on one bank card and live Wi-Fi for bookings',
              'Card freeze leaves you stranded or unable to show confirmations at customs',
              'Carry two separate payment cards, modest cash, and offline PDF confirmations',
            ],
            [
              'Skipping travel insurance or pre-trip car maintenance',
              'High out-of-pocket overseas medical bills or roadside breakdowns',
              'Confirm active coverage and inspect tires, spare, and brakes 15 days out',
            ],
          ],
        },
      },
    },
    {
      id: 'conclusao-checklist-viagem',
      title: {
        pt: 'Personalize seu checklist, salve em PDF e viaje mais leve',
        es: 'Personaliza tu checklist, guárdalo en PDF y viaja más ligero',
        en: 'Tailor your checklist, save a PDF copy & travel lighter',
      },
      content: {
        pt: [
          'Organizar uma viagem com antecedência não significa engessar o roteiro nem perder a espontaneidade; pelo contrário, resolver documentos, orçamento, saúde e bagagem no tempo certo libera energia para você aproveitar o destino desde o primeiro minuto.',
          'Volte ao [checklist interativo de viagem](#checklist-interativo) no início desta página sempre que começar a planejar um novo embarque: combine os filtros para o perfil da viagem, marque os avanços no seu navegador sem precisar criar conta e utilize os botões de copiar lista ou imprimir em PDF na véspera da partida.',
        ],
        es: [
          'Organizar un viaje con antelación no vuelve rígido el recorrido; al contrario, dejar resueltos documentos, presupuesto, salud y equipaje a tiempo libera energía para disfrutar del destino desde el primer instante.',
          'Regresa al [checklist interactivo de viaje](#checklist-interativo) al comienzo de esta página cada vez que planifiques una nueva escapada: combina los filtros según tu perfil, marca avances directamente en tu navegador sin registros y copia o imprime en PDF la versión final antes de partir.',
        ],
        en: [
          'Preparing systematically does not make a trip rigid—quite the opposite. Handling documents, budgets, health paperwork, and packing on schedule frees up your attention to enjoy the destination from the moment you arrive.',
          'Return to the [interactive travel checklist](#checklist-interativo) near the top of this page whenever a new trip takes shape: toggle the filters for your trip profile, track progress directly in your browser with no account required, and copy or print a PDF copy right before you zip your bag.',
        ],
      },
    },
  ],
  faqs: {
    pt: [
      {
        question: 'Qual é a regra de líquidos e power banks na bagagem de mão em voos?',
        answer:
          'Em voos internacionais partindo ou passando por aeroportos brasileiros (norma ANAC alinhada à OACI), líquidos, géis, pastas e aerossóis na bagagem de mão devem estar em frascos de até 100 ml cada, acondicionados em um único saco plástico transparente vedado de até 1 litro (com exceções como medicamentos com receita e alimentação infantil). Já power banks e baterias de lítio avulsas são proibidos na mala despachada e devem ir exclusivamente na bagagem de mão, respeitando o limite de até 2 unidades de até 100 Wh por passageiro e sem uso/recarga a bordo.',
      },
      {
        question: 'Posso viajar para países do Mercosul usando apenas a CNH ou certidão de nascimento?',
        answer:
          'Não. Para entrar em países do Mercosul e associados (como Argentina, Uruguai, Paraguai e Chile), brasileiros podem apresentar passaporte válido ou Cédula de Identidade civil (RG) original em bom estado e com foto recente (geralmente emitida há menos de 10 anos). CNH e certidão de nascimento não são aceitas para imigração internacional.',
      },
      {
        question: 'Quando é obrigatória autorização de viagem para menores de idade no Brasil?',
        answer:
          'Em viagens nacionais dentro do Brasil, adolescentes a partir de 16 anos viajam sem autorização portando documento com foto; menores de 16 anos precisam de autorização formal apenas quando viajam desacompanhados ou com terceiros que não sejam pais, responsáveis nem parentes até 3º grau comprovados. Em viagens internacionais, todos os menores de 18 anos que não estiverem acompanhados por ambos os pais exigem autorização expressa (com firma reconhecida em duas vias ou registro no passaporte), fiscalizada pela Polícia Federal.',
      },
      {
        question: 'Com quanta antecedência devo tomar a vacina de febre amarela para emitir o CIVP?',
        answer:
          'A vacina contra febre amarela precisa ser tomada com pelo menos 10 dias de antecedência da viagem para ter validade internacional. Após a aplicação e o registro no sistema de saúde, o Certificado Internacional de Vacinação ou Profilaxia (CIVP) pode ser obtido digitalmente pelo Meu SUS Digital ou pelo portal Gov.br (Anvisa), com validade vitalícia conforme diretriz da OMS.',
      },
      {
        question: 'Qual o limite de dinheiro em espécie sem declaração ao sair ou entrar no Brasil?',
        answer:
          'Segundo a Receita Federal, é permitido entrar ou sair do Brasil portando até o equivalente a US$ 10.000 em espécie (somando reais e moedas estrangeiras) sem necessidade de declaração. Valores superiores exigem preenchimento obrigatório da Declaração Eletrônica de Bens do Viajante (e-DBV) e apresentação no canal de fiscalização correspondente.',
      },
      {
        question: 'Como funciona o salvamento do checklist interativo desta página?',
        answer:
          'O checklist interativo salva suas marcações e filtros combinados localmente no navegador do seu dispositivo (via localStorage), usando identificadores estáveis que preservam seu progresso mesmo ao alternar o idioma da página entre português, espanhol e inglês — sem exigir login nem coletar dados pessoais.',
      },
    ],
    es: [
      {
        question: '¿Cuál es la regla para líquidos y baterías portátiles (power banks) en cabina?',
        answer:
          'En vuelos internacionales, los líquidos, geles y aerosoles en equipaje de mano deben ir en envases de hasta 100 ml dentro de una sola bolsa transparente con cierre de hasta 1 litro (salvo medicación con receta o alimentos infantiles). Por seguridad OACI/ANAC, las baterías de litio sueltas y power banks están prohibidos en el equipaje facturado y deben viajar únicamente en cabina (por norma general hasta 2 unidades de hasta 100 Wh sin autorización previa).',
      },
      {
        question: '¿Sirve la licencia de conducir o partida de nacimiento para cruzar fronteras en el Mercosur?',
        answer:
          'No. Para viajar entre países del Mercosur y asociados se exige pasaporte vigente o documento nacional de identidad civil (DNI/cédula/RG vigente en buen estado y con foto reconocible). Las licencias de conducir y partidas de nacimiento no son válidas para controles migratorios internacionales.',
      },
      {
        question: '¿Con cuánta antelación se debe aplicar la vacuna contra la fiebre amarilla?',
        answer:
          'Para que el Certificado Internacional de Vacunación o Profilaxis (CIVP) tenga validez en frontera, la vacuna contra la fiebre amarilla debe aplicarse al menos 10 días antes de la fecha de embarque. Según la OMS, la validez del certificado es vitalicia.',
      },
      {
        question: '¿Cómo llevar medicamentos recetados en un viaje internacional?',
        answer:
          'Transpórtalos siempre en tu equipaje de mano, dentro de sus cajas o blísters originales y acompañados de la receta médica donde conste el principio activo genérico. En viajes al exterior conviene llevar la prescripción traducida al inglés y revisar si el país exige permiso previo para psicotrópicos o analgésicos controlados.',
      },
      {
        question: '¿Mis marcas del checklist interactivo se pierden si cambio de idioma o recargo la página?',
        answer:
          'No. El progreso y los filtros seleccionados se guardan automáticamente en el almacenamiento local de tu navegador con identificadores estables entre español, portugués e inglés, sin necesidad de cuenta ni registro.',
      },
    ],
    en: [
      {
        question: 'What are the cabin rules for liquids and portable power banks on flights?',
        answer:
          'On international flights, cabin liquids, gels, pastes, and aerosols must stay in containers of 100 ml (3.4 oz) or less inside a single clear 1-liter zip bag, with medical and baby-feeding exceptions. Under ICAO and ANAC safety standards, spare lithium batteries and portable power banks are banned from checked bags and must stay in your carry-on (typically up to 2 units under 100 Wh without airline clearance, and never charged onboard).',
      },
      {
        question: 'Can a domestic driver’s license replace a passport for international travel?',
        answer:
          'No. Driver’s licenses are not valid international travel documents at border immigration. International travel requires an unexpired passport—typically valid for at least 6 months past departure or return—unless a specific bilateral agreement accepts a national civil identity card (such as Mercosur member travel with a recent RG/DNI).',
      },
      {
        question: 'How early should I get the yellow fever vaccine before international travel?',
        answer:
          'Yellow fever vaccination must be administered at least 10 days prior to departure for the International Certificate of Vaccination or Prophylaxis (CIVP) to become valid at border checks. Under WHO guidelines, a single valid yellow fever CIVP remains valid for life.',
      },
      {
        question: 'How should I pack prescription medications for international trips?',
        answer:
          'Always carry essential and daily medications in your carry-on bag inside their original labeled containers alongside your signed doctor’s prescription listing generic drug names. Translate controlled-substance prescriptions into English (or the destination language) and check embassy rules for restricted medications.',
      },
      {
        question: 'Will my interactive checklist progress stay saved if I switch languages or refresh?',
        answer:
          'Yes. Checked items and active filters are stored locally in your browser via stable item IDs, preserving your exact progress across English, Portuguese, and Spanish without requiring sign-up or personal data.',
      },
    ],
  },
  sources: [
    {
      label: 'ANAC — Bagagem de mão, líquidos em voos internacionais e baterias de lítio',
      url: 'https://www.gov.br/anac/pt-br/assuntos/passageiros/bagagem',
      labelByLang: {
        pt: 'ANAC — Bagagem de mão, líquidos em voos internacionais e baterias de lítio',
        es: 'ANAC Brasil — Equipaje de mano, líquidos en vuelos internacionales y baterías de litio',
        en: 'ANAC Brazil — Carry-on baggage, international cabin liquids, and lithium battery rules',
      },
      description: 'Agência Nacional de Aviação Civil: dimensões, limites de 100 ml e regras de segurança para power banks na cabine.',
      descriptionByLang: {
        pt: 'Agência Nacional de Aviação Civil: dimensões, limites de 100 ml e regras de segurança para power banks na cabine.',
        es: 'Agencia Nacional de Aviación Civil de Brasil: medidas de cabina, regla de 100 ml y prohibición de power banks en bodega.',
        en: 'Brazil’s National Civil Aviation Agency: cabin limits, 100 ml liquid rules, and lithium power bank restrictions.',
      },
    },
    {
      label: 'Polícia Federal — Passaporte e autorização de viagem para menores',
      url: 'https://www.gov.br/pf/pt-br/assuntos/passaporte',
      labelByLang: {
        pt: 'Polícia Federal — Passaporte e autorização de viagem para menores',
        es: 'Policía Federal de Brasil — Pasaporte y autorización de viaje para menores',
        en: 'Brazilian Federal Police — Passports and minor travel authorization rules',
      },
      description: 'Requisitos oficiais de emissão de passaporte e controle migratório brasileiro para crianças e adolescentes.',
      descriptionByLang: {
        pt: 'Requisitos oficiais de emissão de passaporte e controle migratório brasileiro para crianças e adolescentes.',
        es: 'Requisitos oficiales de pasaporte y control migratorio brasileño para menores de edad.',
        en: 'Official passport issuance rules and Brazilian exit requirements for traveling minors.',
      },
    },
    {
      label: 'Portal Consular (MRE / Itamaraty) — Documentos no exterior e seguro-viagem',
      url: 'https://www.gov.br/mre/pt-br/assuntos/portal-consular',
      labelByLang: {
        pt: 'Portal Consular (MRE / Itamaraty) — Documentos no exterior e seguro-viagem',
        es: 'Portal Consular (Itamaraty) — Documentos en el exterior y seguro de viaje',
        en: 'Brazilian Consular Portal (MRE) — International travel documents & medical insurance guidance',
      },
      description: 'Orientações consulares sobre aceitação de RG no Mercosul, vistos, alertas de viagem e seguro médico.',
      descriptionByLang: {
        pt: 'Orientações consulares sobre aceitação de RG no Mercosul, vistos, alertas de viagem e seguro médico.',
        es: 'Orientación consular sobre documento civil en Mercosur, visados, alertas y cobertura médica internacional.',
        en: 'Official guidance on Mercosur ID acceptance, visas, travel alerts, and overseas medical coverage.',
      },
    },
    {
      label: 'Anvisa / Gov.br — Certificado Internacional de Vacinação ou Profilaxia (CIVP)',
      url: 'https://www.gov.br/pt-br/servicos/obter-o-certificado-internacional-de-vacinacao-e-profilaxia',
      labelByLang: {
        pt: 'Anvisa / Gov.br — Certificado Internacional de Vacinação ou Profilaxia (CIVP)',
        es: 'Anvisa / Gov.br — Certificado Internacional de Vacunación (CIVP)',
        en: 'Anvisa / Gov.br — International Certificate of Vaccination (CIVP)',
      },
      description: 'Regras de prazo mínimo de 10 dias da vacina de febre amarela e emissão digital gratuita.',
      descriptionByLang: {
        pt: 'Regras de prazo mínimo de 10 dias da vacina de febre amarela e emissão digital gratuita.',
        es: 'Plazo mínimo de 10 días tras la vacuna contra la fiebre amarilla y emisión digital gratuita.',
        en: '10-day advance vaccination rule for yellow fever and digital CIVP issuance.',
      },
    },
    {
      label: 'Receita Federal — Guia do Viajante, cota de isenção e e-DBV',
      url: 'https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/viagens-internacionais/guia-do-viajante',
      labelByLang: {
        pt: 'Receita Federal — Guia do Viajante, cota de isenção e e-DBV',
        es: 'Receita Federal — Guía del Viajero, franquicia aduanera y e-DBV',
        en: 'Brazilian Federal Revenue (Receita Federal) — Traveler Guide, duty limits & e-DBV',
      },
      description: 'Cotas de US$ 1.000 (aéreo/marítimo) e US$ 500 (terrestre) e declaração obrigatória acima de US$ 10.000 em espécie.',
      descriptionByLang: {
        pt: 'Cotas de US$ 1.000 (aéreo/marítimo) e US$ 500 (terrestre) e declaração obrigatória acima de US$ 10.000 em espécie.',
        es: 'Franquicias aduaneras de US$ 1.000 / US$ 500 y declaración obligatoria de efectivo superior a US$ 10.000.',
        en: 'Duty-free limits (USD 1,000 air/sea, USD 500 overland) and mandatory cash declarations above USD 10,000.',
      },
    },
  ],
  relatedInternalLinks: [
    {
      label: 'Calculadora de Orçamento de Viagem',
      path: '/calculadora-orcamento',
      view: 'calculator',
      description: 'Estime hospedagem, alimentação, passeios e reserva para imprevistos.',
      labelByLang: {
        pt: 'Calculadora de Orçamento de Viagem',
        es: 'Calculadora de Presupuesto de Viaje',
        en: 'Travel Budget Calculator',
      },
      descriptionByLang: {
        pt: 'Estime hospedagem, alimentação, passeios e reserva para imprevistos.',
        es: 'Estima alojamiento, comidas, actividades y margen de emergencia.',
        en: 'Estimate lodging, meals, activities, and contingency buffer.',
      },
    },
    {
      label: 'Calculadora de Rota e Combustível',
      path: '/calculadora-rota',
      view: 'route-calculator',
      description: 'Planeje distância, litros de combustível, pedágios e rateio para viagens de carro.',
      labelByLang: {
        pt: 'Calculadora de Rota e Combustível',
        es: 'Calculadora de Ruta y Combustible',
        en: 'Route & Fuel Calculator',
      },
      descriptionByLang: {
        pt: 'Planeje distância, litros de combustível, pedágios e rateio para viagens de carro.',
        es: 'Calcula distancia, combustible, peajes y reparto para viajes en auto.',
        en: 'Estimate distance, fuel consumption, tolls, and road trip splits.',
      },
    },
    {
      label: 'Como calcular os custos de uma viagem e organizar seu orçamento',
      path: '/blog/como-calcular-custos-de-uma-viagem',
      view: 'article',
      slug: 'como-calcular-custos-de-uma-viagem',
      description: 'Método completo de orçamento, planilha modelo, câmbio e divisão por pessoa.',
      labelByLang: {
        pt: 'Como calcular os custos de uma viagem e organizar seu orçamento',
        es: 'Cómo calcular el costo de un viaje y organizar tu presupuesto',
        en: 'How to calculate travel costs and organize your trip budget',
      },
      descriptionByLang: {
        pt: 'Método completo de orçamento, planilha modelo, câmbio e divisão por pessoa.',
        es: 'Método paso a paso para calcular gastos reales, planilla y divisas.',
        en: 'Step-by-step method for real travel costs, spreadsheets, and splits.',
      },
    },
    {
      label: 'Como comprar passagens aéreas baratas com estratégia',
      path: '/blog/como-comprar-passagens-aereas-baratas',
      view: 'article',
      slug: 'como-comprar-passagens-aereas-baratas',
      description: 'Compare tarifas com e sem bagagem despachada antes de fechar a compra.',
      labelByLang: {
        pt: 'Como comprar passagens aéreas baratas com estratégia',
        es: 'Cómo comprar vuelos baratos con estrategia',
        en: 'How to find cheap flights strategically',
      },
      descriptionByLang: {
        pt: 'Compare tarifas com e sem bagagem despachada antes de fechar a compra.',
        es: 'Compara tarifas con y sin equipaje antes de emitir boletos.',
        en: 'Compare fare tiers with and without checked luggage before booking.',
      },
    },
    {
      label: 'Como funciona um cruzeiro: embarque, cabines e bagagens',
      path: '/blog/como-funciona-um-cruzeiro',
      view: 'article',
      slug: 'como-funciona-um-cruzeiro',
      description: 'Tudo o que você precisa conferir antes de embarcar em uma viagem marítima.',
      labelByLang: {
        pt: 'Como funciona um cruzeiro: embarque, cabines e bagagens',
        es: 'Cómo funciona un crucero: embarque, cabinas y equipaje',
        en: 'How a cruise works: boarding, cabins, and luggage',
      },
      descriptionByLang: {
        pt: 'Tudo o que você precisa conferir antes de embarcar em uma viagem marítima.',
        es: 'Todo lo que debes revisar antes de embarcar en un viaje en crucero.',
        en: 'Everything to double-check before boarding your sea voyage.',
      },
    },
    {
      label: 'Pacotes de viagem baratos: quando valem a pena',
      path: '/blog/pacotes-de-viagem-baratos',
      view: 'article',
      slug: 'pacotes-de-viagem-baratos',
      description: 'Critérios objetivos para conferir o que está incluído antes de fechar pacote.',
      labelByLang: {
        pt: 'Pacotes de viagem baratos: quando valem a pena',
        es: 'Paquetes de viaje baratos: cuándo convienen',
        en: 'Cheap vacation packages: when they are worth it',
      },
      descriptionByLang: {
        pt: 'Critérios objetivos para conferir o que está incluído antes de fechar pacote.',
        es: 'Criterios prácticos para revisar qué incluye cada paquete.',
        en: 'Practical checkpoints to verify inclusions before booking bundles.',
      },
    },
  ],
};
