#!/bin/bash
# zkeep Vue 배포 스크립트
# 사용법: ./deploy.sh

set -e

PEM=~/Desktop/LightsailDefaultKey-ap-northeast-2.pem
SERVER=ubuntu@3.34.193.144
DIST=./dist
REMOTE_WEB=/var/www/zkeep

echo "📦 빌드 중..."
npm run release

echo "🚀 배포 중..."

# index.html 추출 (새 asset 파일명 포함)
JS_FILE=$(grep -o 'assets/index-[^"]*\.js' $DIST/index.html | head -1)
CSS_FILE=$(grep -o 'assets/index-[^"]*\.css' $DIST/index.html | head -1)

echo "  JS:  $JS_FILE"
echo "  CSS: $CSS_FILE"

# 파일 업로드
scp -i $PEM $DIST/$JS_FILE $SERVER:/tmp/deploy_main.js
scp -i $PEM $DIST/$CSS_FILE $SERVER:/tmp/deploy_main.css
scp -i $PEM $DIST/index.html $SERVER:/tmp/deploy_index.html

# 서버에 복사
ssh -i $PEM $SERVER "
  sudo cp /tmp/deploy_main.js $REMOTE_WEB/$JS_FILE
  sudo cp /tmp/deploy_main.css $REMOTE_WEB/$CSS_FILE
  sudo cp /tmp/deploy_index.html $REMOTE_WEB/index.html
  echo '✅ 배포 완료'
"
