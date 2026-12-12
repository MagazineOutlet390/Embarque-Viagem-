/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from '../types';
import { trackNewsletterSignup } from './analytics';

export type NewsletterUiStatus = 'idle' | 'loading' | 'received' | 'error';

export interface NewsletterSubmitInput {
  name: string;
  email: string;
  language: Language;
  source: string;
  consentGiven: boolean;
  honeypotWebsite?: string;
}

export interface NewsletterSubmitOutcome {
  uiStatus: NewsletterUiStatus;
  message: string;
  shouldResetForm: boolean;
  analyticsFired: boolean;
}

export interface NewsletterConfirmOutcome {
  confirmed: boolean;
  message: string;
  analyticsFired: boolean;
}

const CLIENT_EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export const NEWSLETTER_UI_COPY: Record<
  Language,
  {
    receivedTitle: string;
    receivedMessage: string;
    invalidEmail: string;
    consentRequired: string;
    rateLimited: string;
    serviceUnavailable: string;
    consentSeparateNote: string;
    honeypotLabel: string;
    confirmNeutralInvalid: string;
  }
> = {
  pt: {
    receivedTitle: 'Solicitação recebida',
    receivedMessage:
      'Solicitação recebida. Caso necessário, você receberá instruções por e-mail.',
    invalidEmail: 'Informe um endereço de e-mail válido.',
    consentRequired: 'É necessário marcar o consentimento para receber a newsletter por e-mail.',
    rateLimited: 'Muitas tentativas em sequência. Aguarde alguns minutos antes de tentar novamente.',
    serviceUnavailable:
      'O serviço de newsletter está temporariamente indisponível. Tente novamente em alguns instantes.',
    consentSeparateNote:
      'Consentimento exclusivo para envio editorial por e-mail, independente das preferências de cookies de análise.',
    honeypotLabel: 'Deixe este campo em branco',
    confirmNeutralInvalid:
      'Não foi possível validar este link de confirmação. Ele pode ter expirado ou já ter sido utilizado.',
  },
  es: {
    receivedTitle: 'Solicitud recibida',
    receivedMessage:
      'Solicitud recibida. Si es necesario, recibirás instrucciones por correo electrónico.',
    invalidEmail: 'Ingresa una dirección de correo electrónico válida.',
    consentRequired: 'Es obligatorio confirmar el consentimiento para recibir la newsletter por correo.',
    rateLimited: 'Demasiados intentos seguidos. Espera unos minutos antes de volver a intentarlo.',
    serviceUnavailable:
      'El servicio de newsletter no está disponible temporalmente. Inténtalo de nuevo en unos minutos.',
    consentSeparateNote:
      'Consentimiento exclusivo para comunicaciones editoriales por correo, independiente de las preferencias de cookies analíticas.',
    honeypotLabel: 'Deja este campo vacío',
    confirmNeutralInvalid:
      'No fue posible validar este enlace de confirmación. Puede haber expirado o ya haber sido utilizado.',
  },
  en: {
    receivedTitle: 'Request received',
    receivedMessage:
      'Request received. If necessary, you will receive further instructions by email.',
    invalidEmail: 'Please enter a valid email address.',
    consentRequired: 'Please confirm your consent to receive the email newsletter.',
    rateLimited: 'Too many attempts in a short period. Please wait a few minutes before trying again.',
    serviceUnavailable:
      'The newsletter service is temporarily unavailable. Please try again in a few moments.',
    consentSeparateNote:
      'Dedicated consent for editorial emails only, completely separate from analytics cookie preferences.',
    honeypotLabel: 'Leave this field blank',
    confirmNeutralInvalid:
      'We could not validate this confirmation link. It may have expired or already been used.',
  },
};

export function validateNewsletterInput(
  input: NewsletterSubmitInput
): { valid: true } | { valid: false; message: string } {
  const copy = NEWSLETTER_UI_COPY[input.language];
  const normalizedEmail = input.email.trim().toLowerCase();

  if (!normalizedEmail || normalizedEmail.length > 254 || !CLIENT_EMAIL_REGEX.test(normalizedEmail)) {
    return { valid: false, message: copy.invalidEmail };
  }

  if (input.consentGiven !== true) {
    return { valid: false, message: copy.consentRequired };
  }

  return { valid: true };
}

