Plantillas.suma(`
== Seguros y siniestros | #155e75
@ Parte de siniestro | Datos, hechos, daños y testigos | doc
:3 Aseguradora; Póliza n.º; Siniestro n.º
> Comunica el siniestro lo antes posible. El plazo legal general es de **7 días** desde que se conoce, salvo que la póliza fije uno más amplio.
# Persona asegurada
:2 Nombre y apellidos; DNI / NIF; Dirección; Teléfono y correo
# Qué ha ocurrido
:3 Fecha; Hora; Lugar exacto
**Tipo:** agua, incendio, robo, rotura, fenómeno atmosférico, responsabilidad civil, accidente, otro.
**Descripción de los hechos** (causa y orden en que ocurrió):
_5
# Daños
|! Bien dañado | Descripción del daño | Valor estimado (€)>%22
|*4
# Otras personas implicadas
|! Nombre | Papel%22 | Teléfono%18 | Aseguradora y póliza%26
|*3
# Actuaciones
? Se han tomado medidas para que el daño no aumente
? Ha intervenido la policía o los bomberos. N.º de atestado: [ ]
? Se conservan los objetos dañados hasta la visita del perito
# Documentación adjunta
{2
? Fotografías
? Denuncia
? Facturas de compra
? Presupuesto de reparación
? Informe médico
? Otros
}
< [Ciudad], [día] de [mes] de [año]
~ Persona asegurada
@ Inventario de bienes asegurados | Relación por estancias con valor y justificante | lat land m=14 c=1
:4 Titular; Póliza n.º; Dirección; Fecha del inventario
|! N.º%5 | Bien | Marca y modelo%17 | N.º de serie%14 | Estancia%12 | Compra%9 | Valor nuevo (€)>%12 | Justificante%12
| 1 | [Televisor] | | | [Salón] | [AAAA] | | [Factura]
|*8,19
|= | Total | | | | | |
# Bienes de valor especial
Joyas, arte, instrumentos o colecciones suelen necesitar una declaración aparte. Comprueba el límite de tu póliza.
|! Bien | Descripción o tasación | Valor (€)>%16 | Declarado en la póliza%20
|*3
? Fotografías de cada estancia y de los bienes principales
? Copia del inventario guardada fuera de la vivienda
? Capital asegurado suficiente para reponerlo todo
@ Solicitud de cobertura o póliza | Datos del riesgo, garantías y declaración | doc
:3 Fecha; Tipo de seguro=[Hogar / vida / salud / empresa]; Efecto desde
# Tomador del seguro
:2 Nombre o razón social; DNI / NIF; Dirección; Teléfono y correo; Fecha de nacimiento; Profesión o actividad
# Persona asegurada y beneficiaria
:2 Asegurado/a (si es distinto); DNI / NIF; Beneficiario/a; Relación
# Qué se quiere asegurar
:3 Dirección del riesgo; Superficie (m²); Año de construcción; Uso; Medidas de seguridad; Valor (€)
# Garantías
|! Garantía | La quiero%13 | Capital (€)>%18 | Franquicia (€)>%18
| Incendio y daños por agua | | |
| Robo | | |
| Responsabilidad civil | | |
| Fenómenos atmosféricos | | |
| Asistencia y defensa jurídica | | |
| [Otra] | | |
# Antecedentes
**¿Ha tenido siniestros en los últimos cinco años?** [Sí / no, cuáles]
**¿Tiene otros seguros sobre el mismo riesgo?** [Compañía y póliza]
**¿Le han rechazado o anulado una póliza?** [Sí / no, motivo]
# Pago
:3 Forma de pago=[Anual / semestral / trimestral]; IBAN; Titular
Declaro que los datos son ciertos y completos, y que he recibido la información previa sobre el seguro y sobre el tratamiento de mis datos.
~ Tomador del seguro; Mediador/a
@ Informe pericial preliminar | Inspección, causa, valoración y reservas | portada f=Cambria
# 1. Objeto del informe
[Quién lo encarga, para qué y qué se pide valorar.]
:2 Aseguradora o cliente; Siniestro y póliza; Persona asegurada; Fecha del siniestro; Fecha de la inspección; Personas presentes
# 2. Documentación examinada
- [Póliza, parte, fotografías, facturas, denuncia]
# 3. Descripción del riesgo
[Características, antigüedad y estado de conservación. Coincidencia con lo declarado en la póliza.]
# 4. Inspección
[Lo observado, por zonas, con remisión a las fotografías numeradas del anexo.]
# 5. Causa probable
[Razonamiento técnico y grado de certeza. Hipótesis descartadas y por qué.]
# 6. Valoración de los daños
|! Bien o partida | Valor de reposición (€)>%21 | Depreciación (%)>%17 | Valor real (€)>%17 | Propuesta (€)>%15
|*5
|= Total | | | |
# 7. Observaciones sobre la cobertura
[Datos técnicos relevantes: infraseguro, franquicia, exclusiones. La decisión corresponde a la aseguradora.]
# 8. Conclusiones provisionales
+ [Conclusión]
+ [Conclusión]
# 9. Pendiente
- [Ensayo, presupuesto o documento que falta]
**Declaración.** El perito firmante afirma que ha actuado con objetividad, considerando tanto lo que pueda favorecer como lo que pueda perjudicar a cualquiera de las partes.
~ [Nombre]¶[Titulación y n.º de colegiado]
# Anexo. Fotografías
|! N.º%8 | Qué muestra | Fecha%16
|*4
@ Acta de conformidad de indemnización | Importe, alcance y pago | formal
:2 Aseguradora; Póliza n.º; Siniestro n.º; Fecha del siniestro; Persona asegurada o perjudicada; DNI / NIF
# MANIFIESTAN
**Primero.** Que el [fecha] se produjo un siniestro consistente en [descripción breve], que causó los daños detallados en el informe pericial de fecha [fecha].
**Segundo.** Que, tras su valoración, las partes están conformes con la siguiente liquidación:
|! Concepto | Importe (€)>%26
| Daños materiales |
| Otros conceptos: [detalle] |
| Franquicia | −
| Pagos a cuenta | −
|= Indemnización |
**Tercero.** Que la aseguradora abonará [importe en letra] euros en un plazo máximo de [días] días, mediante transferencia a la cuenta [IBAN], titularidad de [nombre].
**Cuarto.** Que esta conformidad se limita a los daños indicados. Quedan expresamente excluidos: [daños pendientes, secuelas o conceptos en discusión, o «ninguno»].
**Quinto.** Que, una vez recibido el pago, la persona firmante se considera indemnizada por los conceptos señalados.
< En [ciudad], a [día] de [mes] de [año]
~ Por la aseguradora¶[Nombre y cargo]; Conforme¶[Nombre]
! Antes de firmar, comprueba que el importe cubre todos los daños. Si tienes dudas, puedes firmar «recibí a cuenta» o pedir asesoramiento.

== Logística y transporte | #c2410c
@ Carta de porte y hoja de ruta | Remitente, mercancía, trayecto y entrega | doc c=1
:3 N.º; Lugar y fecha de emisión; Fecha de carga
|! Remitente%33 | Destinatario%33 | Transportista
| [Nombre, NIF]¶[Dirección de carga]¶[Teléfono] | [Nombre, NIF]¶[Dirección de entrega]¶[Teléfono] | [Nombre, NIF]¶[Autorización n.º]¶[Teléfono]
:3 Vehículo (matrícula); Remolque (matrícula); Conductor/a
# Mercancía
|! Bultos>%11 | Embalaje%16 | Descripción | Peso bruto (kg)>%18 | Volumen (m³)>%16
|*4
|= | | Total | |
? Mercancía peligrosa (ADR). N.º ONU, clase y grupo: [ ]
? Temperatura controlada: de [ ] a [ ] °C
# Ruta
|! Parada%10 | Lugar | Llegada%13 | Salida%13 | Km>%12
| Carga | | | |
| 1 | | | |
| 2 | | | |
| Entrega | | | |
**Precio y pago del porte:** [importe] €, a cargo de [remitente / destinatario]. **Instrucciones:** [texto].
# Entrega
**Reservas por daños o faltas visibles** (anótalas antes de firmar):
_2
~ Remitente; Transportista; Destinatario¶Fecha y hora
@ Procedimiento de carga segura | Antes, durante y después de cargar | lat
:4 Centro; Responsable; Versión; Fecha
# Equipo de protección
{2
? Calzado de seguridad
? Chaleco reflectante
? Guantes
? Casco, si hay carga suspendida
}
# Antes de cargar
? Vehículo frenado, calzado y con el motor parado
? Suelo de la caja limpio, seco y sin daños
? Peso total comprobado: no supera la masa máxima autorizada
? Cintas, tensores y puntos de anclaje en buen estado
? Zona señalizada y sin personas ajenas
# Durante la carga
+ Coloca lo más pesado abajo y en el centro.
+ Reparte el peso entre los ejes, según el diagrama de carga del vehículo.
+ No dejes huecos. Rellena con palés vacíos, sacos o barras.
+ Sujeta la carga: ha de resistir el 80 % de su peso hacia delante y el 50 % hacia los lados y hacia atrás.
+ Protege las cintas de los bordes cortantes.
> **Para** si la carga se mueve, está dañada o no sabes cómo sujetarla. Avisa a [responsable].
# Antes de salir
? Carga firme al empujarla
? Puertas, lonas y trampillas cerradas
? Luces y matrícula visibles
? Documentación a bordo
? Aviso al conductor: revisar la sujeción a los primeros [50] km y en cada parada
# Registro
|! Fecha%13 | Matrícula%15 | Carga | Cargado por%20 | Conforme%20
|*5
@ Reclamación por daños en tránsito | Hechos, valoración y solicitud al transportista | carta
< [Ciudad], [día] de [mes] de [año]
**[Empresa de transporte]**
[Dirección]
.
**Asunto: reclamación por [daños / pérdida / retraso] en el envío n.º [número]**
Señores:
Les comunico que el envío indicado llegó el [fecha] a [lugar] con los siguientes problemas:
|! Bulto o referencia%26 | Daño o falta | Valor (€)>%16
|*3
|= Total | |
Los daños se hicieron constar [en el albarán en el momento de la entrega / por escrito dentro de los siete días naturales siguientes, por no ser visibles].
Por ello, **solicito**:
+ El abono de [importe] €, correspondiente al valor de la mercancía dañada.
+ La devolución del precio del transporte en la parte proporcional.
+ [Otros gastos justificados.]
Adjunto copia de la carta de porte, la factura de la mercancía, fotografías y [presupuesto de reparación]. La mercancía está a su disposición para que la examinen en [dirección].
Les ruego que respondan por escrito antes del [fecha]. De no alcanzar un acuerdo, acudiré a la Junta Arbitral del Transporte de [comunidad autónoma].
Atentamente,
~ [Nombre y apellidos]¶[DNI / NIF, teléfono y correo]
@ Evaluación de operador logístico | Puntualidad, daños, coste y servicio | lat c=2
:4 Operador; Servicio; Periodo; Evalúa
# Indicadores
|! Indicador | Objetivo>%14 | Resultado>%15 | Peso (%)>%13 | Puntos>%12
| Entregas a tiempo (%) | [98] | | 30 |
| Envíos sin daños (%) | [99,5] | | 20 |
| Pedidos sin errores (%) | [99] | | 15 |
| Incidencias resueltas en 24 h (%) | [90] | | 15 |
| Coste por envío (€) | | | 10 |
| Información y seguimiento (1–5) | [4] | | 10 |
|= Total | | | 100 |
# Comprobaciones
? Autorización de transporte y seguro vigentes
? Seguimiento de envíos en tiempo real
? Vehículos y almacenes adecuados a la mercancía
? Formación del personal y normas de prevención
? Vehículos de bajas emisiones o plan para incorporarlos
# Incidencias del periodo
|! Fecha%13 | Descripción | Solución%28 | Coste (€)>%14
|*4
# Valoración
|! Fortalezas%50 | Aspectos que mejorar
|*2,30
> **Decisión:** ☐ Continuar   ☐ Continuar con plan de mejora   ☐ Buscar alternativa
# Compromisos
|! Mejora acordada | Plazo%16 | Cómo se comprobará%32
|*3
~ Evalúa; Por el operador
@ Plan de distribución regional | Zonas, frecuencias, vehículos y costes | banda land m=14 c=1
:4 Región; Centro de salida; Responsable; Vigencia
|! Ruta%7 | Zona y poblaciones | Días de reparto%14 | Ventana horaria%13 | Vehículo%13 | Pedidos/día>%10 | Km>%8 | Coste (€)>%10
| R1 | | | | | | |
| R2 | | | | | | |
| R3 | | | | | | |
| R4 | | | | | | |
| R5 | | | | | | |
|= | Total | | | | | |
# Restricciones
- [Zonas de bajas emisiones y horarios de carga y descarga]
- [Accesos difíciles, altura o peso limitados]
- [Festivos locales y temporadas de más demanda]
# Indicadores
|! Indicador | Objetivo>%16 | Actual>%16
| Entregas a tiempo (%) | |
| Ocupación del vehículo (%) | |
| Coste por entrega (€) | |
| Kilómetros en vacío (%) | |
**Plan alternativo:** si [vehículo o conductor] no está disponible, [solución]. Avisa a [contacto].

== Auditoría y control interno | #44403c
@ Plan anual de auditoría interna | Universo auditable, riesgos y calendario | portada f=Calibri
# 1. Objetivo
Dar a la dirección una seguridad razonable de que los riesgos principales están controlados.
# 2. Independencia y normas
La función de auditoría depende de [comité o consejo] y aplica las Normas Globales de Auditoría Interna del IIA.
# 3. Universo auditable y prioridad
|! Área o proceso | Impacto (1–5)>%14 | Probabilidad (1–5)>%17 | Última auditoría%15 | Prioridad%13
| Compras y pagos | | | |
| Ventas y cobros | | | |
| Nóminas | | | |
| Tesorería | | | |
| Tecnología y datos | | | |
| Cumplimiento | | | |
| [Otra] | | | |
# 4. Auditorías previstas
|! Auditoría | Objetivo | Trimestre%13 | Días>%9 | Equipo%18
|*6
# 5. Recursos
:3 Días disponibles; Días asignados; Reserva para encargos no previstos=[15 %]
# 6. Seguimiento de informes anteriores
|! Informe | Recomendaciones abiertas>%28 | Vencidas>%14
|*3
# 7. Formación y mejora
- [Curso o certificación]
- [Revisión de calidad]
# 8. Aprobación
~ Responsable de auditoría interna; Comité de auditoría¶Fecha de aprobación
@ Papel de trabajo | Prueba, muestra, resultado y conclusión | doc
:4 Referencia; Auditoría; Preparado por; Fecha; Área; Periodo; Revisado por; Fecha de revisión
# 1. Objetivo de la prueba
[Qué control se comprueba y qué riesgo cubre.]
# 2. Control evaluado
|! Aspecto%24 | Descripción
| Control |
| Responsable |
| Frecuencia |
| Tipo | [Preventivo / detectivo; manual / automático]
# 3. Muestra
:3 Población; Tamaño de la muestra; Método de selección
# 4. Procedimiento
+ [Paso realizado]
+ [Paso realizado]
+ [Paso realizado]
# 5. Resultados
|! N.º%7 | Documento%22 | Fecha%13 | Importe (€)>%15 | A%6 | B%6 | C%6 | Observaciones
|*8,18
**A:** autorizado. **B:** importe correcto. **C:** registrado a tiempo. **Marcas:** ✓ conforme, ✗ excepción, N/A no aplica.
# 6. Excepciones
|! Descripción | Causa%28 | Efecto%24
|*2
# 7. Conclusión
? El control funciona de forma eficaz
? Funciona con excepciones que no son significativas
? No funciona: se traslada al informe
**Evidencias archivadas en:** [ubicación]
@ Informe de hallazgos de auditoría | Opinión, observaciones y respuesta del área | portada f=Calibri
# 1. Resumen ejecutivo
> **Opinión:** [satisfactoria / con mejoras necesarias / insatisfactoria]. [Motivo principal.]
|! Gravedad%30 | Número de hallazgos>%26 | Plazo recomendado
| Alta | | [30 días]
| Media | | [90 días]
| Baja | | [180 días]
# 2. Objetivo y alcance
[Qué se ha revisado, periodo y qué ha quedado fuera.]
# 3. Aspectos positivos
- [Control o práctica que funciona bien]
# 4. Hallazgos
## Hallazgo 1. [Título que resuma el problema]
|! Elemento%24 | Detalle
| Gravedad | [Alta / media / baja]
| Situación encontrada | [Qué ocurre, con datos]
| Criterio | [Norma o procedimiento que debería cumplirse]
| Causa | [Por qué ocurre]
| Riesgo | [Qué puede pasar]
| Recomendación | [Qué hacer]
| Respuesta del área | [Conforme / no conforme, y acción]
| Responsable y fecha | [Nombre], [fecha]
## Hallazgo 2. [Título]
|! Elemento%24 | Detalle
| Gravedad |
| Situación encontrada |
| Criterio |
| Causa |
| Riesgo |
| Recomendación |
| Respuesta del área |
| Responsable y fecha |
# 5. Conclusión y siguientes pasos
[Seguimiento previsto y agradecimiento al área por su colaboración.]
~ Responsable de auditoría interna¶Fecha
@ Seguimiento de planes de acción | Recomendaciones, vencimientos y evidencias | lat land m=14 c=2
:4 Fecha del seguimiento; Elaborado por; Periodo; Destinatario
|! Ref.%7 | Recomendación | Gravedad%9 | Responsable%13 | Fecha prevista%10 | Estado%12 | Avance (%)>%9 | Evidencia%14
|*9,21
**Estados:** no iniciada, en curso, implantada (pendiente de comprobar), cerrada, vencida, riesgo aceptado.
# Resumen
|! Gravedad%16 | Abiertas> | En plazo> | Vencidas> | Cerradas en el periodo>
| Alta | | | |
| Media | | | |
| Baja | | | |
|= Total | | | |
# Vencidas que requieren decisión
|! Ref.%8 | Motivo del retraso | Nueva fecha%13 | Decisión%26
|*2
@ Carta de manifestaciones | Declaraciones de la dirección al auditor | carta f=Cambria
[Membrete de la sociedad auditada]
< [Ciudad], [fecha del informe de auditoría]
**[Firma de auditoría]**
[Dirección]
.
Muy señores nuestros:
En relación con la auditoría de las cuentas anuales de **[sociedad]** correspondientes al ejercicio terminado el [fecha], les manifestamos que, según nuestro leal saber y entender:
+ Somos responsables de la formulación de las cuentas anuales, que expresan la imagen fiel del patrimonio, la situación financiera y los resultados, conforme al marco normativo aplicable.
+ Les hemos facilitado acceso a toda la información relevante, a los registros contables y a las actas de los órganos de gobierno.
+ Todas las transacciones se han registrado y se reflejan en las cuentas anuales.
+ Somos responsables del control interno necesario para prevenir y detectar fraudes. Les hemos comunicado los que conocemos o sospechamos, o no tenemos conocimiento de ninguno.
+ Les hemos informado de los incumplimientos legales, litigios y reclamaciones conocidos que podrían afectar a las cuentas.
+ Las hipótesis utilizadas en las estimaciones contables son razonables.
+ Las operaciones con partes vinculadas se han registrado e informado adecuadamente.
+ Los hechos posteriores al cierre que requieren ajuste o información se han tenido en cuenta.
+ No tenemos planes que puedan afectar a la continuidad de la empresa ni a la clasificación de sus activos y pasivos.
+ [Otras manifestaciones solicitadas por el auditor.]
Atentamente,
~ [Nombre]¶[Administrador/a o consejero/a delegado/a]; [Nombre]¶[Dirección financiera]
! El auditor facilita normalmente su propio texto, conforme a la NIA-ES 580. Utiliza este como referencia.

== Cartas profesionales | #115e59
@ Carta de presentación | Motivación, encaje con el puesto y petición de entrevista | carta
< [Ciudad], [día] de [mes] de [año]
[Nombre de la persona de selección]
[Empresa]
.
**Asunto: candidatura al puesto de [puesto], referencia [número]**
Estimado/a [nombre]:
[Empieza por lo que te une a la empresa o por tu mejor logro, no por «Me dirijo a ustedes». Ejemplo: «En los últimos tres años he reducido a la mitad las devoluciones de una tienda en línea parecida a la vuestra».]
Vuestra oferta pide **[requisito principal]**. En [empresa o proyecto], [qué hiciste], y conseguí [resultado con cifra]. También [segundo requisito y prueba breve].
Me interesa [empresa] porque [motivo concreto: un proyecto, un valor, un producto]. Creo que podría ayudaros a [necesidad que tiene la empresa].
Me encantaría contaros más en una entrevista. Estoy disponible [días y horario] en el [teléfono]. Adjunto mi currículum.
Gracias por vuestro tiempo.
Un cordial saludo,
~ [Nombre y apellidos]¶[Teléfono · correo · LinkedIn]
@ Carta de dimisión | Preaviso, traspaso y agradecimiento | carta
< [Ciudad], [día] de [mes] de [año]
[Nombre de la persona responsable]
[Cargo], [empresa]
.
**Asunto: comunicación de baja voluntaria**
Estimado/a [nombre]:
Le comunico mi decisión de dejar voluntariamente mi puesto de **[puesto]** en [empresa]. Mi último día de trabajo será el **[fecha]**, con lo que se respeta el preaviso de [15] días previsto en [el convenio / mi contrato].
Hasta esa fecha me ocuparé de dejar mis tareas al día y de ayudar en el traspaso a la persona que designen.
Le ruego que preparen la liquidación de las cantidades pendientes, incluidas las vacaciones no disfrutadas, y el certificado de empresa.
Agradezco la confianza y todo lo aprendido durante estos [número] años. Ha sido un placer trabajar con este equipo, y deseo a todos lo mejor.
Atentamente,
~ [Nombre y apellidos]¶DNI [número]; Recibí, la empresa¶Nombre, fecha y sello
! Entrega dos copias y conserva una firmada por la empresa. Comprueba el plazo de preaviso en tu convenio.
@ Carta de recomendación laboral | Relación, fortalezas con ejemplos y aval | carta
< [Ciudad], [día] de [mes] de [año]
**A quien corresponda** [o nombre de la persona destinataria]
.
**Asunto: recomendación de [nombre y apellidos]**
Tengo el gusto de recomendar a **[nombre]**, con quien trabajé en [empresa] entre [año] y [año]. Yo era [cargo] y [nombre] se ocupaba de [función], por lo que conozco bien su trabajo.
Destacaría sobre todo **[cualidad principal]**. Por ejemplo, cuando [situación], [nombre] [qué hizo] y consiguió [resultado].
También es una persona **[segunda cualidad]**: [ejemplo breve]. En el equipo, [cómo se relacionaba con los demás].
Por todo ello, creo que será una gran incorporación para un puesto de [tipo de puesto], y volvería a trabajar con [él / ella] sin dudarlo.
Quedo a su disposición para ampliar esta información en el [teléfono] o en [correo].
Atentamente,
~ [Nombre y apellidos]¶[Cargo y empresa]
@ Reclamación formal a proveedor | Hechos, incumplimiento, plazo y solución | carta
< [Ciudad], [día] de [mes] de [año]
**[Empresa proveedora]**
[Departamento o persona]
[Dirección]
.
**Asunto: reclamación por incumplimiento del [pedido / contrato] n.º [número]**
Estimados señores:
El [fecha] contratamos con ustedes [producto o servicio] por [importe] €, con entrega prevista para el [fecha].
A día de hoy, [descripción exacta del incumplimiento: retraso, defecto, cantidad incorrecta]. Ya se lo comunicamos el [fecha] por [medio], sin que se haya resuelto.
Esta situación nos ha causado los siguientes perjuicios:
- [Perjuicio y coste]
- [Perjuicio y coste]
Conforme a [la cláusula o condición aplicable], les **requerimos** para que, antes del **[fecha]**:
+ [Solución principal: entregar, reparar, sustituir o devolver el importe].
+ [Compensación, si procede].
Si no recibimos una respuesta satisfactoria en ese plazo, nos reservamos el derecho a resolver el contrato y a ejercer las acciones que nos correspondan.
Confiamos en poder resolverlo de forma amistosa. Pueden contactar con [nombre], [teléfono], [correo].
Atentamente,
~ [Nombre y apellidos]¶[Cargo y empresa]
! Adjuntos: [pedido, albarán, fotografías, correos]. Envíala por un medio que deje constancia, como burofax o correo certificado.
@ Carta de agradecimiento y seguimiento | Después de una reunión, entrevista o colaboración | carta
< [Ciudad], [día] de [mes] de [año]
[Nombre]
[Cargo], [entidad]
.
Estimado/a [nombre]:
Gracias por el tiempo que me dedicó el [día] y por [algo concreto: la visita, los consejos, la confianza]. Me resultó especialmente útil [idea o momento de la conversación].
Tal como hablamos, estos son los puntos acordados:
|! Acuerdo | Responsable%26 | Fecha%18
| [Acción] | [Nombre] | [Fecha]
| [Acción] | [Nombre] | [Fecha]
Le adjunto [documento prometido]. Si le parece bien, le llamaré el [fecha] para [siguiente paso].
Quedo a su disposición para cualquier cosa que necesite.
Un cordial saludo,
~ [Nombre y apellidos]¶[Cargo] · [Teléfono] · [Correo]
`);
