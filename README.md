# Sensor de pH (Gravity SEN0161-V2)

Extensión de MakeCode para el sensor **Gravity: Analog pH Sensor V2** (DFRobot SEN0161-V2) con micro:bit.

## Modelo de calibración

La calibración **no se guarda en la placa**: vive en el programa. Cada electrodo tiene sus propios voltajes de referencia, que se anotan en una etiqueta en la caja del sensor y se ingresan en el bloque de inicio de cada programa.

Flujo de trabajo:

1. **Calibrar** (cuando la etiqueta tiene más de un mes, o el sensor es nuevo): cargar un programa con el bloque `Calibrar sensor`, seguir los pasos con los buffers de pH 7 y pH 4, y anotar los dos voltajes que la placa muestra en pantalla, junto con la fecha, en la etiqueta del sensor.
2. **Usar**: todo programa que use el sensor comienza con el bloque `Iniciar sensor de pH`, indicando el pin y los dos voltajes de la etiqueta.

Ventajas: la calibración sobrevive a la reprogramación de la placa, es portable entre placas y viaja con el programa al compartirlo.

## Bloques

### Iniciar sensor de pH

```sig
PH.iniciarSensor(AnalogPin.P0, 1500, 2032)
```

Configura el pin y los voltajes de calibración (en mV) medidos en los buffers de pH 7 y pH 4. **Indispensable al inicio de cualquier programa que use el sensor.** Los valores por defecto (1500 / 2032) son los nominales de fábrica: sin calibrar, la medición es aproximada.

El bloque valida los valores: el voltaje de pH 4 debe ser mayor que el de pH 7 y ambos deben estar en rangos plausibles. Si los valores son inválidos, la placa muestra ✗ y "V?" en pantalla.

### valor de pH

```sig
PH.medirPh()
```

Devuelve el valor de pH (0 a 14) según la recta de calibración.

### Calibrar sensor

```sig
PH.CalibrarSensor(AnalogPin.P0)
```

Herramienta de calibración guiada de 2 puntos (pH 7 → pH 4). Al finalizar muestra los dos voltajes en pantalla en un ciclo continuo, para anotarlos en la etiqueta del sensor. No guarda nada en la placa.

## Usar como extensión

* abrir [https://makecode.microbit.org/](https://makecode.microbit.org/)
* crear un **Nuevo proyecto**
* hacer clic en **Extensiones** en el menú del engranaje
* buscar **https://github.com/ceibal-microbit/pxt-gravity-ph** e importar

## Licencia

MIT

#### Metadatos (utilizados para búsqueda, renderizado)

* for PXT/microbit
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
