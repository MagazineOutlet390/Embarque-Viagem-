import type { Language } from '../types';

export type CalculatorKind = 'route' | 'budget';

interface CalculatorEditorial {
  title: string;
  description: string;
  heading: string;
  sections: Array<[string, string]>;
  faq: Array<[string, string]>;
  related: string;
  guide: string;
}

export const calculatorEditorial: Record<CalculatorKind, Record<Language, CalculatorEditorial>> = {
  route: {
    pt: {
      title: 'Calculadora de combustível e pedágio para viagem de carro',
      description: 'Informe a distância da viagem, o consumo e o preço do litro. Estime litros, combustível, pedágios informados, custo por km e valor por pessoa.',
      heading: 'Como calcular o gasto de combustível na viagem',
      sections: [
        ['Use a distância do seu trajeto', 'Consulte no seu aplicativo de navegação a distância rodoviária de ida pelo caminho que pretende seguir. Digite essa distância e selecione ida ou ida e volta. Se a volta for por outro caminho, calcule os trechos separadamente.'],
        ['Fórmula para combustível, pedágio e custo por km', 'Divida a distância total pelo consumo em km/L para obter litros. Multiplique os litros pelo preço do litro e some os pedágios dos trechos que vai percorrer. Divida o total pelos quilômetros para obter o custo por km, ou pelo número de ocupantes para dividir a despesa igualmente.'],
        ['Exemplo com quatro ocupantes', 'Para uma ida de 250 km, consumo de 10 km/L e preço de R$ 6/L, são 25 L e R$ 150 de combustível. Em ida e volta, são 50 L e R$ 300. Se os pedágios do percurso completo somarem R$ 40, a estimativa fica em R$ 340, ou R$ 85 por ocupante e R$ 0,68 por km.'],
        ['Consumo real do veículo', 'Use o rendimento que você observou com o combustível escolhido. Gasolina e etanol podem render quantidades de quilômetros diferentes no mesmo carro. Para diesel, use o rendimento medido do seu veículo. Congestionamento, carga, subidas e ar-condicionado podem alterar o consumo.'],
      ],
      faq: [
        ['Posso calcular em milhas e galões?', 'Sim. Selecione milhas e galões americanos e informe o rendimento em mpg US. A distância dividida pelo mpg dá os galões necessários. Informe o preço por galão americano.'],
        ['Como incluir pedágios?', 'Consulte as tarifas do caminho para sua categoria de veículo e some as cobranças dos sentidos que vai percorrer. Informe esse valor uma vez. Com o campo vazio, a estimativa inclui somente combustível.'],
      ],
      related: 'Montar o orçamento completo da viagem', guide: 'Guia para calcular as despesas da viagem',
    },
    es: {
      title: 'Calculadora de gasolina y peajes para viajar en auto',
      description: 'Ingresa el kilometraje, el rendimiento y el precio del combustible. Estima litros, costo por kilómetro y gasto por persona, con peajes opcionales.',
      heading: 'Cómo calcular el gasto de gasolina de un viaje',
      sections: [
        ['Consulta el kilometraje de ida', 'Abre en tu app de navegación el recorrido por carretera que vas a seguir. Usa la distancia de ida y elige si quieres estimar solo ese trayecto o también el regreso. Si piensas volver por otra ruta, calcula cada tramo por separado.'],
        ['Del rendimiento al costo por kilómetro', 'Divide los kilómetros totales entre el rendimiento en km/L para obtener litros. Multiplica por el precio del litro y agrega los peajes que correspondan. Divide el resultado entre los kilómetros recorridos para calcular el costo por km o entre los ocupantes para repartir el gasto.'],
        ['Ejemplo de ida y vuelta con peajes', 'Un viaje de 100 km de ida y 100 km de regreso requiere 20 L a 10 km/L. Si el litro cuesta 1,25 unidades de la moneda elegida, el combustible cuesta 25. Con 5 de peajes para todo el trayecto, son 30 en total y 15 por persona si viajan dos.'],
        ['Gasolina, diésel y condiciones de manejo', 'Usa el rendimiento habitual de tu auto con el combustible que realmente cargas. Si el vehículo admite etanol, mide su rendimiento por separado. Compara viajes similares: la altura, la carga y el tráfico pueden cambiar el consumo.'],
      ],
      faq: [
        ['¿Puedo usar millas y mpg?', 'Sí. Elige millas y galones estadounidenses. Ingresa las millas de ida, el rendimiento en mpg US y el precio por galón estadounidense.'],
        ['¿Qué importe de peajes debo ingresar?', 'Suma las tarifas de tu categoría de vehículo en los tramos que usarás. Para ida y vuelta, incluye los cobros de ambos sentidos. Si dejas el campo vacío, la estimación incluye únicamente combustible.'],
      ],
      related: 'Armar un presupuesto para todo el viaje', guide: 'Guía para estimar los gastos del viaje',
    },
    en: {
      title: 'Road Trip Gas Cost Calculator with Tolls and Cost per Mile',
      description: 'Enter your one-way mileage, MPG, and gas price to estimate gallons, fuel cost, optional tolls, cost per mile, and each traveler’s share.',
      heading: 'How to estimate gas costs for a road trip',
      sections: [
        ['Get your one-way mileage', 'Open the driving itinerary in your navigation app and enter its one-way mileage. Choose round trip to double that distance. If your return drive follows a different itinerary, estimate the two drives separately.'],
        ['Calculate gallons, total cost, and cost per mile', 'Divide total miles by miles per US gallon to estimate gallons. Multiply by your price per gallon and add the tolls you enter for the entire drive. Divide by total miles for cost per mile or by the number of travelers for an equal share.'],
        ['Example for a weekend drive', 'A 150-mile drive each way is 300 miles round trip. At 25 mpg and $4 per US gallon, you need 12 gallons for an estimated $48. Add $12 in tolls and the trip costs $60, or $20 each for three travelers and $0.20 per mile.'],
        ['Choose fuel economy for the conditions', 'Use observed mileage for your car, truck, or rental under comparable conditions. Gasoline, diesel, and ethanol blends can yield different fuel economy. Towing, stop-and-go traffic, steep grades, and a loaded vehicle can increase fuel use.'],
      ],
      faq: [
        ['Can I use kilometers and liters?', 'Yes. Select kilometers and liters, enter fuel economy in km/L, and use a price per liter. Select the currency used by your fuel and toll estimates.'],
        ['How should I enter tolls?', 'Look up rates for your route and vehicle class. Enter a single total for all legs you are calculating. A blank toll field gives a fuel-only estimate.'],
      ],
      related: 'Plan the rest of your trip budget', guide: 'Read the travel cost planning guide',
    },
  },
  budget: {
    pt: {
      title: 'Calculadora de Orçamento de Viagem por Pessoa e por Dia',
      description: 'Planeje hospedagem, alimentação, transporte, passeios e seguro. Estime o total da viagem, a reserva para imprevistos e o gasto diário por pessoa.',
      heading: 'Como montar um orçamento de viagem',
      sections: [
        ['Separe noites, dias e viajantes', 'Conte as noites que serão cobradas na hospedagem e os dias em que terá refeições e passeios. A calculadora estima quartos com dois viajantes por quarto. Em família, ajuste os gastos individuais conforme as necessidades de cada viajante.'],
        ['Organize despesas únicas e recorrentes', 'Inclua passagens, seguro viagem e bagagem como gastos únicos quando forem pagos uma vez. Para alimentação e passeios, use a frequência diária quando fizer sentido. Marque como individual uma despesa que cada pessoa paga e como compartilhado um valor que cobre o grupo.'],
        ['Calcule a reserva e o custo diário', 'Some hospedagem, alimentação, transporte, passeios e extras. Multiplique o subtotal pelo percentual de reserva e some ao subtotal. Divida pelo número de pessoas e depois pelos dias para obter o gasto diário por pessoa. Exemplo: R$ 2.000 mais 10% dão R$ 2.200. Para duas pessoas em cinco dias, são R$ 220 por pessoa por dia.'],
        ['Importe combustível e pedágios em reais', 'Na ferramenta rodoviária, selecione BRL e use a opção de levar a estimativa ao orçamento. O valor importado substitui a linha de transporte estimado. Registre separadamente apenas os deslocamentos que ficaram fora do cálculo rodoviário.'],
      ],
      faq: [
        ['Como planejar uma viagem internacional?', 'Consolide seus custos em reais para alimentar a ferramenta e informe a taxa de câmbio manualmente para visualizar o resultado na moeda selecionada. Confira a cotação e os encargos do meio de pagamento.'],
        ['As estimativas são preços de reserva?', 'As faixas do litoral brasileiro ajudam a iniciar o orçamento. Use valores cotados ao planejar quanto precisa reservar.'],
      ],
      related: 'Estimar combustível e pedágios da viagem', guide: 'Ler o guia completo de orçamento de viagem',
    },
    es: {
      title: 'Calculadora de Presupuesto de Viaje por Persona y Día',
      description: 'Organiza alojamiento, comidas, transporte, paseos y seguro. Estima el presupuesto total, la reserva para imprevistos y el gasto por persona y día.',
      heading: 'Cómo armar un presupuesto para viajar',
      sections: [
        ['Días, noches y habitaciones', 'Cuenta las noches de alojamiento por separado de los días de comidas y actividades. La estimación usa hasta dos viajeros por habitación. Para un viaje familiar, revisa qué gastos cambian según la edad o la cantidad de personas.'],
        ['Gastos del grupo y gastos individuales', 'Registra los boletos de avión, el equipaje o el seguro de viaje como gastos únicos cuando correspondan. Para comidas, paseos y otros gastos habituales, usa una frecuencia diaria. Marca una tarifa compartida si cubre al grupo completo.'],
        ['Fondo para imprevistos y costo por día', 'Suma alojamiento, comidas, transporte, actividades y extras. Agrega la reserva calculada como porcentaje del subtotal. Divide el total entre viajeros y días. Por ejemplo, un subtotal de 2.000 BRL más 10 % da 2.200 BRL, o 220 BRL por persona y día para dos viajeros durante cinco días.'],
        ['Trae los costos de un viaje en auto', 'Calcula gasolina y peajes en BRL y elige llevar la estimación al presupuesto. El importe importado reemplaza la línea de transporte estimado. Agrega un traslado aparte si quedó fuera de ese cálculo.'],
      ],
      faq: [
        ['¿Cómo manejo los gastos en otra moneda?', 'Consolida los valores de entrada en reales brasileños y escribe manualmente el tipo de cambio para ver el resultado en otra moneda. Incluye las comisiones que correspondan.'],
        ['¿De dónde vienen las cifras iniciales?', 'Las estimaciones se basan en rangos para destinos del litoral brasileño. Consulta precios para tus fechas antes de hacer una reserva.'],
      ],
      related: 'Calcular gasolina y peajes del viaje', guide: 'Consultar la guía de gastos para viajar',
    },
    en: {
      title: 'Travel Budget Calculator for Total and Daily Trip Costs',
      description: 'Plan lodging, meals, transportation, activities, and travel insurance. Estimate your total vacation budget, contingency, and daily cost per traveler.',
      heading: 'How to build a travel budget',
      sections: [
        ['Count days and nights separately', 'Price lodging by the number of nights and meals by the number of travel days. The lodging estimate allows up to two travelers per room. For a solo trip, one traveler covers the full room cost. For a family trip, check which expenses are shared and which are charged per person.'],
        ['Add one-time and daily expenses', 'Enter airfare, baggage, and travel insurance as one-time expenses when paid once. Use daily entries for recurring activities or extras. A group expense applies once for the group, and a per-traveler expense scales with the number of people.'],
        ['Work out the contingency and the daily cost', 'Add lodging, meals, transportation, activities, and extras, then add the contingency percentage. Divide by travelers and days for the daily cost per person. A BRL 2,000 subtotal with a 10% contingency becomes BRL 2,200, or BRL 220 per person per day for two travelers over five days.'],
        ['Import a driving estimate in Brazilian reais', 'Calculate gas and tolls in BRL and choose to use the estimate in your budget. The imported amount replaces the estimated transportation line. Enter separate transfers or fares only if they were excluded from your driving estimate.'],
      ],
      faq: [
        ['How do I budget in another currency?', 'Enter your costs in Brazilian reais and provide an exchange rate to display the budget in a different currency. Account for any card or exchange fees in your plan.'],
        ['Are the starting estimates booking prices?', 'The calculator uses planning ranges for destinations on the Brazilian coast. Confirm lodging, flight, and activity quotes for your own dates.'],
      ],
      related: 'Estimate gas and tolls for your road trip', guide: 'Read the full guide to estimating trip costs',
    },
  },
};
