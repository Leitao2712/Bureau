Plantillas.suma(`
== Gestión de proyectos | #1d4ed8
@ Acta de constitución del proyecto | Objetivo, alcance, hitos y responsables | banda
:3 Proyecto; Código; Fecha; Patrocinador/a; Responsable del proyecto; Presupuesto (€)
# Por qué se hace
[Problema u oportunidad, y qué ocurriría si no se hiciera.]
# Objetivo
> [Resultado concreto y medible] antes del [fecha], con un presupuesto máximo de [importe] €.
# Alcance
|! Incluye%50 | No incluye
| [Entregable o trabajo] | [Lo que queda fuera]
| [Entregable o trabajo] | [Lo que queda fuera]
# Hitos
|! Hito | Fecha%18 | Se da por logrado cuando%40
|*4
# Equipo
|! Nombre%26 | Papel%26 | Responsabilidad | Dedicación>%14
|*4
# Supuestos y restricciones
- [Condición que damos por cierta]
- [Límite de tiempo, dinero, norma o tecnología]
# Riesgos iniciales
|! Riesgo | Probabilidad%16 | Impacto%14 | Primera respuesta%34
|*3
# Aprobación
La firma autoriza el inicio del proyecto y el uso de los recursos indicados.
~ Patrocinador/a¶Nombre y fecha; Responsable del proyecto¶Nombre y fecha
@ Plan de gestión de riesgos | Identificación, valoración, respuesta y seguimiento | lat land m=15
:4 Proyecto; Responsable; Fecha; Próxima revisión
|! ID%5 | Riesgo (causa → consecuencia) | Prob. (1–5)>%9 | Impacto (1–5)>%9 | Nivel>%8 | Respuesta%26 | Responsable%12 | Estado%10
| R1 | [Ejemplo: falta un proveedor → retraso de la entrega] | [3] | [4] | [12] | [Mitigar: contactar con un segundo proveedor] | [Nombre] | [Abierto]
| R2 | | | | | | |
| R3 | | | | | | |
| R4 | | | | | | |
| R5 | | | | | | |
| R6 | | | | | | |
**Nivel** = probabilidad × impacto. **Respuestas posibles:** evitar, mitigar, transferir o aceptar.
[[48
|! Nivel%26 | Qué se hace
| **1–5** Bajo | Se vigila en las revisiones
| **6–12** Medio | Plan de respuesta y responsable
| **13–25** Alto | Acción inmediata y aviso a dirección
][
**Reglas de seguimiento**
- El registro se revisa cada [dos semanas].
- Todo riesgo nuevo se anota el mismo día.
- Un riesgo que ocurre pasa a ser una incidencia y se trata aparte.
]]
@ Informe de estado semanal | Avance, bloqueos y próximos pasos en una página | doc c=1
:4 Proyecto; Semana=[Del __ al __]; Responsable; Estado=[Verde / ámbar / rojo]
> **En una frase:** [cómo va el proyecto y qué necesita].
|! Dimensión%22 | Estado%16 | Comentario
| Plazo | [Verde] |
| Coste | [Verde] |
| Alcance | [Ámbar] |
| Calidad | [Verde] |
# Hecho esta semana
- [Resultado conseguido]
- [Resultado conseguido]
# Previsto para la próxima
|! Tarea | Responsable%24 | Fecha%16
|*4
# Bloqueos y decisiones pendientes
|! Asunto | Qué se necesita%34 | De quién%18 | Antes del%14
|*2
# Hitos
|! Hito | Previsto%17 | Actual%17 | Avance (%)>%16
|*3
# Presupuesto
:3 Aprobado (€); Gastado (€); Previsión al cierre (€)
@ Matriz RACI | Quién hace, quién responde, a quién se consulta y a quién se informa | lat land m=15
:4 Proyecto o proceso; Área; Responsable; Fecha
> **R** realiza el trabajo · **A** aprueba y rinde cuentas (solo una persona por tarea) · **C** es consultado antes de decidir · **I** es informado después.
|! Tarea o entregable%31 | [Dirección] | [Responsable] | [Técnico/a] | [Administración] | [Proveedor] | [Cliente]
| [Definir requisitos] | A | R | C | | | C
| [Aprobar presupuesto] | A | R | | C | | I
| [Contratar proveedor] | A | R | C | R | I |
| [Ejecutar los trabajos] | I | A | R | | R |
| [Probar y validar] | I | A | R | | C | C
| [Entregar y cerrar] | A | R | C | I | I | I
|*3
# Comprobación
{3
? Cada tarea tiene una sola A
? Cada tarea tiene al menos una R
? Nadie acumula demasiadas R
? Las C son las imprescindibles
? Todas las personas la han leído
? Está acordada, no impuesta
}
@ Lecciones aprendidas y cierre | Balance, resultados y entrega formal | lat c=2
:3 Proyecto; Responsable; Fecha de cierre
# Resultado
|! Aspecto%24 | Previsto | Real | Diferencia%22
| Fecha de fin | | |
| Coste (€) | | |
| Alcance | | |
| Satisfacción del cliente | | |
# Entregables
|! Entregable | Aceptado por%28 | Fecha%16
|*3
# Lo que ha funcionado
|! Qué | Por qué funcionó | Cómo repetirlo
|*3
# Lo que haríamos de otra manera
|! Qué ocurrió | Causa | Recomendación
|*3
# Pendientes
|! Asunto | Responsable%26 | Fecha%16
|*2
# Lista de cierre
? Documentación archivada en [lugar]
? Facturas y contratos cerrados
? Accesos y materiales devueltos
? Equipo informado y agradecido
~ Responsable del proyecto; Patrocinador/a¶Conforme con el cierre

== Producto y diseño | #7c3aed
@ PRD: requisitos de producto | Problema, historias de usuario y criterios de aceptación | lat c=2
:4 Producto o función; Responsable; Estado=[Borrador]; Versión=[0.1]
# 1. Problema
[Quién tiene el problema, con qué frecuencia y qué hace hoy para resolverlo. Aporta datos.]
# 2. Objetivo y métricas
|! Métrica | Hoy>%16 | Objetivo>%16 | Cómo se mide%30
|*3
# 3. Usuarios
- **Principal:** [perfil y contexto de uso].
- **Secundario:** [perfil].
# 4. Historias de usuario
|! ID%7 | Como… quiero… para… | Criterios de aceptación%38 | Prioridad%13
| H1 | Como [usuario], quiero [acción] para [beneficio]. | Dado [contexto], cuando [acción], entonces [resultado]. | Imprescindible
| H2 | | | Importante
| H3 | | | Deseable
# 5. Fuera de alcance
- [Lo que no se hará en esta versión y por qué]
# 6. Requisitos no funcionales
- **Rendimiento:** [tiempo de respuesta].
- **Accesibilidad:** WCAG 2.2, nivel AA.
- **Privacidad y seguridad:** [datos tratados, permisos].
- **Idiomas y dispositivos:** [lista].
# 7. Diseño
[Enlace a prototipos] y estados que hay que cubrir: vacío, cargando, error, sin permisos.
# 8. Dependencias y riesgos
|! Dependencia o riesgo | Efecto%28 | Qué haremos%30
|*2
# 9. Preguntas abiertas
|! Pregunta | Quién la responde%26 | Fecha%14
|*2
@ Investigación con usuarios | Preguntas, participantes, hallazgos y recomendaciones | lat c=1
:4 Estudio; Método=[Entrevista / prueba / encuesta]; Fechas; Equipo
# Qué queremos saber
+ [Pregunta de investigación]
+ [Pregunta de investigación]
+ [Pregunta de investigación]
# Participantes
|! Código%11 | Perfil | Edad%11 | Experiencia previa%26 | Fecha%14
| P1 | | | |
| P2 | | | |
| P3 | | | |
| P4 | | | |
| P5 | | | |
! Usa códigos, no nombres, y guarda aparte los consentimientos.
# Guion
- **Inicio:** agradecimiento, consentimiento y «no te evaluamos a ti, evaluamos el producto».
- **Contexto:** «Cuéntame la última vez que…»
- **Tareas:** [tarea 1], [tarea 2], [tarea 3], pensando en voz alta.
- **Cierre:** «¿Qué cambiarías si solo pudieras cambiar una cosa?»
# Hallazgos
|! Hallazgo | Evidencia (cita u observación)%36 | Quiénes%14 | Gravedad%13
|*5
# Recomendaciones
|! Recomendación | Responde a%22 | Esfuerzo%14 | Prioridad%14
|*3
# Límites del estudio
[Tamaño de la muestra, perfiles que faltan y aspectos que no se han podido comprobar.]
@ Guía de estilo de producto | Voz, color, tipografía y componentes | edit f=Calibri
# Principios
- **[Claro]:** [qué significa al diseñar una pantalla].
- **[Útil]:** [ejemplo].
- **[Coherente]:** [ejemplo].
# Voz y tono
|! Situación%20 | Escribimos así | Evitamos
| Botón | «Guardar cambios» | «Aceptar», «OK»
| Error | «No hemos podido guardar. Comprueba la conexión.» | «Error 500»
| Vacío | «Aún no tienes documentos. Crea el primero.» | «Sin resultados»
| Éxito | «Documento enviado» | «¡Operación realizada con éxito!»
# Color
|! Uso%24 | Código%18 | Dónde se aplica | Contraste%16
| Principal | [#1D4ED8] | Botones y enlaces | [≥ 4,5:1]
| Fondo | [#FFFFFF] | Superficies |
| Texto | [#1F2937] | Lectura | [≥ 4,5:1]
| Aviso | [#B45309] | Advertencias |
| Error | [#B91C1C] | Mensajes de error |
# Tipografía
|! Estilo%24 | Letra%26 | Tamaño%16 | Uso
| Título | [Nombre], negrita | [28] | Encabezado de pantalla
| Subtítulo | [Nombre], seminegrita | [18] | Secciones
| Texto | [Nombre], normal | [16] | Lectura
| Nota | [Nombre], normal | [13] | Ayudas
# Componentes
|! Componente%22 | Cuándo usarlo | Estados
| Botón principal | Una sola acción por pantalla | Normal, foco, pulsado, inactivo
| Campo de texto | Datos cortos, con etiqueta visible | Vacío, con datos, error
| Aviso | Información que no interrumpe | Información, éxito, error
# Accesibilidad
? Todo se puede usar solo con el teclado
? El color no es la única señal
? Las imágenes informativas tienen texto alternativo
? Las zonas táctiles miden al menos 44 × 44 píxeles
@ Plan de lanzamiento de versión | Alcance, pruebas, despliegue y vuelta atrás | lat c=2
:4 Versión; Fecha y hora; Responsable; Entorno
# Qué incluye
|! Cambio | Tipo%18 | Afecta a%28
|*4
**Tipos:** novedad, mejora, corrección, seguridad.
# Antes del lanzamiento
? Pruebas superadas y documentadas
? Copia de seguridad hecha y comprobada
? Notas de la versión redactadas
? Atención al cliente avisada y formada
? Plan de vuelta atrás ensayado
# Durante
|! Hora%12 | Paso | Responsable%22 | Hecho%10
|*5
# Vuelta atrás
> Se vuelve a la versión anterior si: [error que impide usar el servicio], [más de __ % de fallos] o [pérdida de datos]. Decide: [nombre].
+ [Paso 1]
+ [Paso 2]
+ [Paso 3]
# Comunicación
|! A quién%26 | Mensaje | Canal%18 | Cuándo%16
| Clientes | | |
| Equipo interno | | |
# Después (24–72 horas)
? Indicadores revisados: errores, rendimiento, uso
? Incidencias clasificadas
? Reunión breve de valoración
@ Análisis posterior a una incidencia | Cronología, causa raíz y acciones, sin culpables | doc c=1
:4 Incidencia; Fecha y duración; Gravedad=[Alta / media / baja]; Redacta
> **Resumen:** el [fecha], durante [tiempo], [servicio] no funcionó correctamente para [número] usuarios porque [causa]. Se resolvió con [solución].
# Impacto
- **Usuarios afectados:** [número o porcentaje].
- **Servicios:** [lista].
- **Coste estimado:** [ventas, horas, compensaciones].
# Cronología
|! Hora%14 | Qué ocurrió | Quién%22
| [00:00] | Primeros síntomas |
| [00:00] | Detección: [alarma o aviso de un cliente] |
| [00:00] | Diagnóstico |
| [00:00] | Solución aplicada |
| [00:00] | Servicio restablecido |
# Los cinco porqués
+ ¿Por qué falló? [Respuesta]
+ ¿Por qué ocurrió eso? [Respuesta]
+ ¿Por qué? [Respuesta]
+ ¿Por qué? [Respuesta]
+ ¿Por qué? **Causa raíz:** [respuesta]
# Balance
|! Lo que fue bien%50 | Lo que fue mal
| [Ejemplo: aviso rápido] | [Ejemplo: manual desactualizado]
# Acciones
|! Acción | Tipo%18 | Responsable%20 | Fecha%14
|*4
! Este documento busca mejorar el sistema, no señalar a personas.

== Tecnología y TI | #0e7490
@ ADR: decisión de arquitectura | Contexto, opciones, decisión y consecuencias | lat
:4 N.º=[ADR-001]; Fecha; Estado=[Propuesta]; Deciden
# Contexto
[Qué necesidad o problema obliga a decidir. Fuerzas en juego: plazos, coste, equipo, sistemas existentes.]
# Criterios
- [Criterio 1, por ejemplo, facilidad de mantenimiento]
- [Criterio 2]
- [Criterio 3]
# Opciones
|! Opción%22 | A favor | En contra | Coste%16
| A. [Nombre] | | |
| B. [Nombre] | | |
| C. No hacer nada | | |
# Decisión
> Elegimos **[opción]** porque [razón principal, ligada a los criterios].
# Consecuencias
- **Positivas:** [qué mejora].
- **Negativas:** [qué empeora o qué deuda asumimos].
- **Neutras:** [qué cambia en la forma de trabajar].
# Cuándo revisarla
[Condición que haría reconsiderar la decisión: volumen, precio, fecha.]
# Referencias
- [Enlace, prueba o documento]
- Sustituye a: [ADR anterior]. Sustituida por: [—].
@ Manual operativo (runbook) | Procedimiento técnico paso a paso y resolución de fallos | lat c=2
:4 Sistema; Responsable; Última prueba; Versión
# Cuándo usarlo
[Tarea programada, alarma o petición que pone en marcha este procedimiento.]
# Requisitos previos
? Acceso a [sistema] con permiso de [tipo]
? Copia de seguridad reciente comprobada
? Ventana de mantenimiento acordada: [horario]
# Procedimiento
|! N.º%7 | Acción | Resultado esperado%34 | Hecho%10
| 1 | [Acción u orden exacta] | [Qué debe aparecer] |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |
> **Detente** si el resultado no es el esperado. No continúes: ve a «Vuelta atrás».
# Comprobación final
? El servicio responde
? No hay errores nuevos en el registro
? Los usuarios pueden trabajar
# Vuelta atrás
+ [Paso para deshacer]
+ [Paso para deshacer]
+ [Comprobación]
# Problemas frecuentes
|! Síntoma%30 | Causa probable | Solución
|*4
# A quién llamar
|! Nivel%16 | Persona o equipo | Teléfono%22 | Horario%20
| Primero | | |
| Segundo | | |
| Proveedor | | |
@ Política de seguridad de la información | Principios, responsabilidades y normas de uso | formal c=1
:3 Aprobada por; Fecha de aprobación; Próxima revisión
# 1. OBJETO Y ÁMBITO
Esta política establece cómo protege [entidad] la información que maneja, y obliga a toda la plantilla, colaboradores y proveedores con acceso a sus sistemas.
# 2. PRINCIPIOS
- **Confidencialidad:** solo accede quien está autorizado.
- **Integridad:** la información es exacta y no se altera sin control.
- **Disponibilidad:** está accesible cuando se necesita.
- **Mínimo privilegio:** cada persona dispone solo de los permisos imprescindibles.
# 3. RESPONSABILIDADES
|! Función%32 | Responsabilidad
| Dirección | Aprobar la política y dotarla de medios
| Responsable de seguridad | Coordinar medidas, riesgos e incidentes
| Responsables de área | Autorizar accesos y velar por el cumplimiento
| Toda la plantilla | Cumplir las normas y avisar de los incidentes
# 4. NORMAS DE USO
**4.1. Contraseñas.** Únicas y largas, guardadas en un gestor autorizado, con verificación en dos pasos en los servicios que la admitan. No se comparten.
**4.2. Equipos.** Bloqueo automático, cifrado del disco y actualizaciones al día. No se instalan programas sin autorización.
**4.3. Correo.** No se abren adjuntos ni enlaces sospechosos. Las peticiones de pago o de cambio de cuenta se confirman por otro medio.
**4.4. Información.** Se clasifica en pública, interna y confidencial. La confidencial solo se envía cifrada.
**4.5. Trabajo a distancia.** Conexión segura y pantalla fuera de la vista de terceros.
**4.6. Copias de seguridad.** [Diarias], con una copia fuera de las instalaciones y pruebas de recuperación cada [seis] meses.
# 5. INCIDENTES
Todo incidente o sospecha se comunica de inmediato a [contacto]. Las brechas de datos personales que lo requieran se notificarán a la AEPD en un máximo de 72 horas desde que se tenga constancia.
# 6. INCUMPLIMIENTO Y REVISIÓN
El incumplimiento puede dar lugar a medidas disciplinarias. La política se revisa al menos una vez al año.
~ [Nombre]¶[Cargo de dirección]
@ Plan de continuidad y recuperación | Prioridades, tiempos máximos y procedimientos | lat
:4 Entidad; Responsable; Versión; Último ensayo
# 1. Servicios críticos
|! Servicio | Tiempo máximo parado%22 | Pérdida de datos admisible%24 | Prioridad%13
| [Correo] | [4 h] | [1 h] | [Alta]
|*4
# 2. Situaciones previstas
|! Situación%28 | Primera respuesta | Alternativa mientras dura
| Corte eléctrico | |
| Fallo del servidor o la nube | |
| Ciberataque (secuestro de datos) | Aislar equipos, no pagar, avisar | Trabajo en papel y equipos limpios
| Inaccesibilidad del edificio | |
| Ausencia de personal clave | |
# 3. Equipo de crisis
|! Función%28 | Titular | Suplente | Teléfono%20
| Coordinación | | |
| Sistemas | | |
| Comunicación | | |
| Administración | | |
# 4. Activación
+ Quien detecta el problema avisa a [coordinación].
+ Coordinación valora la gravedad y activa el plan.
+ Sistemas inicia la recuperación por orden de prioridad.
+ Comunicación informa a la plantilla, los clientes y, si procede, a las autoridades (INCIBE: teléfono 017).
+ Coordinación declara el fin de la crisis y convoca la revisión.
# 5. Recuperación
|! Servicio%24 | Pasos | Copia de seguridad%26 | Responsable%18
|*3
# 6. Ensayos
|! Fecha%14 | Situación simulada | Tiempo logrado%18 | Mejoras%30
|*2
@ Especificación de API | Puntos de acceso, parámetros, respuestas y errores | lat c=1
:4 API; Versión; Responsable; URL base
# 1. Descripción
[Para qué sirve, quién la usa y qué datos maneja.]
# 2. Autenticación
[Tipo de credencial], enviada en la cabecera [nombre]. Caduca a los [tiempo]. Las claves se solicitan a [contacto] y nunca se incluyen en la dirección.
# 3. Puntos de acceso
|! Método%12 | Ruta%30 | Qué hace | Permiso%18
| GET | /[recursos] | Devuelve la lista | [lectura]
| GET | /[recursos]/{id} | Devuelve un elemento | [lectura]
| POST | /[recursos] | Crea un elemento | [escritura]
| PUT | /[recursos]/{id} | Modifica un elemento | [escritura]
| DELETE | /[recursos]/{id} | Borra un elemento | [administración]
# 4. Detalle: POST /[recursos]
|! Campo%20 | Tipo%14 | Obligatorio%14 | Descripción
| nombre | texto | Sí | [Máximo 120 caracteres]
| fecha | fecha | No | [Formato AAAA-MM-DD]
| | | |
**Respuesta correcta (201):** devuelve el elemento creado con su identificador.
# 5. Errores
|! Código%12 | Significado | Qué hacer
| 400 | Datos incorrectos | Revisar los campos indicados en la respuesta
| 401 | Sin credencial válida | Renovar la clave
| 403 | Sin permiso | Solicitar acceso
| 404 | No existe | Comprobar el identificador
| 429 | Demasiadas peticiones | Esperar y reintentar
| 500 | Error del servidor | Reintentar y avisar a soporte
# 6. Límites y versiones
Máximo [100] peticiones por minuto. Los cambios incompatibles se publican en una versión nueva y se avisan con [90] días.

== Operaciones y calidad | #166534
@ Procedimiento normalizado de trabajo | Objeto, responsabilidades, desarrollo y registros | doc
:4 Código=[PNT-000]; Edición=[1]; Fecha de vigor; Sustituye a
# 1. Objeto
Describir cómo se realiza [actividad] para que el resultado sea siempre [seguro, correcto, uniforme].
# 2. Alcance
Se aplica a [áreas, productos o personas]. No se aplica a [excepciones].
# 3. Definiciones
- **[Término]:** [definición].
# 4. Responsabilidades
|! Puesto%30 | Responsabilidad
| [Quien ejecuta] | Seguir el procedimiento y registrar los datos
| [Quien supervisa] | Verificar y resolver desviaciones
| [Calidad] | Mantener el documento actualizado
# 5. Material y seguridad
- **Equipos y productos:** [lista].
- **Protección:** [guantes, gafas, calzado].
# 6. Desarrollo
|! Paso%8 | Qué se hace | Quién%20 | Punto de control%26
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |
# 7. Desviaciones
Si [condición], se detiene la actividad, se avisa a [puesto] y se registra en [documento].
# 8. Registros
|! Registro | Dónde se guarda%30 | Tiempo%18
|*2
# 9. Control de cambios
|! Edición%12 | Fecha%16 | Cambio
| 1 | | Creación del documento
~ Elaborado; Revisado; Aprobado
@ Auditoría interna de calidad | Lista de verificación y hallazgos según ISO 9001 | doc c=1
:4 Auditoría n.º; Fecha; Área auditada; Equipo auditor
**Objetivo:** comprobar que [proceso] cumple los requisitos de la norma y los propios. **Criterios:** ISO 9001 y [procedimientos].
# Lista de verificación
|! Cuestión | Cumple%10 | No cumple%12 | No aplica%11 | Evidencia%28
| ¿Está definido el objetivo del proceso? | | | |
| ¿La documentación es la vigente? | | | |
| ¿El personal tiene la formación requerida? | | | |
| ¿Los equipos están revisados y calibrados? | | | |
| ¿Se registran los resultados? | | | |
| ¿Se tratan las reclamaciones? | | | |
| ¿Se miden los indicadores? | | | |
| ¿Se aplican las acciones de mejora anteriores? | | | |
| [Otra cuestión] | | | |
# Hallazgos
|! N.º%7 | Descripción | Tipo%22 | Requisito%16
|*4
**Tipos:** no conformidad mayor, no conformidad menor, observación, oportunidad de mejora.
# Puntos fuertes
- [Buena práctica que conviene mantener]
# Conclusión
[Valoración general del proceso y plazo para responder a los hallazgos.]
~ Auditor/a; Responsable del área
@ Plan APPCC | Peligros, puntos críticos, límites y vigilancia | lat land m=14
:4 Establecimiento; Producto o proceso; Responsable; Fecha
> **Antes de empezar:** equipo APPCC formado, descripción del producto y su uso, diagrama de flujo comprobado en el lugar de trabajo y prerrequisitos en marcha (limpieza, plagas, agua, formación, trazabilidad, mantenimiento).
|! Fase%13 | Peligro%17 | PCC%6 | Límite crítico%13 | Vigilancia (qué, cómo, cuándo, quién)%19 | Medida correctora | Registro%11
| Recepción | [Microbiológico: temperatura alta] | [Sí] | [≤ 5 °C] | [Termómetro, cada entrega, encargado] | [Rechazar la mercancía] | [R-01]
| Almacenamiento | | | | | |
| Preparación | | | | | |
| Cocinado | | | | | |
| Enfriamiento | | | | | |
| Servicio | | | | | |
# Verificación y documentación
{2
? Termómetros comprobados cada [mes]
? Registros revisados y firmados cada [semana]
? Analíticas según el plan
? Plan revisado una vez al año o al cambiar el proceso
}
! Los límites críticos deben justificarse con la normativa sanitaria aplicable y validarse para cada proceso.
@ Orden de compra y recepción | Pedido al proveedor y comprobación de la entrega | doc
:3 Pedido n.º; Fecha; Fecha de entrega
:2 Proveedor; NIF; Contacto; Lugar de entrega
|! Ref.%12 | Descripción | Cantidad>%12 | Precio (€)>%14 | Importe (€)>%15
|*7
[[52
**Forma de pago:** [condiciones]
**Portes:** [pagados / debidos]
**Observaciones:** [texto]
][
| Base | [0,00] €
| IVA [21] % | [0,00] €
|= TOTAL | [0,00] €
]]
~ Solicitado por; Autorizado por
# Recepción de la mercancía
:3 Fecha y hora; Albarán n.º; Recibe
? Cantidades correctas
? Embalaje sin daños
? Producto conforme al pedido
? Caducidades o garantías comprobadas
**Incidencias:**
_2
@ Informe de no conformidad (CAPA) | Descripción, causa, corrección y prevención | doc c=1
:4 N.º=[NC-000]; Fecha; Detectada por; Área
# 1. Qué ha ocurrido
[Descripción objetiva: qué, dónde, cuándo y cuánto. Requisito incumplido.]
:3 Producto o servicio; Lote o referencia; Cantidad afectada
**Origen:** reclamación de cliente, auditoría, control interno, proveedor.
# 2. Corrección inmediata
|! Acción para contener el problema | Responsable%22 | Fecha%14
|*2
# 3. Análisis de la causa
|! Factor%20 | ¿Ha influido? Explica cómo
| Personas |
| Método |
| Materiales |
| Equipos |
| Entorno |
| Medición |
> **Causa raíz:** [conclusión del análisis].
# 4. Acciones correctivas y preventivas
|! Acción | Tipo%16 | Responsable%20 | Plazo%13 | Hecha%10
|*4
# 5. Comprobación de la eficacia
Fecha: [ ]. Resultado: [el problema no se ha repetido / es necesario abrir una nueva acción].
~ Responsable del área; Calidad¶Cierre

== Compras y suministro | #a16207
@ Pliego de solicitud de ofertas (RFP) | Necesidad, requisitos y criterios de adjudicación | portada f=Calibri
# 1. Quiénes somos y qué necesitamos
[Presentación breve de la entidad y descripción de la necesidad.]
# 2. Alcance del encargo
|! Lote%12 | Descripción | Cantidad>%16 | Lugar%22
|*3
# 3. Requisitos
|! Requisito | Obligatorio%14 | Cómo se acredita%36
| [Requisito técnico] | Sí | [Ficha técnica]
| [Experiencia similar] | Sí | [Referencias]
| [Certificación] | No | [Certificado]
# 4. Calendario
|! Hito | Fecha y hora%28
| Publicación |
| Fin del plazo de preguntas |
| Respuesta a las preguntas |
| Fin del plazo de ofertas |
| Comunicación de la decisión |
# 5. Contenido de la oferta
+ Datos de la empresa y persona de contacto.
+ Propuesta técnica: solución, equipo y plazos.
+ Propuesta económica desglosada, sin IVA.
+ Dos referencias de trabajos parecidos.
+ Declaración de estar al corriente de las obligaciones fiscales y laborales.
# 6. Criterios de valoración
|! Criterio | Peso (%)>%16
| Calidad técnica | [40]
| Precio | [35]
| Plazo de entrega | [15]
| Compromiso social y ambiental | [10]
|= Total | 100
# 7. Condiciones
- Las ofertas serán válidas durante [90] días.
- La entidad puede declarar desierto el proceso de forma motivada.
- Las preguntas se envían a [correo] y las respuestas se comparten con todos los participantes.
- La información recibida se tratará de forma confidencial.
@ Evaluación y homologación de proveedor | Datos, criterios puntuados y decisión | lat c=1
:3 Proveedor; NIF; Producto o servicio; Contacto; Evalúa; Fecha
# Documentación
? Certificado de estar al corriente con Hacienda y la Seguridad Social
? Seguro de responsabilidad civil vigente
? Certificados de calidad o ambientales
? Coordinación de prevención de riesgos, si entra en las instalaciones
? Contrato de tratamiento de datos, si accede a datos personales
# Evaluación
|! Criterio | Peso (%)>%13 | Nota (1–5)>%14 | Puntos>%13 | Comentario%28
| Calidad del producto o servicio | 30 | | |
| Cumplimiento de plazos | 25 | | |
| Precio y condiciones | 20 | | |
| Atención y resolución de problemas | 15 | | |
| Responsabilidad social y ambiental | 10 | | |
|= Resultado | 100 | | |
**Puntos** = peso × nota ÷ 5. El máximo es 100.
# Decisión
|! Resultado%18 | Categoría%26 | Qué implica
| 80–100 | A. Homologado | Revisión cada dos años
| 60–79 | B. Homologado con mejoras | Plan de mejora y revisión anual
| Menos de 60 | C. No homologado | No se le puede comprar
> **Decisión:** [categoría]. Próxima evaluación: [fecha].
# Plan de mejora
|! Aspecto | Compromiso del proveedor%38 | Fecha%14
|*2
~ Compras; Calidad
@ Acuerdo de nivel de servicio (SLA) | Compromisos medibles, tiempos de respuesta y penalizaciones | formal c=1
Entre **[Proveedor]** y **[Cliente]**, como anexo al contrato de [servicio] de fecha [fecha].
# 1. SERVICIO Y HORARIO
[Descripción del servicio.] Atención de [lunes a viernes, de 8:00 a 18:00], salvo festivos en [lugar]. Emergencias: [condiciones].
# 2. COMPROMISOS
|! Indicador | Compromiso%22 | Cómo se mide%30
| Disponibilidad mensual | [99,5 %] | [Minutos disponibles ÷ totales]
| Incidencias resueltas en plazo | [95 %] | [Informe mensual]
| Satisfacción | [4 sobre 5] | [Encuesta]
# 3. TIEMPOS
|! Gravedad%16 | Definición | Respuesta>%16 | Resolución>%16
| Crítica | El servicio está parado | [30 min] | [4 h]
| Alta | Falla una función importante | [2 h] | [1 día]
| Media | Hay una alternativa | [1 día] | [5 días]
| Baja | Consulta o mejora | [2 días] | [Según plan]
# 4. PENALIZACIONES
|! Cumplimiento mensual | Descuento en la factura>%34
| Entre [98 %] y [99,5 %] | [5 %]
| Entre [95 %] y [98 %] | [10 %]
| Menos del [95 %] | [20 %]
No se computan las paradas programadas avisadas con [48] horas, la fuerza mayor ni las causas imputables al cliente.
# 5. SEGUIMIENTO
El proveedor enviará un informe antes del día [5] de cada mes. Las partes se reunirán cada [trimestre].
# 6. CONTACTO Y ESCALADO
|! Nivel%14 | Proveedor | Cliente
| 1 | [Nombre y teléfono] | [Nombre y teléfono]
| 2 | [Nombre y teléfono] | [Nombre y teléfono]
~ Por el proveedor¶[Nombre]; Por el cliente¶[Nombre]
@ Comparativa de ofertas | Precio, plazo y puntuación ponderada | lat land m=15 c=1
:4 Compra; Solicitante; Fecha; Presupuesto máximo (€)
|! Datos de la oferta%26 | Proveedor A | Proveedor B | Proveedor C
| Importe sin IVA (€) | | |
| Plazo de entrega | | |
| Forma de pago | | |
| Garantía y servicio | | |
| Validez de la oferta | | |
| Cumple los requisitos | [Sí / No] | [Sí / No] | [Sí / No]
# Puntuación
|! Criterio%26 | Peso (%)>%10 | Nota A> | Total A> | Nota B> | Total B> | Nota C> | Total C>
| Calidad técnica | [40] | | | | | |
| Precio | [35] | | | | | |
| Plazo | [15] | | | | | |
| Servicio posterior | [10] | | | | | |
|= Total | 100 | | | | | |
**Nota de precio** = oferta más baja ÷ oferta valorada × 10. **Total** = nota × peso ÷ 100.
> **Propuesta:** adjudicar a [proveedor] por [importe] €, porque [motivo].
~ Solicitante; Compras; Dirección
@ Plan de contingencia logística | Riesgos de suministro, alternativas y activación | lat c=1
:4 Entidad; Responsable; Fecha; Próxima revisión
# Materiales críticos
|! Material%24 | Proveedor habitual | Alternativo | Existencias (días)>%17 | Mínimo (días)>%14
|*4
# Situaciones y respuesta
|! Situación%27 | Señal de aviso | Qué se hace | Quién%16
| Retraso del proveedor | [Más de __ días] | |
| Rotura de existencias | | |
| Huelga o corte de carreteras | | |
| Avería del vehículo | | |
| Cierre del almacén | | |
| Pico de demanda | | |
# Niveles de alerta
|! Nivel%18 | Condición | Actuación
| **1. Vigilancia** | Retraso inferior a [2] días | Seguimiento diario
| **2. Alerta** | Existencias por debajo del mínimo | Pedido al proveedor alternativo
| **3. Crisis** | No se puede servir a los clientes | Reunión del comité y aviso a clientes
# Contactos
|! Función | Nombre%26 | Teléfono%20 | Disponible%18
|*4
# Mensaje para clientes
> «Tu pedido [número] se retrasa por [motivo]. La nueva fecha prevista es el [fecha]. Si no te viene bien, puedes [cancelar / cambiar]. Sentimos las molestias. [Contacto]».
# Después de la crisis
? Coste calculado
? Causas analizadas
? Plan actualizado
`);
