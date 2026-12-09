## James Faloon Expense tracker IaC Dec 2026 


### Create the AWS S3 Bucket that holds the static website files and receipt images 
resource "aws_s3_bucket" "expense" {
    bucket = var.bucket_name
    tags = {
        Name = "expense-tracker"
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
resource "aws_s3_bucket_policy" "allow_access_from_another_account" {
  bucket = aws_s3_bucket.expense.id
  depends_on = [aws_s3_bucket_public_access_block.block]
  policy = json.encode({
    {
  "Version": "2012-10-17",
  "Statement": [
    {
          "Sid": "Statement1",
          "Effect": "Allow",
          "Principal": {
            "AWS": "cloudfront.amazonaws.com"
          },
          "Action": [
            "s3:GetObject",
            "s3:PutObject",
            "s3:ListBucket"
          ],
          "Resource": "${aws_s3_bucket.expense.arn}/*",
          "Condition": {
            "StringEquals": {
              "AWS:SourceArn": "arn:aws:cloudfront::123456789012:distribution/EXAMPLE" # TODO: Replace with your CloudFront distribution ARN
            }
          }
        }
      ]
    }
  })
}


## Create the CloudFront distribution to serve the S3 bucket content
resource "aws_cloudfront_distribution" "s3_distribution" {
  origin {
    domain_name              = aws_s3_bucket.expense.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.oac.id
    origin_id                = "S3-${aws_s3_bucket.expense.id}"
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
