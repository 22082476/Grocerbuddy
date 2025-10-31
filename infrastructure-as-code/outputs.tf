data "kubernetes_service" "rancher" {
  metadata {
    name      = helm_release.rancher.name
    namespace = kubernetes_namespace.cattle_system.metadata[0].name
  }
}

output "rancher_external_ip" {
  value = data.kubernetes_service.rancher.status[0].load_balancer[0].ingress[0].ip
}
output "rancher_url" {
  value = "https://${var.rancher_hostname}"
}