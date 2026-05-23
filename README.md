# **Análisis de Arquitectura** 🤖

## `Tipos de Servicio:`

El proyecto utiliza los tres modelos de servicio en la nube en diferentes capas:

IaaS — En este proyecto no consumimos IaaS directamente, ya que tanto Vercel como Google AI Studio abstraen la infraestructura. Sin embargo, por debajo, ambas plataformas corren sobre IaaS de proveedores como AWS o Google Cloud (servidores físicos, redes, almacenamiento) que nosotros nunca tocamos.

PaaS — Vercel es el ejemplo de PaaS en este proyecto. Nosotros solo subimos el código y Vercel se encarga del entorno de ejecución, los servidores Node.js, el despliegue automático y la configuración de red. No administramos ningún servidor manualmente.

SaaS — La API de Gemini (Google AI Studio) es un SaaS. Consumimos un modelo de lenguaje ya construido, entrenado y mantenido por Google mediante una simple llamada HTTP. No instalamos nada, no configuramos modelos, solo enviamos texto y recibimos una respuesta.

## `Estándares e Interoperabilidad:`

Los datos viajan en formato JSON (JavaScript Object Notation) en ambas direcciones: del frontend al backend, y del backend hacia la API de Gemini.
JSON es el estándar dominante en comunicaciones entre servicios web por varias razones:

Legible por humanos y máquinas — su estructura de pares clave: valor es fácil de leer, depurar e interpretar sin herramientas especiales.
Independiente del lenguaje — cualquier lenguaje de programación (Python, Java, PHP, JavaScript) puede serializar y deserializar JSON, lo que garantiza interoperabilidad entre sistemas distintos.
Ligero — comparado con alternativas anteriores como XML, JSON es más compacto, lo que reduce el tamaño de las peticiones y mejora el rendimiento.
Nativo en JavaScript — dado que el backend corre en Node.js, trabajar con JSON no requiere ninguna librería adicional.

En la práctica, el frontend envía un POST con Content-Type: application/json al servidor, y el servidor construye otro JSON para enviárselo a Gemini. Todos los actores del sistema "hablan el mismo idioma".

## ` Seguridad en la Nube:`

Las variables de entorno son valores de configuración que viven fuera del código fuente, en el sistema operativo o en la plataforma de despliegue. En lugar de escribir la API Key directamente en el código, se lee en tiempo de ejecución con process.env.GEMINI_API_KEY.
¿Por qué las credenciales nunca deben subirse a GitHub?
GitHub es un repositorio público (o accesible para múltiples personas). Si una API Key queda expuesta en el código, cualquier persona que acceda al repositorio puede usarla, generando cargos económicos, consumiendo la cuota o accediendo a datos sensibles. Existen bots automatizados que escanean GitHub en tiempo real buscando exactamente eso: API Keys, tokens y contraseñas filtradas.
¿Cómo se configuran de forma segura?

En desarrollo local: se crea un archivo .env que nunca se sube al repositorio porque está listado en .gitignore. El código lee las variables desde ese archivo.
En producción (Vercel): las variables se configuran directamente en el panel de control de la plataforma, en la sección Environment Variables. Vercel las inyecta en el entorno de ejecución de la Serverless Function sin que jamás aparezcan en el código fuente ni en el historial de Git.

Este flujo garantiza que la credencial solo exista en dos lugares controlados: la máquina del desarrollador y el panel seguro de la plataforma.
