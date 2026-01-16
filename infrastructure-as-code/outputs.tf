data "kubernetes_service_v1" "rancher" {
  metadata {
    name      = module.kubernetes.rancher_name
    namespace = module.kubernetes.rancher_namespace
  }

  depends_on = [module.kubernetes]
}


output "rancher_external_ip" {
  value = try(
    data.kubernetes_service_v1.rancher.status[0].load_balancer[0].ingress[0].ip,
    "pending"
  )
}

output "rancher_url" {
  value = "https://${module.kubernetes.rancher_hostname}"
  sensitive = true
}
