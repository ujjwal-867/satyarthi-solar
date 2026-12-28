import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { businessData } from "../data/businessData";

const DEFAULT_OFFER = {
  enabled: false,
  badge: "Special Offer",
  title: "",
  description: "",
  validTill: ""
};

const PricingContext = createContext({
  tiers: businessData.subsidyData.tiers,
  offer: DEFAULT_OFFER,
  setLivePricing: () => {},
  refreshPricing: async () => {}
});

export function PricingProvider({ children }) {
  const [tiers, setTiers] = useState(businessData.subsidyData.tiers);
  const [offer, setOffer] = useState(DEFAULT_OFFER);

  const refreshPricing = useCallback(async () => {
    try {
      const res = await fetch("/api/pricing.php", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) {
        if (Array.isArray(data.tiers) && data.tiers.length > 0) {
          setTiers(data.tiers);
        }
        if (data.offer && typeof data.offer === "object") {
          setOffer({ ...DEFAULT_OFFER, ...data.offer });
        }
      }
    } catch {
      // Fall back silently to businessData defaults
    }
  }, []);

  useEffect(() => {
    refreshPricing();
  }, [refreshPricing]);

  const setLivePricing = useCallback((nextTiers, nextOffer) => {
    if (Array.isArray(nextTiers) && nextTiers.length > 0) {
      setTiers(nextTiers);
    }
    if (nextOffer && typeof nextOffer === "object") {
      setOffer({ ...DEFAULT_OFFER, ...nextOffer });
    }
  }, []);

  return (
    <PricingContext.Provider value={{ tiers, offer, setLivePricing, refreshPricing }}>
      {children}
    </PricingContext.Provider>
  );
}

export function usePricing() {
  return useContext(PricingContext);
}
