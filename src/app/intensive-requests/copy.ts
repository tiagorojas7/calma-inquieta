import type { IssueCode } from "~/modules/_shared";
import { POLICY_CHANGED_MESSAGE } from "~/app/enrollment/policy-acceptance";

type StudentFieldName = "fullName" | "email" | "phone" | "policy" | "project";

/** Public es-AR (voseo) copy of the workshop seat request pages. */
export const intensiveRequestCopy = {
  reserveCta: "Reservar mi lugar",
  seo: { title: "Reservar mi lugar" },
  form: {
    label: "Reservar mi lugar",
    intro:
      "Completá tus datos y dejamos tu solicitud registrada. Después coordinamos la seña por WhatsApp y tu lugar queda confirmado cuando la registramos.",
    project: "Elegí tu proyecto",
    projectTotal: "Total",
    projectDeposit: "Seña para confirmar tu lugar",
    fullName: "Nombre y apellido",
    email: "Correo electrónico",
    phone: "WhatsApp o teléfono",
    phoneHint: "Con característica, por ejemplo 351 555 0101.",
    submit: "Enviar solicitud",
    back: "Volver al workshop",
    errorsTitle: "Revisá estos datos",
  },
  conditions: {
    label: "Condiciones",
    cancellation:
      "Si no se alcanza el mínimo de {cantidad} personas, el workshop se cancela y se devuelve lo que corresponde.",
    noShow:
      "Ante una inasistencia rige la política indicada en estas condiciones.",
    /** The general conditions, shown when the owner leaves a workshop's own policy blank. */
    noPolicy:
      "En Calma Inquieta queremos que cada encuentro sea un momento para disfrutar, aprender, crear y compartir.\nPara que podamos organizarnos y brindarte la mejor experiencia, te contamos cómo funciona nuestro espacio:\n\n1. INSCRIPCIÓN Y ABONO MENSUAL\nLos talleres son mensuales, según los días y horarios de cada actividad.\nEl abono mensual se establece por taller y garantiza tu lugar en el grupo.\n\n2. FECHAS DE PAGO\nLos pagos se realizan del 1 al 10 de cada mes, por adelantado, y corresponden al mes en curso.\n\n3. INCORPORACIONES DURANTE EL MES\nSi te sumás una vez iniciado el mes, abonarás proporcionalmente las clases restantes hasta finalizar ese período. A partir del mes siguiente, comenzarás con el abono mensual completo.\n\n4. AUSENCIAS Y RECUPERACIONES\nSi no podés asistir a una clase, podrás recuperarla concurriendo a cualquiera de los otros grupos del mismo taller. Las clases deberán recuperarse dentro del mismo mes. Si la ausencia corresponde a la última semana del mes, la recuperación podrá coordinarse durante la semana siguiente.\n\n5. MATERIALES Y PROYECTOS\nCada taller informará qué materiales están incluidos en su abono y cuáles tienen un costo adicional.\n\n6. CONTINUIDAD Y RESERVA DE LUGAR\nEl abono mensual permite reservar tu lugar y continuar participando de las actividades del taller. Te pedimos que, ante cualquier cambio o decisión de no continuar, nos avises con anticipación para poder organizar los grupos.\n\n7. Para inscribirte a cualquier Workshop deberás abonar una seña del 50% del valor total. En caso de no poder asistir, la misma no se reembolsará.\n\n¡Gracias por ser parte de Calma Inquieta! Nos encanta que este sea un espacio donde puedas regalarte un momento para vos, aprender algo nuevo y disfrutar creando con tus manos.\nCalma Inquieta 🦋",
  },
  summary: {
    title: "Tu solicitud",
    reference: "Solicitud",
    status: {
      pending_confirmation: "Pendiente de seña",
      confirmed: "Lugar confirmado",
      cancelled: "Solicitud cancelada",
    },
    fields: {
      intensivo: "Workshop",
      date: "Fecha",
      time: "Horario",
      project: "Proyecto",
      price: "Total",
      deposit: "Seña",
    },
    stepsTitle: "Cómo seguir",
    steps: [
      "Tu solicitud quedó registrada.",
      "Escribinos por WhatsApp con tu número de solicitud.",
      "Te pasamos los datos para abonar la seña.",
      "Cuando registramos el pago, tu lugar queda confirmado.",
    ],
    currentStep: "Ahora",
    whatsapp: "Enviar resumen por WhatsApp",
    confirmed:
      "¡Gracias! Registramos tu seña y tu lugar está confirmado. Te esperamos.",
    cancelled:
      "Esta solicitud fue cancelada. Si querés reservar de nuevo, podés hacerlo desde la web.",
    cancelledCta: "Ver workshops",
  },
} as const;

const MESSAGES: Record<StudentFieldName, string> = {
  fullName: "Ingresá tu nombre completo.",
  email: "Ingresá un correo electrónico válido.",
  phone: "Ingresá un teléfono argentino válido.",
  policy: "Tenés que aceptar las condiciones y la política de privacidad.",
  project: "Elegí un proyecto de la lista.",
};

const TOO_LONG: Partial<Record<StudentFieldName, string>> = {
  fullName: "El nombre es demasiado largo.",
  email: "El correo es demasiado largo.",
};

/** The message shown next to a field; the code only refines "too-long". */
export function studentIssueMessage(
  field: StudentFieldName,
  code: IssueCode,
): string {
  if (field === "policy" && code === "unknown-reference")
    return POLICY_CHANGED_MESSAGE;
  if (code === "too-long") return TOO_LONG[field] ?? MESSAGES[field];
  return MESSAGES[field];
}

/** Message above the form for a refusal that has no field. */
export const requestFailureMessages = {
  "duplicate-request":
    "Ya tenés una solicitud activa para este workshop. Escribinos por WhatsApp si necesitás cambiarla.",
  unavailable: "No pudimos registrar tu solicitud. Probá de nuevo en un rato.",
} as const;
