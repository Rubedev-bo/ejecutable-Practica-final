# Sistema de Regresión Lineal Múltiple OLS

Este proyecto implementa un sistema de análisis de regresión lineal múltiple utilizando el método de Mínimos Cuadrados Ordinarios (OLS). Proporciona una interfaz web interactiva para cargar datos, realizar análisis y visualizar resultados.

## Características

- 📊 Carga de datos mediante archivos CSV
- 📈 Análisis de regresión lineal múltiple
- 🔢 Cálculo de coeficientes y estadísticas
- 📉 Visualizaciones interactivas
# Sistema de Regresión Lineal Múltiple OLS

Este proyecto implementa un sistema de análisis de regresión lineal múltiple (OLS) con una interfaz web interactiva para cargar datos, limpiar, estimar el modelo, ejecutar pruebas de validación y generar visualizaciones.

## Resumen rápido

- Carga y limpieza de datos (vista previa, imputación por media, eliminación de filas con faltantes).
- Estimación OLS (β, SE, t, p, IC 95%).
- Pruebas de validación: Jarque-Bera (normalidad), Durbin-Watson (autocorrelación), Breusch-Pagan (heterocedasticidad) y VIF (multicolinealidad).
- Visualizaciones: residuos, fitted vs observed, Q-Q, histograma de residuos y miniaturas de scatter/grouped plots en una galería responsiva.

## Tecnologías y librerías (CDN)

- `math.js` — operaciones matriciales y algebra lineal
- `PapaParse` — parseo de CSV en el navegador
- `jStat` — cálculos estadísticos (p-valores, distribuciones)
- `Plotly.js` — gráficos interactivos y exportación a imagen

Estas librerías se cargan desde CDN en `index.html` (no necesita instalación de dependencias para uso local).

## Estructura del Proyecto

```
ols/
├── DataHandler.js      # Carga, limpieza, estadísticas descriptivas
├── OLSRegression.js    # Estimación OLS y diagnósticos (DW, JB, BP, VIF)
├── ResultsDisplay.js   # Presentación de matrices, tablas y gráficos
├── main.js             # Flujos UI y coordinación
├── index.html          # Interfaz de usuario (botones, inputs)
└── styles.css          # Estilos y layout responsivo
```

## Cómo usar la app (paso a paso)

1. Abrir `index.html` en un navegador moderno (Chrome, Edge, Firefox).

2. Cargar tu archivo CSV:
   - Haz clic en `Cargar Archivo CSV` y selecciona el archivo.
   - Después de cargar, puedes usar `Mostrar vista previa` para ver las primeras filas.

3. Revisar estadísticas descriptivas:
   - Haz clic en `Mostrar estadísticas descriptivas` para ver media, varianza, min/max y cuartiles por columna.

4. Limpiar/imputar datos (opcional):
   - En el selector `Imputación` elige `Eliminar filas faltantes` o `Imputar por media` y pulsa `Aplicar limpieza`.

5. Configurar variables:
   - En `Variable Dependiente (Y)` escribe el nombre exacto de la columna objetivo.
   - En `Variables Independientes (X)` escribe las columnas predictoras separadas por comas (ej.: `metros,habitaciones,antiguedad`).

6. Ejecutar análisis:
   - Pulsa `Ejecutar Análisis`.
   - Se mostrarán: matrices, tabla de coeficientes (con VIF), resumen del modelo y la galería de miniaturas de gráficos.

7. Interpreta resultados:
   - Tabla de coeficientes: β, SE, t, p, IC 95% y columna `VIF` para identificar multicolinealidad (VIF > 10 alerta).
   - Diagnósticos: Durbin-Watson (cerca de 2 → sin autocorrelación), Jarque-Bera (p bajo → no normalidad), Breusch-Pagan (p bajo → heterocedasticidad).

## Formato recomendado del CSV

- Primera fila con nombres de columnas.
- Valores numéricos para variables continuas; variables categóricas pueden existir (se detectan automáticamente si tienen pocas categorías).
- Separador por comas.

Ejemplo:
```csv
precio,area_m2,habitaciones,antiguedad_anios
250000,120,3,5
180000,90,2,10
...
```

## Visualizaciones importantes

- Residuos vs Ajustados — busca patrones no aleatorios.
- Valores Observados vs Ajustados — idealmente alineados en la diagonal.
- Q-Q Plot — verifica normalidad de residuos.
- Histograma de residuos — forma de la distribución.
- Galería de miniaturas (scatter o gráficos agrupados) — permite revisar cada predictor contra Y; la galería es responsive y envuelve según el ancho de la ventana.

## Notas y limitaciones

- La app corre completamente en el navegador y depende de librerías CDN; no hay backend.
- Si tienes muchas variables, la generación de miniaturas puede tardar; considera limitar las variables seleccionadas.
- La imputación por media es simple; para imputaciones avanzadas (regresión múltiple, KNN) requiere ampliación.

## Problemas comunes

- "Variable no encontrada": revisa nombres exactos y espacios en el CSV.
- "Valor no numérico": revisa que las columnas numéricas no contengan texto u símbolos.
- Resultados extraños: revisa outliers y la presencia de multicolinealidad (VIF alto).

## Contribuciones

Si quieres mejorar el proyecto:
1. Haz fork del repositorio.
2. Crea una rama con tu mejora.
3. Envía un pull request con descripción clara.

## Licencia

Este proyecto está bajo la Licencia MIT.