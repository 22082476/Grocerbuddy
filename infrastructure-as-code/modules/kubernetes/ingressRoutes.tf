resource "kubectl_manifest" "frontend_ingressroute_prod" {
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

resource "kubectl_manifest" "frontend_ingressroute_testing" {
  yaml_body = <<YAML
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: grocerbuddy-frontend-testing
  namespace: grocerbuddy-testing
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`testing.grocerbuddy.eu`)
      kind: Rule
      services:
        - name: grocerbuddy-frontend-testing
          port: 80
  tls:
    secretName: grocerbuddy-tls
YAML
}

resource "kubectl_manifest" "frontend_ingressroute_acceptance" {
  yaml_body = <<YAML
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: grocerbuddy-frontend-acceptance
  namespace: grocerbuddy-acceptance
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`acceptance.grocerbuddy.eu`)
      kind: Rule
      services:
        - name: grocerbuddy-frontend-acceptance
          port: 80
  tls:
    secretName: grocerbuddy-tls
YAML
}

resource "kubectl_manifest" "backend_ingressroute_prod" {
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

resource "kubectl_manifest" "backend_ingressroute_testing" {
  yaml_body = <<YAML
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: grocerbuddy-backend-testing
  namespace: grocerbuddy-testing
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`testing.api.grocerbuddy.eu`)
      kind: Rule
      services:
        - name: backend-service-testing
          port: 4000
  tls:
    secretName: api-grocerbuddy-tls
YAML
}

resource "kubectl_manifest" "backend_ingressroute_acceptance" {
  yaml_body = <<YAML
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: grocerbuddy-backend-acceptance
  namespace: grocerbuddy-acceptance
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`acceptance.api.grocerbuddy.eu`)
      kind: Rule
      services:
        - name: backend-service-acceptance
          port: 4000
  tls:
    secretName: api-grocerbuddy-tls
YAML
}