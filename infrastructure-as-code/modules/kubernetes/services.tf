resource "kubernetes_service" "frontend" {
  metadata {
    name      = "frontend-service"
    namespace = "grocerbuddy"
  }

  spec {
    selector = {
      app = "grocerbuddy-frontend"
    }

    port {
      port        = 80
      target_port = 80
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service" "backend" {
  metadata {
    name      = "backend-service"
    namespace = "grocerbuddy"
  }

  spec {
    selector = {
      app = "grocerbuddy-backend"
    }

    port {
      port        = 4000
      target_port = 4000
    }

    type = "ClusterIP"
  }
}