“CODIGO DE ARDUINO”
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <IRremoteESP8266.h>
#include <IRsend.h>

// 1. CONFIGURACIÓN DE RED (RELLENA ESTO EN LOCAL)
const char* WIFI_SSID = "REEMPLAZAR_CON_TU_WIFI"; 
const char* WIFI_PASSWORD = "REEMPLAZAR_CON_TU_PASSWORD"; 

const char* AWS_IOT_ENDPOINT = "REEMPLAZAR_CON_TU_ENDPOINT-ats.iot.us-east-2.amazonaws.com";
const char* THINGNAME = "ESP32_ControlTV";

// Configuración del LED Infrarrojo en el Pin 4
const uint16_t kIrLed = 4; 
IRsend irsend(kIrLed);

// 2. CERTIFICADOS DE SEGURIDAD (X.509)
static const char AWS_CERT_CA[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
[INSERTAR AMAZON ROOT CA 1 AQUÍ]
-----END CERTIFICATE-----
)EOF";

static const char AWS_CERT_CRT[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
[INSERTAR CERTIFICADO DE DISPOSITIVO AQUÍ]
-----END CERTIFICATE-----
)EOF";

static const char AWS_CERT_PRIVATE[] PROGMEM = R"EOF(
-----BEGIN RSA PRIVATE KEY-----
[INSERTAR LLAVE PRIVADA AQUÍ]
-----END RSA PRIVATE KEY-----
)EOF";

// 3. LÓGICA DE CONEXIÓN Y MQTT
WiFiClientSecure net;
PubSubClient client(net);

