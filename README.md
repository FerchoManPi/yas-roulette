# Yas! Roulette 🪩🔥

Aplicación web y móvil (Android vía Capacitor) de ruleta de fiesta y retos con temática queer/LGBTQ+, pensada para jugar en grupo desde celular, tablet/iPad o navegador.

---

## ✨ Características principales

* **Turnos aleatorios justos por ronda:** en cada ronda la ruleta sortea a los jugadores en orden aleatorio garantizando que todos participen una vez antes de iniciar la siguiente ronda.
* **Sin repetir preguntas por jugador:** el motor controla qué tarjetas ya vio cada participante; la partida finaliza automáticamente con un marcador de tragos cuando todos completan el mazo activo.
* **Dos categorías configurables:** `Soft` (rompehielos) y `Picante` (activable o desactivable desde el menú o durante la partida).
* **Tarjetas personalizadas:** permite crear preguntas/retos nuevos usando `{player}` para insertar automáticamente el nombre del jugador en turno, así como activar, desactivar o restaurar las tarjetas base.
* **Multi-idioma:** soporte inicial en **Español (`es`)** e **Inglés (`en`)** con diccionarios de UI y mazos separados por idioma.
* **Preparada para Android:** integración con Capacitor (botón físico *Atrás*, `StatusBar`, `SplashScreen`, vibración nativa `Haptics` y soporte de *safe areas*).

---

## 🛠️ Tecnologías

* **Frontend:** React 19 + TypeScript + Vite 6
* **Estilos:** Tailwind CSS v4 (estética neón oscura + animaciones CSS)
* **Estado:** Zustand
* **Iconos:** Lucide React
* **Persistencia actual:** `localStorage` (abstraído mediante patrón Repositorio para migrar fácilmente a una API)
* **Empaquetado móvil:** Capacitor 9 (`@capacitor/android`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`, `@capacitor/splash-screen`, `@capacitor/assets`)

---

## 🧱 Arquitectura del proyecto

El proyecto adapta un enfoque **MVC por capas** sobre React + TypeScript:

```text
src/
├── models/        # (M) Tipos e interfaces (Player, GameCard, GameSession, GameSettings)
├── data/          # Mazos iniciales de preguntas y retos por idioma (es / en)
├── i18n/          # Diccionarios tipados de mensajes y hook useI18n
├── repositories/  # Acceso a datos (hoy localStorage con contratos async; mañana API)
├── store/         # (C) Stores de Zustand (jugadores, tarjetas, ajustes y partida)
├── utils/         # Motor de aleatoriedad/ruleta, audio/hápticos, animaciones y puente nativo
├── components/    # (V) Componentes reutilizables (Layout, RouletteWheel, ChallengeModal)
└── pages/         # (V) Pantallas (MenuPage, PlayersPage, GamePage, CardsPage)
```

---

## 🚀 Ejecución en Web (Desarrollo)

### Requisitos
* **Node.js `>= 24.0.0`** (requerido por `@capacitor/cli@9`; si usas `nvm`, ejecuta `nvm use 24`).

### Comandos
```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar versión de producción (genera dist/)
npm run build

# Verificar linting
npm run lint
```

---

## 📱 Ejecución y compilación en Android (Capacitor)

### Requisitos
* **Android Studio** instalado (incluye Android SDK y Gradle).
* **Node.js `>= 24.0.0`**.

### Primera configuración (crear carpeta `android/`)
```bash
npm run build
npx cap add android
npm run cap:assets
```

### Flujo diario de pruebas en Android
Cada vez que hagas cambios en el código React/TypeScript:

```bash
# Compila dist/, sincroniza con android/ y abre Android Studio
npm run cap:android
```

O si solo quieres compilar y sincronizar sin abrir Android Studio:

```bash
npm run cap:sync
```

Desde Android Studio puedes ejecutar la app en un emulador o en tu teléfono por USB, y generar el **Android App Bundle (`.aab`)** firmado desde **Build → Generate Signed Bundle / APK** para Google Play Store.
