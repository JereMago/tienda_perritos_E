# Tienda de Perritos — DevOps EKS

Plataforma web de gestión de productos para una tienda de alimentos para perritos, con CI/CD automatizado y despliegue en Amazon EKS.

## Arquitectura

```
Usuario → GitHub → GitHub Actions → ECR → EKS (Kubernetes) → MySQL
                         ↕
                   CloudWatch (logs/métricas)
```

- **Frontend:** HTML + CSS + JavaScript vanilla servido por Nginx
- **Backend:** Node.js + Express + MySQL2
- **Base de datos:** MySQL 8
- **Orquestación:** Amazon EKS (Kubernetes)
- **CI/CD:** GitHub Actions con build → test → push ECR → deploy EKS
- **Registro:** Amazon ECR con tags por commit
- **Observabilidad:** CloudWatch Logs + Metrics

## Requisitos locales

- Docker Desktop
- Node.js 18+
- Git

## Levantar entorno local con Docker Compose

```bash
# Clonar repositorio
git clone https://github.com/JereMago/tienda_perritos_E.git
cd tienda_perritos_E

# Iniciar todos los servicios
docker-compose up -d

# Verificar
docker-compose ps

# Logs
docker-compose logs -f

# Detener
docker-compose down -v
```

Servicios:
- Frontend: http://localhost:80
- Backend API: http://localhost:3001/api/productos
- Health check: http://localhost:3001/api/health

## Estructura del proyecto

```
/
├── backend/               # API REST (Node.js + Express + MySQL)
│   ├── Dockerfile          # Multietapa (deps + final)
│   ├── .dockerignore
│   ├── package.json
│   └── src/
│       ├── server.js       # Entry point
│       └── __tests__/      # Tests unitarios
├── frontend/               # Cliente web (HTML/CSS/JS + Nginx)
│   ├── Dockerfile          # Multietapa (build + nginx)
│   ├── .dockerignore
│   ├── default.conf        # Proxy reverso a backend
│   ├── index.html
│   ├── app.js
│   └── __tests__/          # Tests de estructura
├── db/                     # Base de datos MySQL
│   ├── Dockerfile
│   ├── .dockerignore
│   └── init.sql            # Esquema + datos semilla
├── k8s/                    # Manifiestos Kubernetes para EKS
│   ├── namespace.yaml
│   ├── mysql-secret.yaml
│   ├── mysql-deployment.yaml
│   ├── mysql-service.yaml
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── backend-hpa.yaml
│   ├── frontend-deployment.yaml
│   ├── frontend-service.yaml
│   └── frontend-hpa.yaml
├── .github/workflows/      # Pipeline CI/CD
│   └── deploy-eks.yml
├── docs/                   # Documentación técnica
│   ├── iam-policy.json
│   ├── cloudwatch-setup.md
│   └── diagrama-arquitectura.md
├── docker-compose.yml      # Orquestación local
└── README.md
```

## Pipeline CI/CD (GitHub Actions)

El workflow se ejecuta automáticamente en cada `push a main`:

| Etapa | Descripción |
|-------|-------------|
| **Test** | Ejecuta tests unitarios del backend y smoke tests del frontend |
| **Build** | Construye imágenes Docker multietapa |
| **Push** | Publica imágenes en Amazon ECR con tag `{sha7}-{fecha}` y `latest` |
| **Deploy** | Actualiza los deployments en EKS con `kubectl set image` |

### Secrets requeridos en GitHub

| Secret | Descripción |
|--------|-------------|
| `AWS_ACCESS_KEY_ID` | Access Key de IAM |
| `AWS_SECRET_ACCESS_KEY` | Secret Key de IAM |
| `AWS_REGION` | Región AWS (ej: us-east-1) |
| `AWS_SESSION_TOKEN` | Token de sesión (si aplica) |
| `EKS_CLUSTER_NAME` | Nombre del clúster EKS |
| `EKS_NAMESPACE` | Namespace en EKS (ej: tienda) |

## Despliegue en EKS

```bash
# Configurar kubectl
aws eks update-kubeconfig --region us-east-1 --name tienda-perritos-cluster

# Aplicar manifiestos
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/mysql-secret.yaml -n tienda
kubectl apply -f k8s/mysql-deployment.yaml -n tienda
kubectl apply -f k8s/mysql-service.yaml -n tienda
kubectl apply -f k8s/backend-deployment.yaml -n tienda
kubectl apply -f k8s/backend-service.yaml -n tienda
kubectl apply -f k8s/frontend-deployment.yaml -n tienda
kubectl apply -f k8s/frontend-service.yaml -n tienda
kubectl apply -f k8s/backend-hpa.yaml -n tienda
kubectl apply -f k8s/frontend-hpa.yaml -n tienda

# Verificar
kubectl get pods -n tienda
kubectl get svc tienda-frontend -n tienda

# Obtener URL
kubectl get svc tienda-frontend -n tienda -o jsonpath="{.status.loadBalancer.ingress[0].hostname}"
```

## Seguridad

- **Imágenes base minimalistas:** `node:18-alpine`, `nginx:1.27-alpine`, `mysql:8`
- **Docker multietapa:** Reduce superficie de ataque separando build de runtime
- **Puertos mínimos:** Solo 80 (frontend), 3001 (backend), 3306 (MySQL)
- **Security Groups:** Tráfico restringido entre capas (Frontend → Backend → DB)
- **IAM mínimo privilegio:** Policy documentada en `docs/iam-policy.json`
- **Secretos:** Vía GitHub Actions Secrets (no hardcodeados)
- **Escaneo de vulnerabilidades:** `docker scout` o `trivy image <imagen>`

## IAM Policy (mínimo privilegio)

Ver `docs/iam-policy.json` — política que permite exclusivamente:
- ECR: push/pull de imágenes
- EKS: describir clúster y actualizar kubeconfig
- CloudWatch: crear logs y métricas
- IAM: PassRole para el rol de EKS

## Observabilidad (CloudWatch)

Ver `docs/cloudwatch-setup.md` para:
- Logs de contenedores EKS en CloudWatch Logs
- Métricas de CPU/memoria de pods
- Dashboard personalizado

## Tests

```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && node --test __tests__/*.test.js
```

## Diagrama de arquitectura

Ver `docs/diagrama-arquitectura.md` — instrucciones para dibujar en Draw.io.
