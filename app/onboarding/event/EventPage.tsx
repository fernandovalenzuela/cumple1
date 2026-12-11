"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Hero from "@/components/onboarding/hero/Hero";
import FormCard from "@/components/onboarding/form/FormCard";
import FooterActions from "@/components/onboarding/layout/FooterActions";
import OnboardingLayout from "@/components/onboarding/layout/OnboardingLayout";
import StepIndicator from "@/components/onboarding/layout/StepIndicator";
import { State } from "@/lib/constants";
import { UpdateEventData,updateEvent } from "./event.actions";
import { getCountries,getDefaultCountry } from "@/lib/countries";
import { useEventStore } from "@/store/eventStore";
import { getOccasionTypeInfo } from "@/lib/utils";
import { OccasionType, OCCASION_OPTIONS } from "@/lib/constants";
import { createDraftEvent } from "@/organizer/admin/new-event/actions";
import { useAdminView } from "@/components/admin/shared/AdminViewContext";
import { applyOrganizerPromoCode } from "@/organizer/admin/new-event/commercial.actions";

type EventErrors = {
    name?: string;
    eventBirthday?: string;
    locationName?: string;
    locationAddress?: string;
    occasionType?: string;
};

type CommercialPlanInfo = {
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

type Props = {
    occasionType: number;
    mode?: "onboarding" | "admin";
    planId?: number;
    commercialPlan?: CommercialPlanInfo;
    commercialSource?: "account" | "general";
};

export default function EventPage({
    occasionType, mode = "onboarding", planId, commercialPlan, commercialSource,}: Props) {

  const router=useRouter();

  const [loading,setLoading]=useState(false);
  const [submitted,setSubmitted]=useState(false);
  const [generalError,setGeneralError]=useState("");

  const [street,setStreet]=useState("");
  const [extra,setExtra]=useState("");
  const [city,setCity]=useState("");
  const [state,setState]=useState("");
  const [country,setCountry]=useState(getDefaultCountry());
  const countries=getCountries();
  const { event} = useEventStore();
  const [selectedOccasionType, setSelectedOccasionType] = useState<number>(
    mode === "admin" ? OccasionType.None : occasionType
  );
  const adminView = useAdminView();
  const [currentCommercialPlan, setCurrentCommercialPlan] =
    useState<CommercialPlanInfo | undefined>(commercialPlan);
  const [promoCode, setPromoCode] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  useEffect(()=>{
    async function loadCountry(){
        setCountry(getDefaultCountry());
    }
    loadCountry();
    },[]);

  const [form,setForm]=useState<UpdateEventData>({
    name:"",
    eventBirthday:"",
    locationName:"",
    locationAddress:"",
    celebratedAge:null,
    isMinorEvent:true,
    });

  const [errors,setErrors]=useState<EventErrors>({});

  function validate(data:UpdateEventData){

    const errors:EventErrors={};

    if (mode === "admin" && selectedOccasionType === OccasionType.None) {
        errors.occasionType = "Seleccioná el tipo de evento.";
    }

    if(data.name.trim().length<2)
      errors.name="Ingresá el nombre del evento.";

    if(data.eventBirthday==="")
      errors.eventBirthday="Ingresá la fecha y hora del evento.";

    /*if(data.locationName.trim().length<2)
      errors.locationName="Ingresá el nombre del lugar.";*/

    if(street.trim().length<2 || city.trim().length<2 || state.trim().length<2)
        errors.locationAddress="Completá la dirección del evento.";

    return{
      valid:Object.keys(errors).length===0,
      errors,
    };

  }

  function updateField<K extends keyof UpdateEventData>(field:K,value:UpdateEventData[K]){

    const updated={
      ...form,
      [field]:value,
    };

    setForm(updated);

    if(!submitted)
      return;

    setErrors(validate(updated).errors);

  }

  async function handleNext(){

    if(loading)
      return;

    setSubmitted(true);

    const validation=validate(form);

    setErrors(validation.errors);

    if(!validation.valid)
      return;

    setLoading(true);
    setGeneralError("");

    try{
      form.locationAddress=[
        street.trim(),
        extra.trim(),
        city.trim(),
        state.trim(),
        country.trim(),
      ].join(",");

      if (mode === "admin") {

          if (!currentCommercialPlan) {
              setGeneralError("No se pudo determinar el plan comercial.");
              return;
          }

          const result = await createDraftEvent({
              planId: currentCommercialPlan.id,
              occasionType: selectedOccasionType,
              name: form.name.trim(),
              eventBirthday: new Date(form.eventBirthday),
              locationName: form.locationName.trim(),
              locationAddress: form.locationAddress,
              celebratedAge: form.celebratedAge,
              isMinorEvent: form.isMinorEvent,
          });

          if (!result.success) {
              setGeneralError("No se pudo crear el evento.");
              return;
          }

      } else {

          const result = await updateEvent(form);

          if (result.state === State.nok) {
              setGeneralError(result.message);
              return;
          }

      }

      /*
       * Continuará en la pantalla que
       * envuelve EventPageView.
       */
      router.push("/onboarding/editor");

    }
    finally{

      setLoading(false);

    }

  }
  //console.log("event ocassion ", occasionType);
  const currentOccasionType = mode === "admin" ? selectedOccasionType : occasionType;
  const occasionInfo = getOccasionTypeInfo(currentOccasionType);

  async function handleApplyPromoCode() {
      if (!promoCode.trim() || applyingPromo || commercialSource !== "general") {
          return;
      }

      setApplyingPromo(true);
      setPromoError("");
      setPromoSuccess("");

      try {
          const result = await applyOrganizerPromoCode(promoCode);

          if (!result.success) {
              setPromoError(result.message);
              return;
          }

          setCurrentCommercialPlan(result.plan);
          setPromoSuccess("Código promocional aplicado correctamente.");
          setPromoCode("");

      } catch (error) {
          console.error(error);
          setPromoError("No se pudo aplicar el código promocional.");
      } finally {
          setApplyingPromo(false);
      }
  }

  return(
    <OnboardingLayout classFormat={mode === "admin" ? "w-full" : undefined}>
      {mode === "onboarding" && (
        <StepIndicator currentStep={2}/>
      )}
   
      <div className="admin-form-gap"/>
      <FormCard>

        {mode === "admin" && (
          <div className="mb-6">
            <label
              htmlFor="occasionType"
              className="mb-2 block text-sm font-medium"
            >
              Tipo de evento
            </label>

            <select
              id="occasionType"
              value={selectedOccasionType}
              onChange={(e) => setSelectedOccasionType(Number(e.target.value))}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3"
            >
              <option value={OccasionType.None}>
                Seleccionar tipo de evento
              </option>

              {OCCASION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {submitted && errors.occasionType && (
              <p className="admin-error">{errors.occasionType}</p>
            )}
          </div>
        )}

        <div className="admin-field">
          <label className="admin-label">{occasionInfo.onBoardingEventNameCaption}</label>
          <input
            className="admin-input"
            type="text"
            autoComplete="off"
            maxLength={120}
            value={form.name}
            disabled={loading}
            onChange={e=>updateField("name",e.target.value)}
          />
          <p className="admin-helper">
            { occasionInfo.onBoardingEventNameCaptionHelp }
          </p>
          {submitted && errors.name && <p className="admin-error">{errors.name}</p>}
        </div>

        <div className="admin-field mt-2">
          <label className="admin-label">Fecha y hora del evento</label>
          <input
            className="admin-input"
            type="datetime-local"
            value={form.eventBirthday}
            disabled={loading}
            onChange={e=>updateField("eventBirthday",e.target.value)}
          />
          {submitted && errors.eventBirthday && <p className="admin-error">{errors.eventBirthday}</p>}
        </div>

        {/*<div className="admin-field mt-2">
          <label className="admin-label">Nombre del lugar</label>
          <input
            className="admin-input"
            type="text"
            autoComplete="organization"
            maxLength={120}
            value={form.locationName}
            disabled={loading}
            onChange={e=>updateField("locationName",e.target.value)}
          />
          {submitted && errors.locationName && <p className="admin-error">{errors.locationName}</p>}
        </div> */}

        <div className="admin-field mt-3">
            <label className="admin-label">Dirección del evento</label>

            <input
                className="admin-input"
                placeholder="Calle y número"
                value={street}
                disabled={loading}
                onChange={e=>setStreet(e.target.value)}
            />

            <div style={{height:12}}/>

            <input
                className="admin-input"
                placeholder="Piso, departamento (opcional)"
                value={extra}
                disabled={loading}
                onChange={e=>setExtra(e.target.value)}
            />

            <div style={{height:12}}/>

            <input
                className="admin-input"
                placeholder="Ciudad"
                value={city}
                disabled={loading}
                onChange={e=>setCity(e.target.value)}
            />

            <div style={{height:12}}/>

            <input
                className="admin-input"
                placeholder="Provincia / Estado"
                value={state}
                disabled={loading}
                onChange={e=>setState(e.target.value)}
            />

            <div style={{height:12}}/>

            <select
                className="admin-select"
                value={country}
                disabled={loading}
                onChange={e=>setCountry(e.target.value)}
                >
                {countries.map(country=>(
                    <option
                    key={country.code}
                    value={country.code}
                    >
                    {country.name}
                    </option>
                ))}
                </select>

            {submitted && errors.locationAddress && <p className="admin-error">{errors.locationAddress}</p>}
            </div>

        { occasionInfo.showYearsToCelebrate && (
        <div className="admin-field mt-4">
          <label className="admin-label">Años a celebrar</label>
          <input
            className="admin-input"
            type="number"
            min={1}
            max={999}
            value={form.celebratedAge ?? ""}
            disabled={loading}
            onChange={e=>updateField("celebratedAge",e.target.value==="" ? null : Number(e.target.value))}
          />
        </div>
        )}

        <div className="mt-4">
          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={form.isMinorEvent}
              disabled={loading}
              onChange={e=>updateField("isMinorEvent",e.target.checked)}
            />
            <span className="ml-2">Es un evento referente a un menor de edad.</span>
          </label>
        </div>

        {mode === "admin" && currentCommercialPlan && (
            <div className="mt-6 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-4">

                <h3 className="text-base font-semibold">
                    Resumen del plan
                </h3>

                <p className="mt-3 font-medium">
                    {currentCommercialPlan.planName ?? "Plan"}
                </p>

                {Number(currentCommercialPlan.discount) > 0 ? (
                    <>
                        <p className="mt-2 text-sm text-[var(--admin-text-soft)]">
                            Precio original: {currentCommercialPlan.currency}{" "}
                            {currentCommercialPlan.price}
                        </p>

                        <p className="mt-1 text-sm font-medium">
                            Descuento: {currentCommercialPlan.discount}%
                        </p>

                        <p className="mt-2 text-lg font-bold">
                            Precio final: {currentCommercialPlan.currency}{" "}
                            {(
                                Number(currentCommercialPlan.price) *
                                (1 - Number(currentCommercialPlan.discount) / 100)
                            ).toFixed(2)}
                        </p>
                    </>
                ) : (
                    <p className="mt-2 text-lg font-bold">
                        Precio: {currentCommercialPlan.currency}{" "}
                        {currentCommercialPlan.price}
                    </p>
                )}

                {commercialSource === "account" && (
                    <p className="admin-helper mt-2">
                        Plan asignado específicamente a tu cuenta.
                    </p>
                )}

                {commercialSource === "general" && (
                    <p className="admin-helper mt-2">
                        Plan disponible para tu país.
                    </p>
                )}

            </div>
        )}

        {mode === "admin" && commercialSource === "general" && currentCommercialPlan && (
            <div className="mt-4 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-4">

                <label
                    htmlFor="promoCode"
                    className="mb-2 block text-sm font-medium"
                >
                    Código promocional
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        id="promoCode"
                        type="text"
                        value={promoCode}
                        onChange={(e) => {
                            setPromoCode(e.target.value);
                            setPromoError("");
                            setPromoSuccess("");
                        }}
                        placeholder="Ingresá tu código"
                        disabled={applyingPromo || loading}
                        className="admin-input min-w-0 flex-1"
                    />

                    <button
                        type="button"
                        onClick={handleApplyPromoCode}
                        disabled={applyingPromo || loading || !promoCode.trim()}
                        className="admin-button disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {applyingPromo ? "Aplicando..." : "Aplicar"}
                    </button>
                </div>

                {promoError && (
                    <p className="admin-error mt-2">
                        {promoError}
                    </p>
                )}

                {promoSuccess && (
                    <p className="mt-2 text-sm text-green-700">
                        {promoSuccess}
                    </p>
                )}

            </div>
        )}

        {generalError!=="" && <p className="admin-error">{generalError}</p>}

      </FormCard>
      <div className="admin-section-gap"/>
      <FooterActions
          loading={loading}
          loadingLabel="Guardando datos del evento..."
          nextLabel="Siguiente"
          disabled={loading}
          onNext={handleNext}
          cancelLabel={mode === "admin" ? "Cancelar" : undefined}
          onCancel={
              mode === "admin"
                  ? () => adminView?.showEvents()
                  : undefined
          }
      />

    </OnboardingLayout>
  );

}