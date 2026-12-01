import { describe, expect, it } from "vitest";
import type {
  MakeUpEntry,
  ScheduledTurno,
  SessionSheet,
  TurnoSessions,
} from "~/modules/attendance";
import {
  attendanceIndexView,
  makeUpsView,
  parseAttendanceFilter,
  parseStatusEntries,
  parseTurnoRef,
  sessionsView,
  sheetView,
  turnoOptions,
} from "./admin-view";

const P1 = "0b6f7a3e-1c1e-4a39-9d57-0d1d7c1f0a01";
const P2 = "0b6f7a3e-1c1e-4a39-9d57-0d1d7c1f0a02";
const T1 = "7c9d1a52-83f4-4b0e-a7a5-5f0e2c4b9a02";
const T2 = "2f8e5b6a-4d0c-4c3b-8e8f-6a1b3c5d7e03";

const turno = (overrides: Partial<ScheduledTurno> = {}): ScheduledTurno => ({
  periodId: P1,
  workshopId: "w1",
  workshopName: "Cerámica",
  period: "2026-10",
  turnoId: T1,
  turnoLabel: "Lunes tarde",
  weekday: 1,
  startsAt: "18:00",
  endsAt: "20:00",
  capacity: 10,
  ...overrides,
});

const turnos = [
  turno(),
  turno({
    turnoId: T2,
    turnoLabel: "Miércoles",
    weekday: 3,
    startsAt: "10:00",
  }),
  turno({
    periodId: P2,
    workshopId: "w2",
    workshopName: "Acuarela",
    period: "2026-09",
  }),
];

describe("parseAttendanceFilter", () => {
  it("defaults to the newest month and every workshop", () => {
    expect(parseAttendanceFilter(new URLSearchParams(), turnos)).toEqual({
      mes: "2026-10",
      taller: "",
    });
  });

  it("defaults to the current month when it has turnos, not the newest one", () => {
    expect(
      parseAttendanceFilter(new URLSearchParams(), turnos, "2026-09"),
    ).toEqual({ mes: "2026-09", taller: "" });
  });

  it("falls back to the newest month when the current one has no turnos", () => {
    expect(
      parseAttendanceFilter(new URLSearchParams(), turnos, "2027-01"),
    ).toEqual({ mes: "2026-10", taller: "" });
  });

  it("keeps a month the owner chose over the current one", () => {
    expect(
      parseAttendanceFilter(
        new URLSearchParams("mes=2026-10"),
        turnos,
        "2026-09",
      ),
    ).toEqual({ mes: "2026-10", taller: "" });
  });

  it("keeps a month and workshop that exist and drops unknown ones", () => {
    expect(
      parseAttendanceFilter(
        new URLSearchParams("mes=2026-09&taller=w2"),
        turnos,
      ),
    ).toEqual({ mes: "2026-09", taller: "w2" });
    expect(
      parseAttendanceFilter(
        new URLSearchParams("mes=1999-01&taller=nope"),
        turnos,
      ),
    ).toEqual({ mes: "2026-10", taller: "" });
  });

  it("has no month when nothing is scheduled", () => {
    expect(parseAttendanceFilter(new URLSearchParams(), [])).toEqual({
      mes: "",
      taller: "",
    });
  });
});

describe("attendanceIndexView", () => {
  it("lists the month's turnos with links and the filter options", () => {
    const view = attendanceIndexView(turnos, { mes: "2026-10", taller: "" });

    expect(view.months).toEqual([
      { value: "2026-10", label: "octubre 2026" },
      { value: "2026-09", label: "septiembre 2026" },
    ]);
    expect(view.workshops).toEqual([
      { value: "w2", label: "Acuarela" },
      { value: "w1", label: "Cerámica" },
    ]);
    expect(view.rows).toEqual([
      {
        key: `${P1}:${T1}`,
        href: `/admin/asistencia/${P1}/${T1}`,
        workshop: "Cerámica",
        turno: "Lunes tarde",
        schedule: "Lunes 18:00 a 20:00 h",
        sessions: 4,
      },
      {
        key: `${P1}:${T2}`,
        href: `/admin/asistencia/${P1}/${T2}`,
        workshop: "Cerámica",
        turno: "Miércoles",
        schedule: "Miércoles 10:00 a 20:00 h",
        sessions: 4,
      },
    ]);
  });

  it("narrows by workshop", () => {
    const view = attendanceIndexView(turnos, { mes: "2026-09", taller: "w1" });
    expect(view.rows).toEqual([]);
  });
});

