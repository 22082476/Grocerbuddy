output "rancher_name" {
  value = helm_release.rancher.name
}

output "rancher_namespace" {
  value = helm_release.rancher.namespace
}

output "rancher_hostname" {
  value = var.rancher.hostname
}

data "kubernetes_service_v1" "grafana" {
  metadata {
    name      = "prometheus-grafana"
    namespace  = kubernetes_namespace_v1.monitoring.metadata[0].name
  }
}

output "grafana_external_ip" {
  value = try(
    data.kubernetes_service_v1.grafana.status[0].load_balancer[0].ingress[0].ip,
    "pending"
  )
}

output "grafana_url" {
  value = "http://${try(data.kubernetes_service_v1.grafana.status[0].load_balancer[0].ingress[0].ip, "pending")}:3000"
}

data "kubernetes_service_v1" "loki" {
  metadata {
    name      = "loki"
    namespace  = kubernetes_namespace_v1.monitoring.metadata[0].name
  }
}

output "loki_external_ip" {
  value = try(
    data.kubernetes_service_v1.loki.status[0].load_balancer[0].ingress[0].ip,
    "pending"
  )
}

output "loki_url" {
  value = "http://${try(data.kubernetes_service_v1.loki.status[0].load_balancer[0].ingress[0].ip, "pending")}:3100"
}

