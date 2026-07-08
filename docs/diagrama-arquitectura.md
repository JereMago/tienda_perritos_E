# Diagrama de Arquitectura — Draw.io

## Instrucciones
1. Abre https://app.diagrams.net (Draw.io)
2. Crea un diagrama en blanco
3. Sigue las instrucciones abajo para agregar cada elemento

## Elementos

### Caja 1: GitHub (rectángulo azul claro)
- **Texto:** "GitHub — Código Fuente"
- **Contenido interno:** Lista: Frontend (HTML/JS) | Backend (Node.js/Express) | DB (MySQL)
- **Flecha** → hacia Caja 2 con etiqueta: "push a main"

### Caja 2: GitHub Actions (rectángulo verde claro)
- **Texto:** "GitHub Actions — Pipeline CI/CD"
- **Contenido interno:** Etapas: Build → Test → Push ECR → Deploy EKS
- **Etiqueta izquierda:** "Secretos: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY"
- **Flecha** → hacia Caja 3 con etiqueta: "docker push"

### Caja 3: Amazon ECR (rectángulo naranja AWS)
- **Texto:** "Amazon ECR — Registro de Imágenes"
- **Contenido interno:** tienda-frontend | tienda-backend | tienda-db
- **Etiqueta:** "Tags: {commit_sha}-{fecha} y latest"
- **Flecha** → hacia Caja 4 con etiqueta: "kubectl set image"

### Caja 4: Amazon EKS (rectángulo naranja AWS)
- **Texto:** "Amazon EKS — Clúster Kubernetes"
- **Subcajas dentro:**
  - **POD Frontend** (rectángulo pequeño) → puerto 80
  - **POD Backend** (rectángulo pequeño) → puerto 3001
  - **POD MySQL** (rectángulo pequeño) → puerto 3306
- **HPA:** líneas punteadas desde Backend y Frontend con etiqueta "CPU > 70% → escala"
- **Service:** Frontend LoadBalancer (ELB) → expuesto a internet
- **Flecha** desde ELB hacia afuera con etiqueta: "URL pública"

### Caja 5: CloudWatch (rectángulo naranja AWS)
- **Texto:** "Amazon CloudWatch — Observabilidad"
- **Contenido interno:** Logs | Métricas | Dashboard
- **Línea punteada** desde EKS hacia CloudWatch con etiqueta: "Fluent Bit → logs y métricas"

### Caja 6: Usuario (figura de persona)
- **Texto:** "Usuario Final"
- **Flecha** → hacia ELB con etiqueta: "HTTP GET tienda-perritos.com"

### Caja 7: Desarrollador (figura de persona)
- **Texto:** "Desarrollador"
- **Flecha** → hacia GitHub con etiqueta: "git push"

## Conexiones de red
- **VPC:** Todo dentro de una nube etiquetada "VPC — 10.0.0.0/16"
- **Subredes:**
  - Subnet pública: Frontend (ELB)
  - Subnet privada 1: Backend
  - Subnet privada 2: MySQL
- **Security Groups:**
  - SG-Frontend: permite 0.0.0.0/0:80
  - SG-Backend: permite solo desde SG-Frontend:3001
  - SG-MySQL: permite solo desde SG-Backend:3306

## Flechas resumen
1. Dev → GitHub: git push
2. GitHub → GH Actions: trigger automático
3. GH Actions → ECR: docker push (con tag)
4. ECR → EKS: kubectl set image (deploy)
5. User → ELB → Frontend → Backend → MySQL
6. EKS → CloudWatch: logs y métricas (Fluent Bit)
