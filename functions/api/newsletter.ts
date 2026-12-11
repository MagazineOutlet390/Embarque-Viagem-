/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { handleNewsletterPost } from '../../src/api/handlers';

export async function onRequest(context: any) {
  return handleNewsletterPost(context.request, context.env || {});
}
