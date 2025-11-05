resource "kubernetes_manifest" "cattle_system" {
  manifest = {
    apiVersion = "v1"
    kind       = "Namespace"
    metadata = {
      name = "cattle-system"
    }
  }
}

resource "kubernetes_manifest" "grocerbuddy" {
  manifest = {
    apiVersion = "v1"
    kind       = "Namespace"
    metadata = {
      name = var.namespace
    }
  }
}


resource "kubernetes_manifest" "monitoring" {
  manifest = {
    apiVersion = "v1"
    kind       = "Namespace"
    metadata = {
      name = "monitoring"
    }
  }
}
