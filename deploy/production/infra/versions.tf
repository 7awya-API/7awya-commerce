terraform {
  required_version = ">= 1.16.0, < 1.17.0"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "2.100.0"
    }

    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.24.0"
    }

    vercel = {
      source  = "vercel/vercel"
      version = "5.14.0"
    }
  }
}

provider "digitalocean" {}

provider "cloudflare" {}

provider "vercel" {
  team = var.vercel_team_id
}
