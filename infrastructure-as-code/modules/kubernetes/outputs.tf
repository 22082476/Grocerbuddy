output "rancher_name" {
  value = helm_release.rancher.name
}

output "rancher_namespace" {
  value = helm_release.rancher.namespace
}

output "rancher_hostname" {
  value = var.rancher_hostname
}

data "kubernetes_service" "grafana" {
  metadata {
    name      = "prometheus-grafana"
    namespace  = kubernetes_manifest.monitoring.manifest["metadata"]["name"]
  }
}

output "grafana_external_ip" {
  value = try(
    data.kubernetes_service.grafana.status[0].load_balancer[0].ingress[0].ip,
    "pending"
  )
}

output "grafana_url" {
  value = "http://${try(data.kubernetes_service.grafana.status[0].load_balancer[0].ingress[0].ip, "pending")}:3000"
}

data "kubernetes_service" "loki" {
  metadata {
    name      = "loki"
    namespace  = kubernetes_manifest.monitoring.manifest["metadata"]["name"]
  }
}

output "loki_external_ip" {
  value = try(
    data.kubernetes_service.loki.status[0].load_balancer[0].ingress[0].ip,
    "pending"
  )
}

output "loki_url" {
  value = "http://${try(data.kubernetes_service.loki.status[0].load_balancer[0].ingress[0].ip, "pending")}:3100"
}

