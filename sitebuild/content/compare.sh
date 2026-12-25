(
set -e
mkdir prompt-test
cd prompt-test
mkdir without
cd without
printf '%s\n' 'import os' '' 'TIMEOUT = int(os.environ.get("APP_TIMEOUT", "10"))' > config.py
printf '%s\n' 'import config' '' 'def fetch(session, url):' '    return session.get(url, timeout=config.TIMEOUT)' > client.py
printf '%s\n' '# Client' '' 'Set `APP_TIMEOUT` (seconds) to change the request timeout. Default: 10.' > README.md
cd ..
cp -R without with
curl -fsSL https://raw.githubusercontent.com/cskwork/THE-SYSTEM-PROMPT/main/AGENTS.md -o with/AGENTS.md
cp with/AGENTS.md with/CLAUDE.md
echo "ready   $PWD"
)
