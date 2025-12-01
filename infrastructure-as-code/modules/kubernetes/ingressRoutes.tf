resource "kubectl_manifest" "frontend_ingressroute" {
  yaml_body = <<YAML
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: grocerbuddy-frontend
  namespace: grocerbuddy
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`grocerbuddy.eu`)
      kind: Rule
      services:
        - name: grocerbuddy-frontend
          port: 80
  tls:
    secretName: grocerbuddy-tls
YAML
}

resource "kubectl_manifest" "backend_ingressroute" {
  yaml_body = <<YAML
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: grocerbuddy-backend
  namespace: grocerbuddy
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`api.grocerbuddy.eu`)
      kind: Rule
      services:
        - name: backend-service
          port: 4000
  tls:
    secretName: api-grocerbuddy-tls
YAML
}