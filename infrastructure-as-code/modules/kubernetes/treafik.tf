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
    })  ]
}