export type ServiceState = "ready" | "local" | "missing";

export type ServiceStatus = {
  id: string;
  label: string;
  state: ServiceState;
  detail: string;
};

export type PremiumEntitlementState = {
  configured: boolean;
  active: boolean;
  source: "revenuecat" | "local-preview";
  detail: string;
};
