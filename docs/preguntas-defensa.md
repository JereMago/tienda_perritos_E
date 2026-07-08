# Preguntas de Defensa Técnica — 20 preguntas con respuesta

## Arquitectura y Git (IE1)

### 1. ¿Cómo se comunican el frontend, backend y base de datos?
Frontend (Nginx) sirve archivos estáticos. Las peticiones AJAX van a `/api/` que Nginx proxy reversa hacia el backend. El backend (Express) hace consultas a MySQL mediante un pool de conexiones mysql2.

### 2. ¿Por qué elegiste un proxy reverso en lugar de llamar directo al backend?
Para evitar CORS, centralizar el enrutamiento y permitir que el frontend y backend compartan dominio. Además, Nginx maneja mejor conexiones concurrentes y sirve estáticos más rápido que Node.js.

### 3. ¿Cómo estructuraste los commits de Git?
Usamos commits con prefijos semánticos: feat: para nuevas características, fix: para correcciones, docs: para documentación. Esto permite trazabilidad clara en el historial.

### 4. ¿Qué ventajas tiene un monorepo frente a múltiples repositorios?
Un solo repositorio facilita la coordinación de cambios entre frontend y backend, simplifica la configuración del CI/CD (un solo pipeline) y reduce la duplicación de configuración.

## Docker y Contenedores (IE2)

### 5. ¿Qué es un Dockerfile multietapa y qué ventaja trae?
Permite usar múltiples imágenes base en un solo Dockerfile. La etapa de build instala todas las dependencias, y la etapa final solo copia lo necesario. Resultado: imágenes más pequeñas y seguras (sin herramientas de compilación).

### 6. ¿Por qué usaste node:18-alpine en lugar de node:18?
Alpine pesa ~5MB vs ~180MB de la imagen completa. Menos superficie de ataque, menos vulnerabilidades, inicio más rápido.

### 7. ¿Qué es tini y por qué lo usaste como entrypoint?
Tini es un init process minimalista que maneja señales correctamente (SIGTERM, SIGINT). Sin tini, Node.js no recibe señales del orquestador, impidiendo un shutdown graceful.

### 8. ¿Para qué sirve el .dockerignore?
Para excluir archivos innecesarios (node_modules, .git, .env) del contexto de build. Reduce el tamaño del build context y acelera la construcción.

## Pipeline CI/CD (IE3)

### 9. Explica el flujo del pipeline de GitHub Actions.
1. Trigger: push a main o workflow_dispatch
2. Job test: instala dependencias y ejecuta tests backend y frontend
3. Job build-and-deploy (solo si test pasa): configura AWS, login ECR, build y push de imágenes con tag, instala kubectl, actualiza deployments en EKS

### 10. ¿Cómo manejas los secretos en el pipeline?
Los secretos se almacenan en GitHub Secrets y se inyectan como variables de entorno en el workflow. Nunca se hardcodean en el repositorio. Ejemplo: `${{ secrets.AWS_ACCESS_KEY_ID }}`.

### 11. ¿Qué etiquetas usas para las imágenes y por qué?
Usamos `{sha7}-{YYYYMMDD}` (trazable al commit) y `latest` (última versión estable). La primera permite rollback a una versión específica.

### 12. ¿Qué pasa si un test falla en el pipeline?
El job test falla y el job build-and-deploy no se ejecuta (tiene `needs: test`). Esto impide desplegar código con errores.

## AWS y EKS (IE4)

### 13. ¿Por qué elegiste EKS y no ECS o EC2?
- **vs EC2:** EC2 requiere configurar manualmente balanceo, escalado y monitoreo. EKS lo hace nativo.
- **vs ECS:** ECS es más simple, pero EKS es estándar de la industria, portable a cualquier cloud (GKE, AKS) y tiene mejor ecosistema (Helm, Kustomize).

### 14. Explica la segmentación de red (VPC, subredes, SG).
VPC 10.0.0.0/16 con:
- 1 subred pública (frontend con ELB)
- 2 subredes privadas (backend y MySQL)
Security Groups: SG-Frontend (puerto 80 abierto a Internet), SG-Backend (puerto 3001 solo desde SG-Frontend), SG-MySQL (puerto 3306 solo desde SG-Backend).

### 15. ¿Cómo escala la aplicación en EKS?
Con HorizontalPodAutoscaler (HPA): si CPU > 70% en backend, escala de 2 a 10 réplicas. Si CPU > 60% en frontend, escala de 2 a 6 réplicas.
El Service LoadBalancer distribuye el tráfico entre las réplicas.

### 16. ¿Qué pasa si un pod falla?
El ReplicaSet detecta que la cantidad de pods es menor a la deseada y crea uno nuevo automáticamente. Adicionalmente, readinessProbe y livenessProbe detectan si un pod está respondiendo y lo reinician si es necesario.

## Seguridad (criterio transversal)

### 17. ¿Qué prácticas de seguridad aplicaste en las imágenes?
Imágenes base alpine/slim, Dockerfile multietapa (sin build tools en runtime), tini como init, USER node (no root), solo exponer puertos necesarios.

### 18. ¿Cómo escaneas vulnerabilidades en las imágenes?
Con `docker scout quickview <imagen>` (integrado en Docker Desktop) o `trivy image <imagen>` (herramienta open source). Se recomienda agregar un paso en el pipeline para escanear antes de push.

### 19. ¿Qué es el principio de mínimo privilegio en IAM?
La política IAM solo permite las acciones estrictamente necesarias: ECR (push/pull), EKS (describir cluster), CloudWatch (crear logs), IAM PassRole. No tiene permisos de Administrador ni acceso a otros servicios.

## Observabilidad (IE5)

### 20. ¿Qué métricas monitorea CloudWatch?
CPU y memoria por pod (PodCPUUtilization, PodMemoryUtilization), logs de contenedores (stdout/stderr) vía Fluent Bit, logs del pipeline en GitHub Actions. Se puede crear un dashboard unificado.
