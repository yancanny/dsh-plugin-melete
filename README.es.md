# Melete for DSH

**Melete 2026.12.31 · Mneme Pro · 0.9.27**

[简体中文](README.zh-CN.md) · [English](README.md) · Español · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Português](README.pt.md)

Revisa cómo trabajas con la IA. Tras la instalación, abre **Análisis** en la barra lateral de DeepSeek Harness.

La interfaz y el registro de cambios de la aplicación están disponibles en nueve idiomas.

**En el chat de tu agente de IA, escribe**

```text
Ayúdame a instalar dsh-plugin-melete desde GitHub.
```

**Elige tu Melete**

[Melete Skill](https://github.com/yancanny/melete-skill) · [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) · [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) · [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) · [Melete Desktop](https://github.com/yancanny/chatgpt-plugin-melete)

Todas las versiones comparten un marco de cuatro espejos: cómo usas la IA, cómo actuó, la interacción social y la autoobservación.

### Ejemplo ficticio

![Ejemplo ficticio · Melete](https://raw.githubusercontent.com/yancanny/dsh-plugin-melete/main/docs/demo/es.png)

- **Quería cancelar una reunión y acabé ensayando cinco conversaciones.**
- **Dejé una prueba A/B toda la noche. Ambos grupos tenían la misma configuración.**
- **Convierte tu método en una Skill** · **Pídele a la IA que te ponga a prueba**

## Uso

1. En DSH, abre Complementos, elige añadir uno, introduce la ruta absoluta de la carpeta del complemento y actívalo.
2. Abre la revisión en la barra lateral, elige el periodo y, si quieres, escribe tu intención.
3. Inicia la revisión. Puedes consultar o borrar los resultados en el historial.

Las revisiones abarcan sesiones de DSH e incluyen observaciones, fuentes, el comportamiento de la IA y una pregunta abierta. Si indicas una intención, pueden proponer un siguiente paso «Prueba esto» para retomar después. La interfaz admite chino simplificado, inglés, coreano, japonés, español, francés, alemán, ruso y portugués, con ocho estilos culturales antiguos. Puedes exportar una imagen o HTML; las revisiones se guardan en tu dispositivo. La observación personal va dentro de un sobre sellado por defecto y se puede activar o desactivar en Compartir y exportar; todo se queda en tu dispositivo.

## Privacidad y estado

El complemento lee las sesiones locales y elimina información sensible antes de enviar un resumen al modelo que hayas elegido en DSH; la transmisión y el tratamiento dependen de ese modelo. Las revisiones y los ajustes se guardan en `~/.melete/` y pueden borrarse desde la configuración.

El complemento revisa sesiones de DSH. Para instalarlo desde npm, abre la sección de complementos de la aplicación e introduce `dsh-plugin-melete`.

## Comparativa de versiones de Melete

Todas las versiones comparten el mismo marco de cuatro espejos (cómo usas la IA, cómo se comportó la IA, interacción social y observación personal privada), y la observación personal queda fuera de las exportaciones por defecto. Se diferencian sobre todo en **dónde se instalan, qué historiales leen y lo completa que es su interfaz**:

| Versión | Cómo se usa | Qué historiales lee | Interfaz y puntos clave | Ideal para |
|---|---|---|---|---|
| [Melete Skill](https://github.com/yancanny/melete-skill) | Añádelo a cualquier herramienta de IA compatible con Skills (o sube la guía al chat web) y pide una revisión | Historiales de varias herramientas (DSH, Claude Code, Codex, WorkBuddy), archivos exportados o la conversación actual | Sin interfaz aparte: redacta la revisión en el propio chat, con scripts locales opcionales para generar imagen larga o HTML | Quienes usan varias herramientas de IA o quieren probar Melete directamente en el chat |
| [Melete for DSH](https://github.com/yancanny/dsh-plugin-melete) | Actívalo en Complementos de DSH y abre **Análisis** en la barra lateral | Solo el historial local de DSH | **Referencia completa**: 8 estilos de civilizaciones antiguas, muro de Voces, biblioteca de métodos, 9 idiomas, postales editables y **estadísticas sobre las herramientas y complementos que usaste** | Quienes usan DSH a diario y quieren la experiencia visual más completa junto al resumen de herramientas |
| [Melete for Antigravity](https://github.com/yancanny/agy-plugin-melete) | Escribe `/melete` en Antigravity (o usa el asistente local opcional para fijar un botón en la barra lateral) | Solo el historial local de Antigravity | La misma interfaz completa y los 8 estilos que DSH; **usa por defecto un modelo local sin conexión**, y solo envía resúmenes anonimizados a la nube (sin acceso a archivos) si lo activas expresamente | Quienes usan Antigravity y quieren la interfaz completa manteniendo el control entre modo sin conexión y nube |
| [Melete Vista previa de escritorio](https://github.com/yancanny/chatgpt-plugin-melete) | Instala en Codex y pide abrir Melete | Solo el material elegido de esta conversación | Usa el modelo actual y exporta solo los tres primeros ámbitos. Falta verificar los paneles de Work y Codex | Revisar una conversación concreta |
| [Melete for Magpie](https://github.com/yancanny/magpie-plugin-melete) | Instálalo en Magpie y abre **Melete Debrief** en la barra lateral | DSH y Codex (**permite elegir ambos en una revisión conjunta**) | La misma interfaz compartida de 8 civilizaciones y 9 idiomas, además de la biblioteca de métodos; **cada IA lee solo su propio historial por separado** y al unirlos se vuelve a comprobar de dónde salió cada cita | Quienes usan DSH y Codex a la vez y prefieren una revisión conjunta limpia y directa |

## Licencia

Código: desde v0.4.0, el código propio de Melete cambió de Apache-2.0 a **MITNC-1.1** (licencia personalizada de código disponible, `LicenseRef-MITNC-1.1`, ver [LICENSE](LICENSE)). Las contribuciones externas previas (`Clever530`) siguen bajo Apache-2.0 (ver [LICENSE-APACHE-2.0](LICENSE-APACHE-2.0) y [NOTICE](NOTICE)), y las versiones anteriores bajo Apache-2.0 conservan su autorización original. El mapa de Melete sigue bajo CC BY 4.0. Consulta [NOTICE](NOTICE) para la atribución y las licencias de imágenes y otros recursos.
