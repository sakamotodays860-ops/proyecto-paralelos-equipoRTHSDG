# Componentes de interfaz educativa

Implementación: `frontend/src/components/educationUi.js` y
`frontend/src/styles/education-ui.css`.

| Ayudante | Uso / contrato |
| --- | --- |
| `eduButton` | navegación/acción; variante, `disabled`, id y tipo |
| `eduNavigation` | navegación superior con estado activo y `aria-current` |
| `eduStatus` | estado textual acompañado por tono y punto decorativo |
| `eduIndicator` | indicador con nombre accesible y clave actualizada por el HUD |
| `eduSection` | título, descripción y acción opcional |
| `eduPanel` | agrupa contenido relacionado; clase local opcional |
| `eduField` | etiqueta asociada explícitamente a control por id |
| `eduEmpty` | estado sin datos con explicación y acción opcional |
| `eduAlert` | aviso con `role=status` y tono |
| `eduProgress` | progreso numérico limitado a rango y etiqueta accesible |
| `eduTooltip` | texto accesible y `title` breve de aclaración |
| `eduDialog` | diálogo nativo con título y cierre por `method=dialog` |
| `eduLoading` | estado de espera con texto visible |

Escapar contenido interpolado en helpers de texto. No incluir HTML arbitrario
en datos no confiables. El HTML estructural de plantillas está versionado en
`screens.js`. Navegación por enlaces/botones con teclado; foco contrastado;
estados disabled nativos. El HUD mantiene botón separado para iniciar,
pausar, reanudar, reiniciar, finalizar y abandonar.

Pantallas: `welcome`, `home`, `educationModes`, `routes`, `educationGarage`,
`educationProfile`, `educationLaboratory`, `educationSettings` y
`urbanPractice`. `arcadeHome` y las páginas arcade preexistentes siguen
siendo accesibles y se mantienen fuera del kit educativo.
