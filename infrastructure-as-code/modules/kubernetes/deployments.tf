resource "kubernetes_manifest" "backend" {
  manifest = {
    apiVersion = "apps/v1"
    kind       = "Deployment"
    metadata = {
      name      = "grocerbuddy-backend"
      namespace = var.namespace
      labels = { app = "grocerbuddy-backend" }
    }
    spec = {
      replicas = 1
      selector = { matchLabels = { app = "grocerbuddy-backend" } }
      template = {
        metadata = { labels = { app = "grocerbuddy-backend" } }
        spec = {
          imagePullSecrets = [ { name = "dockerhub-pull-secret" } ]
          containers = [
            {
              name    = "grocerbuddy-backend"
              image   = var.backend_image
              command = ["/bin/sh","-c","dotnet watch run --urls http://0.0.0.0:4000"]
              ports   = [ { containerPort = 4000 } ]
            }
          ]
        }
      }
    }
  }
}

resource "kubernetes_manifest" "frontend" {
  manifest = {
    apiVersion = "apps/v1"
    kind       = "Deployment"
    metadata = {
      name      = "grocerbuddy-frontend"
      namespace = var.namespace
      labels    = { app = "grocerbuddy-frontend" }
    }
    spec = {
      replicas = 1
      selector = { matchLabels = { app = "grocerbuddy-frontend" } }
      template = {
        metadata = { labels = { app = "grocerbuddy-frontend" } }
        spec = {
          imagePullSecrets = [ { name = "dockerhub-pull-secret" } ]
          containers = [
            {
              name  = "grocerbuddy-frontend"
              image = var.frontend_image
              ports = [ { containerPort = 80 } ]
            }
          ]
        }
      }
    }
  }
}