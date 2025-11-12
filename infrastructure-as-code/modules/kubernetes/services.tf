resource "kubernetes_service" "backend_service" {
  metadata {
    name      = "backend-service"
    namespace = var.namespace.prod
  }

  spec {
    type = "LoadBalancer"

    selector = {
      app = "grocerbuddy-backend"
    }

    port {
      port        = 4000
      target_port = 4000
    }
  }
}

resource "kubernetes_service" "frontend_service" {
  metadata {
    name      = "frontend-service"
    namespace = var.namespace.prod
  }

  spec {
    type = "LoadBalancer"

    selector = {
      app = "grocerbuddy-frontend"
    }

    port {
      port        = 80
      target_port = 80
    }
  }
}
