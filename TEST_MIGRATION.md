# Testing Baseline Web Features Detection

## Quick Test Setup

### 1. Create a Test Repository

```bash
# Create a new repo on GitHub with deprecated web features
mkdir test-baseline
cd test-baseline
npm init -y

# Create files with deprecated web features
cat > index.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>Test Deprecated Features</title>
</head>
<body>
    <script>
        // Deprecated features for testing
        document.write("<h1>Hello World</h1>");
        
        var oldVar = "This uses var";
        
        // jQuery usage (if you want to test)
        // $('.test').html('<div>Test</div>');
        
        // XMLHttpRequest usage
        var xhr = new XMLHttpRequest();
        
        // eval usage (dangerous)
        eval("console.log('This is dangerous')");
    </script>
    
    <style>
        /* Deprecated CSS float layout */
        .container {
            float: left;
            width: 50%;
        }
    </style>
</body>
</html>
EOF

git init
git add .
git commit -m "Initial commit with deprecated web features"
git remote add origin https://github.com/YOUR_USERNAME/test-baseline.git
git push -u origin main
```

### 2. Connect the Repo in Baseline Hack

1. Go to your dashboard
2. Click "Add Repo"
3. Select `test-baseline`
4. Click "Connect"

### 3. Test Baseline Scan

#### Option A: Manual Trigger (Use This!)

1. In Baseline Hack dashboard, click "Scan Repository"
2. The system will analyze the code for deprecated web features
3. An issue will be created if deprecated features are found

#### Option B: Via Webhook (Production)

1. Push code changes to GitHub
2. Webhook triggers automatically
3. Baseline Hack scans and creates issue if needed

## Expected Issue Output

The issue will include:
- ✅ Title: `⚠️ Deprecated Web Features Detected (X issues found)`
- ✅ Description with:
  - Summary of deprecated features found
  - Severity breakdown (high/medium/low)
  - Detailed analysis of each deprecated feature
  - Modern alternatives and recommendations
  - Affected files with line numbers
- ✅ Labels: `baseline-detector`, `severity:high`, `severity:medium`, etc.
- ✅ Comments for each affected file

## Test with These Deprecated Features

Good test cases:
- **document.write()**: High severity, security risk
- **eval()**: High severity, dangerous
- **var declarations**: Low severity, modern alternative available
- **XMLHttpRequest**: Medium severity, fetch API is modern standard
- **CSS float layouts**: Low severity, Flexbox/Grid are modern
- **innerHTML with user input**: High severity, XSS vulnerability

## Check Results

1. Go to your test repo on GitHub
2. Check Issues tab
3. Review the generated issue
4. Verify the analysis is accurate
5. Check if modern alternatives are suggested
6. Test the remediation recommendations

