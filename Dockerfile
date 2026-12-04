# Dockerfile — Vascuvital
# Imagen ligera: nginx alpine + estáticos pre-comprimidos con gzip.
# Resultado: imagen ~25 MB, transferencia del bundle JS ~135 KB (vs 528 KB sin comprimir).
# Forzar rebuild limpio: cache invalidado con este cambio.

FROM nginx:1.27-alpine

# Limpia la config por defecto de nginx
RUN rm /etc/nginx/conf.d/default.conf

# Copia nuestra config de nginx como config PRINCIPAL
# (es una config completa con events/http blocks, no solo un server block)
COPY nginx.conf /etc/nginx/nginx.conf

# Copia los estáticos al document root
COPY index.html robots.txt favicon.ico /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
COPY *.jpg /usr/share/nginx/html/
COPY logo-dark.svg logo-light.svg /usr/share/nginx/html/

# Pre-comprime con gzip los archivos de texto para que nginx los sirva ya comprimidos
# (gzip_static on en nginx.conf). Reduce ~75% el tiempo de transfer del JS/CSS.
RUN find /usr/share/nginx/html -type f \
    \( -name "*.js" -o -name "*.css" -o -name "*.html" -o -name "*.svg" -o -name "*.json" \) \
    -exec gzip -9 -k {} \;

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
