resource "kubernetes_deployment" "backend" {
  metadata {
    name      = "grocerbuddy-backend"
    namespace = var.namespace
    labels = {
      app = "grocerbuddy-backend"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "grocerbuddy-backend"
      }
    }

    template {
      metadata {
        labels = {
          app = "grocerbuddy-backend"
        }
      }

      spec {
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-backend"
          image = var.backend_image
          image_pull_policy = "Always"
          command = ["/bin/sh", "-c", "dotnet watch run --urls http://0.0.0.0:4000"]

          port {
            container_port = 4000
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment" "frontend" {
  metadata {
    name      = "grocerbuddy-frontend"
    namespace = var.namespace
    labels = {
      app = "grocerbuddy-frontend"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "grocerbuddy-frontend"
      }
    }

    template {
      metadata {
        labels = {
          app = "grocerbuddy-frontend"
        }
      }

      spec {
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-frontend"
          image = var.frontend_image
          image_pull_policy = "Always"

          port {
            container_port = 80
          }
        }
      }
    }
  }
}
