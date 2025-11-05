resource "helm_release" "rancher" {
  name       = "rancher"
  namespace  = kubernetes_manifest.cattle_system.manifest["metadata"]["name"]
  repository = "https://releases.rancher.com/server-charts/latest"
  chart      = "rancher"

  set = [
    { name = "hostname", value = var.rancher_hostname },
    { name = "replicas", value = 2 },
    { name = "bootstrapPassword", value = var.rancher_admin_password },
    { name = "ingress.tls.source", value = "auto" },
    { name = "service.type", value = "LoadBalancer" },
  ]
}

resource "helm_release" "prometheus" {
  name       = "prometheus"
  namespace  = kubernetes_manifest.monitoring.manifest["metadata"]["name"]
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"

  set = [
    { name = "grafana.adminPassword", value = var.grafana_admin_password },
    { name = "grafana.service.type", value = "LoadBalancer" },
    { name = "prometheus.service.type", value = "ClusterIP" }
  ]
}

resource "helm_release" "loki" {
  name       = "loki"
  namespace  = kubernetes_manifest.monitoring.manifest["metadata"]["name"]
  repository = "https://grafana.github.io/helm-charts"
  chart      = "loki-stack"

  set = [
    { name = "grafana.enabled", value = "false" },
    { name = "prometheus.enabled", value = "false" },
    { name = "promtail.enabled", value = "true" },
    { name = "loki.persistence.enabled", value = "true" },
    { name = "loki.persistence.size", value = "10Gi" }
  ]
}

resource "helm_release" "grafana" {
  name       = "grafana"
  namespace  = "monitoring"
  repository = "https://grafana.github.io/helm-charts"
  chart      = "grafana"

  set = [
    { name = "adminUser", value = "admin" },
    { name = "adminPassword", value = var.grafana_admin_password },
    { name = "service.type", value = "LoadBalancer" }
  ]

  set_sensitive = [
  {
    name  = "datasources.datasources.yaml"
    value = <<-EOT
      apiVersion: 1
      datasources:
        - name: Loki
          type: loki
          access: proxy
          url: http://loki.monitoring.svc.cluster.local:3100
          isDefault: false
    EOT
  }
]
}

resource "helm_release" "cert_manager" {
  name       = "cert-manager"
  repository = "https://charts.jetstack.io"
  chart      = "cert-manager"
  namespace  = "cert-manager"
  create_namespace = true

  set = [{
    name  = "installCRDs"
    value = true
  }]
}
