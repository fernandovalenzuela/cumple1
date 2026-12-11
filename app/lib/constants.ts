export const APP_CONFIG = {
  name: "Birthday App",
};
export const DEFAULTS = {
  country: "AR",
  locale: "es-AR",
  currency: "ARS",
};
export const ONBOARDING = {
  totalSteps: 5,
  maxNameLength: 80,
  maxEmailLength: 120,
  maxPhoneLength: 20,
};
/* =========================
   ENUMS
========================= */
export enum Status {
  Draft = 0, // creado
  Editing = 1, // organizer esta editando el evento
  WaitingPayment = 2, // se esta esperando respuesta del pago
  Paid = 3, // pagado
  PendingReview = 4, // el usuario termino la edicion y esta pendiente de revision
  Scheduled = 5, // programado para publicarse en el futuro
  Published = 6, // publicado
  Finished = 7, // expiró y ya no esta publico
  Suspended = 8, // por ejemplo por denuncia
  Cancelled = 9, // por diferentes motivos
  EditingPaid =10, // organizer esta editando el evento ya pagado
}
export enum AccessType {
  Private = 1,
  PrivateWithPublicReadonly = 2,
  Open = 3,
  PublicWithoutGuests = 4
}

export enum OccasionType{
    None=0,
    Birthday=1,
    KidsBirthday=2,
    FifteenthBirthday=3,
    Party=16,
    WeddingAnniversary=4,
    Baptism=5,
    Communion=6,
    BarMitzvah=7,
    BatMitzvah=8,
    Graduation=9,
    Anniversary=10,
    BabyShower=11,
    BridalShower=12,
    Wedding=13,
    GenderReveal=14,
    Corporate=15,
    Other=99,
}

export const OCCASION_OPTIONS = [
  { value: OccasionType.Birthday, label: "Birthday" },
  { value: OccasionType.KidsBirthday, label: "Kids Birthday" },
  { value: OccasionType.FifteenthBirthday, label: "Fifteenth Birthday" },
  { value: OccasionType.Party, label: "Party" },
  { value: OccasionType.WeddingAnniversary, label: "Wedding Anniversary" },
  { value: OccasionType.Baptism, label: "Baptism" },
  { value: OccasionType.Communion, label: "Communion" },
  { value: OccasionType.BarMitzvah, label: "Bar Mitzvah" },
  { value: OccasionType.BatMitzvah, label: "Bat Mitzvah" },
  { value: OccasionType.Graduation, label: "Graduation" },
  { value: OccasionType.Anniversary, label: "Anniversary" },
  { value: OccasionType.BabyShower, label: "Baby Shower" },
  { value: OccasionType.BridalShower, label: "Bridal Shower" },
  { value: OccasionType.Wedding, label: "Wedding" },
  { value: OccasionType.GenderReveal, label: "Gender Reveal" },
  { value: OccasionType.Corporate, label: "Corporate" },
  { value: OccasionType.Other, label: "Other" },
];

export enum PublicationMode  {
  RequiresApproval = 0, /* default, requiere revision manual luego de configurar y pagar el evento */
  AutomaticPublishing = 1, /* se publica luego que se termina de configurar el evento y es pagado */
  ScheduledPublishing = 2 /* se publica luego de X minutos */
}
export enum ImageProcessingStatus {
  None = 0,
  Pending = 1,
  Donde = 2,
  Failed = 3,
}
export enum State {
  ok = 1,
  nok = 0
}
export enum AccountType {
  Organizer = 0,
  Partner = 1,
  Webmaster = 2,
}
export enum RsvpStatus {
  Pending = 0,
  Yes = 1,
  No = 2,
  DontKnow = 3
}
export enum FoodType {
  None = 0,
  Celiac = 1,
  Vegetarian = 2,
  Vegan = 3
}
export type MessageMode =
  | "private"
  | "open"
  | "public";


export const contactEmail = "contacto@gmail.com";

  /* PAYMENT */

/*export enum PaymentProvider {
  None = 0,
  MercadoPagoAR = 1, // argentina
  Stripe = 2,
  PayPal = 3,
  Adyen = 4,
  Pix = 5,
}*/

export enum PaymentProviderType{
  None = 0,
  MercadoPagoAR = 1, // argentina
  Stripe = 2,
  PayPal = 3,
  Adyen = 4,
  Pix = 5,
}

export enum PaymentStatus{
    Created=0,
    WaitingPayment=1,
    PendingVerification=2,
    Approved=3,
    Rejected=4,
    Cancelled=5,
    Expired=6,
    Refunded=7,
    Pending=8,
}

export enum PaymentSource{
    Checkout=0,
    Webhook=1,
    Manual=2,
    ScheduledTask=3
}


export const statusLabels: Record<Status, string> = {
  [Status.Draft]: "Borrador",
  [Status.Editing]: "En edición",
  [Status.WaitingPayment]: "Esperando pago",
  [Status.Paid]: "Pagado",
  [Status.PendingReview]: "Pendiente de revisión",
  [Status.Scheduled]: "Programado",
  [Status.Published]: "Publicado",
  [Status.Finished]: "Finalizado",
  [Status.Suspended]: "Suspendido",
  [Status.Cancelled]: "Cancelado",
  [Status.EditingPaid]: "En edición (pagado)",
};

export const statusColors: Record<Status, string> = {
  [Status.Draft]: "bg-gray-100 text-gray-700",
  [Status.Editing]: "bg-blue-100 text-blue-700",
  [Status.WaitingPayment]: "bg-amber-100 text-amber-700",
  [Status.Paid]: "bg-emerald-100 text-emerald-700",
  [Status.PendingReview]: "bg-violet-100 text-violet-700",
  [Status.Scheduled]: "bg-indigo-100 text-indigo-700",
  [Status.Published]: "bg-green-100 text-green-700",
  [Status.Finished]: "bg-gray-100 text-gray-600",
  [Status.Suspended]: "bg-red-100 text-red-700",
  [Status.Cancelled]: "bg-red-100 text-red-700",
  [Status.EditingPaid]: "bg-blue-100 text-blue-700",
};