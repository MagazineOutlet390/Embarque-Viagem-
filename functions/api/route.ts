/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { handleRoutePost } from '../../src/api/handlers';

export async function onRequest(context: any) {
  return handleRoutePost(context.request, context.env || {});
}
