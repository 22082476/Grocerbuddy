# Database connection string output
output "database_connection_string" {
  description = "Database connection string for backend applications"
  value       = "Host=postgres-service;Port=5432;Database=${var.database.name};Username=${var.database.username};Password=${var.database.password}"
  sensitive   = true
}

output "database_host" {
  description = "Database host for backend applications"
  value       = "postgres-service"
}

output "database_port" {
  description = "Database port"
  value       = "5432"
}
