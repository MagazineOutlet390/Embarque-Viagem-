/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from '../types';
import { trackNewsletterSignup } from './analytics';

export type NewsletterUiStatus =
  | 'idle'
  | 'loading'
  | 'subscribed'
  | 'pending_confirmation'
  | 'already_subscribed'
  | 'unsubscribed_or_suppressed'
  | 'error';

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

const CLIENT_EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export const NEWSLETTER_UI_COPY: Record<
  Language,
  {
    subscribedTitle: string;
    subscribedFallback: string;
    pendingTitle: string;
    pendingFallback: string;
    alreadySubscribedTitle: string;
    alreadySubscribedFallback: string;
    privacyNoticeTitle: string;
    unsubscribedFallback: string;
    suppressedFallback: string;
    invalidEmail: string;
    consentRequired: string;
    rateLimited: string;
    serviceUnavailable: string;
    consentSeparateNote: string;
    honeypotLabel: string;
  }
> = {
  pt: {
    subscribedTitle: 'Inscrição confirmada',
    subscribedFallback:
      'Inscrição confirmada na newsletter do Embarque. Você passará a receber nossas edições editoriais selecionadas.',
    pendingTitle: 'Confirmação pendente',
    pendingFallback:
      'Quase lá! Enviamos um e-mail de confirmação para sua caixa de entrada. Clique no link recebido para concluir sua inscrição.',
    alreadySubscribedTitle: 'E-mail já cadastrado',
    alreadySubscribedFallback:
      'Este e-mail já está inscrito na newsletter do Embarque. Nenhuma ação adicional é necessária.',
    privacyNoticeTitle: 'Preferência de descadastro preservada',
    unsubscribedFallback:
      'Este e-mail optou anteriormente por sair da newsletter. Não realizamos reativação automática; caso deseje voltar a receber, escreva para contato@embarqueviagem.com.',
    suppressedFallback:
      'Este endereço de e-mail está temporariamente impedido de receber envios automáticos. Para ajuda, escreva para contato@embarqueviagem.com.',
    invalidEmail: 'Informe um endereço de e-mail válido.',
    consentRequired: 'É necessário marcar o consentimento para receber a newsletter por e-mail.',
    rateLimited: 'Muitas tentativas em sequência. Aguarde alguns minutos antes de tentar novamente.',
    serviceUnavailable:
      'O serviço de newsletter está temporariamente indisponível. Tente novamente em alguns instantes.',
    consentSeparateNote:
      'Consentimento exclusivo para envio editorial por e-mail, independente das preferências de cookies de análise.',
    honeypotLabel: 'Deixe este campo em branco',
  },
  es: {
    subscribedTitle: 'Suscripción confirmada',
    subscribedFallback:
      'Suscripción confirmada en la newsletter de Embarque. Recibirás nuestras ediciones editoriales seleccionadas.',
    pendingTitle: 'Confirmación pendiente',
    pendingFallback:
      '¡Casi listo! Enviamos un correo de confirmación a tu bandeja de entrada. Haz clic en el enlace para completar tu suscripción.',
    alreadySubscribedTitle: 'Correo ya registrado',
    alreadySubscribedFallback:
      'Este correo electrónico ya está suscrito a la newsletter de Embarque. No hace falta realizar otra acción.',
    privacyNoticeTitle: 'Preferencia de baja preservada',
    unsubscribedFallback:
      'Este correo solicitó anteriormente darse de baja. No reactivamos suscripciones automáticamente; si deseas volver a recibirla, escribe a contato@embarqueviagem.com.',
    suppressedFallback:
      'Esta dirección de correo no puede recibir envíos automáticos en este momento. Para ayuda, escribe a contato@embarqueviagem.com.',
    invalidEmail: 'Ingresa una dirección de correo electrónico válida.',
    consentRequired: 'Es obligatorio confirmar el consentimiento para recibir la newsletter por correo.',
    rateLimited: 'Demasiados intentos seguidos. Espera unos minutos antes de volver a intentarlo.',
    serviceUnavailable:
      'El servicio de newsletter no está disponible temporalmente. Inténtalo de nuevo en unos minutos.',
    consentSeparateNote:
      'Consentimiento exclusivo para comunicaciones editoriales por correo, independiente de las preferencias de cookies analíticas.',
    honeypotLabel: 'Deja este campo vacío',
  },
  en: {
    subscribedTitle: 'Subscription confirmed',
    subscribedFallback:
      'Your subscription to the Embarque newsletter is confirmed. You will receive our curated editorial dispatches.',
    pendingTitle: 'Confirmation pending',
    pendingFallback:
      'Almost there! We sent a confirmation email to your inbox. Click the link inside to complete your subscription.',
    alreadySubscribedTitle: 'Already subscribed',
    alreadySubscribedFallback:
      'This email address is already subscribed to the Embarque newsletter. No further action is needed.',
    privacyNoticeTitle: 'Unsubscribe preference respected',
    unsubscribedFallback:
      'This email address previously unsubscribed from our newsletter. We do not auto-resubscribe it; contact contato@embarqueviagem.com if you wish to opt back in.',
    suppressedFallback:
      'This email address cannot receive automated deliveries right now. Please contact contato@embarqueviagem.com for assistance.',
    invalidEmail: 'Please enter a valid email address.',
    consentRequired: 'Please confirm your consent to receive the email newsletter.',
    rateLimited: 'Too many attempts in a short period. Please wait a few minutes before trying again.',
    serviceUnavailable:
      'The newsletter service is temporarily unavailable. Please try again in a few moments.',
    consentSeparateNote:
      'Dedicated consent for editorial emails only, completely separate from analytics cookie preferences.',
    honeypotLabel: 'Leave this field blank',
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

function resolveSafeClientMessage(
  language: Language,
  code?: string,
  status?: string,
  httpStatus?: number
): string {
  const copy = NEWSLETTER_UI_COPY[language];

  if (code === 'SUBSCRIBED' || status === 'subscribed') return copy.subscribedFallback;
  if (code === 'CONFIRMATION_PENDING' || status === 'pending_confirmation') return copy.pendingFallback;
  if (code === 'ALREADY_SUBSCRIBED' || code === 'DUPLICATE_CONTACT' || status === 'already_subscribed' || status === 'duplicate') {
    return copy.alreadySubscribedFallback;
  }
  if (code === 'CONTACT_UNSUBSCRIBED' || status === 'unsubscribed') return copy.unsubscribedFallback;
  if (code === 'CONTACT_SUPPRESSED' || status === 'suppressed') return copy.suppressedFallback;
  if (code === 'INVALID_EMAIL') return copy.invalidEmail;
  if (code === 'CONSENT_REQUIRED') return copy.consentRequired;
  if (code === 'RATE_LIMITED' || httpStatus === 429) return copy.rateLimited;
  return copy.serviceUnavailable;
}

export async function submitNewsletterSignup(
  input: NewsletterSubmitInput,
  options?: { fetchImpl?: typeof fetch; submissionToken?: string }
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
  const submissionToken =
    options?.submissionToken ?? `nl_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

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
      isNewSubscription?: boolean;
    };

    const safeMessage = resolveSafeClientMessage(
      input.language,
      data.code,
      data.status,
      response.status
    );

    // 1. Confirmed brand-new subscription (HTTP 201 + explicit backend confirmation)
    if (
      response.status === 201 &&
      data.success === true &&
      data.status === 'subscribed' &&
      data.isNewSubscription === true
    ) {
      const gaResult = trackNewsletterSignup({
        confirmedNewSubscription: true,
        language: input.language,
        source: input.source,
        submissionToken,
      });

      return {
        uiStatus: 'subscribed',
        message: safeMessage,
        shouldResetForm: true,
        analyticsFired: gaResult.sent,
      };
    }

    // 2. Double Opt-In confirmation pending (HTTP 202 — never simulate confirmation, never fire GA4)
    if (
      response.status === 202 &&
      data.success === true &&
      data.status === 'pending_confirmation'
    ) {
      return {
        uiStatus: 'pending_confirmation',
        message: safeMessage,
        shouldResetForm: true,
        analyticsFired: false,
      };
    }

    // 3. Existing / duplicate subscriber (never fire GA4)
    if (
      data.status === 'already_subscribed' ||
      data.status === 'duplicate' ||
      data.code === 'ALREADY_SUBSCRIBED' ||
      data.code === 'DUPLICATE_CONTACT'
    ) {
      return {
        uiStatus: 'already_subscribed',
        message: safeMessage,
        shouldResetForm: false,
        analyticsFired: false,
      };
    }

    // 4. Unsubscribed or suppressed contact (respect privacy choice, never fire GA4)
    if (
      data.status === 'unsubscribed' ||
      data.status === 'suppressed' ||
      data.code === 'CONTACT_UNSUBSCRIBED' ||
      data.code === 'CONTACT_SUPPRESSED'
    ) {
      return {
        uiStatus: 'unsubscribed_or_suppressed',
        message: safeMessage,
        shouldResetForm: false,
        analyticsFired: false,
      };
    }

    // 5. Validation, rate-limit, or temporary provider/configuration error
    return {
      uiStatus: 'error',
      message: safeMessage,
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
