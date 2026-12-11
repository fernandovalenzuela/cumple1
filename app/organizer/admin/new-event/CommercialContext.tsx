"use client";

import { useEffect, useState } from "react";
import { getOrganizerCommercialContext, applyOrganizerPromoCode,} from "./commercial.actions";

type PlanInfo = {
  id: number;
  country: string;
  locale: string;
  currency: string;
  price: string;
  discount: string;
  code: string | null;
  description: string;
  planName: string | null;
  planMaxGuests: number | null;
  planDurationDays: number | null;
};

type CommercialContext = {
  plan: PlanInfo;
  source: "account" | "general";
  promoCodeAllowed: boolean;
};

type Props = {
  onContextChange: (context: CommercialContext | null) => void;
};

export default function CommercialContext({
  onContextChange,
}: Props) {
  const [context, setContext] = useState<CommercialContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  useEffect(() => {
    async function loadContext() {
      try {
        setLoading(true);
        setError("");

        const result = await getOrganizerCommercialContext();

        setContext(result);

      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "No se pudo obtener el plan comercial."
        );
      } finally {
        setLoading(false);
      }
    }

    loadContext();
  }, []);

  /*useEffect(() => {
    onContextChange(context);
  }, [context, onContextChange]);*/
  useEffect(() => {
    onContextChange(context);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context]);

  async function handleApplyPromoCode() {
      if (!context || applyingPromo) return;

      setApplyingPromo(true);
      setPromoError("");
      setPromoSuccess("");

      try {
          const result = await applyOrganizerPromoCode(promoCode);

          if (!result.success) {
              setPromoError(result.message);
              return;
          }

          const updatedContext = {
              ...context,
              plan: result.plan,
          };

          setContext(updatedContext);
          setPromoSuccess("Código promocional aplicado correctamente.");
          setPromoCode("");

      } catch (error) {
          console.error("Error aplicando código promocional:", error);
          setPromoError("No se pudo aplicar el código promocional.");
      } finally {
          setApplyingPromo(false);
      }
  }

  if (loading) {
    return (
      <div className="admin-card p-4">
        <p className="admin-helper">
          Cargando plan comercial...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-card p-4">
        <p className="admin-error">{error}</p>
      </div>
    );
  }

  if (!context) {
    return null;
  }

  return null;
}