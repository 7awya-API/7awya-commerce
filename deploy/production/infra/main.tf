locals {
  origin_hostname = lower(trimspace(var.origin_hostname))
  origin_url      = "https://${local.origin_hostname}"
}

resource "digitalocean_ssh_key" "production" {
  name       = "gt-marketplace-production-terraform"
  public_key = trimspace(var.ssh_public_key)
}

resource "digitalocean_droplet" "production" {
  name          = var.droplet_name
  region        = var.droplet_region
  size          = var.droplet_size
  image         = var.droplet_image
  ssh_keys      = [digitalocean_ssh_key.production.fingerprint]
  backups       = true
  monitoring    = true
  ipv6          = true
  droplet_agent = true
  user_data     = file("${path.module}/cloud-init.yaml")

  lifecycle {
    prevent_destroy = true
  }
}

resource "digitalocean_firewall" "production" {
  name        = "gt-marketplace-production-origin"
  droplet_ids = [digitalocean_droplet.production.id]

  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = var.ssh_allowed_cidrs
  }

  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "udp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "icmp"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}

resource "cloudflare_zero_trust_tunnel_cloudflared" "production" {
  account_id = trimspace(var.cloudflare_account_id)
  name       = "gt-marketplace-production-origin"
  config_src = "cloudflare"

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_zero_trust_tunnel_cloudflared_config" "production" {
  account_id = trimspace(var.cloudflare_account_id)
  tunnel_id  = cloudflare_zero_trust_tunnel_cloudflared.production.id

  config = {
    ingress = [
      {
        hostname = local.origin_hostname
        service  = "http://wordpress:80"
      },
      {
        service = "http_status:404"
      },
    ]
  }
}

resource "cloudflare_dns_record" "production_origin" {
  zone_id = trimspace(var.cloudflare_zone_id)
  name    = local.origin_hostname
  content = "${cloudflare_zero_trust_tunnel_cloudflared.production.id}.cfargotunnel.com"
  type    = "CNAME"
  ttl     = 1
  proxied = true

  comment = "GARHY TECH protected WordPress/WooCommerce origin; managed by Terraform."
}

resource "vercel_project_environment_variable" "production_wordpress_origin" {
  project_id = var.vercel_project_id
  key        = "GT_WORDPRESS_ORIGIN"
  value      = local.origin_url
  target     = ["production"]
  sensitive  = true
  comment    = "Managed by Terraform: protected GARHY TECH WordPress/WooCommerce origin."

  depends_on = [
    cloudflare_dns_record.production_origin,
    cloudflare_zero_trust_tunnel_cloudflared_config.production,
  ]
}
