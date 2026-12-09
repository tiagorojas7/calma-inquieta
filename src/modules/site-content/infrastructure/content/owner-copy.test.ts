import { describe, expect, it } from "vitest";
import { aboutContent } from "./about";
import { homeContent } from "./home";

describe("the owners' own words on Inicio", () => {
  it("greets in three lines under the main title", () => {
    expect(homeContent.hero.subtitle.split("\n")).toEqual([
      "Hay momentos que merecen ser solo tuyos.",
      "Te esperamos para compartir esta experiencia.",
      "¡Bienvenida a Calma Inquieta!",
    ]);
  });

  it("puts a line under Talleres mensuales", () => {
    expect(homeContent.monthly.heading).toBe("Talleres mensuales");
    expect(homeContent.monthly.subtitle).toBe("Un mundo de posibilidades");
  });

  it("introduces the space in the Quiénes somos teaser", () => {
    expect(homeContent.teaser.body.text).toBe(
      "Somos un multiespacio de arte en Argüello, donde encontrarás diferentes talleres mensuales y encuentros especiales, propuestas para explorar tu creatividad. Cada taller tiene su magia, sus materiales y sus proyectos. Vos elegís qué crear y nosotros te acompañamos en cada paso. Porque crear también es una forma de desconectar de la rutina y conectar con una misma.",
    );
    expect(homeContent.teaser.pull).toBe(
      "Crear con las manos, desconectar la mente, conectar con vos.",
    );
  });
});

describe("the owners' own words on Quiénes somos", () => {
  it("tells who is behind the space", () => {
    expect(aboutContent.heading).toBe(
      "Detrás de Calma Inquieta estamos Fer y Cari",
    );
    expect(aboutContent.history.map(({ text }) => text)).toEqual([
      "Dos amigas que creamos Calma Inquieta con un deseo: construir algo más que un espacio de talleres: un lugar de encuentro, de inspiración y de conexión.",
      "Soñamos con un espacio donde cada persona pueda hacer una pausa, dejar por un ratito las obligaciones de lado, animarse a aprender algo nuevo y disfrutar del placer de crear.",
      "Calma Inquieta es un lugar de encuentro donde conviven distintas disciplinas, ideas, colores y materiales; donde cada persona puede elegir qué crear, aprender a su propio ritmo y disfrutar del proceso.",
      "Nos inspira lo artesanal, lo hecho con dedicación, los pequeños detalles y, sobre todo, la posibilidad de compartir lo que nos apasiona, la magia de transformar materiales en algo propio.",
    ]);
    expect(aboutContent.valueProposition.text).toBe(
      "Queremos que cuando llegues sientas que encontraste un lugar para vos, un espacio para crear con las manos, desconectar la mente y conectar con lo que te hace bien.",
    );
    expect(aboutContent.pullQuote.text).toBe("Calma Inquieta 🦋");
  });
});
