# Dockerfile — Vascuvital
# nginx alpine + estáticos. Imagen ~25 MB.

FROM nginx:1.27-alpine

# Limpia la config por defecto de nginx
RUN rm -f /etc/nginx/conf.d/default.conf

# Copia nuestra config de nginx (SOLO el server block, va en conf.d/)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia los estáticos al document root
COPY index.html robots.txt favicon.ico /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
COPY arterial.jpg carousel-1.jpg carousel-2.jpg carousel-3.jpg carousel-4.jpg carousel-5.jpg carousel-6.jpg carousel-7.jpg carousel-8.jpg especialidad-arterial.jpg especialidad-pie-diabetico.jpg especialidad-varices.jpg especialista-1.jpg especialista-2.jpg hero-bg.jpg pie-diabetico.jpg varices.jpg /usr/share/nginx/html/
COPY logo-dark.svg logo-light.svg /usr/share/nginx/html/

# Pre-comprime con gzip los archivos de texto
RUN find /usr/share/nginx/html -type f \
    \( -name "*.js" -o -name "*.css" -o -name "*.html" -o -name "*.svg" \) \
    -exec gzip -9 -k {} \;

EXPOSE 80

HEALTHCHECK --interval=10s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
