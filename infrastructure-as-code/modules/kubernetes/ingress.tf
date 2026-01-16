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
              name = kubernetes_service_v1.backend.metadata[0].name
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

resource "kubernetes_ingress_v1" "frontend_testing" {
  metadata {
    name      = "frontend-ingress-testing"
    namespace = "grocerbuddy-testing"

    annotations = {
      "kubernetes.io/ingress.class" = "traefik"
      "traefik.ingress.kubernetes.io/router.entrypoints" = "websecure"
    }
  }

  spec {
    rule {
      host = var.frontend.hosting.testing

      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = "frontend-testing"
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
      hosts       = [var.frontend.hosting.testing]
    }
  }
}

resource "kubernetes_ingress_v1" "backend_testing" {
  metadata {
    name      = "backend-ingress-testing"
    namespace = "grocerbuddy-testing"

    annotations = {
      "kubernetes.io/ingress.class" = "traefik"
      "traefik.ingress.kubernetes.io/router.entrypoints" = "websecure"
    }
  }

  spec {
    rule {
      host = var.backend.hosting.testing

      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = kubernetes_service_v1.backend.metadata[0].name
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
      hosts       = [var.backend.hosting.testing]
    }
  }
}

resource "kubernetes_ingress_v1" "frontend_acceptance" {
  metadata {
    name      = "frontend-ingress-acceptance"
    namespace = "grocerbuddy-acceptance"

    annotations = {
      "kubernetes.io/ingress.class" = "traefik"
      "traefik.ingress.kubernetes.io/router.entrypoints" = "websecure"
    }
  }

  spec {
    rule {
      host = var.frontend.hosting.acceptance

      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = "frontend-acceptance"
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
      hosts       = [var.frontend.hosting.acceptance]
    }
  }
}

resource "kubernetes_ingress_v1" "backend_acceptance" {
  metadata {
    name      = "backend-ingress-acceptance"
    namespace = "grocerbuddy-acceptance"

    annotations = {
      "kubernetes.io/ingress.class" = "traefik"
      "traefik.ingress.kubernetes.io/router.entrypoints" = "websecure"
    }
  }

  spec {
    rule {
      host = var.backend.hosting.acceptance

      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = kubernetes_service_v1.backend.metadata[0].name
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
      hosts       = [var.backend.hosting.acceptance]
    }
  }
}
