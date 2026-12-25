import * as MockSubscription from "../mocks/subscription.js";
import {
  activateSubscription as _canonActivateSubscription,
  deactivateSubscription as _canonDeactivateSubscription,
  fetchSubscription as _canonFetchSubscription,
} from "@retainpdf/api/subscription";
import { mockable } from "./_mockable.js";

export type { SubscriptionAccount, SubscriptionProblem, SubscriptionView } from "@retainpdf/api/subscription";

export const fetchSubscription = mockable(_canonFetchSubscription, MockSubscription.fetchSubscription);
export const activateSubscription = mockable(_canonActivateSubscription, MockSubscription.activateSubscription);
export const deactivateSubscription = mockable(_canonDeactivateSubscription, MockSubscription.deactivateSubscription);
