# Vascuvital — Sitio web

Especialistas en Cirugía Vascular, Várices y Pie Diabético.

Sitio estático (HTML + CSS + JS compilado) listo para desplegar en **GitHub** + **EasyPanel**.

## 📁 Estructura

```
Vascuvital/
├── index.html            # Página principal (SPA compilada)
├── assets/               # JS + CSS compilados (con hash de cacheo)
│   ├── index-BEGFEBkw.js
│   └── index-CQLx7bY-.css
├── *.jpg                 # Imágenes (hero, carrusel, especialistas, especialidades)
├── logo-dark.svg
├── logo-light.svg
├── favicon.ico
├── robots.txt
├── nginx.conf            # Config nginx (gzip + caché + seguridad)
├── Dockerfile            # Imagen nginx alpine + estáticos precomprimidos
└── docker-compose.yml    # Para correr local con docker
```

## ⚡ Optimización del "motor"

| Recurso | Sin comprimir | Con gzip (transfer) |
|---|---|---|
| `index-BEGFEBkw.js` | 529 KB | ~135 KB (-74%) |
| `index-CQLx7bY-.css` | 70 KB | ~15 KB (-78%) |
| `index.html` | 34 KB | ~9 KB |

- **Bundles huérfanos eliminados** (-602 KB de basura en disco).
- **gzip** pre-generado en build + on-the-fly de respaldo.
- **Caché inmutable de 1 año** para `/assets/` (archivos con hash).
- **Caché 30 días** para imágenes, **no-cache** para `index.html`.
- **Headers de seguridad** (X-Content-Type-Options, X-Frame-Options, etc.).
- **SPA fallback** a `index.html`.

## 🚀 Desplegar en EasyPanel

### Opción A — Con Docker (recomendado)

1. Sube este repo a GitHub.
2. En EasyPanel crea un nuevo proyecto → **Service → Dockerfile (Git)**.
3. Conecta tu repo de GitHub y selecciona la rama `main`.
4. EasyPanel detecta el `Dockerfile` automáticamente.
5. Expón el puerto **80**.
6. Activa el dominio (EasyPanel gestiona el TLS automáticamente con Let's Encrypt).

### Opción B — docker-compose local

```bash
docker compose up -d --build
# Abre http://localhost:8080
```

## 🔧 Desarrollo local sin Docker

Cualquier servidor estático sirve:

```bash
# Python
python -m http.server 8000

# O Node
npx serve .
```

Abre `http://localhost:8000`.

## 📝 Notas

- El bundle JS ya viene compilado (React + Vite). No requiere build step.
- Para cambios de texto en la promo del banner, editar `assets/index-BEGFEBkw.js` (string `POR EL MES DE…`).
- Al actualizar archivos, cambiar `index.html` (sin caché) propaga el cambio; los assets con hash se cachean 1 año de forma segura.
