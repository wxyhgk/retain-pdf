// 凭据只读访问：从 credentialsStatePort 派生当前 OCR/翻译凭据视图。
// 纯读逻辑，供 vault / dialog-flow / save-flow 共用。

import { normalizeOcrProvider, ocrKeyBorrowable } from "@/platform/config/providers.js";
import { isSubscriptionSelected } from "@/platform/config/subscription.js";
import type { CredentialsFields, CredentialsStatePort } from "./state.js";

export function createCredentialAccess({
  credentialsStatePort,
  defaultPaddleToken,
  usesSubscription = isSubscriptionSelected,
}: {
  credentialsStatePort: CredentialsStatePort;
  defaultPaddleToken?: () => string;
  /** 选了「RetainPDF 订阅」：翻译和 OCR 都不用自己的 Key，两样都算齐。 */
  usesSubscription?: () => boolean;
}) {
  function readCurrentCredentials(): CredentialsFields {
    return credentialsStatePort.getCredentials();
  }

  function currentOcrProvider(): string {
    return normalizeOcrProvider(credentialsStatePort.getCredentials?.().ocrProvider);
  }

  function hasBrowserCredentials(): boolean {
    return usesSubscription() || Boolean(credentialsStatePort.hasComplete?.({ defaultPaddleToken }));
  }

  function hasOcrCredentials(): boolean {
    if (usesSubscription()) return true;
    const credentials = readCurrentCredentials();
    return Boolean(
      credentials.ocrCredentialRef
      || credentialsStatePort.getOcrToken?.({ defaultPaddleToken })
      // GLM-OCR 可以借智谱翻译的 key。
      || (ocrKeyBorrowable(credentials.ocrProvider) && (credentials.modelApiKey || credentials.translationCredentialRef)),
    );
  }

  return {
    readCurrentCredentials,
    currentOcrProvider,
    hasBrowserCredentials,
    hasOcrCredentials,
  };
}
