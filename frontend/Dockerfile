# STAGE 1: Compilación / preparación
FROM alpine:3.19 AS build
WORKDIR /build
COPY index.html app.js ./

# STAGE 2: Servidor nginx
FROM nginx:1.27-alpine
RUN rm -rf /usr/share/nginx/html/*
COPY --from=build /build/index.html /usr/share/nginx/html/
COPY --from=build /build/app.js /usr/share/nginx/html/
COPY default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
