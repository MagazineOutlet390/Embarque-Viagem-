/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { TravellerProfile } from '../types';
import type { AffiliatePartner } from '../lib/affiliateCatalog';

export const travellerProfilesData: TravellerProfile[] = [
  {
    id: 'familias',
    slug: 'familias',
    title: {
      pt: 'Viagens em Família',
      es: 'Viajes en Familia',
      en: 'Family Journeys',
    },
    description: {
      pt: 'Praias de mar calmo como piscinas, pousadas com estrutura ampla, atividades seguras para crianças e acessibilidade descomplicada.',
      es: 'Playas calmas, posadas familiares con amplios jardines y actividades seguras para todas las edades.',
      en: 'Tranquil wave-free shores, spacious family-friendly lodgings, and secure activities for children.',
    },
    icon: 'Users',
    recommendedDestinations: ['bombinhas', 'itapema', 'porto-belo'],
  },
  {
    id: 'casais',
    slug: 'casais-romanticos',
    title: {
      pt: 'Casais & Lua de Mel',
      es: 'Parejas & Escapadas Románticas',
      en: 'Couples & Romantic Retreats',
    },
    description: {
      pt: 'Bistrôs intimistas à luz de velas, pousadas boutique com vista para enseadas secretas e pores do sol inesquecíveis.',
      es: 'Posadas boutique, cenas íntimas junto al mar y atardeceres de postal.',
      en: 'Candlelit coastal tables, boutique cliffside hideaways, and golden hour coastal walks.',
    },
    icon: 'Heart',
    recommendedDestinations: ['buzios', 'florianopolis', 'angra-dos-reis'],
  },
  {
    id: 'solo',
    slug: 'viajantes-solo',
    title: {
      pt: 'Viagens Solo & Imersão',
      es: 'Viajeros Solos & Desconexión',
      en: 'Solo Travelers & Slow Living',
    },
    description: {
      pt: 'Segurança, trilhas contemplativas, cafés acolhedores e facilidade para circular e se conectar com a comunidade local.',
      es: 'Seguridad, caminatas en la naturaleza, cafés literarios y facilidad de movilidad.',
      en: 'Safety, inspiring nature trails, friendly coastal cafés, and authentic local immersion.',
    },
    icon: 'Compass',
    recommendedDestinations: ['florianopolis', 'bombinhas', 'buzios'],
  },
  {
    id: 'aventura-natureza',
    slug: 'aventura-natureza',
    title: {
      pt: 'Ecoturismo & Vivências Náuticas',
      es: 'Ecoturismo & Deportes Náuticos',
      en: 'Eco-Adventures & Ocean Sports',
    },
    description: {
      pt: 'Mergulho autônomo, surf em praias agrestes, travessias de caiaque e expedições de veleiro em reservas biológicas.',
      es: 'Buceo, surf en playas desiertas y expediciones en velero por reservas marinas.',
      en: 'Scuba diving in protected reserves, wild surf breaks, sea kayaking, and sailing expeditions.',
    },
    icon: 'Waves',
    recommendedDestinations: ['bombinhas', 'angra-dos-reis', 'florianopolis'],
  },
];

// Add entries after confirming the program, advertiser ID, link, markets and placements.
export const affiliatePartnersData: readonly AffiliatePartner[] = [];
