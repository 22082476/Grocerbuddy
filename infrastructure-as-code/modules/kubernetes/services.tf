resource "kubernetes_manifest" "backend_service" {
  manifest = {
    apiVersion = "v1"
    kind       = "Service"
    metadata = { name = "backend-service", namespace = var.namespace }
    spec = {
      type     = "ClusterIP"
      selector = { app = "grocerbuddy-backend" }
      ports    = [ { port = 4000, targetPort = 4000 } ]
    }
  }
}

resource "kubernetes_manifest" "frontend_service" {
  manifest = {
    apiVersion = "v1"
    kind       = "Service"
    metadata = { name = "frontend-service", namespace = var.namespace }
    spec = {
      type     = "LoadBalancer"
      selector = { app = "grocerbuddy-frontend" }
      ports    = [ { port = 80, targetPort = 80 } ]
    }
  }
}

# resource "kubernetes_manifest" "letsencrypt_prod" {
#   provider = kubernetes-alpha

#   depends_on = [
#     helm_release.cert_manager
#   ]

#   manifest = {
#     apiVersion = "cert-manager.io/v1"
#     kind       = "ClusterIssuer"
#     metadata = {
#       name = "letsencrypt-prod"
#     }
#     spec = {
#       acme = {
#         email  = var.lets_encrypt_email
#         server = "https://acme-v02.api.letsencrypt.org/directory"
#         privateKeySecretRef = { name = "letsencrypt-prod" }
#         solvers = [
#           {
#             http01 = {
#               ingress = { class = "nginx" }
#             }
#           }
#         ]
#       }
#     }
#   }
# }

