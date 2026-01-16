resource "kubernetes_service_v1" "frontend" {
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

resource "kubernetes_service_v1" "backend" {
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

resource "kubernetes_service_v1" "frontend-testing" {
  metadata {
    name      = "frontend-service-testing"
    namespace = "grocerbuddy-testing"
  }

  spec {
    selector = {
      app = "grocerbuddy-frontend-testing"
    }

    port {
      port        = 80
      target_port = 80
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service_v1" "backend-testing" {
  metadata {
    name      = "backend-service-testing"
    namespace = "grocerbuddy-testing"
  }

  spec {
    selector = {
      app = "grocerbuddy-backend-testing"
    }

    port {
      port        = 4000
      target_port = 4000
    }

    type = "ClusterIP"
  }
}


resource "kubernetes_service_v1" "frontend-acceptance" {
  metadata {
    name      = "frontend-service-acceptance"
    namespace = "grocerbuddy-acceptance"
  }

  spec {
    selector = {
      app = "grocerbuddy-frontend-acceptance"
    }

    port {
      port        = 80
      target_port = 80
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service_v1" "backend-acceptance" {
  metadata {
    name      = "backend-service-acceptance"
    namespace = "grocerbuddy-acceptance"
  }

  spec {
    selector = {
      app = "grocerbuddy-backend-acceptance"
    }

    port {
      port        = 4000
      target_port = 4000
    }

    type = "ClusterIP"
  }
}