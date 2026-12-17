/**
 * Bloques para el sensor Gravity: Analog pH Sensor V2 (SEN0161-V2)
 *
 * Modelo de calibracion:
 * - La calibracion NO se guarda en la placa. Vive en el programa,
 *   a traves del bloque "Iniciar sensor de pH".
 * - El bloque "Calibrar sensor" es una herramienta de medicion:
 *   guia el proceso con buffers pH7 y pH4 y muestra en pantalla
 *   los dos voltajes, para anotarlos en la etiqueta del sensor.
 */
//% weight=100 color=#0fbc11 icon="\uf043" block="pH"
namespace PH {

    let pHPin: AnalogPin = AnalogPin.P0;
    let neutralVoltage: number = 1500;
    let acidVoltage: number = 2032;
    let slope: number = 0;
    let offset: number = 0;
    let configError: boolean = false;

    const MICROBIT_VOLTAGE: number = 3300;
    const CALIBRATION_SAMPLES: number = 50;

    // Rangos de sanidad para los voltajes de calibracion (mV)
    const V7_MIN = 1000;
    const V7_MAX = 2000;
    const V4_MIN = 1500;
    const V4_MAX = 2600;

    // La recta se calcula al cargar el namespace con los valores
    // por defecto de DFRobot: el sensor mide "razonablemente"
    // incluso sin calibrar.
    calcularRecta();

    function calcularRecta() {
        slope = (7 - 4) / (neutralVoltage - acidVoltage);
        offset = 7 - slope * neutralVoltage;
    }

    function readVoltage(): number {
        const rawValue: number = pins.analogReadPin(pHPin);
        return rawValue * MICROBIT_VOLTAGE / 1023;
    }

    function esperarBotonA() {
        while (input.buttonIsPressed(Button.A)) {
            basic.pause(50);
        }
        control.waitForEvent(
            EventBusSource.MICROBIT_ID_BUTTON_A,
            EventBusValue.MICROBIT_EVT_ANY
        );
        basic.pause(200);
    }

    function promediarVoltaje(phValue: number): number {
        let sumVoltage: number = 0;
        for (let i = 0; i < CALIBRATION_SAMPLES; i++) {
            sumVoltage += readVoltage();
            basic.pause(100);
            if (i % 10 == 0) {
                basic.showNumber(phValue);
            } else {
                basic.clearScreen();
            }
        }
        return Math.round(sumVoltage / CALIBRATION_SAMPLES);
    }

    /**
     * Configura el sensor de pH: indica el pin al que se conecto
     * y los voltajes de calibracion anotados en la etiqueta del sensor.
     * Es indispensable incluir este bloque al inicio de cualquier
     * programa en el que se utilice el sensor.
     * @param pin pin analogico al que se conecto el sensor
     * @param v7 voltaje (mV) medido en el buffer de pH 7
     * @param v4 voltaje (mV) medido en el buffer de pH 4
     */
    //% blockId=ph_iniciar_sensor
    //% block="Iniciar sensor de pH en %pin con pH7 %v7 mV y pH4 %v4 mV"
    //% pin.defl=AnalogPin.P0
    //% v7.defl=1500
    //% v4.defl=2032
    //% weight=100
    export function iniciarSensor(pin: AnalogPin, v7: number, v4: number) {
        pHPin = pin;
        configError = false;

        const enRango = v7 >= V7_MIN && v7 <= V7_MAX
            && v4 >= V4_MIN && v4 <= V4_MAX;

        // En este sensor el voltaje SUBE cuando el pH BAJA:
        // el voltaje de pH4 siempre debe ser mayor que el de pH7.
        if (!enRango || v4 <= v7) {
            configError = true;
            serial.writeLine("Error: voltajes de calibracion invalidos");
            serial.writeLine("pH7 debe estar entre " + V7_MIN + " y " + V7_MAX + " mV");
            serial.writeLine("pH4 debe estar entre " + V4_MIN + " y " + V4_MAX + " mV");
            serial.writeLine("y el voltaje de pH4 debe ser mayor que el de pH7");
            while (true) {
                basic.showIcon(IconNames.No);
                basic.pause(600);
                basic.showString("V?");
                basic.pause(400);
            }
        }

        neutralVoltage = v7;
        acidVoltage = v4;
        calcularRecta();
        serial.writeLine("Sensor de pH iniciado en " + pin);
        serial.writeLine("pH7: " + v7 + " mV, pH4: " + v4 + " mV");
    }

    /**
     * Devuelve el valor de pH (entre 0 y 14)
     */
    //% blockId=medirPH block="valor de pH"
    //% weight=90
    export function medirPh(): number {
        if (configError) {
            return 0;
        }

        let phValue = slope * readVoltage() + offset;

        if (phValue < 0) {
            phValue = 0;
        } else if (phValue > 14) {
            phValue = 14;
        }

        return Math.round(phValue * 10) / 10;
    }

    /**
     * Herramienta de calibracion: guia el proceso con los buffers
     * de pH 7 y pH 4 y muestra los voltajes medidos en pantalla,
     * en un ciclo continuo, para anotarlos en la etiqueta del sensor.
     * No guarda nada en la placa: los valores anotados se usan
     * despues en el bloque "Iniciar sensor de pH".
     * @param pin pin analogico al que se conecto el sensor
     */
    //% blockId=Calibrar_sensor block="Calibrar sensor conectado en %pin"
    //% pin.defl=AnalogPin.P0
    //% weight=80
    export function CalibrarSensor(pin: AnalogPin) {
        pHPin = pin;

        basic.showString("7");
        serial.writeLine("Coloque el electrodo en el buffer de pH 7 y presione A");
        esperarBotonA();
        serial.writeLine("Calibrando pH 7...");
        const v7 = promediarVoltaje(7);
        basic.showIcon(IconNames.Yes);
        serial.writeLine("pH7 OK (" + v7 + " mV)");
        basic.pause(500);

        basic.showString("4");
        serial.writeLine("Enjuague el electrodo, coloquelo en el buffer de pH 4 y presione A");
        esperarBotonA();
        serial.writeLine("Calibrando pH 4...");
        const v4 = promediarVoltaje(4);
        basic.showIcon(IconNames.Yes);
        serial.writeLine("pH4 OK (" + v4 + " mV)");
        basic.pause(500);

        serial.writeLine("Calibracion completa. Anote estos valores en la etiqueta del sensor:");
        serial.writeLine("pH7 = " + v7 + " mV");
        serial.writeLine("pH4 = " + v4 + " mV");

        // Muestra los valores en un ciclo continuo para poder anotarlos
        while (true) {
            basic.showString("7 = " + v7);
            basic.pause(500);
            basic.showString("4 = " + v4);
            basic.pause(500);
        }
    }
}
