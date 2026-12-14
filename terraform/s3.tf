## James Faloon Expense tracker IaC Dec 2026 


### Create the AWS S3 Bucket that holds the static website files and receipt images 
resource "aws_s3_bucket" "expense" {
  bucket = var.bucket_name
  tags = {
    Name        = "expense-tracker"
    Environment = "development"
  }
}



### Make the S3 Bucket private 
## Keep it private (replaces acl = "private")
resource "aws_s3_bucket_public_access_block" "block" {
  bucket                  = aws_s3_bucket.expense.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}



### Add origin access control 
resource "aws_cloudfront_origin_access_control" "oac" {
  name                              = "expense-tracker-oac"
  description                       = "Example Policy"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}



## create AWS S3 Bucket Policy to allow access from another AWS account
resource "aws_s3_bucket_policy" "allow_cf" {
  bucket     = aws_s3_bucket.expense.id
  depends_on = [aws_s3_bucket_public_access_block.block]
  policy = jsonencode(
    {
      "Version" : "2012-10-17",
      "Statement" : [
        {
          "Sid" : "Statement1",
          "Effect" : "Allow",
          "Principal" : {
            "Service" : "cloudfront.amazonaws.com"
          },
          "Action" : [
            "s3:GetObject",
          ],
          "Resource" : "${aws_s3_bucket.expense.arn}/*",
          "Condition" : {
            "StringEquals" : {
              "AWS:SourceArn" : aws_cloudfront_distribution.s3_distribution.arn
            }
          }
        }
      ]

    }
  )



}



## Create the CloudFront distribution to serve the S3 bucket content
resource "aws_cloudfront_distribution" "s3_distribution" {
  origin {
    domain_name              = aws_s3_bucket.expense.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.oac.id
    origin_id                = "S3-${aws_s3_bucket.expense.id}"
  }

  origin {
    domain_name = replace(data.aws_apigatewayv2_api.expense.api_endpoint, "https://", "")
    origin_id   = "api"

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  ordered_cache_behavior {
    path_pattern             = "/api/*"
    target_origin_id         = "api"
    viewer_protocol_policy   = "https-only"
    allowed_methods          = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods           = ["GET", "HEAD"]
    cache_policy_id          = data.aws_cloudfront_cache_policy.disabled.id
    origin_request_policy_id = data.aws_cloudfront_origin_request_policy.api.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.strip_api.arn
    }
  }

  enabled             = true
  is_ipv6_enabled     = true
  comment             = "Some comment"
  default_root_object = "index.html"


  default_cache_behavior {
    allowed_methods  = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "S3-${aws_s3_bucket.expense.id}"

    forwarded_values {
      query_string = false

      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 3600
    max_ttl                = 86400

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.spa.arn
    }
  }



  price_class = "PriceClass_100"

  restrictions {
    geo_restriction {
      restriction_type = "whitelist"
      locations        = ["US", "CA"]
    }
  }

  tags = {
    Environment = "production"
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}



## Allow the browser to upload receipts straight to S3 with a presigned URL
resource "aws_s3_bucket_cors_configuration" "uploads" {
  bucket = aws_s3_bucket.expense.id

  cors_rule {
    allowed_methods = ["PUT"]
    allowed_origins = [
      "http://localhost:3000",
      "https://${aws_cloudfront_distribution.s3_distribution.domain_name}",
    ]
    allowed_headers = ["content-type"]
  }
}
