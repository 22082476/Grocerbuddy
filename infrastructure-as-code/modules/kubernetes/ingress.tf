resource "kubernetes_ingress_v1" "frontend_ingress" {
  metadata {
    name      = "frontend-ingress"
    namespace = var.namespace.prod

    annotations = {
      "kubernetes.io/ingress.class" = "nginx"
    }
  }

  spec {
    ingress_class_name = "nginx"

    rule {
      host = var.frontend.hosting.prod

      http {
        path {
          path      = "/(.*)"
          path_type = "Prefix"

          backend {
            service {
              name = "frontend-service"
              port {
                number = 80
              }
            }
          }
        }
      }
    }
  }
}

resource "kubernetes_ingress_v1" "backend_ingress" {
  metadata {
    name      = "backend-ingress"
    namespace = var.namespace.prod

    annotations = {
      "kubernetes.io/ingress.class"                = "nginx"
      "nginx.ingress.kubernetes.io/rewrite-target" = "/$2"
    }
  }

  spec {
    ingress_class_name = "nginx"

    rule {
      host = var.backend.hosting.prod

      http {
        path {
          path      = "/(.*)"
          path_type = "Prefix"

          backend {
            service {
              name = "backend-service"
              port {
                number = 4000
              }
            }
          }
        }
      }
    }
  }
}
