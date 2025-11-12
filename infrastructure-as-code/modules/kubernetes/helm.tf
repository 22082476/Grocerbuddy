resource "helm_release" "rancher" {
  name       = "rancher"
  namespace  = kubernetes_namespace.cattle_system.metadata[0].name
  repository = "https://releases.rancher.com/server-charts/latest"
  chart      = "rancher"

  set = [
    { name = "hostname", value = var.rancher.hostname },
    { name = "replicas", value = 2 },
    { name = "bootstrapPassword", value = var.rancher.admin_password },
    { name = "ingress.tls.source", value = "auto" },
    { name = "service.type", value = "LoadBalancer" },
  ]
}

resource "helm_release" "prometheus" {
  name       = "prometheus"
    namespace  = kubernetes_namespace.monitoring.metadata[0].name
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"

  set = [
    { name = "grafana.adminPassword", value = var.grafana.admin_password },
    { name = "grafana.service.type", value = "LoadBalancer" },
    { name = "prometheus.service.type", value = "ClusterIP" }
  ]
}

resource "helm_release" "loki" {
  name       = "loki"
    namespace  = kubernetes_namespace.monitoring.metadata[0].name
  repository = "https://grafana.github.io/helm-charts"
  chart      = "loki-stack"

  set = [
    { name = "grafana.enabled", value = "false" },
    { name = "prometheus.enabled", value = "false" },
    { name = "promtail.enabled", value = "true" },
    { name = "loki.persistence.enabled", value = "true" },
    { name = "loki.persistence.size", value = "10Gi" }
  ]
}

resource "helm_release" "grafana" {
  name       = "grafana"
  namespace  = kubernetes_namespace.monitoring.metadata[0].name
  repository = "https://grafana.github.io/helm-charts"
  chart      = "grafana"

  depends_on = [
    helm_release.prometheus,
    helm_release.loki
  ]

  set = [
    { name = "adminPassword", value = var.grafana.admin_password },
    { name = "service.type", value = "LoadBalancer" },
    { name = "persistence.enabled", value = "true" },
    { name = "persistence.size", value = "10Gi" },
    { name = "grafana.ini.server.root_url", value = "https://${var.grafana.hostname}/" },
    { name = "dashboards.default.default-dashboard.enabled", value = "true" }
  ]

  set_sensitive = [
    # Datasources: Prometheus + Loki
    {
      name  = "datasources.datasources.yaml"
      value = <<-EOT
        apiVersion: 1
        datasources:
          - name: Prometheus
            type: prometheus
            access: proxy
            url: http://prometheus-kube-prometheus-prometheus.monitoring.svc.cluster.local:9090
            isDefault: true
          - name: Loki
            type: loki
            access: proxy
            url: http://loki.monitoring.svc.cluster.local:3100
            isDefault: false
      EOT
    },

    {
      name  = "dashboards.default.default-dashboard.json"
      value = <<-EOT
        {
          "apiVersion": 1,
          "providers": [
            {
              "name": "default",
              "orgId": 1,
              "folder": "",
              "type": "grafana.com",
              "options": {
                "dashboardIds": [1860, 315, 13639],
                "refreshIntervalSeconds": 60
              }
            }
          ]
        }
      EOT
    }
  ]
}

resource "grafana_folder" "sla_alerts" {
  title = "SLA Alerts"
  uid   = "sla-alerts"
}

resource "grafana_data_source" "prometheus-datasource" {
  name       = "Prometheus"
  type       = "prometheus"
  url        = "http://prometheus-kube-prometheus-prometheus.monitoring.svc.cluster.local:9090"
  is_default = true
}

resource "grafana_contact_point" "discord" {
  name = "Discord Alerts"

  discord {
    url = var.grafana.discord_webhook_url
    message = "{{ template \"discord.message\" .}}"
  }
}

resource "grafana_message_template" "discord_template" {
  name     = "discord_alert_template"
  template = <<-EOT
{{ define "discord.message" }}
**Alert:** {{ .Labels.alertname }}
**Summary:** {{ .Annotations.summary }}
{{ end }}
EOT
}

resource "grafana_notification_policy" "sla_discord_policy" {
  contact_point = grafana_contact_point.discord.name
  group_by      = ["alertname"]
  policy {
    matcher {
      label = "severity"
      match = "="
      value = "critical"
    }
    contact_point = grafana_contact_point.discord.name
  }
}

resource "grafana_rule_group" "sla_alerts" {
  name             = "SLA Alerts"
  folder_uid       = grafana_folder.sla_alerts.uid
  interval_seconds = 60

  rule {
    name           = "Uptime < 99.9%"
    condition = "query(A) < 99.9"
    no_data_state  = "NoData"
    exec_err_state = "Alerting"
    labels         = { severity = "critical" }
    annotations    = { summary = "Uptime dropped below 99.9%" }

    data {
      ref_id         = "A"
      datasource_uid = grafana_data_source.prometheus-datasource.uid
      relative_time_range {
        from = 300
        to   = 0
      }
      model = jsonencode({
        datasource = {
          type = "prometheus",
          uid  = grafana_data_source.prometheus-datasource.uid
        },
        expr = "sum(rate(http_requests_total{job=~\"grocerbuddy/grocerbuddy-frontend|grocerbuddy/grocerbuddy-backend\",status=~\"2..\"}[5m])) / sum(rate(http_requests_total{job=~\"grocerbuddy/grocerbuddy-frontend|grocerbuddy/grocerbuddy-backend\"}[5m])) * 100",
        refId = "A",
        format = "time_series"
      })
    }
  }

  rule {
    name           = "p95 Latency > 500ms"
    condition = "query(A) > 0.5"
    no_data_state  = "NoData"
    exec_err_state = "Alerting"
    labels         = { severity = "critical" }
    annotations    = { summary = "p95 latency exceeds 500ms" }

    data {
      ref_id         = "A"
      datasource_uid = grafana_data_source.prometheus-datasource.uid
      relative_time_range {
        from = 300
        to   = 0
      }
      model = jsonencode({
        datasource = {
          type = "prometheus",
          uid  = grafana_data_source.prometheus-datasource.uid
        },
        expr = "histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{job=~\"grocerbuddy/grocerbuddy-frontend|grocerbuddy/grocerbuddy-backend\"}[5m])) by (le))",
        refId = "A",
        format = "time_series"
      })
    }
  }

  rule {
    name           = "Error Rate > 1%"
    condition = "query(A) > 1"
    no_data_state  = "NoData"
    exec_err_state = "Alerting"
    labels         = { severity = "critical" }
    annotations    = { summary = "Error rate exceeds 1%" }

    data {
      ref_id         = "A"
      datasource_uid = grafana_data_source.prometheus-datasource.uid
      relative_time_range {
        from = 300
        to   = 0
      }
      model = jsonencode({
        datasource = {
          type = "prometheus",
          uid  = grafana_data_source.prometheus-datasource.uid
        },
        expr = "(sum(rate(http_requests_total{job=~\"grocerbuddy/grocerbuddy-frontend|grocerbuddy/grocerbuddy-backend\",status=~\"5..\"}[5m])) / sum(rate(http_requests_total{job=~\"grocerbuddy/grocerbuddy-frontend|grocerbuddy/grocerbuddy-backend\"}[5m]))) * 100",
        refId = "A",
        format = "time_series"
      })
    }
  }
}