# Sistema de diseño educativo

## Alcance e identidad

Los tokens `--edu-*` en `frontend/src/styles/education-tokens.css` gobiernan
las pantallas `edu-*`. Las pantallas arcade conservan su CSS y comportamiento
existentes. Identidad educativa: petróleo oscuro para estructura, papel
neutro para lectura, verde funcional para acción y asfalto oscuro para la
escena sintética. No es una paleta geográfica ni normativa.

| Token | Valor | Uso |
| --- | --- | --- |
| `--edu-petrol-950` | `#102f35` | cabecera y estructura |
| `--edu-petrol-900` | `#173d43` | identidad y contraste |
| `--edu-forest-900` | `#174538` | superficies de bienvenida |
| `--edu-action` | `#286b56` | acción primaria |
| `--edu-paper` | `#f4f5f0` | fondo de lectura |
| `--edu-surface` | `#fffefa` | paneles |
| `--edu-asphalt` | `#3b4b4b` | asfalto sintético |
| `--edu-warning` / bg | `#865600` / `#fff3d9` | disponibilidad incierta |
| `--edu-danger` / bg | `#a33e38` / `#fceae7` | acción destructiva/alerta |
| `--edu-info` / bg | `#245c78` / `#e5f1f5` | información contextual |

Tipografía Lato con fallback Segoe UI/system; los valores de telemetría usan
familia monoespaciada del sistema. Escala fluida en títulos, cuerpo base 1rem,
pequeño .875rem. Espaciado basado en múltiplos de .25rem. Superficies con
radios moderados, bordes visibles y sombra solo para elevación. Targets de
breakpoint: 900px y 620px; ancho máximo 1380px.

Foco visible de 3px, controles de formulario etiquetados, texto e icono/forma
en estados informativos y `prefers-reduced-motion`. El contraste AA es
objetivo; véase auditoría para límites de verificación. Véase
[guía de identidad visual](GUIA_IDENTIDAD_VISUAL.md) y
[componentes UI](COMPONENTES_UI.md).
