/**
 * Admin primitive strings (es-AR, voseo). F0a extends this file with the
 * layout and navigation copy; the same copy rule scans both.
 */

/** Whole pesos typed as digits, with thousands dots: "12500" reads "12.500". */
function groupPesos(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export const adminMicrocopy = {
  status: {
    draft: "Borrador",
    published: "Publicado",
    paused: "Pausado",
    cancelled: "Cancelado",
    archived: "Archivado",
    active: "Activo",
  },
  confirm: {
    cancel: "Cancelar",
  },
  enrollments: {
    title: "Inscripciones",
    panel: "Panel",
    filterLabel: "Filtrar inscripciones",
    filterToggle: "Filtros",
    clearFilters: "Quitar filtros",
    activeFiltersLabel: "Filtros activos",
    chips: {
      month: (value: string) => `Mes: ${value}`,
      workshop: (name: string) => `Taller: ${name}`,
      search: (value: string) => `Búsqueda: ${value}`,
    },
    resultCount: (count: number) =>
      count === 1
        ? "1 inscripción en esta página"
        : `${String(count)} inscripciones en esta página`,
    requestedOn: (date: string) => `Solicitado el ${date}`,
    viewDetail: "Ver detalle",
    viewDetailOf: (number: string) => `Ver detalle del pedido ${number}`,
    tabs: {
      label: "Estados de inscripciones",
      "por-cobrar": "Por cobrar",
      pagadas: "Pagadas",
      canceladas: "Canceladas",
    },
    card: {
      markPaid: "Marcar pagado",
      otherAmount: "Otro monto",
      amount: "Monto cobrado",
      paidOn: "Fecha de pago",
      note: "Nota (opcional)",
      saveOther: "Registrar este pago",
      cancel: "Cancelar",
      reason: "Motivo",
      reasonHint: "Entre 3 y 300 caracteres.",
      cancelSubmit: "Cancelar inscripción",
      detailAndContact: "Ver detalle y contacto",
      whatsapp: "WhatsApp",
      whatsappWith: (name: string) => `WhatsApp con ${name}`,
      detailAndContactOf: (number: string) =>
        `Ver detalle y contacto del pedido ${number}`,
    },
    feedback: {
      paid: (name: string | null) =>
        name === null ? "Pago registrado" : `Pago de ${name} registrado`,
      cancelled: (name: string | null) =>
        name === null
          ? "Inscripción cancelada"
          : `Inscripción de ${name} cancelada`,
      created: (name: string | null) =>
        name === null
          ? "Inscripción creada. Queda pendiente de pago."
          : `Inscripción de ${name} creada. Queda pendiente de pago.`,
    },
    filters: {
      month: "Mes",
      workshop: "Taller",
      anyWorkshop: "Todos los talleres",
      search: "Buscar",
      searchHint: "Número de pedido, nombre o email.",
      apply: "Filtrar",
    },
    columns: {
      number: "Pedido",
      student: "Alumna",
      workshop: "Taller",
      monthTurno: "Mes y turno",
      status: "Estado",
      total: "Total",
    },
    pagination: {
      label: "Paginación",
      previous: "Anterior",
      next: "Siguiente",
    },
    empty: {
      "por-cobrar": {
        title: "No hay inscripciones por cobrar",
        message: "Cuando alguien se inscriba, aparece acá para cobrarla.",
      },
      pagadas: {
        title: "No hay inscripciones pagadas",
        message: "Probá con otro mes, taller o búsqueda.",
      },
      canceladas: {
        title: "No hay inscripciones canceladas",
        message: "Probá con otro mes, taller o búsqueda.",
      },
      action: "Ver por cobrar",
      actionWhenNothingToCharge: "Ver pagadas",
    },
    consolidationLink: "Materiales a pedir",
    consolidation: {
      title: (month: string) => `Materiales: ${month}`,
      subtitle: "Qué pedirle a cada proveedor y qué entregarle a cada alumna.",
      crumb: "Materiales",
      sectionsLabel: "Secciones de materiales",
      sections: { pedir: "Para pedir", entregar: "Para entregar" },
      quantity: (count: number) => `Cantidad: ${String(count)}`,
      consequence: (count: number) =>
        count === 1
          ? "Marca 1 pedido cobrado como pedido al proveedor."
          : `Marca ${String(count)} pedidos cobrados como pedidos al proveedor.`,
      goDeliver: "Ir a Para entregar",
      record: "Ver registro de materiales del mes",
      month: "Mes",
      apply: "Ver mes",
      pending: (count: number) =>
        count === 1
          ? "1 pedido a confirmar (no entra en los totales)."
          : `${String(count)} pedidos a confirmar (no entran en los totales).`,
      requested: (count: number) =>
        count === 1
          ? "Se marcó 1 pedido como solicitado."
          : `Se marcaron ${String(count)} pedidos como solicitados.`,
      received: (count: number) =>
        count === 1
          ? "1 pedido marcado como recibido."
          : `${String(count)} pedidos marcados como recibidos.`,
      "workshop-requested": (count: number) =>
        count === 1
          ? "Se marcó 1 material del workshop como pedido."
          : `Se marcaron ${String(count)} materiales del workshop como pedidos.`,
      workshopConsequence:
        "Marca como pedidos los materiales de este workshop y los saca de la lista.",
      columns: { material: "Material", quantity: "Cantidad", total: "Total" },
      itemsTitle: "Qué pedir",
      workshopOrigin: (name: string) => `Workshop: ${name}`,
      stepsLabel: (supplier: string) => `Pasos para pedir a ${supplier}`,
      steps: {
        copy: "Copiá el pedido y mandalo por WhatsApp",
        done: "Cuando lo mandes, marcalo como pedido",
      },
      suppliers: (count: number) =>
        count === 1 ? "1 proveedor" : `${String(count)} proveedores`,
      supplierTotal: "Total del proveedor",
      grandTotal: "Total general",
      summaryLabel: (supplier: string) => `Pedido para ${supplier}`,
      copy: "Copiar pedido",
      copied: "Pedido copiado.",
      markRequested: "Ya lo pedí",
      empty: "No hay materiales para pedir este mes",
      deliver: {
        label: "Pedidos para entregar",
        empty: "No hay materiales para entregar este mes",
        received: "Recibido",
        receivedOf: (name: string) =>
          `Marcar como recibido el pedido de ${name}`,
        markAll: "Marcar todo recibido",
        markAllConsequence: (count: number) =>
          count === 1
            ? "Marca 1 pedido como recibido."
            : `Marca ${String(count)} pedidos como recibidos.`,
        delivered: (count: number) => `Ya entregados (${String(count)})`,
        deliveredLabel: "Pedidos ya entregados",
        whatsapp: "WhatsApp",
        whatsappWith: (name: string) => `WhatsApp con ${name}`,
        requestedStatus: "Pedido",
        receivedStatus: "Recibido",
        stockStatus: "En stock",
      },
    },
    detail: {
      title: (number: string) => `Pedido ${number}`,
      back: "Volver a inscripciones",
      summary: "Resumen",
      moreData: "Más datos del pedido",
      dangerTitle: "Zona de riesgo",
      nextStepTitle: "Próximo paso",
      progressLabel: "Avance del pedido",
      steps: {
        confirm: "Confirmar cobro",
        request: "Solicitar materiales",
        receive: "Recibir materiales",
      },
      stepState: { done: "hecho", current: "ahora", todo: "después" },
      next: {
        pending_confirmation:
          "Siguiente paso: confirmar el cobro cuando recibas el pago.",
        paid: "Siguiente paso: pedir los materiales al proveedor.",
        paidNoMaterials: "No hay materiales para pedir. El pedido está al día.",
        paidFromStock:
          "Siguiente paso: marcar como entregado cuando le des los materiales que tenés en stock.",
        materials_requested:
          "Siguiente paso: marcar como recibido cuando lleguen los materiales.",
        materials_received: "Pedido completo. No queda nada por hacer.",
        cancelled: "Este pedido está cancelado y ya no admite cambios.",
      },
      feedback: {
        confirmed: "Cobro confirmado",
        cancelled: "Pedido cancelado",
        corrected: "Corrección guardada",
        "returned-to-pending":
          "Corrección guardada. El total subió: el pedido volvió a pendiente y falta confirmar el cobro del nuevo total.",
        "materials-requested": "Materiales marcados como solicitados",
        "materials-received": "Materiales marcados como recibidos",
        "sale-created": "Venta creada. Falta confirmar el cobro.",
      },
      // A later material purchase under a monthly record.
      sale: {
        listLabel: "Venta de materiales",
        title: (number: string) => `Venta de materiales ${number}`,
        parent: (number: string) => `Inscripción ${number}`,
        parentLabel: "Inscripción",
        sectionTitle: "Ventas de materiales",
        sectionHint:
          "Compras de materiales después del pago del mes. Cada venta tiene su propio cobro y no cambia el total de la inscripción.",
        empty: "Todavía no hay ventas de materiales para esta inscripción.",
        newSale: "Nueva venta de materiales",
        cancel: {
          title: "Cancelar venta",
          dialogTitle: "¿Cancelar esta venta?",
          dialogMessage:
            "Si la venta ya estaba cobrada, vuelve al stock lo que todavía no se entregó. Esto no se puede deshacer.",
          dialogMessageRefund:
            "Queda registrado el cobro y la devolución, y vuelve al stock lo que todavía no se entregó. Esto no se puede deshacer.",
        },
      },
      student: "Alumno",
      name: "Nombre",
      email: "Email",
      phone: "Teléfono",
      order: "Pedido",
      workshop: "Taller",
      month: "Mes",
      turno: "Turno",
      requestedAt: "Solicitado",
      policyVersion: "Política aceptada",
      acceptance: "Aceptación",
      acceptanceLine: (conditions: number, privacy: number) =>
        `Condiciones v${String(conditions)} · Privacidad v${String(privacy)}`,
      noAcceptance: "Sin registro de aceptación",
      seat: (confirmed: number, capacity: number) =>
        `${String(confirmed)} de ${String(capacity)} lugares confirmados`,
      lines: "Materiales",
      noLines: "Sin materiales",
      lineSource: { stock: "En stock", supplier: "A pedir" },
      lineColumns: {
        material: "Material",
        supplier: "Proveedor",
        quantity: "Cantidad",
        unitPrice: "Precio unitario",
        total: "Total",
      },
      totals: {
        fee: "Cuota",
        materials: "Materiales",
        total: "Total",
      },
      payment: {
        title: "Cobro",
        paidOn: "Fecha de pago",
        amount: "Monto",
        confirmedBy: "Confirmado por",
        note: "Nota",
      },
      audit: {
        title: "Historial",
        at: "Fecha",
        actor: "Quién",
        from: "De",
        to: "A",
        note: "Nota",
        creation: "Alta",
      },
      confirm: {
        title: "Confirmar cobro",
        amount: "Monto cobrado",
        amountHint: (total: string) =>
          `Tiene que ser igual al total del pedido (${total}), en pesos enteros.`,
        paidOn: "Fecha de pago",
        note: "Nota (opcional)",
        submit: "Confirmar cobro",
      },
      cancel: {
        title: "Cancelar pedido",
        reason: "Motivo",
        reasonHint: "Entre 3 y 300 caracteres.",
        submit: "Cancelar pedido",
        dialogTitle: "¿Cancelar este pedido?",
        dialogMessage:
          "Si el pedido ya estaba cobrado, se libera el lugar del turno. Esto no se puede deshacer.",
        refundTitle: "Devolución",
        refundAmount: "Monto devuelto",
        refundAmountHint: (paid: string) =>
          `Cobraste ${paid}. Poné 0 si no devolviste nada.`,
        refundedOn: "Fecha de devolución",
        refundNote: "Nota de la devolución (opcional)",
        dialogMessageRefund:
          "Se libera el lugar del turno y queda registrado el cobro y la devolución. Esto no se puede deshacer.",
      },
      refund: {
        title: "Devolución",
        amount: "Monto devuelto",
        refundedOn: "Fecha de devolución",
        refundedBy: "Registrada por",
        note: "Nota",
      },
      correction: {
        title: "Corregir inscripción",
        intro:
          "Cambiá el taller, el mes, el turno o la cuota. Los materiales quedan como están. Si el total sube, el pedido vuelve a pendiente; si baja, sigue cobrado y cargás lo que devolviste.",
        offer: "Taller, mes y turno",
        keepOffer: "Dejar el actual",
        fee: "Cuota",
        feeHint:
          "En pesos enteros, sin centavos; 0 para una beca. El total es la cuota más los materiales.",
        note: "Motivo (opcional)",
        refundTitle: "Diferencia devuelta",
        refundHint: (paid: string) =>
          `Cobraste ${paid}. Si el total baja, cargá cuánto devolviste: desde 0 hasta la diferencia. Si no baja, dejalo vacío.`,
        refundAmount: "Monto devuelto",
        refundedOn: "Fecha de devolución",
        refundNote: "Nota de la devolución (opcional)",
        submit: "Guardar corrección",
      },
      corrections: {
        title: "Correcciones",
        before: "Antes",
        after: "Después",
        previousPayment: (amount: string, paidOn: string, by: string) =>
          `Cobro anterior que quedó sin efecto: ${amount} el ${paidOn}, confirmado por ${by}.`,
        previousPaymentNoAuthor: (amount: string, paidOn: string) =>
          `Cobro anterior que quedó sin efecto: ${amount} el ${paidOn}.`,
        refund: (amount: string, refundedOn: string) =>
          `Diferencia devuelta: ${amount} el ${refundedOn}.`,
        refundNote: (note: string) => `Nota de la devolución: ${note}`,
        outcome: {
          "kept-pending": "Siguió pendiente",
          "kept-paid": "Siguió cobrado",
          "returned-to-pending": "Volvió a pendiente",
          lowered: "Siguió cobrado con el total más bajo",
        },
        summary: (
          workshop: string,
          month: string,
          turno: string,
          fee: string,
          total: string,
        ) =>
          `${workshop} · ${month} · ${turno} · cuota ${fee} · total ${total}`,
      },
      materials: {
        requested: "Marcar como solicitado",
        received: "Marcar como recibido",
      },
    },
  },
  reminders: {
    title: "Recordatorios",
    intro: "Prepará mensajes para enviar por WhatsApp.",
    emailStatus: {
      on: "Emails automáticos activos",
      off: "Emails automáticos no disponibles",
    },
    formLabel: "Preparar mensajes",
    fields: {
      message: "Mensaje",
      when: "Cuándo",
      whenHint: "Por ejemplo: mañana o martes 4.",
      activity: "Nombre del workshop",
      activityHint: "Para el workshop.",
      text: "Texto del aviso",
      textHint: "Aparece después del saludo.",
    },
    audience: {
      workshop: "Taller",
      anyWorkshop: "Todos los talleres",
      period: "Mes",
      anyPeriod: "Todos los meses",
      turno: "Turno",
      anyTurno: "Todos los turnos",
      status: "Estado de la inscripción",
      anyStatus: "Según el mensaje",
      statusHint:
        "Sin elegir, la cuota pendiente va a quienes tienen la inscripción por confirmar y el resto a quienes no cancelaron.",
    },
    steps: {
      message: "Mensaje",
      audience: "Destinatarias (opcional)",
    },
    submit: "Preparar mensajes",
    preview: "Vista previa",
    count: (students: number, withoutPhone: number) =>
      `${String(students)} ${students === 1 ? "alumna" : "alumnas"}${
        withoutPhone > 0 ? `, ${String(withoutPhone)} sin teléfono válido` : ""
      }.`,
    columns: { student: "Alumna", message: "Mensaje", actions: "Acciones" },
    send: (name: string) => `Enviar por WhatsApp a ${name}`,
    sendLabel: "Enviar por WhatsApp",
    noPhone: "Sin teléfono válido",
    copy: "Copiar mensaje",
    copyFor: (name: string) => `Copiar mensaje de ${name}`,
    copied: "Mensaje copiado.",
    empty: {
      title: "No hay alumnas para este filtro",
      message: "Probá con otro taller, mes, turno o estado.",
      action: "Volver a empezar",
    },
    errors: {
      when: {
        required: "Escribí cuándo es.",
        "too-long": "Cuándo puede tener hasta 60 caracteres.",
      },
      activity: {
        required: "Escribí el nombre del workshop.",
        "too-long": "El nombre puede tener hasta 80 caracteres.",
      },
      text: {
        required: "Escribí el texto del aviso.",
        "too-long": "El aviso puede tener hasta 800 caracteres.",
      },
    },
    kinds: {
      class: "Recordatorio de clase",
      fee: "Cuota pendiente",
      materials: "Materiales listos",
      intensive: "Reserva de workshop",
      notice: "Aviso libre",
    },
  },
  students: {
    title: "Alumnas",
    filterLabel: "Filtrar alumnas",
    count: (n: number) => (n === 1 ? "1 alumna" : `${String(n)} alumnas`),
    cardLabels: {
      email: "Email",
      phone: "Teléfono",
      orders: "Pedidos",
      state: "Estado",
    },
    state: { active: "Activa", inactive: "Inactiva" },
    viewInactive: "Ver alumnas inactivas",
    viewActive: "Ver alumnas activas",
    filters: {
      summary: "Buscar y filtrar",
      show: "Mostrar",
      showActive: "Activas",
      showInactive: "Inactivas",
      showAll: "Todas",
      search: "Buscar",
      searchHint: "Nombre, email o teléfono.",
      workshop: "Taller",
      anyWorkshop: "Todos los talleres",
      status: "Estado de la inscripción",
      anyStatus: "Cualquier estado",
      apply: "Filtrar",
    },
    columns: {
      name: "Alumna",
      email: "Email",
      phone: "Teléfono",
      workshops: "Talleres",
      orders: "Pedidos",
      lastRequest: "Última solicitud",
      state: "Estado",
    },
    pagination: {
      label: "Paginación",
      previous: "Anterior",
      next: "Siguiente",
    },
    empty: {
      title: "No hay alumnas para este filtro",
      message: "Probá con otra búsqueda, taller o estado.",
      action: "Ver todas",
    },
    detail: {
      back: "Volver a alumnas",
      feedback: {
        "note-saved": "Observaciones guardadas",
        deactivated: "Alumna marcada como inactiva",
        reactivated: "Alumna reactivada",
      },
      personal: "Datos",
      state: {
        title: "Estado de la alumna",
        active: "Activa",
        inactive: "Inactiva",
        help: "Inactiva solo ordena la lista del panel: no bloquea nada y su historial se conserva. Si se inscribe de nuevo, vuelve a quedar activa sola.",
        deactivate: "Marcar como inactiva",
        reactivate: "Reactivar alumna",
      },
      name: "Nombre",
      email: "Email",
      phone: "Teléfono",
      activities: {
        title: "Talleres y workshops",
        empty: "Todavía no tiene inscripciones vigentes.",
        columns: {
          workshop: "Taller",
          month: "Mes",
          turno: "Turno",
          status: "Estado",
        },
      },
      orders: {
        title: "Historial de pedidos y pagos",
        columns: {
          number: "Pedido",
          workshop: "Taller",
          month: "Mes",
          status: "Estado",
          total: "Total",
          paidOn: "Cobrado el",
        },
        unpaid: "Sin cobrar",
        sale: "Venta de materiales",
        emptyAction: "Ver inscripciones",
      },
      notes: {
        title: "Observaciones",
        label: "Observaciones sobre la alumna",
        hint: "Las ves solo vos. Hasta 2000 caracteres.",
        save: "Guardar observaciones",
        tooLong: "Las observaciones no pueden pasar los 2000 caracteres.",
        updated: (by: string, at: string) => `Actualizadas por ${by} el ${at}.`,
      },
    },
  },
  rowEditor: {
    moveUp: "Subir",
    moveDown: "Bajar",
    remove: "Quitar",
    rowName: (action: string, position: number) =>
      `${action} fila ${String(position)}`,
  },
  shell: {
    brand: "Calma Inquieta",
    panel: "Panel de administración",
    sections: "Secciones",
    mobileSections: "Menú de secciones",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    signedInAs: "Sesión iniciada como",
    signOut: "Salir",
    more: "Más",
  },
  landing: {
    title: "Inicio",
    subtitle: "Lo que necesita tu atención hoy.",
    todayTitle: "Hoy tenés que…",
    areasTitle: "Ir a…",
    areasLabel: "Áreas",
    allDone: "Todo al día. No hay nada pendiente para hoy.",
    tasks: {
      charge: {
        text: (count: number) =>
          count === 1
            ? "1 inscripción por cobrar"
            : `${String(count)} inscripciones por cobrar`,
        action: "Cobrar",
        hint: "Ver inscripciones por cobrar",
      },
      orderMaterials: {
        text: (suppliers: string) => `Pedir materiales a ${suppliers}`,
        action: "Ver pedido",
        hint: "Ver el pedido de materiales",
      },
      deliver: {
        text: (count: number) =>
          count === 1
            ? "Hay 1 pedido para entregar"
            : `Hay ${String(count)} pedidos para entregar`,
        action: "Entregar",
        hint: "Ver pedidos para entregar",
      },
      openMonth: {
        text: (month: string, workshop: string) =>
          `Abrir inscripciones de ${month} en ${workshop}`,
        action: (month: string) => `Abrir ${month}`,
        hint: (workshop: string) => `Abrir inscripciones de ${workshop}`,
      },
      emptyMonth: {
        text: (month: string, workshop: string) =>
          `${month} no tiene turnos activos en ${workshop}: agregá uno`,
        action: "Arreglar",
        hint: (workshop: string) => `Agregar turnos a ${workshop}`,
      },
      intensiveDeposit: {
        text: (count: number) =>
          count === 1
            ? "1 reserva de workshop esperando seña"
            : `${String(count)} reservas de workshop esperando seña`,
        action: "Ver reservas",
        hint: "Ver reservas de workshops",
      },
      privateEvent: {
        text: (count: number) =>
          count === 1
            ? "1 consulta de evento privado sin responder"
            : `${String(count)} consultas de evento privado sin responder`,
        action: "Responder",
        hint: "Ver consultas de eventos privados",
      },
    },
    monthTitle: (month: string) => `Tu mes: ${month}`,
    figures: {
      collected: "Cobrado",
      profit: "Ganancia del estudio",
      occupancy: "Ocupación",
      occupancyDetail: (enrolled: number, capacity: number) =>
        `${String(enrolled)} de ${String(capacity)} lugares`,
      teachers: "A pagar a profesoras",
    },
    seeStatistics: "Ver estadísticas",
  },
  statistics: {
    title: "Estadísticas",
    subtitle: (month: string) => `Todo lo de ${month}, en un solo lugar.`,
    month: "Mes",
    apply: "Ver mes",
    previous: "Mes anterior",
    next: "Mes siguiente",
    download: "Descargar planilla",
    backToPanel: "Volver al inicio",
    total: "Total",
    notSettled: "—",
    empty: {
      title: "Todavía no hay datos para este mes",
      message: "Probá con otro mes o revisá las inscripciones.",
      action: "Ver inscripciones",
    },
    figures: {
      collected: "Cobrado",
      collectedDetail: "Cuotas, señas y materiales cobrados",
      teachers: "A pagar a profesoras",
      materials: "Costo de materiales",
      profit: "Ganancia del estudio",
      profitDetail: "Cobrado menos profesoras y materiales",
      students: "Alumnas activas",
      occupancy: "Ocupación",
      occupancyDetail: (enrolled: number, capacity: number) =>
        `${String(enrolled)} de ${String(capacity)} lugares`,
    },
    activities: {
      title: "Por taller y workshop",
      intro: "Cada taller y workshop con movimiento en el mes.",
      intensive: "Workshop",
      columns: {
        name: "Taller o workshop",
        enrolled: "Inscriptas",
        capacity: "Lugares",
        collected: "Cobrado",
        teacher: "Profesora",
        teacherPay: "A pagar a la profesora",
        materials: "Materiales",
        profit: "Ganancia",
      },
      modality: { own: "propia", third_party: "de terceros" },
    },
    teachers: {
      title: "Profesoras",
      intro: "Lo que se le paga a cada profesora de terceros en el mes.",
      noPercentage: "Sin porcentaje",
      columns: {
        teacher: "Profesora",
        modality: "Modalidad",
        activities: "Talleres y workshops",
        toSettle: "A pagar",
      },
    },
    materials: {
      title: "Materiales",
      intro: "Lo cobrado y lo pagado a cada proveedor.",
      atCost: "Materiales: se cobran al costo, no suman ganancia.",
      columns: {
        supplier: "Proveedor",
        orders: "Pedidos",
        units: "Unidades",
        charged: "Cobrado",
        cost: "Costo",
      },
    },
    record: {
      title: "Registro de materiales",
      intro:
        "Cada material del mes: para quién es, a qué proveedor se pide y cuánto sale.",
      download: "Descargar registro",
      empty: "No hay materiales pedidos este mes.",
      columns: {
        student: "Alumna",
        activity: "Taller y turno",
        material: "Material",
        quantity: "Cantidad",
        supplier: "Proveedor",
        amount: "Monto",
        status: "Estado",
      },
      status: {
        paid: "Por pedir",
        materials_requested: "Pedido",
        materials_received: "Recibido",
      },
    },
    students: {
      title: "Alumnas",
      intro: "Alumnas con inscripción confirmada en talleres del mes.",
      columns: {
        group: "Grupo",
        count: "Alumnas",
      },
      newOnes: "Nuevas",
      returning: "Que ya venían de otro mes",
    },
  },
  denied: {
    title: "No tenés acceso al panel",
    signedInAs: (email: string) => `Iniciaste sesión como ${email}.`,
    signOut: "Cerrar sesión y usar otra cuenta",
    requestAccess: "Pedir acceso por WhatsApp",
    whatsappMessage: (email: string | null) =>
      email === null
        ? "Hola, necesito acceso al panel de Calma Inquieta."
        : `Hola, necesito acceso al panel de Calma Inquieta con la cuenta ${email}.`,
    help: "Si creés que es un error, pedile acceso a quien administra el panel.",
    backToSite: "Ir al sitio",
  },
  imageField: {
    choose: "Elegir imagen",
    noneChosen: "Ninguna imagen elegida",
    altLabel: "Texto alternativo",
    altHint: "Describí la imagen para quien no puede verla.",
    uploading: "Subiendo imagen…",
    previewAlt: "Vista previa de la imagen",
    errors: {
      "too-large": "La imagen es demasiado grande.",
      "unsupported-format": "Formato no admitido.",
      unavailable: "La subida de imágenes no está disponible por ahora.",
      failed: "No se pudo subir la imagen. Probá de nuevo.",
    },
  },
  teachers: {
    title: "Profesores",
    newTitle: "Nuevo profesor",
    editTitle: "Editar profesor",
    newAction: "Nuevo profesor",
    back: "Volver a profesores",
    filterLabel: "Mostrar profesores",
    filters: {
      activos: "Activos",
      archivados: "Archivados",
      todos: "Todos",
    },
    columns: { name: "Nombre", modality: "Modalidad", state: "Estado" },
    modality: { own: "Propia", third_party: "De terceros" },
    empty: {
      title: "Todavía no hay profesores",
      message: "Cargá el primero para poder asignarlo a una actividad.",
    },
    form: {
      name: "Nombre",
      bioLine: "Presentación breve",
      bioLineHint: "Se muestra en el sitio público.",
      phone: "Teléfono",
      email: "Correo electrónico",
      modality: "Modalidad",
      modalityPlaceholder: "Elegí una modalidad",
      save: "Guardar",
      cancel: "Cancelar",
      saveFailed: "Revisá los campos marcados e intentá de nuevo.",
    },
    settlement: {
      title: "Importe estimado a liquidar",
      intro: (month: string) =>
        `Cuotas cobradas en ${month} de las actividades a cargo de este profesor, sin materiales.`,
      month: "Mes",
      apply: "Ver mes",
      none: "Este mes no tiene actividades a cargo de este profesor.",
      modality: "Modalidad",
      percentage: "Porcentaje acordado",
      activities: "Actividades",
      students: "Alumnas vinculadas",
      income: "Ingresos asociados",
      estimate: "Importe estimado a liquidar",
      noPercentage: "Sin porcentaje",
      ownNote:
        "La modalidad propia no tiene porcentaje acordado, así que no se calcula un importe.",
    },
    state: {
      archive: "Archivar",
      reactivate: "Reactivar",
      archivedNotice: "Este profesor está archivado.",
      archivedHint:
        "No se puede elegir para actividades nuevas. Podés reactivarlo cuando quieras.",
      assignedWarning: (names: string) =>
        `Sigue asignado a: ${names}. Las asignaciones y los períodos existentes lo conservan.`,
      dangerTitle: "Zona de riesgo",
      archiveTitle: "¿Archivar este profesor?",
      archiveMessage:
        "No se va a poder elegir para actividades nuevas. Las asignaciones y los períodos existentes lo conservan, y podés reactivarlo cuando quieras.",
    },
    feedback: {
      created: { title: "Profesor creado" },
      saved: { title: "Cambios guardados" },
      archived: { title: "Profesor archivado" },
      restored: { title: "Profesor reactivado" },
      percentage: { title: "Porcentaje guardado" },
    },
    workshops: {
      title: "Talleres asignados",
      empty: "No tiene talleres asignados.",
      percentage: "Porcentaje acordado",
      save: "Guardar porcentaje",
      formLabel: (name: string) => `Porcentaje de ${name}`,
      ownNote: "Modalidad propia: sin porcentaje acordado.",
    },
    modalityHint:
      "Propia: no hay porcentaje acordado y no se calcula un importe. De terceros: la liquidación usa el porcentaje acordado de cada período.",
  },
  workshops: {
    title: "Talleres",
    newTitle: "Nuevo taller",
    editTitle: "Editar taller",
    newAction: "Nuevo taller",
    filterLabel: "Mostrar talleres",
    filters: {
      vigentes: "Vigentes",
      borradores: "Borradores",
      publicados: "Publicados",
      pausados: "Pausados",
      archivados: "Archivados",
    },
    columns: {
      name: "Nombre",
      teacher: "Profesor",
      state: "Estado",
      turnos: "Turnos activos",
    },
    noTeacher: "Sin profesor",
    backToList: "Volver a talleres",
    enrollment: "Inscripciones",
    feedback: {
      created: {
        title: "Taller guardado como borrador",
        message: "Todavía no se ve en el sitio. Publicalo cuando esté listo.",
      },
      saved: { title: "Cambios guardados" },
      deleted: { title: "Borrador eliminado" },
      published: { title: "Taller publicado" },
      paused: { title: "Taller pausado" },
      archived: { title: "Taller archivado" },
      restored: { title: "Taller restaurado como borrador" },
      opened: {
        title: "Mes abierto",
        message: "Ya acepta inscripciones, con lo mismo del mes anterior.",
      },
      "published-open": {
        title: "Listo: taller publicado",
        message: "Las inscripciones del mes ya están abiertas.",
      },
      filled: { title: "Turnos agregados al mes" },
    },
    emptyMonth: {
      warning: (month: string) =>
        `${month} no tiene turnos activos: agregá uno`,
      fix: (month: string) => `Agregar los turnos activos a ${month}`,
    },
    periods: {
      manage: "Administrar períodos",
      title: (workshop: string) => `Períodos de ${workshop}`,
      back: "Volver al taller",
      listLabel: "Períodos del taller",
      statuses: {
        draft: "Borrador",
        open: "Abierto",
        closed: "Cerrado",
      },
      columns: {
        month: "Mes",
        status: "Estado",
        fee: "Arancel",
        capacity: "Cupos totales",
      },
      empty: {
        title: "Todavía no hay períodos",
        message: "Los períodos que abras se organizan acá.",
      },
      form: {
        title: "Abrir inscripciones",
        intro:
          "Al abrir un mes se crea con los cupos de tus turnos activos. Después lo publicás: recién ahí el sitio acepta inscripciones.",
        period: "Mes",
        hint: (months: string) =>
          months
            ? `Escribilo como AAAA-MM. Podés abrir: ${months}.`
            : "Escribilo como AAAA-MM, por ejemplo 2026-11.",
        submit: (month: string) =>
          month ? `Abrir inscripciones de ${month}` : "Abrir inscripciones",
        saveFailed: "Revisá el mes para abrir el período.",
        conflict: "Ya existe un período para ese mes.",
      },
      detail: {
        /** `month` reads like "noviembre 2026". */
        title: (month: string) => `Período ${month}`,
        backToMonths: "Volver a inscripciones del taller",
        feedback: {
          opened: "Mes abierto. Ahora revisá los cupos.",
          saved: "Cambios guardados",
          published: "Mes publicado: ya acepta inscripciones",
          closed: "Mes cerrado",
        },
        enrollment: {
          draft: {
            title: "Todavía no acepta inscripciones",
            message: (month: string, seats: number) =>
              `${month} está en borrador con ${String(seats)} cupos. Publicalo cuando los cupos estén listos.`,
          },
          open: {
            title: "Acepta inscripciones",
            message: (month: string, seats: number) =>
              `${month} está publicado en el sitio con ${String(seats)} cupos.`,
          },
          closed: {
            title: "No acepta inscripciones",
            message: (month: string) => `${month} está cerrado.`,
          },
        },
        status: "Estado",
        fee: "Arancel mensual",
        project: "Proyecto",
        projectTitle: "Título",
        projectDescription: "Descripción",
        noProject: "Sin proyecto cargado.",
        capacities: "Cupos por turno",
        capacity: (label: string, amount: string) => `${label}: ${amount}`,
        history: "Historial del período",
        teacher: "Docente al abrir",
        modality: "Modalidad al abrir",
        modalities: { own: "Propia", third_party: "De terceros" },
        percentage: "Porcentaje al abrir",
        snapshotPercentage: "Porcentaje acordado",
        save: "Guardar cambios",
        publish: "Publicar período",
        close: "Cerrar período",
        delete: "Eliminar borrador",
        actions: "Acciones del período",
        confirm: {
          close: {
            title: "¿Cerrar el período?",
            message: "No vas a poder volver a editarlo.",
          },
          delete: {
            title: "¿Eliminar el borrador?",
            message: "Se elimina para siempre. No se puede deshacer.",
          },
        },
        periodClosed: "Este período está cerrado y no se puede editar.",
        capacityFloor: "No bajes el cupo debajo de los lugares confirmados.",
        updatedBy: "Actualizado por",
        updatedAt: "Última actualización",
        images: "Imágenes históricas",
        noImages: "Sin imágenes cargadas.",
        notApplicable: "No corresponde",
      },
    },

    turnos: {
      manage: "Administrar turnos",
      title: (workshop: string) => `Turnos de ${workshop}`,
      back: "Volver al taller",
      feedback: {
        added: "Turno agregado",
        updated: "Turno actualizado",
        retired: "Turno retirado",
        reactivated: "Turno reactivado",
        deleted: "Turno eliminado",
      },
      nextStep: (month: string) => `Siguiente: abrir inscripciones de ${month}`,
      listLabel: "Turnos del taller",
      columns: {
        label: "Turno",
        day: "Día",
        range: "Horario",
        capacity: "Capacidad",
        state: "Estado",
        actions: "Acciones",
      },
      empty: {
        title: "Todavía no hay turnos",
        message:
          "Cargá el primero. Un taller necesita al menos un turno activo para publicarse.",
      },
      retired: "Retirado",
      edit: "Editar",
      retire: "Retirar",
      reactivate: "Reactivar",
      delete: "Eliminar",
      rowName: (action: string, label: string) => `${action} ${label}`,
      confirmDelete: {
        title: "¿Eliminar el turno?",
        message:
          "Se elimina para siempre. Ningún mes lo usó todavía, por eso se puede borrar.",
      },
      form: {
        addTitle: "Agregar turno",
        editTitle: "Editar turno",
        weekday: "Día de la semana",
        startsAt: "Desde",
        endsAt: "Hasta",
        defaultCapacity: "Capacidad por defecto",
        defaultCapacityHint:
          "Cupos para los meses nuevos. Cambiarla no modifica los meses que ya abriste.",
        save: "Guardar turno",
        cancelEdit: "Cancelar edición",
        saveFailed: "Revisá los campos marcados e intentá de nuevo.",
      },
    },
    empty: {
      title: "Todavía no hay talleres",
      message: "Creá el primero para empezar a armar el calendario.",
    },
    form: {
      name: "Nombre",
      slug: "Enlace",
      slugHint:
        "Letras minúsculas, números y guiones. Si lo dejás vacío se arma con el nombre.",
      confirmSlugChange:
        "Entiendo que cambiar el enlace de un taller publicado rompe su dirección actual",
      summary: "Descripción",
      summaryHint:
        "Texto corto que se ve en las tarjetas del inicio y del listado de talleres.",
      description: "Contenido interno",
      descriptionHint:
        "Detalle completo: se ve en la página del taller y antes de completar los datos de inscripción.",
      technique: "Técnica",
      defaultFee: "Arancel mensual",
      defaultFeeHint:
        "Solo pesos enteros, sin puntos ni centavos. Ejemplo: 12000.",
      teacher: "Profesor",
      teacherPlaceholder: "Sin profesor",
      percentage: "Porcentaje acordado",
      percentageHint:
        "Solo para profesores de terceros, de 0 a 100 con hasta dos decimales. Ejemplo: 35,5.",
      percentageNote:
        "Los meses ya abiertos conservan su porcentaje; para cambiarlo, editá ese mes.",
      photosTitle: "Fotos",
      photosHint:
        "Hasta 4 fotos. La primera es la que se ve en la tarjeta del taller.",
      photo: "Foto",
      morePhotos: "Agregar más fotos",
      save: "Guardar",
      cancel: "Cancelar",
      saveFailed: "Revisá los campos marcados e intentá de nuevo.",
    },
    quick: {
      sectionTurnos: "Turnos",
      turnosHint: "Completá los que ofrezcas. Las filas vacías se ignoran.",
      weekday: "Día",
      weekdayPlaceholder: "Elegí el día",
      startsAt: "Desde",
      endsAt: "Hasta",
      capacity: "Cupos",
      timeHint: "Formato 24 h, por ejemplo 10:00.",
      row: (index: number) => `Turno ${String(index)}`,
      moreTurnos: "+ otro turno",
      rowInvalid:
        "Revisá este turno: elegí el día, un horario válido (desde antes que hasta) y cupos de 1 a 500.",
      rowDuplicate: "Ya cargaste un turno con el mismo día y horario.",
      turnosRequired: "Agregá al menos un turno para poder publicar.",
      percentageDetails: "Profesor de terceros: porcentaje acordado",
      percentageSummary: "Porcentaje (solo profesores de terceros)",
      publish: "Publicar y abrir inscripciones",
      saveDraft: "Guardar borrador",
      derivedNote: "El enlace se arma solo con el nombre.",
      techniqueDetails: "Más opciones",
    },
    failures: {
      turnos:
        "El taller quedó como borrador, pero no se pudieron guardar los turnos. Revisalos y volvé a intentar.",
      publish:
        "El taller quedó como borrador porque no se pudo publicar. Revisá los datos del taller.",
      month:
        "El taller está publicado, pero no se pudo abrir el mes. Abrilo desde la lista de meses.",
      enroll:
        "El mes quedó abierto en borrador y todavía no acepta inscripciones. Publicalo desde el mes.",
    },
    summaryLine: {
      draft: "Borrador. Todavía no se ve en el sitio.",
      noMonth: (month: string) =>
        `Publicado. Falta abrir las inscripciones de ${month}.`,
      open: (month: string) => `Publicado. Inscripciones abiertas en ${month}.`,
      monthDraft: (month: string) =>
        `Publicado. ${month} está en borrador y todavía no acepta inscripciones.`,
      paused: "Pausado. No acepta inscripciones nuevas.",
      archived: "Archivado.",
      noTurnos: "Falta agregar un turno.",
    },
    openMonth: (month: string) => `Abrir ${month}`,
    openedMonth: (month: string) => `Inscripciones abiertas en ${month}`,
    openFailed: "No se pudo abrir el mes. Entrá al taller para ver qué falta.",
    detailSections: {
      turnos: "Turnos",
      months: "Meses",
      edit: "Editar datos",
      manageTurnos: "Editar turnos",
      manageMonths: "Editar meses",
      noMonths: "Todavía no abriste ningún mes.",
    },
    state: {
      status: "Estado",
      turnos: (count: number) =>
        count === 1 ? "1 turno activo" : `${String(count)} turnos activos`,
      publish: "Publicar",
      resume: "Volver a publicar",
      pause: "Pausar",
      archive: "Archivar",
      restore: "Restaurar como borrador",
      delete: "Eliminar borrador",
      confirm: {
        pause: {
          title: "¿Pausar el taller?",
          message:
            "Sigue visible, pero deja de aceptar nuevas solicitudes hasta que lo vuelvas a publicar.",
        },
        archive: {
          title: "¿Archivar el taller?",
          message:
            "Deja de verse en el sitio. Sus turnos, períodos e historial se conservan y podés restaurarlo.",
        },
        delete: {
          title: "¿Eliminar el borrador?",
          message:
            "Se elimina para siempre junto con sus turnos. No se puede deshacer.",
        },
      },
    },
  },
  intensives: {
    title: "Workshops",
    newTitle: "Nuevo workshop",
    editTitle: "Editar workshop",
    newAction: "Nuevo workshop",
    back: "Volver a workshops",
    seats: (count: number) => `Lugares: ${String(count)}`,
    feedback: {
      created: { title: "Workshop creado" },
      saved: { title: "Cambios guardados" },
      deleted: { title: "Borrador eliminado" },
      published: { title: "Workshop publicado" },
      paused: { title: "Workshop pausado" },
      cancelled: { title: "Workshop cancelado" },
      archived: { title: "Workshop archivado" },
      restored: { title: "Workshop restaurado" },
      rescheduled: { title: "Fecha y horario actualizados" },
    },
    audit: {
      title: "Última actualización",
      by: "Actualizado por",
      at: "Fecha y hora",
    },
    filterLabel: "Mostrar workshops",
    filters: {
      vigentes: "Vigentes",
      borradores: "Borradores",
      publicados: "Publicados",
      pausados: "Pausados",
      cancelados: "Cancelados",
      archivados: "Archivados",
    },
    columns: {
      name: "Nombre",
      teacher: "Profesor",
      date: "Fecha y horario",
      state: "Estado",
      capacity: "Capacidad",
    },
    noTeacher: "Sin profesor",
    empty: {
      title: "Todavía no hay workshops",
      message: "Creá el primero para empezar a organizar actividades.",
    },
    state: {
      status: "Estado",
      publish: "Publicar",
      resume: "Volver a publicar",
      pause: "Pausar",
      cancel: "Cancelar workshop",
      archive: "Archivar",
      restore: "Restaurar como borrador",
      delete: "Eliminar borrador",
      reschedule: "Reprogramar",
      confirm: {
        pause: {
          title: "¿Pausar el workshop?",
          message:
            "Sigue visible, pero deja de aceptar nuevas solicitudes hasta que lo vuelvas a publicar.",
        },
        cancel: {
          title: "¿Cancelar el workshop?",
          message:
            "Se cancela y no acepta nuevas solicitudes. El historial se conserva y no se puede deshacer.",
        },
        archive: {
          title: "¿Archivar el workshop?",
          message:
            "Deja de verse en el sitio. Sus datos se conservan y podés restaurarlo.",
        },
        delete: {
          title: "¿Eliminar el borrador?",
          message: "Se elimina para siempre. No se puede deshacer.",
        },
      },
    },
    quick: {
      publish: "Publicar",
      saveDraft: "Guardar borrador",
      advanced: "Opciones avanzadas",
      advancedHint:
        "No hace falta tocar nada acá: ya vienen con valores de uso común.",
      defaultPolicy: "La seña asegura el lugar en el workshop.",
      derivedNote:
        "El enlace se arma solo con el nombre. El resumen sale de la descripción.",
      percentageHint: "Solo si el profesor es de terceros.",
      minSeatsHint: "Por defecto 1.",
      policyHint: "Si lo dejás vacío se usa el texto estándar de la seña.",
      missingTitle: (missing: string) =>
        `El workshop quedó como borrador porque falta: ${missing}.`,
      notPublished:
        "El workshop quedó como borrador porque no se pudo publicar. Revisá los datos y probá de nuevo.",
    },
    statusLine: {
      draft: "Borrador. Todavía no se ve en el sitio.",
      published: "Publicado. Recibe solicitudes.",
      paused: "Pausado. No recibe solicitudes nuevas.",
      cancelled: "Cancelado. No recibe solicitudes.",
      archived: "Archivado. No se ve en el sitio.",
    },
    otherActions: {
      title: "Otras acciones",
      dangerTitle: "Cancelar, archivar o eliminar",
      rescheduleTitle: "Cambiar fecha y horario",
    },
    projects: {
      title: "Proyectos",
      description:
        "Cada proyecto tiene su propio precio, seña, imagen y descripción, y se ve en el sitio. Todos comparten la fecha y los cupos del workshop.",
      empty:
        "Todavía no hay proyectos. Agregá uno para poder publicar el workshop.",
      amounts: (price: string, deposit: string) =>
        `Precio ${price} · Seña ${deposit}`,
      noImage: "Sin imagen",
      addTitle: "Nuevo proyecto",
      add: "Agregar proyecto",
      edit: (name: string) => `Editar ${name}`,
      editSummary: "Editar",
      save: "Guardar proyecto",
      moveUp: "Subir",
      moveDown: "Bajar",
      moveUpName: (name: string) => `Subir ${name}`,
      moveDownName: (name: string) => `Bajar ${name}`,
      delete: "Eliminar",
      deleteName: (name: string) => `Eliminar ${name}`,
      confirmDelete: {
        title: "¿Eliminar el proyecto?",
        message: (name: string) =>
          `Se elimina "${name}" de este workshop. No se puede deshacer.`,
      },
      form: {
        name: "Nombre del proyecto",
        price: "Precio total (en pesos)",
        deposit: "Seña (en pesos)",
        description: "Descripción (opcional)",
        image: "Imagen del proyecto",
        removeImage: "Quitar la imagen",
      },
      materials: {
        title: "Materiales por participante",
        hint: "Están incluidos en el precio del proyecto. No se venden aparte.",
        listLabel: (project: string) => `Materiales de ${project}`,
        empty: "Este proyecto todavía no tiene materiales.",
        missing: "Material no disponible en el catálogo",
        inStock: (units: number) => `En stock: ${String(units)}`,
        quantity: "Cantidad por participante",
        quantityName: (material: string) => `Cantidad de ${material}`,
        saveQuantity: "Guardar cantidad",
        saveQuantityName: (material: string) =>
          `Guardar cantidad de ${material}`,
        remove: "Quitar",
        removeName: (material: string, project: string) =>
          `Quitar ${material} de ${project}`,
        addSummary: "Agregar material",
        search: "Buscar material",
        searchHint: "Buscá por nombre o por medida, por ejemplo: arcilla 5 kg.",
        typeToSearch: "Escribí para buscar en el catálogo.",
        noMatches: "No encontramos materiales con ese nombre.",
        noCatalog: "No hay materiales en el catálogo para agregar.",
        showing: (shown: number, total: number) =>
          `Mostrando ${String(shown)} de ${String(total)}. Escribí más para afinar la búsqueda.`,
        add: "Agregar",
        addName: (material: string) => `Agregar ${material}`,
      },
      feedback: {
        materialAdded: { title: "Material agregado" },
        materialSaved: { title: "Cantidad guardada" },
        materialRemoved: { title: "Material quitado" },
        projectAdded: { title: "Proyecto agregado" },
        projectSaved: { title: "Proyecto guardado" },
        projectMoved: { title: "Orden de proyectos actualizado" },
        projectDeleted: { title: "Proyecto eliminado" },
      },
      errors: {
        inUse:
          "No se puede eliminar: ya hay solicitudes que eligieron este proyecto.",
        lastProject:
          "Un workshop publicado necesita al menos un proyecto. Agregá otro antes de eliminar este.",
        invalid: "Revisá los campos marcados e intentá de nuevo.",
        materialQuantity:
          "La cantidad tiene que ser un número entero de 1 a 20.",
        materialDuplicate:
          "Ese material ya está en la lista de este proyecto. Cambiá su cantidad.",
        materialUnavailable: "Ese material no está disponible en el catálogo.",
      },
    },
    form: {
      name: "Nombre",
      slug: "Enlace",
      summary: "Resumen",
      description: "Descripción",
      teacher: "Profesor",
      teacherPlaceholder: "Sin profesor",
      percentage: "Porcentaje acordado",
      eventDate: "Fecha",
      startsAt: "Desde",
      endsAt: "Hasta",
      capacity: "Capacidad",
      minSeats: "Cupos mínimos",
      policyText: "Política de cancelación y ausencias",
      materialsIncluded: "Incluye materiales",
      images: "Imagen",
      sections: {
        basics: "Datos principales",
        schedule: "Fecha y horario",
        money: "Profesor",
        conditions: "Cupos y condiciones",
        projects: "Proyectos",
        images: "Imágenes",
      },
      newProjects: {
        hint: "Se reserva eligiendo un proyecto. Cargá todos los que ofrecés.",
        block: (number: number) => `Proyecto ${String(number)}`,
        name: "Nombre del proyecto",
        price: "Precio total (en pesos)",
        deposit: "Seña (en pesos)",
        description: "Descripción (opcional)",
        image: "Imagen del proyecto (opcional)",
        add: "Agregar otro proyecto",
        remove: "Quitar proyecto",
        removeName: (number: number) => `Quitar proyecto ${String(number)}`,
        materials: {
          title: "Materiales por participante (opcional)",
          hint: "Van incluidos en el precio. No se venden aparte.",
          listLabel: (number: number) =>
            `Materiales del proyecto ${String(number)}`,
          empty: "Todavía no elegiste materiales.",
          missing: "Material no disponible en el catálogo",
          inStock: (units: number) => `En stock: ${String(units)}`,
          toOrder: "Se pide",
          quantityName: (material: string) => `Cantidad de ${material}`,
          remove: "Quitar",
          removeName: (material: string) => `Quitar ${material}`,
          addSummary: "Agregar material",
          search: "Buscar material",
          searchHint: "Nombre o medida, por ejemplo: arcilla 5 kg.",
          typeToSearch: "Escribí para buscar en el catálogo.",
          noMatches: "No encontramos materiales con ese nombre.",
          noCatalog: "No hay materiales en el catálogo para agregar.",
          showing: (shown: number, total: number) =>
            `Mostrando ${String(shown)} de ${String(total)}. Escribí más para afinar.`,
          add: "Agregar",
          addName: (material: string) => `Agregar ${material}`,
        },
      },
      moreImages: "Agregar más imágenes",
      save: "Guardar",
      cancel: "Cancelar",
      saveFailed: "Revisá los campos marcados e intentá de nuevo.",
    },
  },
  materials: {
    title: "Materiales",
    newTitle: "Nuevo material",
    newAction: "Nuevo material",
    back: "Volver a materiales",
    variantCount: (count: number) =>
      `${String(count)} ${count === 1 ? "variante" : "variantes"}`,
    feedback: {
      created: { title: "Material creado" },
      saved: { title: "Cambios guardados" },
    },
    suppliersLink: "Proveedores",
    filterLabel: "Mostrar materiales",
    filters: {
      activos: "Activos",
      inactivos: "Inactivos",
      todos: "Todos",
    },
    refine: {
      label: "Filtrar materiales",
      category: "Categoría",
      allCategories: "Todas las categorías",
      supplier: "Proveedor",
      allSuppliers: "Todos los proveedores",
      apply: "Filtrar",
    },
    columns: {
      name: "Nombre",
      category: "Categoría",
      supplier: "Proveedor",
      variants: "Variantes",
      state: "Estado",
    },
    unavailable: "No disponible",
    empty: {
      title: "No hay materiales con estos filtros",
      message: "Probá con otros filtros o cargá un material nuevo.",
    },
  },
  materialDetail: {
    back: "Volver a materiales",
    feedback: {
      saved: "Cambios guardados",
      deactivated: "Material archivado",
      reactivated: "Material reactivado",
      stock: "Stock ajustado",
    },
    edit: {
      title: "Editar material",
      save: "Guardar cambios",
      saveFailed: "Revisá los campos marcados e intentá de nuevo.",
      variantRequired: "Agregá al menos una variante para guardar el material.",
      variantInUse:
        "No se pudo guardar porque una variante usada no puede eliminarse. Conservá las variantes existentes e intentá de nuevo.",
    },
    category: "Categoría",
    state: "Estado",
    availability: "Disponibilidad",
    available: "Disponible",
    unavailable: "No disponible",
    supplier: "Proveedor",
    noSupplier: "Sin proveedor",
    image: "Imagen",
    imageUnavailable: "La imagen ya no está disponible.",
    variants: "Variantes",
    price: (value: string) => `$\u00a0${groupPesos(value)}`,
    cost: (value: string) => `Costo: $\u00a0${groupPesos(value)}`,
    costMissing: "Costo sin cargar",
    stock: {
      onHand: (units: number) => `En stock: ${String(units)}`,
      formLabel: (variant: string) => `Ajustar stock de ${variant}`,
      delta: "Cantidad (+ suma, - resta)",
      deltaHint: "Por ejemplo 5 si compraste unidades o -1 si se rompió una.",
      reason: "Motivo",
      reasonHint: "Una frase corta: compra, rotura, conteo.",
      submit: "Ajustar stock",
      failed: "No se pudo ajustar el stock. Revisá los campos marcados.",
    },
    used: "Usada",
    swatch: "Muestra de color",
    audit: {
      title: "Última actualización",
      by: "Actualizado por",
      at: "Fecha y hora",
    },
    lifecycle: {
      title: "Estado del material",
      deactivate: "Archivar",
      reactivate: "Reactivar",
      delete: "Borrar definitivamente",
      deleteInUse:
        "No se puede borrar: tiene ventas, pedidos, ofertas o movimientos de stock. Podés archivarlo.",
      failed: "No se pudo actualizar el estado del material. Probá de nuevo.",
      confirmDelete: {
        title: "¿Borrar este material definitivamente?",
        message:
          "No se puede deshacer. Solo se borrará si nunca se usó ni tuvo movimientos de stock.",
      },
      confirmDeactivate: {
        title: "¿Archivar este material?",
        message:
          "Deja de estar disponible para materiales nuevos. Podés reactivarlo cuando quieras.",
      },
      confirmReactivate: {
        title: "¿Reactivar este material?",
        message: "Vuelve a estar disponible según sus variantes activas.",
      },
    },
  },
  materialForm: {
    name: "Nombre",
    description: "Descripción",
    category: "Categoría",
    supplier: "Proveedor",
    supplierPlaceholder: "Elegí un proveedor",
    available: "Disponible",
    image: "Imagen",
    sectionBasics: "Datos del material",
    sectionImage: "Foto del material",
    variants: "Variantes",
    variantsHint:
      "Empezás con una variante. Agregá más solo si el material viene en distintas opciones.",
    variant: "Variante",
    price: "Precio (en pesos)",
    priceHint: "Solo números, por ejemplo 12500 o 12.500.",
    cost: "Costo del proveedor (en pesos)",
    costHint: "Lo que te cuesta a vos. Es opcional y no lo ven las alumnas.",
    useSwatch: "Usar color de muestra",
    color: "Color",
    variantAvailable: "Disponible para pedir",
    addVariant: "Agregar variante",
    moveVariantUp: "Subir variante",
    moveVariantDown: "Bajar variante",
    removeVariant: "Quitar variante",
    cancel: "Cancelar",
    saveFailed: "Revisá los campos marcados e intentá de nuevo.",
  },
  suppliers: {
    title: "Proveedores",
    newTitle: "Nuevo proveedor",
    editTitle: "Editar proveedor",
    newAction: "Nuevo proveedor",
    back: "Volver a materiales",
    filterLabel: "Mostrar proveedores",
    filters: {
      activos: "Activos",
      archivados: "Archivados",
      todos: "Todos",
    },
    columns: { name: "Nombre", phone: "Teléfono", state: "Estado" },
    noPhone: "Sin teléfono",
    empty: {
      title: "Todavía no hay proveedores",
      message: "Cargá el primero para poder asignarlo a un material.",
    },
    form: {
      name: "Nombre",
      phone: "Teléfono",
      email: "Correo electrónico",
      notes: "Notas",
      notesHint: "Solo las ve el equipo.",
      save: "Guardar",
      cancel: "Cancelar",
      saveFailed: "Revisá los campos marcados e intentá de nuevo.",
    },
    state: {
      archive: "Archivar",
      reactivate: "Reactivar",
      archivedNotice: "Este proveedor está archivado.",
      archivedHint:
        "No se puede elegir para materiales nuevos. Los materiales que ya lo tienen lo siguen mostrando. Podés reactivarlo cuando quieras.",
      dangerTitle: "Zona de riesgo",
      archiveTitle: "¿Archivar este proveedor?",
      archiveMessage:
        "No se va a poder elegir para materiales nuevos. Los materiales que ya lo tienen lo siguen mostrando y podés reactivarlo cuando quieras.",
    },
    feedback: {
      created: { title: "Proveedor creado" },
      saved: { title: "Cambios guardados" },
      archived: { title: "Proveedor archivado" },
      restored: { title: "Proveedor reactivado" },
    },
    backToList: "Volver a proveedores",
  },
  intensiveRequests: {
    title: "Reservas",
    feedback: {
      confirmed: "Seña registrada: el lugar quedó confirmado",
      balance: "Saldo registrado: la reserva quedó paga",
      cancelled: "Solicitud cancelada",
    },
    cancelStep: "Cancelar esta solicitud",
    cancelConsequence:
      "No se puede deshacer. Si estaba confirmada, libera el lugar y los materiales vuelven al stock.",
    link: "Ver reservas",
    back: "Volver al workshop",
    summary: {
      date: "Fecha",
      deposit: "Seña",
      seats: "Lugares confirmados",
      minSeats: "Mínimo para realizarse",
    },
    seatsValue: "{confirmed} de {capacity}",
    groups: {
      pending_confirmation: "Pendientes de seña",
      confirmed: "Confirmadas",
      cancelled: "Canceladas",
    },
    empty: "No hay solicitudes en esta lista.",
    fields: {
      email: "Correo electrónico",
      phone: "Teléfono",
      received: "Recibida",
      acceptance: "Aceptación",
      reference: "Número de solicitud",
      paidAmount: "Seña registrada",
      paidOn: "Fecha de pago",
      note: "Nota del pago",
      confirmed: "Confirmada por",
      price: "Precio del proyecto",
      balance: "Saldo",
      balanceNote: "Nota del saldo",
      balanceBy: "Saldo registrado por",
      cancelReason: "Motivo de la cancelación",
      cancelled: "Cancelada por",
      refund: "Monto devuelto",
      refundedOn: "Fecha de devolución",
      refundNote: "Nota de la devolución",
    },
    balanceState: {
      due: (amount: string) => `Pendiente: ${amount}`,
      paid: (amount: string, paidOn: string) =>
        `Cobrado: ${amount} el ${paidOn}`,
      none: "No hay saldo: la seña cubrió el total",
    },
    whatsapp: "Escribirle por WhatsApp",
    confirmForm: {
      label: "Registrar la seña",
      amount: "Seña cobrada",
      amountHint: (deposit: string) =>
        `Tiene que ser la seña de este proyecto (${deposit}).`,
      paidOn: "Fecha del pago",
      note: "Nota (opcional)",
      submit: "Registrar seña y confirmar lugar",
    },
    balanceForm: {
      label: "Registrar el saldo",
      amount: "Saldo cobrado",
      amountHint: (due: string) =>
        `Tiene que ser el saldo completo (${due}); se cobra una sola vez.`,
      paidOn: "Fecha del pago",
      note: "Nota (opcional)",
      submit: "Registrar saldo",
    },
    cancelForm: {
      label: "Cancelar la solicitud",
      reason: "Motivo",
      reasonHint:
        "Entre 3 y 300 caracteres. Si estaba confirmada, libera el lugar.",
      refundTitle: "Devolución",
      refundAmount: "Monto devuelto",
      refundAmountHint: (paid: string) =>
        `Cobraste ${paid}. Poné 0 si no devolviste nada.`,
      refundedOn: "Fecha de devolución",
      refundNote: "Nota de la devolución (opcional)",
      submit: "Cancelar solicitud",
    },
    errors: {
      amount:
        "Ingresá la seña completa de este proyecto, tal como figura en la solicitud.",
      balanceAmount:
        "Ingresá el saldo completo, tal como figura en la solicitud.",
      paidOn: "Elegí una fecha válida, de hoy hacia atrás.",
      balancePaidOn:
        "Elegí una fecha válida, de hoy hacia atrás y no anterior a la seña.",
      note: "La nota puede tener hasta 500 caracteres.",
      reason: "Escribí un motivo de entre 3 y 300 caracteres.",
      full: "El workshop ya tiene todos sus lugares confirmados.",
      notPending: "Esta solicitud ya no está pendiente.",
      alreadyCancelled: "Esta solicitud ya estaba cancelada.",
      notConfirmed:
        "Solo se puede registrar el saldo de una reserva con la seña confirmada.",
      balanceAlreadyPaid: "El saldo de esta reserva ya estaba registrado.",
      noBalance: "Esta reserva no tiene saldo: la seña cubrió el total.",
      failed: "No pudimos guardar el cambio. Probá de nuevo.",
    },
  },
  privateEvents: {
    title: "Eventos privados",
    filterLabel: "Filtrar consultas",
    count: (n: number) => (n === 1 ? "1 consulta" : `${String(n)} consultas`),
    cardLabels: {
      date: "Fecha deseada",
      people: "Personas",
      received: "Recibida",
    },
    feedback: { "status-saved": "Estado actualizado" },
    filters: {
      summary: "Filtrar por estado",
      status: "Estado",
      all: "Todas",
      apply: "Filtrar",
    },
    status: {
      nueva: "Nueva",
      contactada: "Contactada",
      cerrada: "Cerrada",
    },
    columns: {
      received: "Recibida",
      name: "Nombre",
      date: "Fecha deseada",
      place: "Lugar o tipo de evento",
      participants: "Personas",
      status: "Estado",
    },
    empty: {
      title: "Todavía no hay consultas",
      message:
        "Cuando alguien consulte por un evento privado, la vas a ver acá.",
      action: "Ver todas las consultas",
    },
    detailTitle: "Consulta de evento privado",
    back: "Volver a las consultas",
    fields: {
      received: "Recibida",
      name: "Nombre",
      phone: "Teléfono",
      email: "Correo electrónico",
      date: "Fecha deseada",
      place: "Lugar o tipo de evento",
      participants: "Cantidad de personas",
      notes: "Observaciones",
      statusChanged: "Último cambio de estado",
    },
    noEmail: "No dejó correo",
    noNotes: "Sin observaciones",
    whatsapp: "Escribirle por WhatsApp",
    statusForm: {
      label: "Estado de la consulta",
      field: "Estado",
      save: "Guardar estado",
      failed: "Elegí un estado de la lista e intentá de nuevo.",
    },
  },
  policies: {
    title: "Políticas",
    subtitle: "Editá los textos que aceptan al inscribirse.",
    sections: {
      conditions: {
        title: "Condiciones",
        description: "Condiciones de inscripción.",
      },
      privacy: {
        title: "Privacidad",
        description: "Uso de datos personales.",
      },
    },
    form: {
      label: (title: string) => `Texto de ${title}`,
      body: "Texto vigente",
      bodyHint: "Al publicar, se guarda una nueva versión.",
      publish: "Publicar nueva versión",
      current: (version: number) => `Versión vigente: ${String(version)}`,
    },
    history: {
      title: "Versiones anteriores",
      current: "Vigente",
      publishedOn: (date: string) => `Publicada el ${date}`,
      // Migration 0018 seeds version 1 of each document; owners see it as the base text.
      publishedBy: (name: string) =>
        name === "migration 0018" ? "· Texto base inicial" : `por ${name}`,
      read: "Leer el texto",
    },
    feedback: { published: "Nueva versión publicada" },
    errors: {
      duplicate:
        "Es igual a la versión vigente. Cambiá el texto para publicar una nueva.",
      conflict:
        "Otra persona publicó al mismo tiempo. Recargá la página, revisá el texto vigente y volvé a intentar.",
      saveFailed: "No pudimos publicar la versión. Probá de nuevo.",
    },
  },
  notifications: {
    title: "Novedades",
    subtitle:
      "Lo nuevo que todavía nadie abrió y los pagos que siguen pendientes.",
    bell: {
      label: "Novedades",
      unread: (n: number) => `Novedades: ${String(n)} sin leer`,
      overflow: "99+",
    },
    newSection: {
      title: "Nuevas",
      description:
        "Se marcan como leídas, para las dos, cuando abrís la inscripción, la reserva o la consulta.",
      count: (n: number) =>
        n === 1 ? "1 sin abrir" : `${String(n)} sin abrir`,
      empty: {
        title: "No hay nada nuevo",
        message:
          "Cuando llegue una inscripción, una reserva de workshop o una consulta de evento privado, la vas a ver acá hasta que la abras.",
        action: "Ir al inicio",
      },
    },
    paymentsSection: {
      title: "Pagos pendientes",
      description:
        "Siguen acá hasta que se cobran. No tienen fecha de vencimiento.",
      count: (n: number) =>
        n === 1 ? "1 pago pendiente" : `${String(n)} pagos pendientes`,
      empty: {
        title: "No hay pagos pendientes",
        message:
          "Cuando una cuota, una seña, un saldo o una venta de materiales quede sin cobrar, la vas a ver acá.",
        action: "Ver inscripciones",
      },
    },
    kinds: {
      enrollment: "Inscripción",
      "workshop-request": "Reserva de workshop",
      "private-event": "Evento privado",
    },
    owed: {
      enrollment: "Cuota del mes",
      "material-sale": "Venta de materiales",
      "workshop-deposit": "Seña de workshop",
      "workshop-balance": "Saldo de workshop",
    },
    received: "Recibida",
    forDate: "Fecha deseada",
    list: {
      news: "Novedades sin abrir",
      payments: "Pagos pendientes",
    },
  },
  attendance: {
    title: "Asistencia",
    filterLabel: "Elegir clases",
    filters: {
      month: "Mes",
      workshop: "Taller",
      anyWorkshop: "Todos los talleres",
      apply: "Ver turnos",
    },
    columns: {
      workshop: "Taller",
      turno: "Turno",
      schedule: "Día y horario",
      sessions: "Clases",
    },
    openSessions: "Ver clases",
    openSessionsFor: (turno: string) => `Ver clases de ${turno}`,
    classesCrumb: "Clases",
    cardLabels: {
      turno: "Turno",
      schedule: "Día y horario",
      sessions: "Clases",
    },
    makeUpsLink: "Ver recuperaciones",
    empty: {
      title: "No hay turnos para este filtro",
      message: "Probá con otro mes o taller.",
      action: "Ver todos",
    },
    sessions: {
      back: "Volver a asistencia",
      caption: "Clases del turno",
      columns: {
        date: "Fecha",
        marked: "Registradas",
        present: "Presentes",
        absent: "Ausentes",
      },
      open: "Registrar asistencia",
      openFor: (date: string) => `Registrar asistencia: ${date}`,
      empty: {
        title: "Este mes no tiene clases",
        message: "El turno no tiene fechas dentro del mes.",
        action: "Volver a asistencia",
      },
    },
    sheet: {
      back: "Volver a las clases",
      formLabel: "Asistencia de la clase",
      caption: "Alumnas de la clase",
      columns: {
        student: "Alumna",
        fee: "Cuota",
        attendance: "Asistencia",
      },
      feePaid: "Cuota pagada",
      feePending: "Cuota pendiente",
      present: "Presente",
      absent: "Ausente",
      save: "Guardar asistencia",
      saved: "Asistencia guardada.",
      makeUpScheduled: "Recuperación programada.",
      invalid:
        "No pudimos guardar la asistencia. Revisá los datos e intentá de nuevo.",
      empty: {
        title: "Todavía no hay alumnas en este turno",
        message: "Cuando haya inscripciones pagas, las vas a ver acá.",
        action: "Volver a las clases",
      },
    },
    makeUp: {
      title: "Recuperaciones de esta clase",
      none: "No hay alumnas ausentes en esta clase.",
      schedule: "Programar recuperación",
      turno: "Turno de la recuperación",
      date: "Fecha de la recuperación",
      dateHint: "Tiene que ser el día de la semana del turno elegido.",
      submit: "Programar recuperación",
      pending: "Recuperación pendiente",
      done: "Recuperación realizada",
      errors: {
        makeUpDate: "Elegí una fecha que sea el día de la semana del turno.",
        makeUpTurno: "Elegí un turno de la lista.",
        student:
          "Solo se puede programar la recuperación de una alumna marcada como ausente.",
        exists: "Esta ausencia ya tiene una recuperación programada.",
      },
    },
    makeUps: {
      title: "Recuperaciones",
      back: "Volver a asistencia",
      pendingTitle: "Pendientes",
      doneTitle: "Realizadas",
      emptyPending: "No hay recuperaciones pendientes.",
      emptyDone: "Todavía no hay recuperaciones realizadas.",
      columns: {
        student: "Alumna",
        absence: "Clase que faltó",
        makeUp: "Recuperación",
        status: "Estado",
        action: "Acción",
      },
      markDone: "Marcar como realizada",
      completed: "Recuperación marcada como realizada.",
      markDoneFor: (name: string) => `Marcar como realizada la de ${name}`,
      doneBy: (by: string, at: string) => `Realizada el ${at} (${by})`,
      empty: {
        title: "No hay recuperaciones",
        message: "Cuando programes una recuperación, la vas a ver acá.",
        action: "Ver asistencia",
      },
    },
    summary: {
      title: "Asistencia",
      present: "Clases a las que vino",
      absent: "Clases que faltó",
      makeUpsPending: "Recuperaciones pendientes",
      makeUpsDone: "Recuperaciones realizadas",
      makeUpsMissed: "Recuperaciones perdidas",
    },
  },
  errors: {
    generic: {
      title: "Algo salió mal",
      message: "Probá de nuevo en unos minutos.",
    },
    unavailable: {
      title: "Esta sección está en construcción",
      message: "Todavía no está disponible. Volvé más tarde.",
    },
    backToPanel: "Volver al panel",
    retry: "Reintentar",
    support:
      "Si sigue pasando, avisale a quien administra el panel y contale qué estabas haciendo.",
  },
} as const;
