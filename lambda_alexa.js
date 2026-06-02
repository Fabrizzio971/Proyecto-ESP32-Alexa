“CODIGO DE AMAZON DEVOLOPER”
const Alexa = require('ask-sdk-core');
const AWS = require('aws-sdk');

// Configuramos tu puente hacia Ohio con tus credenciales maestras
const iotData = new AWS.IotData({
    endpoint: 'REEMPLAZAR_CON_TU_ENDPOINT-ats.iot.us-east-2.amazonaws.com',
    accessKeyId: 'REEMPLAZAR_CON_TU_ACCESS_KEY_ID',
    secretAccessKey: 'REEMPLAZAR_CON_TU_SECRET_ACCESS_KEY'
});

// --- FUNCIÓN INGENIERIL: Extrae el "Valor Oficial" (Sinónimo -> Palabra Madre) ---
function obtenerValorOficial(slot) {
    if (slot && slot.resolutions && slot.resolutions.resolutionsPerAuthority) {
        const resolucion = slot.resolutions.resolutionsPerAuthority[0];
        // Si Alexa encontró que la palabra es un sinónimo, devuelve la palabra oficial
        if (resolucion.status.code === 'ER_SUCCESS_MATCH') {
            return resolucion.values[0].value.name.toLowerCase();
        }
    }
    // Si no es un sinónimo, devuelve lo que dijo el usuario
    return slot.value ? slot.value.toLowerCase() : 'desconocida';
}

const LaunchRequestHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
    },
    handle(handlerInput) {
        const speakOutput = 'Control universal activado. Dime qué hacer.';
        return handlerInput.responseBuilder
            .speak(speakOutput)
            .reprompt(speakOutput)
            .getResponse();
    }
};

const ComandoAvanzadoIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(handlerInput.requestEnvelope) === 'ComandoAvanzadoIntent';
    },
    async handle(handlerInput) {
        const slots = handlerInput.requestEnvelope.request.intent.slots;
        
        // 1. Usamos la función para atrapar siempre la palabra oficial ("samsung", "apagar")
        const marca = obtenerValorOficial(slots.MarcaTV);
        const accion = obtenerValorOficial(slots.DireccionAccion);

        // 2. Armamos el paquete de datos dinámico
        const payloadData = {
            brand: marca,
            action: accion
        };

        const params = {
            topic: 'esp32/tv/control',
            payload: JSON.stringify(payloadData),
            qos: 0
        };

        try {
            await iotData.publish(params).promise();
            
            // --- INICIO DE RESPUESTAS ELEGANTES ---
            let speakOutput = "Listo."; // Respuesta por defecto corta

            if (marca === 'ventilador' || marca === 'oscilacion' || marca === 'temporizador' || marca === 'oscilación') {
                speakOutput = "Listo, ajustando el ventilador.";
            } 
            else if (accion === 'netflix' || accion === 'disney plus' || accion === 'prime video' || accion === 'neflis') {
                speakOutput = "Abriendo la aplicación.";
            }
            else if (marca === 'samsung' || marca === 'desconocida') {
                speakOutput = "Comando enviado a la televisión.";
            }
            
            return handlerInput.responseBuilder
                .speak(speakOutput)
                .getResponse();
                
        } catch (error) {
            console.log("Error de comunicación AWS:", error);
            return handlerInput.responseBuilder
                .speak('Hubo un error al comunicarse con tu placa ESP32.')
                .getResponse();
        }
    }
};

const ErrorHandler = {
    canHandle() {
        return true;
    },
    handle(handlerInput, error) {
        console.log(`Error en Skill: ${error.message}`);
        return handlerInput.responseBuilder
            .speak('Disculpa, no entendí bien la orden. Intenta de nuevo.')
            .getResponse();
    }
};

exports.handler = Alexa.SkillBuilders.custom()
    .addRequestHandlers(
        LaunchRequestHandler,
        ComandoAvanzadoIntentHandler
    )
    .addErrorHandlers(ErrorHandler)
    .lambda();