function resolveSafeErrorMessage(
  language: Language,
  code?: string,
  httpStatus?: number
): string {
  const copy = NEWSLETTER_UI_COPY[language];
  if (code === 'INVALID_EMAIL') return copy.invalidEmail;
  if (code === 'CONSENT_REQUIRED') return copy.consentRequired;
  if (code === 'RATE_LIMITED' || httpStatus === 429) return copy.rateLimited;
  return copy.serviceUnavailable;
}

/**
 * Submits a newsletter request to POST /api/newsletter.
 * For privacy & anti-enumeration integrity:
 * - Every valid contact-state outcome returns a uniform HTTP 202 `received` state.
 * - GA4 `newsletter_signup` is NEVER fired on form submission (HTTP 200 or 202).
 */
export async function submitNewsletterSignup(
  input: NewsletterSubmitInput,
  options?: { fetchImpl?: typeof fetch }
): Promise<NewsletterSubmitOutcome> {
  const copy = NEWSLETTER_UI_COPY[input.language];
  const validation = validateNewsletterInput(input);
  if (!validation.valid) {
    return {
      uiStatus: 'error',
      message: validation.message,
      shouldResetForm: false,
      analyticsFired: false,
    };
  }

  const fetchImpl = options?.fetchImpl ?? fetch;

  try {
    const response = await fetchImpl('/api/newsletter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        language: input.language,
        source: input.source,
        consentGiven: true,
        website: input.honeypotWebsite || '',
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      status?: string;
      code?: string;
    };

    // Uniform non-enumerating acceptance (never claims confirmed subscription, never fires GA4)
    if (response.status === 202 && data.success === true && data.status === 'received') {
      return {
        uiStatus: 'received',
        message: copy.receivedMessage,
        shouldResetForm: true,
        analyticsFired: false,
      };
    }

    return {
      uiStatus: 'error',
      message: resolveSafeErrorMessage(input.language, data.code, response.status),
      shouldResetForm: false,
      analyticsFired: false,
    };
  } catch {
    return {
      uiStatus: 'error',
      message: copy.serviceUnavailable,
      shouldResetForm: false,
      analyticsFired: false,
    };
  }
}

/**
 * Verifies an opaque single-use Double Opt-In confirmation token via POST /api/newsletter/confirm.
 * Fires GA4 `newsletter_signup` ONLY when the server proves active list 9 membership
 * and returns a one-time conversionToken, AND analytics consent is valid.
 */
export async function confirmNewsletterToken(
  token: string,
  language: Language,
  options?: { fetchImpl?: typeof fetch }
): Promise<NewsletterConfirmOutcome> {
  const copy = NEWSLETTER_UI_COPY[language];
  const cleanToken = (token || '').trim();
  if (!cleanToken) {
    return {
      confirmed: false,
      message: copy.confirmNeutralInvalid,
      analyticsFired: false,
    };
  }

  const fetchImpl = options?.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl('/api/newsletter/confirm', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        token: cleanToken,
        language,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      confirmed?: boolean;
      conversionEligible?: boolean;
      conversionToken?: string;
      language?: Language;
      source?: string;
      message?: string;
    };

    if (
      response.status === 200 &&
      data.confirmed === true &&
      data.conversionEligible === true &&
      typeof data.conversionToken === 'string' &&
      data.conversionToken.length > 0
    ) {
      const gaResult = trackNewsletterSignup({
        verifiedByConfirmationEndpoint: true,
        confirmedListMembership: true,
        conversionToken: data.conversionToken,
        language: data.language || language,
        source: data.source || 'newsletter_doi',
      });

      return {
        confirmed: true,
        message: data.message || copy.receivedMessage,
        analyticsFired: gaResult.sent,
      };
    }

    return {
      confirmed: false,
      message: data.message || copy.confirmNeutralInvalid,
      analyticsFired: false,
    };
  } catch {
    return {
      confirmed: false,
      message: copy.serviceUnavailable,
      analyticsFired: false,
    };
  }
}
