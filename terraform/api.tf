### Serve the API Gateway HTTP API through the same CloudFront distribution Written by James Faloon 2026

# Only reads the existing API, Terraform does not manage it
data "aws_apigatewayv2_api" "expense" {
  api_id = var.api_id
}

// don't cache api 
data "aws_cloudfront_cache_policy" "disabled" {
  name = "Managed-CachingDisabled"
}

# Forwards query strings, headers and cookies, but not the Host header
data "aws_cloudfront_origin_request_policy" "api" {
  name = "Managed-AllViewerExceptHostHeader"
}

## created an aws cloudfront function to forward /api to my api gateway 
# /api/expenses/names -> /expenses/names
resource "aws_cloudfront_function" "strip_api" {
  name    = "expense-strip-api"
  runtime = "cloudfront-js-2.0"
  code    = <<-EOT
    function handler(event) {
      var request = event.request;
      request.uri = request.uri.replace(/^\/api/, '');
      return request;
    }
  EOT
}

# Page routes such as /add and /edit/name are answered with index.html so we must create a cloudfront function to handle that 
resource "aws_cloudfront_function" "spa" {
  name    = "expense-spa-rewrite"
  runtime = "cloudfront-js-2.0"
  code    = <<-EOT
    function handler(event) {
      var request = event.request;
      var uri = request.uri;
      var isFile = uri.startsWith('/assets/') || uri.startsWith('/receipts/') || /^\/[^\/]+\.[a-z0-9]+$/i.test(uri);
      if (!isFile) request.uri = '/index.html';
      return request;
    }
  EOT
}
