resource "kubernetes_manifest" "frontend_ingress" {
  manifest = {
    apiVersion = "networking.k8s.io/v1"
    kind       = "Ingress"
    metadata = {
      name      = "frontend-ingress"
      namespace = var.namespace
      annotations = {
        "kubernetes.io/ingress.class"                = "nginx"
        "nginx.ingress.kubernetes.io/rewrite-target" = "/"
      }
    }
    spec = {
      rules = [
        {
          host = var.frontend_hostname
          http = {
            paths = [
              {
                path     = "/"
                pathType = "Prefix"
                backend = {
                  service = { name = "frontend-service", port = { number = 80 } }
                }
              }
            ]
          }
        }
      ]
    }
  }
}