describe("a turno named with its time", () => {
  it("does not repeat the time on the list or the sessions title", () => {
    const named = turno({ turnoLabel: "Lunes 18:00 a 20:00" });
    const [row] = attendanceIndexView([named], {
      mes: "2026-10",
      taller: "",
    }).rows;
    expect(row).toMatchObject({ turno: "Lunes 18:00 a 20:00", schedule: "" });
    expect(sessionsView({ turno: named, sessions: [] }).subtitle).toBe(
      "octubre 2026",
    );
  });
});

describe("sessionsView", () => {
  const data: TurnoSessions = {
    turno: turno(),
    sessions: [
      { date: "2026-10-05", marked: 2, present: 1, absent: 1 },
      { date: "2026-10-12", marked: 0, present: 0, absent: 0 },
    ],
  };

  it("titles the turno and links each class to its sheet", () => {
    expect(sessionsView(data)).toEqual({
      heading: "Cerámica, Lunes tarde",
      subtitle: "octubre 2026 · Lunes 18:00 a 20:00 h",
      rows: [
        {
          key: "2026-10-05",
          href: `/admin/asistencia/${P1}/${T1}/2026-10-05`,
          date: "Lunes 05/10/2026",
          marked: "2",
          present: "1",
          absent: "1",
        },
        {
          key: "2026-10-12",
          href: `/admin/asistencia/${P1}/${T1}/2026-10-12`,
          date: "Lunes 12/10/2026",
          marked: "0",
          present: "0",
          absent: "0",
        },
      ],
    });
  });
});

describe("sheetView", () => {
  it("carries the pending-fee note and the full-turno warning", () => {
    const view = sheetView({ turno: turno(), date: "2026-10-05", rows: [] });
    expect(view.pendingNote).toBe(
      "Debe la cuota del mes. Podés marcarla igual.",
    );
    expect(view.makeUpFullWarning).toBe(
      "Quedó agendada, pero ese turno ya está completo ese día.",
    );
  });

  const sheet: SessionSheet = {
    turno: turno(),
    date: "2026-10-05",
    rows: [
      {
        email: "ana@example.com",
        name: "Ana Pérez",
        orderNumber: "CI-1",
        feePaid: true,
        status: "absent",
        makeUp: null,
      },
      {
        email: "caro@example.com",
        name: "Caro Díaz",
        orderNumber: "CI-2",
        feePaid: false,
        status: null,
        makeUp: { id: "m1", status: "pending" },
      },
    ],
  };

  it("builds student rows with fee state, marks and make-up state", () => {
    const view = sheetView(sheet);

    expect(view.heading).toBe("Lunes 05/10/2026");
    expect(view.subtitle).toBe("Cerámica, Lunes tarde · octubre 2026");
    expect(view.backHref).toBe(`/admin/asistencia/${P1}/${T1}`);
    expect(view.path).toBe(`/admin/asistencia/${P1}/${T1}/2026-10-05`);
    expect(view.rows).toEqual([
      {
        email: "ana@example.com",
        name: "Ana Pérez",
        orderNumber: "CI-1",
        feePaid: true,
        status: "absent",
        makeUp: null,
      },
      {
        email: "caro@example.com",
        name: "Caro Díaz",
        orderNumber: "CI-2",
        feePaid: false,
        status: null,
        makeUp: { status: "pending", label: "Recuperación pendiente" },
      },
    ]);
  });
});

describe("sheetView make-up state", () => {
  it("labels a missed make-up on the absence's row", () => {
    const view = sheetView({
      turno: turno(),
      date: "2026-10-05",
      rows: [
        {
          email: "ana@example.com",
          name: "Ana Pérez",
          orderNumber: "CI-1",
          feePaid: true,
          status: "absent",
          makeUp: { id: "m1", status: "missed" },
        },
      ],
    });

    expect(view.rows[0]?.makeUp).toEqual({
      status: "missed",
      label: "Recuperación: no vino",
    });
  });
});

