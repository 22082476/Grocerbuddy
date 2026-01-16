resource "helm_release" "prometheus" {
  name       = "prometheus"
    namespace  = kubernetes_namespace_v1.monitoring.metadata[0].name
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"

  set = [
    { name = "grafana.enabled", value = "false" },
    { name = "prometheus.service.type", value = "ClusterIP" }
  ]
}

resource "helm_release" "loki" {
  name       = "loki"
    namespace  = kubernetes_namespace_v1.monitoring.metadata[0].name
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
  namespace  = kubernetes_namespace_v1.monitoring.metadata[0].name
  repository = "https://grafana.github.io/helm-charts"
  chart      = "grafana"
  timeout    = 600
  wait       = true

  values = [
    yamlencode({
      adminPassword = var.grafana.admin_password

      service = {
        type = "LoadBalancer"
      }

      persistence = {
        enabled = true
        size    = "10Gi"
      }

      grafanaIni = {
        server = {
          root_url = "https://${var.grafana.hostname}/"
        }
      }

      datasources = {
        "datasources.yaml" = {
          apiVersion = 1
          datasources = [
            {
              name      = "Prometheus"
              type      = "prometheus"
              access    = "proxy"
              url       = "http://prometheus-kube-prometheus-prometheus.monitoring.svc.cluster.local:9090"
              isDefault = true
            },
            {
              name   = "Loki"
              type   = "loki"
              access = "proxy"
              url    = "http://loki.monitoring.svc.cluster.local:3100"
            }
          ]
        }
      }

      dashboards = {
        default = {
          "default-dashboard" = {
            json = jsonencode({
              apiVersion = 1
              providers = [
                {
                  name  = "default"
                  orgId = 1
                  type  = "grafana.com"
                  options = {
                    dashboardIds = [1860, 315, 13639]
                    refreshIntervalSeconds = 60
                  }
                }
              ]
            })
          }
        }
      }
    })
  ]

  depends_on = [
    helm_release.prometheus,
    helm_release.loki
  ]
}

resource "grafana_folder" "sla_alerts" {
  title = "SLA Alerts"
  uid   = "sla-alerts"

  depends_on = [
    helm_release.grafana,
  ]
}

resource "grafana_data_source" "prometheus-datasource" {
  name       = "Prometheus"
  type       = "prometheus"
  url        = "http://prometheus-kube-prometheus-prometheus.monitoring.svc.cluster.local:9090"
  is_default = true

  depends_on = [
    helm_release.grafana,
  ]
}

resource "grafana_contact_point" "discord" {
  name = "Discord Alerts"

  discord {
    url = var.grafana.discord_webhook_url
    message = "{{ template \"discord.message\" .}}"
  }

  depends_on = [
    helm_release.grafana,
  ]
}

resource "grafana_message_template" "discord_template" {
  name     = "discord_alert_template"
  template = <<-EOT
{{ define "discord.message" }}
**Alert:** {{ .Labels.alertname }}
**Summary:** {{ .Annotations.summary }}
{{ end }}
EOT

  depends_on = [
    helm_release.grafana,
  ]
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

  depends_on = [
    helm_release.grafana,
    grafana_contact_point.discord
  ]
}

resource "grafana_rule_group" "sla_alerts" {
  name             = "SLA Alerts"
  folder_uid       = grafana_folder.sla_alerts.uid
  interval_seconds = 60

  depends_on = [
    helm_release.grafana,
    grafana_folder.sla_alerts,
    grafana_data_source.prometheus-datasource
  ]

  # --------------------------
  # Uptime < 99.9%
  # --------------------------
  rule {
    name           = "Uptime < 99.9%"
    condition      = "query(A) < 99.9"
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
        datasource = { type = "prometheus", uid = grafana_data_source.prometheus-datasource.uid },
        expr       = "((sum(rate(prometheus_http_requests_total{job=~\"grocerbuddy/.*\",status=~\"2..\"}[5m])) / sum(rate(prometheus_http_requests_total{job=~\"grocerbuddy/.*\"}[5m])) * 100) OR vector(0))",
        refId      = "A",
        format     = "time_series"
      })
    }
  }

  # --------------------------
  # p95 Latency > 500ms
  # --------------------------
  rule {
    name           = "p95 Latency > 500ms"
    condition      = "query(A) > 0.5"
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
        datasource = { type = "prometheus", uid = grafana_data_source.prometheus-datasource.uid },
        expr       = "histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{job=~\"grocerbuddy/.*\"}[5m])) by (le)) OR vector(0)",
        refId      = "A",
        format     = "time_series"
      })
    }
  }

  # --------------------------
  # Error Rate > 1%
  # --------------------------
  rule {
    name           = "Error Rate > 1%"
    condition      = "query(A) > 1"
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
        datasource = { type = "prometheus", uid = grafana_data_source.prometheus-datasource.uid },
        expr       = "((sum(rate(prometheus_http_requests_total{job=~\"grocerbuddy/.*\",status=~\"5..\"}[5m])) / sum(rate(prometheus_http_requests_total{job=~\"grocerbuddy/.*\"}[5m])) * 100) OR vector(0))",
        refId      = "A",
        format     = "time_series"
      })
    }
  }
}