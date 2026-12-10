-- Publishes the owners' general conditions as the next version of the site-wide
-- document. It runs only while the latest version is still the one migration
-- 0018 seeded, so a text the owners already published from the panel is never
-- superseded, and a second run adds nothing.
INSERT INTO "policy_version" ("id", "kind", "version", "body", "published_at", "published_by")
SELECT
	md5('policy_version:conditions:' || latest."version" + 1)::uuid,
	'conditions',
	latest."version" + 1,
	'En Calma Inquieta queremos que cada encuentro sea un momento para disfrutar, aprender, crear y compartir.
Para que podamos organizarnos y brindarte la mejor experiencia, te contamos cómo funciona nuestro espacio:

1. INSCRIPCIÓN Y ABONO MENSUAL
Los talleres son mensuales, según los días y horarios de cada actividad.
El abono mensual se establece por taller y garantiza tu lugar en el grupo.

2. FECHAS DE PAGO
Los pagos se realizan del 1 al 10 de cada mes, por adelantado, y corresponden al mes en curso.

3. INCORPORACIONES DURANTE EL MES
Si te sumás una vez iniciado el mes, abonarás proporcionalmente las clases restantes hasta finalizar ese período. A partir del mes siguiente, comenzarás con el abono mensual completo.

4. AUSENCIAS Y RECUPERACIONES
Si no podés asistir a una clase, podrás recuperarla concurriendo a cualquiera de los otros grupos del mismo taller. Las clases deberán recuperarse dentro del mismo mes. Si la ausencia corresponde a la última semana del mes, la recuperación podrá coordinarse durante la semana siguiente.

5. MATERIALES Y PROYECTOS
Cada taller informará qué materiales están incluidos en su abono y cuáles tienen un costo adicional.

6. CONTINUIDAD Y RESERVA DE LUGAR
El abono mensual permite reservar tu lugar y continuar participando de las actividades del taller. Te pedimos que, ante cualquier cambio o decisión de no continuar, nos avises con anticipación para poder organizar los grupos.

7. Para inscribirte a cualquier Workshop deberás abonar una seña del 50% del valor total. En caso de no poder asistir, la misma no se reembolsará.

¡Gracias por ser parte de Calma Inquieta! Nos encanta que este sea un espacio donde puedas regalarte un momento para vos, aprender algo nuevo y disfrutar creando con tus manos.
Calma Inquieta 🦋',
	now(),
	'migration 0022'
FROM (
	SELECT "version", "published_by"
	FROM "policy_version"
	WHERE "kind" = 'conditions'
	ORDER BY "version" DESC
	LIMIT 1
) AS latest
WHERE latest."published_by" = 'migration 0018';
