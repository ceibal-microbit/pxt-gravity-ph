// Archivo de pruebas; no se compila cuando el paquete se usa como extension.
// Prueba tipica: iniciar con valores de la etiqueta y mostrar el pH.
PH.iniciarSensor(AnalogPin.P0, 1500, 2032)
basic.forever(function () {
    basic.showNumber(Math.round(PH.medirPh() * 10) / 10)
    basic.pause(1000)
})