void messageHandler(char* topic, byte* payload, unsigned int length) {
  Serial.print("Orden de Alexa recibida: ");

  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.println(message);

  StaticJsonDocument<200> doc;
  DeserializationError error = deserializeJson(doc, message);

  if (error) {
    Serial.print(F("Error al leer el JSON: "));
    Serial.println(error.f_str());
    return;
  }

  String marca = doc["brand"].as<String>();
  String accion = doc["action"].as<String>();

  marca.trim();
  accion.trim();

  Serial.println("--- ORDEN RECIBIDA ---");
  Serial.println("Marca: [" + marca + "]");
  Serial.println("Acción: [" + accion + "]");

  // ==========================================
  //         LÓGICA PARA TV SAMSUNG
  // ==========================================
  if (marca == "samsung" || marca == "" || marca == "desconocida") {
      if (accion == "prender" || accion == "encender" || accion == "apagar") {
          irsend.sendSAMSUNG(0xE0E040BF, 32); 
      }
      else if (accion == "subir" || accion == "suba" || accion == "sube") {
          irsend.sendSAMSUNG(0xE0E0E01F, 32); 
      } 
      else if (accion == "bajar" || accion == "baje" || accion == "baja") {
          irsend.sendSAMSUNG(0xE0E0D02F, 32);
      }
      else if (accion == "siguiente" || accion == "canal") {
          irsend.sendSAMSUNG(0xE0E048B7, 32); 
      }
      else if (accion == "anterior" || accion == "atras") {
          irsend.sendSAMSUNG(0xE0E008F7, 32); 
      }
      else if (accion == "silencio" || accion == "mute") {
          irsend.sendSAMSUNG(0xE0E0F00F, 32);
      }
      else if (accion == "netflix" || accion == "neflis") {
          irsend.sendSAMSUNG(0xE0E0CF30, 32); 
      }
      else if (accion == "prime" || accion == "prime video") {
          irsend.sendSAMSUNG(0xE0E02FD0, 32); 
      }
      else if (accion == "disney" || accion == "disney plus") {
          irsend.sendSAMSUNG(0xE0E0FB04, 32); 
      }
      else {
          Serial.println("Acción Samsung no configurada.");
      }
  } 
  // ==========================================
  //        LÓGICA PARA EL VENTILADOR
  // ==========================================
  else if (marca == "ventilador") {
      if (accion == "prender" || accion == "prende" || accion == "encender" || accion == "velocidad" || accion == "subir" || accion == "suba" || accion == "sube" || accion == "bajar" || accion == "baja" || accion == "baje" || accion == "dale") {
          uint16_t rawPrender[47] = {656, 1868,  660, 1868,  1924, 602,  1924, 604,  658, 1870,  658, 1870,  1924, 602,  1924, 604,  658, 1870,  656, 1868,  1924, 604,  1922, 604,  1922, 604,  656, 1870,  1922, 604,  656, 1872,  656, 1870,  656, 1870,  1922, 604,  1922, 604,  1922, 604,  658, 1870,  1922, 604,  658};
          irsend.sendRaw(rawPrender, 47, 38); 
      }
      else if (accion == "apagar" || accion == "apaga") {
          uint16_t rawApagar[47] = {470, 2054,  472, 2056,  1738, 790,  1738, 790,  472, 2054,  474, 2054,  1738, 790,  1738, 792,  1736, 790,  1738, 790,  472, 2056,  1738, 788,  470, 2056,  470, 2056,  1736, 790,  472, 2056,  1736, 792,  1736, 790,  472, 2054,  1738, 790,  474, 2054,  472, 2054,  1738, 790,  472};
          irsend.sendRaw(rawApagar, 47, 38); 
      }
      else if (accion == "gira" || accion == "girar" || accion == "costados") {
          uint16_t rawGirar[47] = {654, 1870,  658, 1868,  1924, 604,  1924, 604,  658, 1868,  658, 1870,  1922, 604,  1924, 604,  1924, 604,  1924, 602,  658, 1870,  658, 1870,  658, 1870,  1924, 604,  658, 1868,  1924, 604,  1924, 604,  1924, 604,  658, 1868,  658, 1870,  658, 1870,  1922, 602,  658, 1870,  1924};
          irsend.sendRaw(rawGirar, 47, 38); 
      }
      else if (accion == "tiempo" || accion == "temporizador") {
          uint16_t rawTiempo[47] = {654, 1894,  632, 1872,  1924, 602,  1924, 604,  658, 1894,  634, 1894,  1898, 604,  1924, 604,  658, 1872,  1920, 602,  1924, 602,  660, 1866,  660, 1868,  658, 1868,  1924, 602,  660, 1868,  658, 1868,  1924, 604,  1924, 604,  658, 1868,  658, 1870,  658, 1870,  1924, 602,  660};
          irsend.sendRaw(rawTiempo, 47, 38); 
      }
      else if (accion == "modo" || accion == "intensidad") {
          uint16_t rawModo[47] = {626, 1898,  630, 1896,  1896, 632,  1896, 632,  630, 1898,  630, 1898,  1894, 632,  1896, 632,  630, 1898,  1894, 630,  630, 1898,  1894, 630,  1896, 630,  632, 1898,  630, 1898,  630, 1898,  630, 1898,  1896, 630,  630, 1896,  1896, 630,  1896, 630,  632, 1896,  630, 1896,  630};
          irsend.sendRaw(rawModo, 47, 38); 
      }
  }
  // ==========================================
  //     DISPOSITIVOS VIRTUALES (FUNCIONES)
  // ==========================================
  else if (marca == "oscilacion" || marca == "oscilación") {
      uint16_t rawGirar[47] = {654, 1870,  658, 1868,  1924, 604,  1924, 604,  658, 1868,  658, 1870,  1922, 604,  1924, 604,  1924, 604,  1924, 602,  658, 1870,  658, 1870,  658, 1870,  1924, 604,  658, 1868,  1924, 604,  1924, 604,  1924, 604,  658, 1868,  658, 1870,  658, 1870,  1922, 602,  658, 1870,  1924};
      irsend.sendRaw(rawGirar, 47, 38); 
  }
  else if (marca == "temporizador" || marca == "tiempo") {
      uint16_t rawTiempo[47] = {654, 1894,  632, 1872,  1924, 602,  1924, 604,  658, 1894,  634, 1894,  1898, 604,  1924, 604,  658, 1872,  1920, 602,  1924, 602,  660, 1866,  660, 1868,  658, 1868,  1924, 602,  660, 1868,  658, 1868,  1924, 604,  1924, 604,  658, 1868,  658, 1870,  658, 1870,  1924, 602,  660};
      irsend.sendRaw(rawTiempo, 47, 38); 
  }
}

void connectAWS() {
  Serial.print("Conectando a AWS IOT...");
  while (!client.connect(THINGNAME)) {
    Serial.print(".");
    delay(1000);
  }
  if (!client.connected()) {
    Serial.println("AWS IoT Timeout!");
    return;
  }
  client.subscribe("esp32/tv/control");
  Serial.println("¡AWS IoT Conectado!");
}

void setup() {
  Serial.begin(115200);
  irsend.begin();
  
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }

  net.setCACert(AWS_CERT_CA);
  net.setCertificate(AWS_CERT_CRT);
  net.setPrivateKey(AWS_CERT_PRIVATE);

  client.setServer(AWS_IOT_ENDPOINT, 8883);
  client.setCallback(messageHandler);
  connectAWS();
}

void loop() {
  if (!client.connected()) connectAWS();
  client.loop();
}
