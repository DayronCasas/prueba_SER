# Imagen: frontend Expo Web (estático + nginx)
#
#   cd frontend/mobile
#   docker build -t andrehermoza/canete-seguro-mobile:1.3 .
#   docker push andrehermoza/canete-seguro-mobile:1.3
#
# Debe coincidir con el path público en Dokploy/Traefik (sin barra final).
# El paso "expo export" tarda ~2-4 min; no canceles con Ctrl+C.

FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --prefer-offline --no-audit --no-fund

COPY . .

ARG EXPO_PUBLIC_API_URL=https://lab.vallegrande.edu.pe/canete-seguro
ARG EXPO_PUBLIC_BASE_PATH=/mobile-seguro-app
ENV EXPO_PUBLIC_API_URL=${EXPO_PUBLIC_API_URL}
ENV EXPO_PUBLIC_BASE_PATH=${EXPO_PUBLIC_BASE_PATH}
ENV CI=true
ENV EXPO_NO_TELEMETRY=1
# Limita RAM de Node dentro del contenedor (ajusta si el VPS tiene poca memoria)
ENV NODE_OPTIONS=--max-old-space-size=3072

# Puede verse quieto 1-2 min mientras Metro empaqueta; es normal.
RUN npm run build:web

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