describe("turnoOptions", () => {
  it("offers only other turnos of the same workshop as period:turno", () => {
    const own = turnos[0] as ScheduledTurno;
    const nextMonth = turno({
      periodId: P2,
      turnoId: T2,
      turnoLabel: "Miércoles",
      period: "2026-11",
      weekday: 3,
    });

    expect(turnoOptions([...turnos, nextMonth], own)).toEqual([
      {
        value: `${P1}:${T2}`,
        label: "Cerámica, Miércoles (octubre 2026)",
      },
      {
        value: `${P2}:${T2}`,
        label: "Cerámica, Miércoles (noviembre 2026)",
      },
    ]);
  });

  it("never offers the student's own turno, in any month", () => {
    const own = turnos[0] as ScheduledTurno;
    const sameTurnoLater = turno({ periodId: P2, period: "2026-11" });

    expect(
      turnoOptions([own, sameTurnoLater], own).map((option) => option.value),
    ).toEqual([]);
  });
});

describe("parseTurnoRef", () => {
  it("reads period:turno uuids and refuses anything else", () => {
    expect(parseTurnoRef(`${P1}:${T1}`)).toEqual({ periodId: P1, turnoId: T1 });
    expect(parseTurnoRef("x:y")).toBeNull();
    expect(parseTurnoRef(P1)).toBeNull();
    expect(parseTurnoRef("")).toBeNull();
  });
});

describe("parseStatusEntries", () => {
  it("reads one status:<email> field per student and skips the rest", () => {
    const form = new FormData();
    form.set("intent", "save");
    form.set("status:ana@example.com", "present");
    form.set("status:bea@example.com", "absent");
    form.set("status:cris@example.com", "");
    form.set("other", "present");

    expect(parseStatusEntries(form)).toEqual([
      { email: "ana@example.com", status: "present" },
      { email: "bea@example.com", status: "absent" },
    ]);
  });
});

describe("makeUpsView", () => {
  const entry = (overrides: Partial<MakeUpEntry> = {}): MakeUpEntry => ({
    id: "m1",
    email: "ana@example.com",
    studentName: "Ana Pérez",
    periodId: P1,
    turnoId: T1,
    date: "2026-10-05",
    makeUpPeriodId: P1,
    makeUpTurnoId: T2,
    makeUpDate: "2026-10-14",
    status: "pending",
    createdBy: "owner@example.com",
    createdAt: new Date("2026-10-06T12:00:00Z"),
    doneBy: null,
    doneAt: null,
    workshopName: "Cerámica",
    turnoLabel: "Lunes tarde",
    makeUpWorkshopName: "Cerámica",
    makeUpTurnoLabel: "Miércoles",
    ...overrides,
  });

  it("splits pending from done and describes both classes", () => {
    const view = makeUpsView([
      entry(),
      entry({
        id: "m2",
        status: "done",
        doneBy: "owner@example.com",
        doneAt: new Date("2026-10-15T15:00:00Z"),
      }),
    ]);

    expect(view.pending).toEqual([
      {
        id: "m1",
        student: "Ana Pérez",
        email: "ana@example.com",
        absence: "Cerámica, Lunes tarde · Lunes 05/10/2026",
        makeUp: "Cerámica, Miércoles · Miércoles 14/10/2026",
        doneNote: null,
      },
    ]);
    expect(view.done).toEqual([
      {
        id: "m2",
        student: "Ana Pérez",
        email: "ana@example.com",
        absence: "Cerámica, Lunes tarde · Lunes 05/10/2026",
        makeUp: "Cerámica, Miércoles · Miércoles 14/10/2026",
        doneNote: "Realizada el 15/10/2026 12:00 (owner@example.com)",
      },
    ]);
  });

  it("lists missed make-ups apart, with who marked them and when", () => {
    const view = makeUpsView([
      entry({
        id: "m3",
        status: "missed",
        doneBy: "owner@example.com",
        doneAt: new Date("2026-10-15T15:00:00Z"),
      }),
    ]);

    expect(view.pending).toEqual([]);
    expect(view.done).toEqual([]);
    expect(view.missed).toMatchObject([
      {
        id: "m3",
        doneNote: "No vino. Lo marcó owner@example.com el 15/10/2026 12:00",
      },
    ]);
  });
});
