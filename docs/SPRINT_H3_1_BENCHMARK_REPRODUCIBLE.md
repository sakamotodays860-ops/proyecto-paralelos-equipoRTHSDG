# Sprint H3.1 — Benchmark reproducible

## Implementación

`./scripts/benchmark.sh` resuelve la raíz del repositorio sin importar el
directorio actual, admite cargas configurables y conserva cada campaña en una
carpeta nueva. Reutiliza `infrastructure/mpi-cluster/scripts/cluster.sh` para
construir e iniciar el clúster y ejecutar CTest más la prueba MPI entre
contenedores. Las comparaciones llaman al ejecutable ya existente en modos
`compare` y `mpi-compare`; no se modificaron algoritmos ni resultados físicos.

Cada repetición es una comparación independiente de una repetición. El
ejecutable valida la equivalencia contra una referencia secuencial dentro de
esa misma comparación. `scripts/benchmark-export.py` extrae los tiempos que
imprime el motor; movimiento, detección de colisiones, total, pares y checksum
se exportan sin sustituirlos por estimaciones. El tiempo de comunicación solo
está disponible para MPI; OpenMP queda vacío en esa columna.

## Resultados y líneas base

La salida se guarda bajo `benchmarks/results/H31_<fecha>_<id>/`:

- `raw.csv`: dos filas por repetición: la referencia secuencial emparejada y
  la configuración paralela. Contiene identificación de comparación,
  equivalencia, parámetros, tiempos, pares y checksum.
- `summary.csv`: medianas agrupadas por configuración. Cada speedup OpenMP
  usa la mediana secuencial del mismo conjunto de comparaciones OpenMP; MPI
  usa la mediana secuencial de la comparación con igual número de procesos.
  Eficiencia = speedup / hilos o procesos usados.
- `metadata.json`, `tool-versions.txt`, `run.log` y logs por ejecución:
  hardware, sistema, versiones, parámetros, comandos y validaciones.

MPI usa tres contenedores sobre el mismo host físico. Por ello, las mediciones
no equivalen a una red de tres servidores. No se han importado resultados
históricos a una nueva campaña.

## Ejecución medida el 29 de noviembre de 2026

Campaña final `H31_20261129T100033-0400_54373`, carga 1.000 vehículos × 1.000
pasos, cinco repeticiones, Intel Core i5-1035G1, Docker Engine 29.9.2,
Compose 5.6.1, Ubuntu 24.04 en contenedores y Open MPI 4.1.6. Las filas son
medianas en segundos; speedup = mediana secuencial dividida por mediana
paralela.

| Backend | Hilos/procesos | Movimiento | Colisiones | Comunicación | Total | Speedup | Eficiencia |
|---|---:|---:|---:|---:|---:|---:|---:|
| OpenMP | 1 | 0.017421 | 0.336226 | — | 0.373571 | 1.1078 | 1.1078 |
| OpenMP | 2 | 0.010887 | 0.270673 | — | 0.300734 | 1.3276 | 0.6638 |
| OpenMP | 4 | 0.006702 | 0.227235 | — | 0.249360 | 1.6148 | 0.4037 |
| MPI | 1 | 0.017985 | 0.345724 | 0.001023 | 0.430680 | 0.9237 | 0.9237 |
| MPI | 2 | 0.009945 | 0.175219 | 0.093495 | 0.315263 | 1.3013 | 0.6506 |
| MPI | 3 | 0.006837 | 0.109042 | 0.193565 | 0.325810 | 1.2905 | 0.4302 |

En el clúster, CTest aprobó 4/4 casos y la prueba MPI distribuida aprobó 5/5.
Cada configuración confirmó equivalencia y detectó 160.718 pares. Las fases
no tienen por qué sumar el total: este incluye otros costes y, en MPI,
comunicación/sincronización. En esta campaña la comunicación creció al pasar
de dos a tres procesos y MPI total fue menor con dos procesos.
El resultado OpenMP de un hilo que supera 1× refleja variación entre
comparaciones; el modo de un hilo no crea paralelismo.

El benchmark reutiliza el proyecto Compose `mpi-cluster`, cuyos labels de
Compose identifican el archivo y directorio de este repositorio. El comando de
desmontaje apunta exclusivamente a dicho proyecto:

```bash
docker compose -p mpi-cluster \
  -f infrastructure/mpi-cluster/compose.yaml down
```

## Validación de clonación limpia

La reproducción desde una clonación limpia solo se considera confirmada tras
ejecutar el comando en una copia nueva de Git. Esta fase se ejecuta sobre el
checkout actualizado existente y no afirma validación en clon limpio.
