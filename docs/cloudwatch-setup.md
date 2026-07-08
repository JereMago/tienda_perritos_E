# Configuración de CloudWatch

## 1. Logs de contenedores en EKS

Los logs de los contenedores se envían automáticamente a CloudWatch Logs cuando se configura Fluent Bit como DaemonSet en el clúster EKS.

### Instalar Fluent Bit

```bash
kubectl create namespace logging
kubectl apply -f https://raw.githubusercontent.com/aws-samples/amazon-cloudwatch-container-insights/latest/k8s-deployment-manifest-templates/deployment-mode/daemonset/container-insights-monitoring/fluent-bit/fluent-bit.yaml
```

Los logs aparecen en:
- `/aws/containerinsights/tienda-perritos-cluster/application`
- `/aws/containerinsights/tienda-perritos-cluster/host`
- `/aws/containerinsights/tienda-perritos-cluster/dataplane`

### Ver logs desde CLI

```bash
aws logs describe-log-groups --log-group-name-prefix "/aws/containerinsights"
aws logs get-log-events --log-group-name "/aws/containerinsights/tienda-perritos-cluster/application" --log-stream-name "<stream-name>"
```

## 2. Métricas de CloudWatch

Las métricas de CPU y memoria de los pods se habilitan instalando CloudWatch Agent:

```bash
kubectl apply -f https://raw.githubusercontent.com/aws-samples/amazon-cloudwatch-container-insights/latest/k8s-deployment-manifest-templates/deployment-mode/daemonset/container-insights-monitoring/cloudwatch-agent/cloudwatch-agent.yaml
```

Esto genera métricas en:
- `ContainerInsights/PodCPUUtilization`
- `ContainerInsights/PodMemoryUtilization`
- `ContainerInsights/NodeCPUUtilization`
- `ContainerInsights/NodeMemoryUtilization`

## 3. Dashboard en CloudWatch

Se puede crear un dashboard manual desde la consola AWS:
1. Ir a CloudWatch > Dashboards > Create dashboard
2. Nombre: `TiendaPerritos`
3. Agregar widgets:
   - "CPU por Pod" (métrica `PodCPUUtilization`)
   - "Memoria por Pod" (métrica `PodMemoryUtilization`)
   - "Logs del backend" (consulta: `filter @logStream /backend/`)
   - "Logs del frontend" (consulta: `filter @logStream /frontend/`)
