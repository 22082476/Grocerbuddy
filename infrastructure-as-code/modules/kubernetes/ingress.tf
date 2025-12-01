resource "kubernetes_ingress_v1" "frontend" {
  metadata {
    name      = "frontend-ingress"
    namespace = "grocerbuddy"

    annotations = {
      "kubernetes.io/ingress.class" = "traefik"
      "traefik.ingress.kubernetes.io/router.entrypoints" = "websecure"
    }
  }

  spec {
    rule {
      host = var.frontend.hosting.prod

      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = "grocerbuddy-frontend"
              port {
                number = 80
              }
            }
          }
        }
      }
    }

    tls {
      secret_name = "grocerbuddy-tls"
      hosts       = [var.frontend.hosting.prod]
    }
  }
}

resource "kubernetes_ingress_v1" "backend" {
  metadata {
    name      = "backend-ingress"
    namespace = "grocerbuddy"

    annotations = {
      "kubernetes.io/ingress.class" = "traefik"
      "traefik.ingress.kubernetes.io/router.entrypoints" = "websecure"
    }
  }

  spec {
    rule {
      host = var.backend.hosting.prod

      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = kubernetes_service.backend.metadata[0].name
              port {
                number = 4000
              }
            }
          }
        }
      }
    }

    tls {
      secret_name = "api-grocerbuddy-tls"
      hosts       = [var.backend.hosting.prod]
    }
  }
}
