variable "kubeconfig" {
  description = "Kubeconfig object from cluster module"
  type = object({
    host                   = string
    client_certificate     = string
    client_key             = string
    cluster_ca_certificate = string
  })
}

variable "rancher" {
  description = "Rancher configuration"
  type = object({
    hostname       = string
    admin_password = string
    acme_email     = string
    dns_zone_name  = string
    dns_rs_name    = string
    dns_subscription_id = string
  })

  default = {
    hostname       = "hosting.grocerbuddy.eu"
    admin_password =  "Admin@123"
    acme_email     = "22082476@student.hhs.nl"
    dns_zone_name  = "grocerbuddy.eu"
    dns_rs_name    = "rg-se-vt-s7-group7"
    dns_subscription_id = "fef0d2c1-7999-4146-924e-93623bc4faab"
  }

  sensitive = true
} 

variable "grafana" {
  description = "Grafana configuration"
  type = object({
    hostname       = string
    admin_user     = string
    admin_password = string
    discord_webhook_url = string
  })

  default = {
    hostname       = "monitoring.grocerbuddy.eu"
    admin_user     = "admin"
    admin_password = "Admin@123"
    discord_webhook_url = "https://discord.com/api/webhooks/1437794725385211966/kN0W10AEbTLc4J8z6AZJl2P37o3SjLID_cXTpDs8ZFVlkUwwUP_W9VYWo8wym5p-0qsb"

  }

  sensitive = true
}

variable "namespace" {
  type = object({
    testing = string
    acceptance = string
    prod = string
  })

    default = {
        testing = "grocerbuddy-testing"
        acceptance = "grocerbuddy-acceptance"
        prod = "grocerbuddy"
    }
}

variable "frontend" {
  type = object({
    image = object({
        testing = string
        acceptance = string
        prod = string
    })
    hosting = object({
        testing = string
        acceptance = string
        prod = string
    })
  })

    default = {
        image = {
            testing = "thom03/grocerbuddy-frontend:unstable"
            acceptance = "thom03/grocerbuddy-frontend:pre_release"
            prod = "thom03/grocerbuddy-frontend:stable"
        }
        hosting = {
            testing = "testing.grocerbuddy.eu"
            acceptance = "acceptance.grocerbuddy.eu"
            prod = "grocerbuddy.eu"
        }
    }
}

variable "backend" {
  type = object({
    image = object({
        testing = string
        acceptance = string
        prod = string
    })
    hosting = object({
        testing = string
        acceptance = string
        prod = string
    })
  })

    default = {
        image = {
            testing = "thom03/grocerbuddy-backend:unstable"
            acceptance = "thom03/grocerbuddy-backend:pre_release"
            prod = "thom03/grocerbuddy-backend:stable"
        }
        hosting = {
            testing = "api-testing.grocerbuddy.eu"
            acceptance = "api-acceptance.grocerbuddy.eu"
            prod = "api.grocerbuddy.eu"
        }
    }
}
variable "database" {
  description = "Database configuration"
  type = object({
    name               = string
    username           = string
    password           = string
    storage_size       = string
    storage_class_name = string
  })

  default = {
    name               = "grocerbuddy"
    username           = "grocerbuddy"
    password           = "grocerbuddy_password"
    storage_size       = "10Gi"
    storage_class_name = "default"
  }

  sensitive = true
}
