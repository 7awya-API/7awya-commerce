variable "cloudflare_account_id" {
  description = "Cloudflare account ID that owns the production tunnel."
  type        = string

  validation {
    condition     = can(regex("^[0-9A-Fa-f]{32}$", trimspace(var.cloudflare_account_id)))
    error_message = "cloudflare_account_id must be a 32-character Cloudflare account ID."
  }
}

variable "cloudflare_zone_id" {
  description = "Cloudflare zone ID for the protected origin hostname."
  type        = string

  validation {
    condition     = can(regex("^[0-9A-Fa-f]{32}$", trimspace(var.cloudflare_zone_id)))
    error_message = "cloudflare_zone_id must be a 32-character Cloudflare zone ID."
  }
}

variable "origin_hostname" {
  description = "Protected WordPress/WooCommerce origin hostname. Must not be garhy.ai or www.garhy.ai."
  type        = string

  validation {
    condition = (
      can(regex("^[A-Za-z0-9][A-Za-z0-9.-]*\\.[A-Za-z]{2,63}$", trimspace(var.origin_hostname))) &&
      !contains(["garhy.ai", "www.garhy.ai"], lower(trimspace(var.origin_hostname)))
    )
    error_message = "origin_hostname must be a valid non-customer FQDN and cannot be garhy.ai or www.garhy.ai."
  }
}

variable "ssh_public_key" {
  description = "Operator SSH public key installed on the production Droplet."
  type        = string

  validation {
    condition = can(regex(
      "^ssh-(rsa|ed25519|ecdsa-sha2-nistp(256|384|521))\\s+",
      trimspace(var.ssh_public_key),
    ))
    error_message = "ssh_public_key must be a valid OpenSSH public key."
  }
}

variable "ssh_allowed_cidrs" {
  description = "Explicit operator CIDRs allowed to reach SSH. Universal CIDRs are rejected."
  type        = list(string)

  validation {
    condition = (
      length(var.ssh_allowed_cidrs) > 0 &&
      alltrue([
        for cidr in var.ssh_allowed_cidrs :
        can(cidrhost(cidr, 0)) && !contains(["0.0.0.0/0", "::/0"], cidr)
      ])
    )
    error_message = "ssh_allowed_cidrs must contain valid restricted CIDRs and must not contain 0.0.0.0/0 or ::/0."
  }
}

variable "droplet_name" {
  description = "DigitalOcean production origin Droplet name."
  type        = string
  default     = "gt-marketplace-prod-origin-1"
}

variable "droplet_region" {
  description = "DigitalOcean region for the production origin."
  type        = string
  default     = "fra1"
}

variable "droplet_size" {
  description = "DigitalOcean size slug. Default is 2 vCPU / 4 GiB."
  type        = string
  default     = "s-2vcpu-4gb"
}

variable "droplet_image" {
  description = "DigitalOcean Linux image slug."
  type        = string
  default     = "ubuntu-24-04-x64"
}

variable "vercel_team_id" {
  description = "GARHY Vercel team ID."
  type        = string
  default     = "team_mZ52AwdCUXSmkLKH3YMqqf5U"
}

variable "vercel_project_id" {
  description = "GT Marketplace Vercel project ID."
  type        = string
  default     = "prj_F4A5JOuIRx8b4wpezcnrayTE03jB"
}
