output "droplet_ipv4" {
  description = "Public IPv4 used only for restricted SSH administration."
  value       = digitalocean_droplet.production.ipv4_address
}

output "droplet_ipv6" {
  description = "Public IPv6 allocated by DigitalOcean."
  value       = digitalocean_droplet.production.ipv6_address
}

output "ssh_user" {
  description = "Non-root deployment account created by cloud-init."
  value       = "gtdeploy"
}

output "origin_hostname" {
  description = "Protected WooCommerce origin hostname."
  value       = local.origin_hostname
}

output "origin_url" {
  description = "Protected WooCommerce HTTPS origin configured in Vercel Production."
  value       = local.origin_url
}

output "cloudflare_account_id" {
  description = "Cloudflare account ID used by the bootstrap script."
  value       = trimspace(var.cloudflare_account_id)
}

output "cloudflare_tunnel_id" {
  description = "Remotely-managed Cloudflare Tunnel UUID."
  value       = cloudflare_zero_trust_tunnel_cloudflared.production.id
}

output "cloudflare_tunnel_token_endpoint" {
  description = "Cloudflare API endpoint used at deployment time to fetch the tunnel token without storing it in Terraform state."
  value       = "https://api.cloudflare.com/client/v4/accounts/${trimspace(var.cloudflare_account_id)}/cfd_tunnel/${cloudflare_zero_trust_tunnel_cloudflared.production.id}/token"
}
