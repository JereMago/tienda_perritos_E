# Estructura del Informe Word (entrega AVA)

Mapeo 1:1 con la pauta de evaluación.

## Portada
- Título: "Evaluación Final Transversal — Tienda de Perritos"
- Asignatura: ISY1101 Introducción a Herramientas DevOps
- Integrantes: [Nombre1], [Nombre2]
- Fecha: Julio 2025

## Índice

## 1. Introducción (1 párrafo)
- Contexto del proyecto
- Objetivo: automatizar CI/CD de plataforma frontend + backend + BD

## 2. Arquitectura del Sistema (IE1 — 10%)
### 2.1 Diagrama de arquitectura
- Incluir imagen del diagrama (Draw.io)
- Explicar cada componente: frontend, backend, BD
### 2.2 Comunicación entre componentes
- Frontend ↔ Backend: API REST vía fetch() + proxy reverso Nginx
- Backend ↔ BD: mysql2 pool de conexiones
### 2.3 Gestión de versiones (Git)
- Ramas: main
- Commits descriptivos con prefijos (feat:, fix:, docs:)

## 3. Contenerización (IE2 — 10%)
### 3.1 Dockerfile multietapa (backend)
- Stage 1: deps (instalar dependencias)
- Stage 2: final (solo producción, tini como init)
- Justificar: menor tamaño, menos vulnerabilidades
### 3.2 Dockerfile multietapa (frontend)
- Stage 1: build (preparar assets)
- Stage 2: nginx alpine (servir estáticos)
### 3.3 .dockerignore por componente
### 3.4 docker-compose.yml
- Servicios: frontend, backend, db
- Red interna: tienda-net
- Volumen: mysql_data (persistencia)
- healthcheck en BD

## 4. Pipeline CI/CD (IE3 — 20%)
### 4.1 Diagrama del pipeline
- Etapas: Build → Test → Push ECR → Deploy EKS
### 4.2 Archivo de workflow (deploy-eks.yml)
- Triggers: push a main, workflow_dispatch
- Job test: npm test backend + frontend
- Job build-and-deploy: depende de test
### 4.3 Gestión de secretos
- GitHub Secrets: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, etc.
- k8s Secrets: mysql-secret.yaml (base64)
- Mínimo privilegio IAM

## 5. Registro de Imágenes (IE3 cont.)
### 5.1 Amazon ECR
- Repositorios: tienda-frontend, tienda-backend, tienda-db
- Tags: {sha7}-{YYYYMMDD} + latest
### 5.2 Flujo de publicación
- docker build → docker tag → docker push

## 6. Infraestructura en la Nube (IE4 — 20%)
### 6.1 VPC y subredes
- VPC: 10.0.0.0/16
- Subnet pública: frontend (Internet Gateway)
- Subnet privada 1: backend
- Subnet privada 2: MySQL
### 6.2 Security Groups
- SG-Frontend: 0.0.0.0/0:80
- SG-Backend: sg-frontend:3001
- SG-MySQL: sg-backend:3306
### 6.3 Amazon EKS
- Justificación de EKS vs EC2
- Cluster: 2 nodos t3.medium
- Despliegue vía kubectl apply
### 6.4 Escalabilidad
- HPA backend: CPU > 70%, 2-10 réplicas
- HPA frontend: CPU > 60%, 2-6 réplicas
- Load Balancer (ELB)

## 7. Verificación y Funcionalidad (IE5 — 20%)
### 7.1 Tests automatizados
- Backend: 3 tests (módulos, rutas, dependencias)
- Frontend: 3 tests (HTML, JS, config)
### 7.2 Evidencias de funcionamiento
- Logs del pipeline en GitHub Actions
- URL del frontend funcionando
- Endpoint /api/health
### 7.3 Logs de CloudWatch
- Instalación Fluent Bit
- Logs de contenedores

## 8. Seguridad (criterio transversal)
### 8.1 Endurecimiento de imágenes
- Alpine/slim
- Multietapa (no incluye build tools en runtime)
- Tini como init
### 8.2 Puertos mínimos
### 8.3 IAM mínimo privilegio (JSON en anexo)
### 8.4 Escaneo de vulnerabilidades
- docker scout quickview
- trivy image

## 9. Observabilidad (IE5 cont.)
### 9.1 CloudWatch Logs
### 9.2 CloudWatch Metrics
### 9.3 Dashboard

## 10. Orquestación y Justificación (IE2 cont.)
### 10.1 ¿Por qué EKS y no EC2?
- Escalamiento automático (HPA)
- Auto-recuperación (ReplicaSet)
- Balanceo de carga nativo (Service LoadBalancer)
- Rolling updates
### 10.2 Beneficios frente a despliegue manual

## 11. Conclusiones
- Logros del proyecto
- Dificultades encontradas
- Próximos pasos

## Anexos
- Anexo A: IAM Policy JSON completa
- Anexo B: Evidencias de pipeline exitoso (capturas)
- Anexo C: Evidencias de app desplegada (capturas)
- Anexo D: Dockerfile de cada componente
- Anexo E: Manifiestos k8s
