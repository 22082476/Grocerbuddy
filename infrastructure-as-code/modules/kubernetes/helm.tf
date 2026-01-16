resource "helm_release" "rancher" {
  name       = "rancher"
  namespace  = kubernetes_namespace_v1.cattle_system.metadata[0].name
  repository = "https://releases.rancher.com/server-charts/latest"
  chart      = "rancher"

  set = [
    { name = "hostname", value = var.rancher.hostname },
    { name = "replicas", value = 1 },
    { name = "bootstrapPassword", value = var.rancher.admin_password },
    { name = "ingress.tls.source", value = "auto" },
    { name = "service.type", value = "LoadBalancer" },
  ]
}

resource "helm_release" "cert_manager" {
  name       = "cert-manager"
  repository = "https://charts.jetstack.io"
  chart      = "cert-manager"

  set = [
    { name = "installCRDs", value = "true" }
  ]
}

resource "helm_release" "traefik" {
  name       = "traefik"
  namespace  = "traefik"
  repository = "https://traefik.github.io/charts"
  chart      = "traefik"


  values = [
    yamlencode({
      service = {
        type = "LoadBalancer"
      }
      ports = {
        websecure = {
          tls = {
            enabled = true
          }
        }
      }
    })
  ]
}
